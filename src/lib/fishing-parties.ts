import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const identity = z.object({ displayName: z.string().trim().min(2).max(40) });
type DbRow = Record<string, string | number | boolean | null>;
const partyId = z.object({ partyId: z.string().uuid() });

export const listLakeParties = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lakeId: z.string().min(1).max(120) }))
  .handler(async ({ data }) => {
    const sql = await getSql();
    return sql.query<DbRow>(
      `select p.id,p.lake_id,p.lake_name,p.name,p.description,p.starts_at,p.ends_at,p.max_swims,
        case when p.starts_at<=now() and p.ends_at>=now() then 'live' else 'scheduled' end as status,
        count(m.user_id)::int as member_count,
        count(m.user_id)::int as occupied_swims,
        greatest(p.max_swims-count(m.user_id),0)::int as available_swims
       from fishing_parties p left join fishing_party_members m on m.party_id=p.id
       where p.lake_id=$1 and p.visibility='public' and p.status in ('scheduled','live') and p.ends_at>now()
       group by p.id order by p.starts_at asc`,
      [data.lakeId],
    );
  });

export const createFishingParty = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator(z.object({
    lakeId:z.string().min(1).max(120), lakeName:z.string().min(1).max(120), lakeLat:z.number().min(-90).max(90), lakeLng:z.number().min(-180).max(180),
    name:z.string().trim().min(3).max(80), description:z.string().max(1000).default(""),
    startsAt:z.string().datetime(), endsAt:z.string().datetime(),
    maxSwims:z.number().int().min(1).max(100).default(12), displayName:identity.shape.displayName,
  }))
  .handler(async ({data,context}) => {
    if(new Date(data.endsAt)<=new Date(data.startsAt)) throw new Error("End date must be after start date.");
    const sql=await getSql();
    const rows=await sql.query<{id:string}>(`insert into fishing_parties
      (lake_id,lake_name,lake_lat,lake_lng,name,description,starts_at,ends_at,max_swims,organiser_id)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
      [data.lakeId,data.lakeName,data.lakeLat,data.lakeLng,data.name,data.description,data.startsAt,data.endsAt,data.maxSwims,context.userId]);
    const id=rows[0].id;
    await sql.query<DbRow>(`insert into fishing_party_members(party_id,user_id,display_name,role)
      values($1,$2,$3,'organiser') on conflict do nothing`,[id,context.userId,data.displayName]);
    return {id};
  });

export const requestToJoinParty = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator(partyId.extend({displayName:identity.shape.displayName,message:z.string().max(300).default("")}))
  .handler(async ({data,context}) => {
    const sql=await getSql();
    const rows=await sql.query<{organiser_id:string}>(`select organiser_id from fishing_parties where id=$1 and status in ('scheduled','live') and visibility='public' and ends_at>now()`,[data.partyId]);
    if(!rows[0]) throw new Error("This party is no longer available.");
    if(rows[0].organiser_id===context.userId) throw new Error("You already organise this party.");
    const existing=await sql.query<DbRow>(`select 1 as present from fishing_party_members where party_id=$1 and user_id=$2`,[data.partyId,context.userId]);
    if(existing.length) throw new Error("You are already a member of this party.");
    await sql.query<DbRow>(`insert into fishing_party_join_requests(party_id,user_id,display_name,message)
      values($1,$2,$3,$4) on conflict(party_id,user_id) do update set status='pending',message=excluded.message,created_at=now(),decided_at=null`,
      [data.partyId,context.userId,data.displayName,data.message]);
    await sql.query<DbRow>(`insert into fishing_party_notifications(party_id,recipient_id,kind,payload)
      values($1,$2,'join_request',jsonb_build_object('displayName',$3))`,[data.partyId,rows[0].organiser_id,data.displayName]);
    return {ok:true};
  });

export const getPartyDetail = createServerFn({method:"GET"})
  .middleware([authMiddleware])
  .inputValidator(partyId)
  .handler(async ({data,context})=>{
    const sql=await getSql();
    const p=await sql.query<DbRow>(`select * from fishing_parties where id=$1 and (visibility='public' or organiser_id=$2 or exists(select 1 from fishing_party_members where party_id=$1 and user_id=$2))`,[data.partyId,context.userId]);
    if(!p[0]) throw new Error("Party not found.");
    const member=await sql.query<DbRow>(`select 1 from fishing_party_members where party_id=$1 and user_id=$2`,[data.partyId,context.userId]);
    const requests=await sql.query<DbRow>(`select id,display_name,message,created_at from fishing_party_join_requests where party_id=$1 and status='pending' and exists(select 1 from fishing_parties where id=$1 and organiser_id=$2) order by created_at`,[data.partyId,context.userId]);
    const members=await sql.query<DbRow>(`select user_id,display_name,role,peg_label,checked_in_at from fishing_party_members where party_id=$1 order by joined_at nulls last,display_name`,[data.partyId]);
    const catches=await sql.query<DbRow>(`select id,display_name,species,weight_grams,peg_label,photo_url,notes,caught_at from fishing_party_catches where party_id=$1 order by weight_grams desc nulls last,caught_at desc`,[data.partyId]);
    const messages=member.length?await sql.query<DbRow>(`select id,display_name,body,created_at from fishing_party_messages where party_id=$1 order by created_at desc limit 100`,[data.partyId]):[];
    return {party:p[0],members,requests,catches,messages,isMember:member.length>0,isOrganiser:p[0].organiser_id===context.userId};
  });

export const decidePartyJoinRequest = createServerFn({method:"POST"})
  .middleware([authMiddleware])
  .inputValidator(z.object({requestId:z.string().uuid(),accept:z.boolean()}))
  .handler(async ({data,context})=>{
    const sql=await getSql();
    const rows=await sql.query<{party_id:string;user_id:string;display_name:string}>(`select r.party_id,r.user_id,r.display_name from fishing_party_join_requests r join fishing_parties p on p.id=r.party_id where r.id=$1 and p.organiser_id=$2 and r.status='pending'`,[data.requestId,context.userId]);
    if(!rows[0]) throw new Error("Join request not found.");
    const r=rows[0];
    if(data.accept){
      const added=await sql.query<{user_id:string}>(`with locked_party as (
        select id,max_swims from fishing_parties where id=$1 and ends_at>now() for update
      ), inserted as (
        insert into fishing_party_members(party_id,user_id,display_name)
        select $1,$2,$3 from locked_party
        where (select count(*) from fishing_party_members where party_id=$1)<locked_party.max_swims
        on conflict do nothing returning user_id
      ) select user_id from inserted`,[r.party_id,r.user_id,r.display_name]);
      if(!added.length) throw new Error("The party has ended, is full, or this angler is already a member.");
    }
    await sql.query<DbRow>(`update fishing_party_join_requests set status=$2,decided_at=now() where id=$1`,[data.requestId,data.accept?"accepted":"declined"]);
    await sql.query<DbRow>(`insert into fishing_party_notifications(party_id,recipient_id,kind,payload) values($1,$2,$3,'{}'::jsonb)`,[r.party_id,r.user_id,data.accept?"join_accepted":"join_declined"]);
    return {ok:true};
  });

export const postPartyMessage = createServerFn({method:"POST"})
  .middleware([authMiddleware])
  .inputValidator(partyId.extend({displayName:identity.shape.displayName,body:z.string().trim().min(1).max(1500)}))
  .handler(async ({data,context})=>{
    const sql=await getSql();
    const member=await sql.query<DbRow>(`select 1 from fishing_party_members where party_id=$1 and user_id=$2`,[data.partyId,context.userId]);
    if(!member.length) throw new Error("Join the party to use its chat.");
    await sql.query<DbRow>(`insert into fishing_party_messages(party_id,user_id,display_name,body) values($1,$2,$3,$4)`,[data.partyId,context.userId,data.displayName,data.body]);
    return {ok:true};
  });

export const addPartyCatch = createServerFn({method:"POST"})
  .middleware([authMiddleware])
  .inputValidator(partyId.extend({displayName:identity.shape.displayName,species:z.string().trim().min(2).max(80),weightGrams:z.number().int().positive().max(100000).nullable(),pegLabel:z.string().max(30).optional(),photoUrl:z.string().url().max(1000).optional(),notes:z.string().max(500).default("")}))
  .handler(async ({data,context})=>{
    const sql=await getSql();
    const member=await sql.query<DbRow>(`select 1 from fishing_party_members where party_id=$1 and user_id=$2`,[data.partyId,context.userId]);
    if(!member.length) throw new Error("Join the party before adding a catch.");
    await sql.query<DbRow>(`insert into fishing_party_catches(party_id,user_id,display_name,species,weight_grams,peg_label,photo_url,notes) values($1,$2,$3,$4,$5,$6,$7,$8)`,[data.partyId,context.userId,data.displayName,data.species,data.weightGrams,data.pegLabel??null,data.photoUrl??null,data.notes]);
    return {ok:true};
  });

export const assignPartyPeg = createServerFn({method:"POST"})
  .middleware([authMiddleware])
  .inputValidator(partyId.extend({userId:z.string().min(1),pegLabel:z.string().trim().min(1).max(30)}))
  .handler(async ({data,context})=>{
    const sql=await getSql();
    const p=await sql.query<{organiser_id:string;max_swims:number}>(`select organiser_id,max_swims from fishing_parties where id=$1`,[data.partyId]);
    if(!p[0]||p[0].organiser_id!==context.userId) throw new Error("Only the organiser can assign swims.");
    const exists=await sql.query<DbRow>(`select 1 from fishing_party_members where party_id=$1 and user_id=$2`,[data.partyId,data.userId]);
    if(!exists.length) throw new Error("That angler is not in this party.");
    const pegNo=Number(data.pegLabel.replace(/\\D/g,""));
    if(!Number.isInteger(pegNo)||pegNo<1||pegNo>p[0].max_swims) throw new Error("Choose a peg within the party's swim count.");
    await sql.query<DbRow>(`update fishing_party_members set peg_label=$3 where party_id=$1 and user_id=$2`,[data.partyId,data.userId,data.pegLabel]);
    return {ok:true};
  });

export const listMapFishingParties = createServerFn({method:"GET"})
  .handler(async()=>{
    const sql=await getSql();
    return sql.query<DbRow>(`select lake_id,
      case when bool_or(starts_at<=now() and ends_at>=now()) then 'live' else 'upcoming' end as party_status,
      count(*)::int as party_count
      from fishing_parties
      where visibility='public' and status in ('scheduled','live') and ends_at>now()
      group by lake_id`);
  });

export const checkInParty = createServerFn({method:"POST"})
  .middleware([authMiddleware])
  .inputValidator(partyId.extend({latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180)}))
  .handler(async ({data,context})=>{
    const sql=await getSql();
    const party=await sql.query<{lake_lat:number|null;lake_lng:number|null}>(`select lake_lat,lake_lng from fishing_parties where id=$1 and status in ('scheduled','live') and starts_at<=now() and ends_at>=now()`,[data.partyId]);
    if(!party[0]||party[0].lake_lat==null||party[0].lake_lng==null) throw new Error("This party does not have a mapped lake location for GPS check-in.");
    const [lat,lng]=[party[0].lake_lat,party[0].lake_lng];
    const distance=await sql.query<{metres:number}>(`select (6371000*2*asin(sqrt(power(sin(radians($1-$3)/2),2)+cos(radians($3))*cos(radians($1))*power(sin(radians($2-$4)/2),2)))) as metres`,[data.latitude,data.longitude,lat,lng]);
    if((distance[0]?.metres??999999)>800) throw new Error("You appear to be more than 800 metres from this lake. Check-in is available when you arrive at the venue.");
    const member=await sql.query<DbRow>(`update fishing_party_members set checked_in_at=now(),checkin_lat=$3,checkin_lng=$4 where party_id=$1 and user_id=$2 returning user_id`,[data.partyId,context.userId,data.latitude,data.longitude]);
    if(!member.length) throw new Error("Join the party before checking in.");
    return {ok:true};
  });
