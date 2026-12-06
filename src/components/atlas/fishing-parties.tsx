import { useCallback, useEffect, useState } from "react";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import {
  addPartyCatch, assignPartyPeg, checkInParty, createFishingParty, decidePartyJoinRequest,
  getPartyDetail, listLakeParties, postPartyMessage, requestToJoinParty,
} from "@/lib/fishing-parties";
import type { Water } from "@/data/types";

type Party = {
  id:string; lake_id:string; lake_name:string; name:string; description:string;
  starts_at:string; ends_at:string; max_swims:number; status:string;
  member_count:number; occupied_swims:number; available_swims:number;
};
type Detail = {
  party:Party;
  members:Array<{user_id:string;display_name:string;role:string;peg_label:string|null;checked_in_at:string|null}>;
  requests:Array<{id:string;display_name:string;message:string;created_at:string}>;
  catches:Array<{id:string;display_name:string;species:string;weight_grams:number|null;peg_label:string|null;photo_url:string|null;notes:string;caught_at:string}>;
  messages:Array<{id:string;display_name:string;body:string;created_at:string}>;
  isMember:boolean; isOrganiser:boolean;
};

function dateLabel(value:string){return new Date(value).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"});}
function weightLabel(grams:number|null){if(!grams)return "Weight not recorded";const totalOz=grams/28.349523125;const lb=Math.floor(totalOz/16);const oz=totalOz-lb*16;return lb?lb+" lb "+oz.toFixed(1)+" oz":oz.toFixed(1)+" oz";}

export function FishingParties({water}:{water:Water}){
  const user=useCurrentUser();
  const displayName=user?.displayName?.trim()||"Angler";
  const [parties,setParties]=useState<Party[]>([]);
  const [selected,setSelected]=useState<string|null>(null);
  const [detail,setDetail]=useState<Detail|null>(null);
  const [showCreate,setShowCreate]=useState(false);
  const [name,setName]=useState("");
  const [description,setDescription]=useState("");
  const [start,setStart]=useState(()=>new Date(Date.now()+86400000).toISOString().slice(0,16));
  const [end,setEnd]=useState(()=>new Date(Date.now()+2*86400000).toISOString().slice(0,16));
  const [swims,setSwims]=useState(12);
  const [message,setMessage]=useState("");
  const [species,setSpecies]=useState("");
  const [weight,setWeight]=useState("");
  const [photoUrl,setPhotoUrl]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");

  const refreshList=useCallback(async()=>{
    try{const rows=await listLakeParties({data:{lakeId:water.id}});setParties(rows as Party[]);}
    catch(e){setError(e instanceof Error?e.message:"Could not load fishing parties.");}
  },[water.id]);

  const refreshDetail=useCallback(async(id:string)=>{
    try{const result=await getPartyDetail({data:{partyId:id}});setDetail(result as Detail);}
    catch(e){setError(e instanceof Error?e.message:"Could not load party details.");}
  },[]);

  useEffect(()=>{void refreshList();const timer=window.setInterval(()=>void refreshList(),20000);return()=>window.clearInterval(timer);},[refreshList]);
  useEffect(()=>{if(!selected){setDetail(null);return;}void refreshDetail(selected);const timer=window.setInterval(()=>void refreshDetail(selected),12000);return()=>window.clearInterval(timer);},[selected,refreshDetail]);

  async function gpsCheckIn(partyId:string){
    if(!navigator.geolocation){setError("Location is not available in this browser.");return;}
    setBusy(true);setError("");setNotice("");
    navigator.geolocation.getCurrentPosition(async position=>{
      try{await checkInParty({data:{partyId,latitude:position.coords.latitude,longitude:position.coords.longitude}});setNotice("GPS check-in confirmed.");await refreshDetail(partyId);}
      catch(e){setError(e instanceof Error?e.message:"GPS check-in failed.");}
      finally{setBusy(false);}
    },()=>{setError("Location permission was denied. Allow location access to check in.");setBusy(false);},{enableHighAccuracy:true,timeout:12000,maximumAge:0});
  }

  async function run(action:()=>Promise<unknown>,success:string){
    setBusy(true);setError("");setNotice("");
    try{await action();setNotice(success);await refreshList();if(selected)await refreshDetail(selected);}
    catch(e){setError(e instanceof Error?e.message:"That action failed. Please try again.");}
    finally{setBusy(false);}
  }

  async function create(){
    if(!name.trim())return;
    await run(async()=>{
      const result=await createFishingParty({data:{lakeId:water.id,lakeName:water.name,lakeLat:water.lat,lakeLng:water.lng,name,description,startsAt:new Date(start).toISOString(),endsAt:new Date(end).toISOString(),maxSwims:swims,displayName}});
      setName("");setDescription("");setShowCreate(false);setSelected((result as {id:string}).id);
    },"Party created.");
  }

  return <div className="grid gap-4 py-3">
    <div className="flex items-center justify-between gap-2">
      <div><h3 className="font-semibold">Fishing parties</h3><p className="text-xs text-muted-foreground">Shared lake meetups, swims and catch competitions</p></div>
      <button className="btn-ghost" type="button" onClick={()=>setShowCreate(v=>!v)}>{showCreate?"Cancel":"Create party"}</button>
    </div>
    {error?<p role="alert" className="rounded-lg bg-danger/10 p-2 text-sm text-danger">{error}</p>:null}
    {notice?<p role="status" className="rounded-lg bg-muted p-2 text-sm">{notice}</p>:null}
    {showCreate?<section className="grid gap-2 rounded-xl border border-border bg-card p-3">
      <h4 className="font-semibold">Plan a fishing party</h4>
      <label className="grid gap-1 text-sm">Party name<input className="field" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Booneys weekend match"/></label>
      <label className="grid gap-1 text-sm">Details<textarea className="field min-h-16" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Match rules, meet-up details, notes…"/></label>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-sm">Starts<input className="field" type="datetime-local" value={start} onChange={e=>setStart(e.target.value)}/></label>
        <label className="grid gap-1 text-sm">Ends<input className="field" type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)}/></label>
      </div>
      <label className="grid gap-1 text-sm">Total swims on this party<select className="field" value={swims} onChange={e=>setSwims(Number(e.target.value))}>{[1,2,3,4,5,6,8,10,12,14,16,18,20,24,30,40,50,100].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      <button className="btn-primary" type="button" disabled={busy||!name.trim()} onClick={()=>void create()}>{busy?"Creating…":"Publish party"}</button>
      <p className="text-xs text-muted-foreground">Only create a party once the venue booking and swim allocation are confirmed.</p>
    </section>:null}
    {!parties.length?<p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">No parties are scheduled here yet. Create one and invite your friends.</p>:null}
    <div className="grid gap-2">
      {parties.map(p=><button key={p.id} type="button" onClick={()=>setSelected(p.id)} className={"rounded-xl border p-3 text-left "+(selected===p.id?"border-foreground bg-muted":"border-border bg-card")}>
        <div className="flex items-center justify-between gap-2"><strong>{p.name}</strong><span className="text-xs">{p.status==="live"?"● LIVE":"◷ BOOKED"}</span></div>
        <p className="mt-1 text-xs text-muted-foreground">{dateLabel(p.starts_at)} – {dateLabel(p.ends_at)}</p>
        <div className="mt-2 flex flex-wrap gap-3 text-xs"><span>{p.member_count} anglers</span><span>{p.occupied_swims}/{p.max_swims} swims allocated</span><strong>{p.available_swims} available</strong></div>
      </button>)}
    </div>
    {detail?<section className="grid gap-3 rounded-xl border border-border bg-card p-3">
      <div><div className="flex items-center justify-between gap-2"><h4 className="font-semibold">{detail.party.name}</h4><button className="text-xs underline" type="button" onClick={()=>setSelected(null)}>Close</button></div><p className="text-xs text-muted-foreground">{detail.party.description||"Fishing party at "+water.name}</p></div>
      <div><h5 className="mb-2 text-sm font-semibold">Swim map / allocation</h5><div className="grid grid-cols-4 gap-2">{Array.from({length:detail.party.max_swims},(_,i)=>{const label="Peg "+(i+1);const member=detail.members.find(m=>m.peg_label===label);return <div key={label} className="min-w-0 rounded-lg border border-border p-2 text-center"><strong className="text-xs">{i+1}</strong><span className="block truncate text-[10px] text-muted-foreground">{member?.display_name||"Free"}</span></div>})}</div><p className="mt-1 text-[10px] text-muted-foreground">Swim numbers are a party allocation, not an official peg-map overlay.</p></div>
      <div><h5 className="mb-2 text-sm font-semibold">Anglers</h5><div className="grid gap-1">{detail.members.map(m=><div key={m.display_name} className="flex items-center justify-between gap-2 text-sm"><span>{m.display_name}{m.role==="organiser"?" · organiser":""}</span><span className="text-xs text-muted-foreground">{m.peg_label||"No swim assigned"}</span></div>)}</div>
        {detail.isOrganiser&&detail.members.map(m=><form key={m.display_name} className="mt-1 flex gap-2" onSubmit={e=>{e.preventDefault();const fd=new FormData(e.currentTarget);const peg=String(fd.get("peg"));if(peg)void run(()=>assignPartyPeg({data:{partyId:detail.party.id,userId:m.user_id,pegLabel:peg}}),"Swim updated.");}}><span className="flex-1 text-xs">{m.display_name}</span><select className="field max-w-28" name="peg" defaultValue={m.peg_label||""}><option value="">Unassigned</option>{Array.from({length:detail.party.max_swims},(_,i)=><option key={i} value={"Peg "+(i+1)}>Peg {i+1}</option>)}</select><button className="text-xs underline" type="submit">Assign</button></form>)}
      </div>
      {detail.isMember&&!detail.members.find(m=>m.user_id===user?.id)?.checked_in_at?<button className="btn-primary" type="button" disabled={busy} onClick={()=>void gpsCheckIn(detail.party.id)}>Check in at this lake</button>:null}\n      {detail.isMember&&detail.members.find(m=>m.user_id===user?.id)?.checked_in_at?<p className="text-xs text-muted-foreground">✓ GPS check-in confirmed</p>:null}\n      {!detail.isMember?<button className="btn-primary" type="button" disabled={busy} onClick={()=>void run(()=>requestToJoinParty({data:{partyId:detail.party.id,displayName,message:""}}),"Join request sent to the organiser.")}>Request to join</button>:null}
      {detail.isOrganiser&&detail.requests.length?<div><h5 className="mb-2 text-sm font-semibold">Join requests</h5>{detail.requests.map(r=><div key={r.id} className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm"><span>{r.display_name}</span><span className="flex gap-2"><button className="text-xs underline" onClick={()=>void run(()=>decidePartyJoinRequest({data:{requestId:r.id,accept:true}}),"Angler accepted.")}>Accept</button><button className="text-xs underline" onClick={()=>void run(()=>decidePartyJoinRequest({data:{requestId:r.id,accept:false}}),"Request declined.")}>Decline</button></span></div>)}</div>:null}
      <div><h5 className="mb-2 text-sm font-semibold">Catch leaderboard</h5>{detail.catches.length?detail.catches.map((c,i)=><div key={c.id} className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm"><span>{i+1}. {c.display_name} · {c.species}</span><strong>{weightLabel(c.weight_grams)}</strong></div>):<p className="text-xs text-muted-foreground">No catches recorded yet.</p>}</div>
      {detail.isMember?<form className="grid gap-2 rounded-lg border border-border p-2" onSubmit={e=>{e.preventDefault();void run(()=>addPartyCatch({data:{partyId:detail.party.id,displayName,species,weightGrams:weight.trim()?Math.round(Number(weight)*1000):null,photoUrl:photoUrl||undefined}}),"Catch added to the leaderboard.");setSpecies("");setWeight("");setPhotoUrl("");}}><h5 className="text-sm font-semibold">Add a catch</h5><input className="field" value={species} onChange={e=>setSpecies(e.target.value)} placeholder="Species"/><input className="field" type="number" min="0" step="0.01" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="Weight in kg"/><input className="field" type="url" value={photoUrl} onChange={e=>setPhotoUrl(e.target.value)} placeholder="Photo URL (optional)"/><button className="btn-ghost" disabled={busy||!species.trim()} type="submit">Add catch</button></form>:null}
      {detail.isMember?<div><h5 className="mb-2 text-sm font-semibold">Party chat</h5><div className="mb-2 grid max-h-48 gap-2 overflow-y-auto">{detail.messages.slice().reverse().map(m=><div key={m.id} className="rounded-lg bg-muted p-2 text-sm"><strong>{m.display_name}</strong><p>{m.body}</p></div>)}</div><form className="flex gap-2" onSubmit={e=>{e.preventDefault();const body=message.trim();if(!body)return;void run(()=>postPartyMessage({data:{partyId:detail.party.id,displayName,body}}),"Message sent.");setMessage("");}}><input className="field min-w-0 flex-1" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Message the party…"/><button className="btn-ghost" disabled={busy||!message.trim()} type="submit">Send</button></form></div>:null}
    </section>:null}
    <p className="text-[11px] text-muted-foreground">Party data refreshes automatically every 12–20 seconds. Live push notifications and image uploads are not enabled in this first backend release.</p>
  </div>;
}
