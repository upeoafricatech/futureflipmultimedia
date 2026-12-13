create table public.voting_rounds (
 id uuid primary key default gen_random_uuid(),
 show_slug text not null references public.show_pages(slug),
 season_id uuid not null,
 season_label text not null,
 title text not null check(length(trim(title)) between 1 and 120),
 opens_at timestamptz not null,
 closes_at timestamptz not null check(closes_at>opens_at),
 fee numeric(12,2) not null check(fee>=0 and fee<10000000000),
 currency text not null check(currency ~ '^[A-Z]{3}$'),
 instructions text not null check((fee=0 and instructions='') or (fee>0 and length(trim(instructions)) between 1 and 1200)),
 published boolean not null default false,
 show_results boolean not null default false,
 revision integer not null default 1,
 check (show_slug in ('rap-rampage','dance-plus'))
);
create table public.round_contestants (
 round_id uuid not null references public.voting_rounds(id) on delete cascade,
 contestant_id uuid not null references public.contestants(id),
 primary key(round_id,contestant_id)
);
create index round_choices on public.round_contestants(contestant_id);
create table public.votes (
 id uuid primary key default gen_random_uuid(),
 round_id uuid not null,
 contestant_id uuid not null,
 voter_id uuid not null,
 created_at timestamptz not null default clock_timestamp(),
 reference text check(length(trim(reference)) between 3 and 100),
 method text check(method in ('Orange Money','Afrimoney','Cash')),
 status text not null check(status in ('pending','counted','rejected')),
 reviewed_by uuid, reviewed_at timestamptz,
 foreign key (round_id,contestant_id) references public.round_contestants(round_id,contestant_id),
 unique(round_id,voter_id)
);
create index voter_history on public.votes(voter_id);
create index ballot_totals on public.votes(round_id,contestant_id,status);
create unique index vote_receipts on public.votes(method,lower(reference)) where status<>'rejected';
alter table public.voting_rounds enable row level security;
alter table public.round_contestants enable row level security;
alter table public.votes enable row level security;
revoke all on public.voting_rounds,public.round_contestants,public.votes from anon,authenticated;
grant select on public.voting_rounds,public.round_contestants,public.votes to authenticated;
create policy editors_read_rounds on public.voting_rounds for select to authenticated using ((select public.can_edit()));
create policy editors_read_lineups on public.round_contestants for select to authenticated using ((select public.can_edit()));
create policy personal_ballots on public.votes for select to authenticated using (voter_id=(select auth.uid()) or (select public.can_edit()));

-- Keep past round membership intact. Consent and visibility can always be withdrawn.
create function public.protect_round_season() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (new.season_id,new.show_slug) is distinct from (old.season_id,old.show_slug)
 and exists(select from public.round_contestants where contestant_id=old.id) then
 raise exception 'This contestant belongs to a voting round. Create a separate entry for another season.'; end if;
 return new;
end $$;
revoke all on function public.protect_round_season() from public,anon,authenticated;
create trigger protect_round_season before update of season_id,show_slug on public.contestants for each row execute function public.protect_round_season();

