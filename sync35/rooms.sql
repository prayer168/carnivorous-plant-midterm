create table plant_private.rooms (
 id uuid primary key default gen_random_uuid(),
 title text unique not null check(length(title) between 1 and 28),
 created_at timestamptz not null default now()
);
alter table plant_private.rooms enable row level security;
revoke all on plant_private.rooms from public,anon,authenticated;
insert into plant_private.rooms(id,title) values('00000000-0000-4000-8000-000000000001','食蟲植物探究班');
alter table plant_private.students add column room_id uuid not null default '00000000-0000-4000-8000-000000000001' references plant_private.rooms(id);
alter table plant_private.students drop constraint students_alias_key;
alter table plant_private.students add constraint room_alias_unique unique(room_id,alias);

create or replace function plant_private.dispatch(action text,secret text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 h bytea:=sha256(convert_to(secret,'UTF8'));
 s plant_private.students%rowtype;
 code text;
 result jsonb;
 item jsonb;
 rid uuid;
 label text;
 input_list jsonb;
 issued jsonb:='[]'::jsonb;
begin
 if action='about' then return jsonb_build_object('room','食蟲植物探究班','demo',false); end if;
 if secret is null or length(secret) not between 25 and 100 then return '{"error":"連線碼無效"}'; end if;
 if action in ('rooms','new_room','rename_room','roster','add','batch','rotate') then
  if not exists(select 1 from plant_private.teacher where keyhash=h) then return '{"error":"教師金鑰無效"}'; end if;
  if action='rooms' then
   select jsonb_agg(jsonb_build_object('id',r.id,'title',r.title,'count',(select count(*) from plant_private.students p where p.room_id=r.id)) order by r.created_at,r.title) into result from plant_private.rooms r;
   return result;
  end if;
  if action in ('new_room','rename_room') then
   label:=btrim(payload->>'title');
   if label is null or label !~ '^[A-Za-z0-9一-龥 _-]{1,28}$' then return '{"error":"班名限 1 至 28 個中英文、數字、空格、底線或短橫"}';end if;
   if action='new_room' then
    insert into plant_private.rooms(title) values(label) returning id into rid;
   else
    update plant_private.rooms set title=label where id::text=payload->>'room' returning id into rid;
    if not found then return '{"error":"找不到班級"}';end if;
   end if;
   return jsonb_build_object('id',rid);
  end if;
  select id into rid from plant_private.rooms where id::text=coalesce(payload->>'room','00000000-0000-4000-8000-000000000001');
  if not found then return '{"error":"找不到班級"}';end if;
  if action='roster' then
   select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'alias',p.alias,'seen',p.seen,'events',
    (select coalesce(jsonb_agg(e.body),'[]') from plant_private.events e where e.pupil=p.id)) order by p.alias),'[]') into result
    from plant_private.students p where p.room_id=rid;
   return result;
  end if;
  if action='rotate' then
   code:=encode(extensions.gen_random_bytes(20),'hex');
   update plant_private.students set keyhash=sha256(convert_to(code,'UTF8')) where id::text=payload->>'id' and room_id=rid;
   if not found then return '{"error":"本班沒有這位學生"}';end if;
   return jsonb_build_object('code',code);
  end if;
  input_list:=case when action='add' then jsonb_build_array(payload->'alias') else payload->'aliases' end;
  if jsonb_typeof(input_list) is distinct from 'array' or jsonb_array_length(input_list) not between 1 and 100 then return '{"error":"每次請匯入 1 至 100 人"}';end if;
  for item in select value from jsonb_array_elements(input_list) loop
   if jsonb_typeof(item)<>'string' or btrim(item#>>'{}') !~ '^[A-Za-z0-9一-龥 _-]{1,18}$' then return '{"error":"代號格式錯誤，整批未新增"}';end if;
  end loop;
  for label in select btrim(value) from jsonb_array_elements_text(input_list) loop
   code:=encode(extensions.gen_random_bytes(20),'hex');
   insert into plant_private.students(room_id,alias,keyhash) values(rid,label,sha256(convert_to(code,'UTF8')));
   issued:=issued||jsonb_build_array(jsonb_build_object('alias',label,'code',code));
  end loop;
  if action='add' then return issued->0;end if;
  return jsonb_build_object('issued',issued);
 end if;
 select * into s from plant_private.students where keyhash=h for update;
 if not found then return '{"error":"連線碼無效，請重新登入"}'; end if;
 if action='login' then return jsonb_build_object('id',s.id,'alias',s.alias,'room',(select title from plant_private.rooms where id=s.room_id)); end if;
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
exception when unique_violation then return '{"error":"班名或本班代號重複，整批未新增"}';
end;
$$;
notify pgrst,'reload schema';