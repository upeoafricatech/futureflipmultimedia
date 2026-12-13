-- Public forms and high-impact member mutations must pass server verification.
revoke execute on function public.submit_public_form(text,text,text,text,text,boolean),
 public.enroll_class(uuid,integer),public.submit_class_payment(uuid,text,text),
 public.cast_vote(uuid,uuid,integer,text,text),public.book_event_pass(uuid,uuid,numeric,text,text),
 public.my_email_updates(boolean) from public, anon, authenticated;
grant execute on function public.submit_public_form(text,text,text,text,text,boolean) to service_role;

create function public.current_email_updates() returns boolean
language sql security definer set search_path='' as $$select public.my_email_updates(null)$$;
revoke execute on function public.current_email_updates() from public,anon;
grant execute on function public.current_email_updates() to authenticated;

-- The member ID comes from getClaims on the server. Original functions still
-- enforce ownership, suspension, business rules and concurrency constraints.
create function public.verified_member_form(p_member uuid,p_action text,p_fields jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare result text; prior text:=current_setting('request.jwt.claim.sub',true);
begin
 if p_member is null then raise exception 'Member required';end if;
 perform set_config('request.jwt.claim.sub',p_member::text,true);
 case p_action
 when 'enroll_class' then result:=public.enroll_class((p_fields->>'p_class')::uuid,(p_fields->>'p_revision')::int);
 when 'submit_class_payment' then perform public.submit_class_payment((p_fields->>'p_id')::uuid,p_fields->>'p_method',p_fields->>'p_reference');
 when 'cast_vote' then result:=public.cast_vote((p_fields->>'p_round')::uuid,(p_fields->>'p_contestant')::uuid,(p_fields->>'p_revision')::int,p_fields->>'p_method',p_fields->>'p_reference');
 when 'book_event_pass' then result:=public.book_event_pass((p_fields->>'p_event')::uuid,(p_fields->>'p_tier')::uuid,(p_fields->>'p_price')::numeric,p_fields->>'p_reference',p_fields->>'p_method')::text;
 when 'my_email_updates' then result:=public.my_email_updates((p_fields->>'p_enabled')::boolean)::text;
 else raise exception 'Invalid action';
 end case;
 perform set_config('request.jwt.claim.sub',coalesce(prior,''),true);
 return result;
end $$;
revoke execute on function public.verified_member_form(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.verified_member_form(uuid,text,jsonb) to service_role;
