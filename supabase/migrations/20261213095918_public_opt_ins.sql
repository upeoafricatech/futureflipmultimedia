alter table public.newsletter_subscribers drop constraint newsletter_subscribers_source_check;
alter table public.newsletter_subscribers add constraint newsletter_subscribers_source_check
 check (source in ('footer','console','checkout','contact','partnership','account'));
create index leads_contact_time on public.leads(email,phone,created_at desc);

-- Public submissions only create new records. No address lookup or public reactivation.
create function public.submit_public_form(p_contact text,p_topic text,p_name text,p_message text,p_detail text,p_opt_in boolean)
returns void language plpgsql security definer set search_path='' as $$
declare
 address text:=lower(trim(p_contact));
 phone_number text;
 origin text:='footer';
begin
 if address is null or length(address)>254 or p_topic is null or p_opt_in is null then raise exception 'Invalid input'; end if;
 if address ~ '^[+]?[0-9 ().-]+$' and length(regexp_replace(address,'[^0-9]','','g')) between 8 and 15 and not p_opt_in then
   phone_number:=address; address:='';
 elsif address !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then raise exception 'Invalid contact'; end if;
 if p_topic<>'' then
   if p_topic not in ('General','Masterclass','Billing','Rap Rampage','Dance Plus','Partnership','Press','Voting')
      or length(trim(coalesce(p_name,''))) not between 2 and 80
      or length(trim(coalesce(p_message,''))) not between 10 and 2000
      or length(coalesce(p_detail,''))>160
      or (p_topic in ('Masterclass','Billing','Partnership','Press') and length(trim(coalesce(p_detail,'')))<2)
      then raise exception 'Invalid enquiry'; end if;
   perform pg_advisory_xact_lock(hashtextextended('enquiry:'||coalesce(phone_number,address),0));
   if (select count(*) from public.leads where email=address and phone is not distinct from phone_number and created_at>now()-interval '10 minutes')>=5 then raise exception 'Please wait before sending another enquiry.';end if;
   origin:=case when p_topic='Partnership' then 'partnership' else 'contact' end;
   insert into public.leads(source,name,email,phone,company,services,message)
   values('contact_form',trim(p_name),address,phone_number,case when p_topic in ('Partnership','Press') then trim(p_detail) end,array[p_topic],
    concat_ws(E'\n\n',nullif(trim(p_detail),''),trim(p_message)));
 elsif not p_opt_in then raise exception 'Missing consent';
 end if;
 if p_opt_in then
   insert into public.newsletter_subscribers(email,source) values(address,origin) on conflict(email) do nothing;
 end if;
end $$;

-- Email links are bearer tokens. Never return the subscriber address.
create function public.leave_mailing_list(p_token uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 update public.newsletter_subscribers set status='unsubscribed',unsubscribed_at=coalesce(unsubscribed_at,now()) where unsubscribe_token=p_token;
 return found;
end $$;

-- Verified members may only read and change their own preference.
create function public.my_email_updates(p_enabled boolean default null) returns boolean
language plpgsql security definer set search_path='' as $$
declare address text;
begin
 select lower(u.email) into address from auth.users u join public.profiles p on p.id=u.id
 where u.id=auth.uid() and u.email_confirmed_at is not null and p.suspended_at is null;
 if address is null then raise exception 'Verified email required'; end if;
 if p_enabled then
   insert into public.newsletter_subscribers(email,source) values(address,'account')
   on conflict(email) do update set status='subscribed',source='account',unsubscribed_at=null,unsubscribe_token=gen_random_uuid()
   where newsletter_subscribers.status='unsubscribed';
 elsif p_enabled=false then
   update public.newsletter_subscribers set status='unsubscribed',unsubscribed_at=now() where email=address and status='subscribed';
 end if;
 return exists(select from public.newsletter_subscribers where email=address and status='subscribed');
end $$;

revoke all on function public.submit_public_form(text,text,text,text,text,boolean), public.leave_mailing_list(uuid), public.my_email_updates(boolean) from public, anon, authenticated;
grant execute on function public.submit_public_form(text,text,text,text,text,boolean), public.leave_mailing_list(uuid) to anon,authenticated;
grant execute on function public.my_email_updates(boolean) to authenticated;
