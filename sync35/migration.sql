create extension if not exists pgcrypto with schema extensions;
create schema plant_private;
revoke all on schema plant_private from public,anon,authenticated;
create table plant_private.teacher (singleton boolean primary key default true check(singleton), keyhash bytea not null);
create table plant_private.students (id uuid primary key default gen_random_uuid(), alias text unique not null, keyhash bytea unique not null, seen bigint);
create table plant_private.events (pupil uuid not null references plant_private.students(id), eid text not null, body jsonb not null, primary key(pupil,eid));
alter table plant_private.teacher enable row level security;
alter table plant_private.students enable row level security;
alter table plant_private.events enable row level security;
revoke all on all tables in schema plant_private from public, anon, authenticated;
create function plant_private.dispatch(action text,secret text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 h bytea:=sha256(convert_to(secret,'UTF8'));
 s plant_private.students%rowtype;
 code text;
 result jsonb;
 item jsonb;
begin
 if action='about' then return jsonb_build_object('room','食蟲植物探究班','demo',false); end if;
 if secret is null or length(secret) not between 25 and 100 then return '{"error":"連線碼無效"}'; end if;
 if action in ('roster','add','rotate') and exists(select 1 from plant_private.teacher where keyhash=h) then
  if action='roster' then
   select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'alias',p.alias,'seen',p.seen,'events',
    (select coalesce(jsonb_agg(e.body),'[]') from plant_private.events e where e.pupil=p.id)) order by p.alias),'[]') into result
    from plant_private.students p;
   return result;
  end if;
  code:=encode(extensions.gen_random_bytes(20),'hex');
  if action='add' then
   if coalesce(btrim(payload->>'alias'),'') !~ '^[A-Za-z0-9一-龥 _-]{1,18}$' then return '{"error":"請使用中英文、數字或短橫作為代號"}'; end if;
   insert into plant_private.students(alias,keyhash) values(btrim(payload->>'alias'),sha256(convert_to(code,'UTF8')));
  else
   update plant_private.students set keyhash=sha256(convert_to(code,'UTF8')) where id::text=payload->>'id';
   if not found then return '{"error":"沒有這位學生"}'; end if;
  end if;
  return jsonb_build_object('code',code);
 end if;
 select * into s from plant_private.students where keyhash=h for update;
 if not found then return '{"error":"連線碼無效，請重新登入"}'; end if;
 if action='login' then return jsonb_build_object('id',s.id,'alias',s.alias); end if;
 if action is distinct from 'sync' or (payload->>'student') is distinct from s.id::text then return '{"error":"無權存取"}'; end if;
 if jsonb_typeof(payload->'events') is distinct from 'array' or jsonb_array_length(payload->'events')>100 then return '{"error":"格式錯誤"}';end if;
 for item in select value from jsonb_array_elements(payload->'events') loop
  if not coalesce(
   jsonb_typeof(item->'id')='string' and item->>'id' ~ '^[A-Za-z0-9_-]{1,100}$'
   and jsonb_typeof(item->'w')='number' and (item->>'w')::int between 1 and 36
   and jsonb_typeof(item->'i')='number' and (item->>'i')::int between 0 and 63
   and jsonb_typeof(item->'at')='number' and (item->>'at')::bigint between 1 and 8640000000000000
   and item->>'kind' in ('實驗紀錄','模型操作','科學動畫','觀察筆記','完成','學習回饋','探究活動')
   and jsonb_typeof(item->'text')='string' and length(item->>'text')<=2000,false)
   then return '{"error":"紀錄格式錯誤"}'; end if;
 end loop;
 insert into plant_private.events(pupil,eid,body)
 select s.id,v->>'id',jsonb_build_object('id',v->'id','at',v->'at','i',v->'i','w',v->'w','kind',v->'kind','text',v->'text')
 from jsonb_array_elements(payload->'events') as t(v) on conflict do nothing;
 update plant_private.students set seen=(extract(epoch from clock_timestamp())*1000)::bigint where id=s.id;
 select coalesce(jsonb_agg(body),'[]') into result from plant_private.events where pupil=s.id;
 return jsonb_build_object('events',result);
exception when unique_violation then return '{"error":"代號已存在"}';
end;
$$;
create function public.plant_classroom(action text,secret text,payload jsonb) returns jsonb
language sql security invoker set search_path='' as $$select plant_private.dispatch(action,secret,payload)$$;
revoke all on function plant_private.dispatch(text,text,jsonb), public.plant_classroom(text,text,jsonb) from public,anon,authenticated;
grant usage on schema plant_private to anon;
grant execute on function plant_private.dispatch(text,text,jsonb), public.plant_classroom(text,text,jsonb) to anon;
notify pgrst, 'reload schema';