create function public.save_voting_round(p_id uuid,p_revision int,p_show text,p_season uuid,p_title text,p_opens timestamptz,p_closes timestamptz,p_fee numeric,p_currency text,p_instructions text,p_publish boolean,p_choices uuid[])
returns uuid language plpgsql security definer set search_path='' as $$
declare r public.voting_rounds; doc jsonb; label text; rid uuid:=coalesce(p_id,gen_random_uuid()); n int;
begin
 if not public.can_edit() then raise exception 'Editor required'; end if;
 if p_id is not null then
  select * into r from public.voting_rounds where id=p_id and revision=p_revision for update;
  if not found then raise exception 'Round changed. Reload and try again.'; end if;
  if r.published and clock_timestamp()>=r.opens_at then raise exception 'The round has started. Its terms are locked.'; end if;
 end if;
 if p_closes<=clock_timestamp() or p_closes<=p_opens or p_fee<>round(p_fee,2) then raise exception 'Check the dates and price.';end if;
 select case when p_publish then published else coalesce(draft,published) end into doc from public.show_pages where slug=p_show for share;
 select s->>'label' into label from jsonb_array_elements(coalesce(doc#>'{schedule,seasons}',doc#>'{winners,seasons}')) s where s->>'seasonId'=p_season::text;
 if label is null then raise exception 'Publish this season on the show page first.'; end if;
 if cardinality(p_choices) not between 2 and 150 or p_choices is null then raise exception 'Choose between 2 and 150 contestants.';end if;
 perform 1 from public.contestants where id=any(p_choices) and show_slug=p_show and season_id=p_season and published and consent for share;
 get diagnostics n=row_count;
 if n<>cardinality(p_choices) then raise exception 'Choose distinct published contestants from this season.'; end if;
 if p_id is null then
  insert into public.voting_rounds(id,show_slug,season_id,season_label,title,opens_at,closes_at,fee,currency,instructions,published)
  values(rid,p_show,p_season,label,trim(p_title),p_opens,p_closes,p_fee,p_currency,p_instructions,p_publish);
 else
  update public.voting_rounds set show_slug=p_show,season_id=p_season,season_label=label,title=trim(p_title),opens_at=p_opens,closes_at=p_closes,fee=p_fee,currency=p_currency,instructions=p_instructions,published=p_publish,revision=revision+1 where id=rid;
  delete from public.round_contestants where round_id=rid;
 end if;
 insert into public.round_contestants select rid,unnest(p_choices);
 return rid;
end $$;

create function public.cast_vote(p_round uuid,p_contestant uuid,p_revision int,p_method text,p_reference text)
returns text language plpgsql security definer set search_path='' as $$
declare r public.voting_rounds; uid uuid:=auth.uid(); result text;
begin
 if public.is_staff() or not exists(select from auth.users u join public.profiles p on p.id=u.id where u.id=uid and u.email_confirmed_at is not null and p.suspended_at is null) then raise exception 'Sign in with a verified member account.';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,1));
 if (select count(*) from public.votes where voter_id=uid and created_at>now()-interval '1 minute')>=10 then raise exception 'Wait a minute before voting again.';end if;
 select * into r from public.voting_rounds where id=p_round and published and revision=p_revision for share;
 if not found or clock_timestamp()<r.opens_at or clock_timestamp()>=r.closes_at then raise exception 'Voting is unavailable or the round has changed. Refresh the page.'; end if;
 if not exists(select from public.round_contestants rc join public.contestants c on c.id=rc.contestant_id where rc.round_id=r.id and c.id=p_contestant and c.show_slug=r.show_slug and c.season_id=r.season_id and c.consent and c.published for share of c) then raise exception 'This contestant is unavailable.'; end if;
 if r.fee>0 then
  if p_method is null or p_reference is null or length(trim(p_reference)) not between 3 and 100 then raise exception 'Enter a valid payment reference.'; end if;
  result:='pending';
 else
  p_reference:=null;p_method:=null;result:='counted';
 end if;
 insert into public.votes(round_id,contestant_id,voter_id,status,method,reference)
 values(r.id,p_contestant,uid,result,p_method,trim(p_reference))
 on conflict(round_id,voter_id) do update set reference=excluded.reference,method=excluded.method,status='pending',created_at=clock_timestamp(),reviewed_by=null,reviewed_at=null
 where votes.status='rejected' and votes.contestant_id=excluded.contestant_id;
 if not found then raise exception 'You have already voted in this round.';end if;
 if clock_timestamp()>=r.closes_at then raise exception 'Voting is closed.';end if;
 return result;
exception when unique_violation then raise exception 'Payment reference already in use.';
end $$;

