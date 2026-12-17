-- One bounded page for the console, or one enrolment for a private PDF preview.
create function public.certificate_register(
  p_query text default '', p_status text default 'all',
  p_page integer default 1, p_id uuid default null
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if public.can_edit() is not true then raise insufficient_privilege; end if;
  if p_status is null or p_status not in ('all','pending','issued','revoked')
    or p_page is null or p_page not between 1 and 1000000
    or p_query is null or length(p_query)>120 then raise invalid_parameter_value; end if;
  return (
    with matches as materialized (
      select e.id, e.email, coalesce(a.recipient,e.member_name) as name,
        coalesce(a.title,c.title) as title, l.earned_at as earned,
        a.issued_at as issued, a.revoked_at as revoked, a.code,
        case when a.revoked_at is not null then 'revoked'
             when a.id is not null then 'issued' else 'pending' end as status
      from public.enrollments e
      join private.learning_records l on l.enrollment_id=e.id
      join public.masterclasses c on c.id=e.class_id
      left join public.certificates a on a.id=e.id
      where e.status='confirmed' and l.earned_at is not null
        and (p_id is null or e.id=p_id)
        and (p_query='' or strpos(lower(concat_ws(' ',coalesce(a.recipient,e.member_name),
          e.email,coalesce(a.title,c.title),a.code)),lower(p_query))>0)
    ), totals as (
      select count(*) as "all", count(*) filter(where status='pending') as pending,
        count(*) filter(where status='issued') as issued,
        count(*) filter(where status='revoked') as revoked from matches
    ), page_rows as (
      select * from matches where p_status='all' or status=p_status
      order by earned desc,id limit 25 offset (p_page-1)*25
    )
    select jsonb_build_object('counts',to_jsonb(totals),'rows',
      coalesce((select jsonb_agg(page_rows order by earned desc,id) from page_rows),'[]'::jsonb))
    from totals
  );
end $$;
revoke all on function public.certificate_register(text,text,integer,uuid) from public,anon;
grant execute on function public.certificate_register(text,text,integer,uuid) to authenticated;