create function public.review_vote(p_id uuid,p_time timestamptz,p_approve boolean) returns void language plpgsql security definer set search_path='' as $$
declare r public.voting_rounds;
begin
 if not public.can_edit() then raise exception 'Editor required'; end if;
 select * into r from public.voting_rounds where id=(select round_id from public.votes where id=p_id) for share;
 if r.show_results or r.fee<=0 then raise exception 'Review unavailable.';end if;
 update public.votes set status=case when p_approve then 'counted' else 'rejected' end,reviewed_by=auth.uid(),reviewed_at=now()
 where id=p_id and created_at=p_time and status='pending';
 if not found then raise exception 'Payment changed. Refresh before reviewing.';end if;
end $$;

create function public.manage_voting_round(p_id uuid,p_revision int,p_action text) returns void language plpgsql security definer set search_path='' as $$
declare r public.voting_rounds; t timestamptz;
begin
 if not public.can_edit() then raise exception 'Editor required'; end if;
 select * into r from public.voting_rounds where id=p_id and revision=p_revision for update;
 if not found then raise exception 'Round changed. Reload and try again.';end if;
 t:=clock_timestamp();
 if p_action='delete' and not r.published then delete from public.voting_rounds where id=p_id;
 elsif p_action='close' and r.published and t>r.opens_at and t<r.closes_at then update public.voting_rounds set closes_at=t,revision=revision+1 where id=p_id;
 elsif p_action='results' and r.published and t>=r.closes_at and not r.show_results then
  if exists(select from public.votes where round_id=r.id and status='pending') then raise exception 'Review pending payments first.';end if;
  update public.voting_rounds set show_results=true,revision=revision+1 where id=p_id;
 else raise exception 'This action is unavailable.';end if;
end $$;

-- Claim payment references consistently across both manual review queues.
create function public.check_payment_use() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.reference is null or new.status not in ('pending','submitted','confirmed','counted','refunded') then return new;end if;
 perform pg_advisory_xact_lock(hashtextextended(new.method||lower(new.reference),0));
 if tg_table_name='votes' then
  if exists(select from public.enrollments where method=new.method and lower(reference)=lower(new.reference) and status in ('submitted','confirmed','refunded')) then raise exception 'Payment reference already in use.';end if;
 elsif exists(select from public.votes where method=new.method and lower(reference)=lower(new.reference) and status in ('pending','counted')) then raise exception 'Payment reference already in use.';end if;
 return new;
end $$;
revoke all on function public.check_payment_use() from public,anon,authenticated;
create trigger vote_payment_use before insert or update of reference on public.votes for each row execute function public.check_payment_use();
create trigger class_payment_use before insert or update of reference on public.enrollments for each row execute function public.check_payment_use();

-- Only published rounds reach visitors. Never expose a member identifier or payment reference here.
create function public.voting_board() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(r) || jsonb_build_object('choices',(
 select jsonb_agg(jsonb_build_object('id',c.id,'name',case when c.consent and c.published then c.stage_name else 'Withdrawn contestant' end,
 'photo',case when c.consent and c.published then c.photo_src end,'alt',case when c.consent and c.published then c.photo_alt end,
 'act',c.act_type,'total',case when r.show_results or public.can_edit() then (select count(*) from public.votes v where v.round_id=r.id and v.contestant_id=c.id and v.status='counted') end)
 order by c.sort_order,c.id)
 from public.round_contestants rc join public.contestants c on c.id=rc.contestant_id where rc.round_id=r.id
 )) order by r.opens_at desc),'[]'::jsonb) from public.voting_rounds r where r.published or public.can_edit()
$$;
revoke all on function public.voting_board(), public.save_voting_round(uuid,int,text,uuid,text,timestamptz,timestamptz,numeric,text,text,boolean,uuid[]), public.manage_voting_round(uuid,int,text), public.cast_vote(uuid,uuid,int,text,text),public.review_vote(uuid,timestamptz,boolean) from public,anon,authenticated;
grant execute on function public.voting_board() to anon,authenticated;
grant execute on function public.save_voting_round(uuid,int,text,uuid,text,timestamptz,timestamptz,numeric,text,text,boolean,uuid[]), public.manage_voting_round(uuid,int,text), public.cast_vote(uuid,uuid,int,text,text),public.review_vote(uuid,timestamptz,boolean) to authenticated;
