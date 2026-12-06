'use client';

import { useCallback,useEffect,useState } from 'react';
import type { MessageHuntSummary } from '../../game/birthday-messages';
import { getVisitorId,useMultiplayer } from '../../game/multiplayer';
import { liveView,useGame } from '../../game/state';
import { Sheet } from './game-ui';

type Guest={visitorId:string;name:string;role?:string;gems?:number;letters?:number};
const empty:MessageHuntSummary={total:0,collected:0,clues:[],nearby:[],letters:[]};

export function BirthdayParty(){
 const slug=useMultiplayer(s=>s.partySlug);
 const role=useMultiplayer(s=>s.role);
 const guestName=useMultiplayer(s=>s.guestName);
 const panel=useGame(s=>s.panel);
 const [hunt,setHunt]=useState<MessageHuntSummary>(empty);
 const [active,setActive]=useState<Guest[]>([]);
 const [removed,setRemoved]=useState<Guest[]>([]);
 const [body,setBody]=useState('');
 const [author,setAuthor]=useState('');
 const [anonymous,setAnonymous]=useState(false);
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [ownCount,setOwnCount]=useState(0);
 const close=()=>useGame.setState({panel:''});
 const open=(value:string)=>{setNotice('');useGame.setState({panel:value});};
 const api='/api/party/'+encodeURIComponent(slug);
 const refreshHunt=useCallback(async()=>{
  if(!slug||role!=='host')return;
  try{
   const response=await fetch(api+'/messages?x='+liveView.x+'&z='+liveView.z,{cache:'no-store'});
   if(response.ok)setHunt(await response.json());
  }catch{}
 },[api,role,slug]);
 const refreshGuests=useCallback(async()=>{
  if(!slug)return;
  try{
   const response=await fetch(api+'/guests',{cache:'no-store'});
   if(response.ok){const data=await response.json();setActive(data.active||[]);setRemoved(data.removed||[]);}
  }catch{}
 },[api,slug]);
 useEffect(()=>{
  if(role!=='host')return;
  void refreshHunt();
  const timer=setInterval(()=>void refreshHunt(),2500);
  return()=>clearInterval(timer);
 },[role,refreshHunt]);
 useEffect(()=>{
  if(panel!=='guests')return;
  void refreshGuests();
  const timer=setInterval(()=>void refreshGuests(),4000);
  return()=>clearInterval(timer);
 },[panel,refreshGuests]);
 if(!slug)return null;
 const submit=async()=>{
  setBusy(true);setNotice('');
  try{
   const response=await fetch(api+'/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId:getVisitorId(),body,author:author.trim()||guestName.trim(),anonymous})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Could not hide your message.');
   setBody('');setOwnCount(n=>n+1);setNotice(data.message);
  }catch(error){setNotice(error instanceof Error?error.message:'Could not hide your message.');}
  finally{setBusy(false);}
 };
 const collect=async(id:number)=>{
  setBusy(true);setNotice('');
  try{
   const response=await fetch(api+'/messages',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,x:liveView.x,z:liveView.z})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Move closer to the message.');
   await refreshHunt();open('messages');setNotice('You found a hidden message!');
  }catch(error){setNotice(error instanceof Error?error.message:'Could not collect the message.');}
  finally{setBusy(false);}
 };
 const manage=async(guest:Guest,action:'remove'|'readmit')=>{
  setBusy(true);setNotice('');
  try{
   const response=await fetch(api+'/guests',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId:guest.visitorId,action})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Could not update guest.');
   await refreshGuests();setNotice(action==='remove'?guest.name+' was removed.':guest.name+' can return.');
  }catch(error){setNotice(error instanceof Error?error.message:'Could not update guest.');}
  finally{setBusy(false);}
 };
 const canShow=!panel;
 return <>
  {canShow&&<div className="birthday-party-actions">
   <button type="button" onClick={()=>open('messages')}>{role==='host'?`✉ Messages ${hunt.collected}/${hunt.total}`:'✉ Leave a message'}</button>
   <button type="button" onClick={()=>open('guests')}>Guests</button>
  </div>}
  {role==='host'&&canShow&&hunt.nearby.length>0&&<button className="birthday-find" type="button" disabled={busy} onClick={()=>void collect(hunt.nearby[0].id)}>✦ Collect hidden message</button>}
  {panel==='messages'&&<Sheet title={role==='host'?'Hidden birthday messages':'Leave a birthday message'} close={close} kind="birthday-messages">
   {role==='host'?<div className="birthday-party-sheet">
    <p className="birthday-party-lede">Collected {hunt.collected} of {hunt.total} messages. Walk through the birthday world to find the rest. A collect button appears when you are close.</p>
    {notice&&<p className="birthday-party-notice" role="status">{notice}</p>}
    <h3>Clues to find</h3>
    {hunt.clues.length?<ul>{hunt.clues.map(item=><li key={item.id}><strong>{item.from}</strong><span>{item.hint}</span></li>)}</ul>:<p>No hidden messages waiting right now.</p>}
    <h3>Collected messages</h3>
    {hunt.letters.length?<ul>{hunt.letters.map(item=><li key={item.id}><strong>{item.from}</strong><span>{item.body}</span></li>)}</ul>:<p>Messages you find will appear here.</p>}
   </div>:<form className="birthday-party-sheet" onSubmit={event=>{event.preventDefault();void submit();}}>
    <p className="birthday-party-lede">Hide a note at a surprise spot in the birthday world. The host will get a clue and find it while exploring.</p>
    <label className="birthday-party-check"><input type="checkbox" checked={anonymous} onChange={event=>setAnonymous(event.target.checked)}/> Leave anonymously</label>
    {!anonymous&&<label>Your name<input value={author} onChange={event=>setAuthor(event.target.value)} placeholder={guestName||'Your name'} maxLength={30} required={!guestName.trim()}/></label>}
    <label>Your message<textarea value={body} onChange={event=>setBody(event.target.value)} maxLength={300} required rows={4} placeholder="Write a note for the host…"/></label>
    <small>{body.length}/300 · Up to three notes per guest</small>
    <button className="primary" disabled={busy||ownCount>=3}>{busy?'Hiding…':'Hide message'}</button>
    {notice&&<p className="birthday-party-notice" role="status">{notice}</p>}
   </form>}
  </Sheet>}
  {panel==='guests'&&<Sheet title={role==='host'?'Manage guests':'Party guests'} close={close} kind="birthday-guests">
   <div className="birthday-party-sheet">
    <p className="birthday-party-lede">{active.length} {active.length===1?'person':'people'} online.{role==='host'?' Remove a guest session or let them return.':''}</p>
    {notice&&<p className="birthday-party-notice" role="status">{notice}</p>}
    <h3>Online</h3>
    {active.length?<ul>{active.map(guest=><li key={guest.visitorId}>
      <div>
       <strong>{guest.name}{guest.role==='host'?' (Host)':''}</strong>
       <div style={{fontSize:'.85rem',opacity:.85}}>💎 {guest.gems??0} gems · 🔤 {guest.letters??0} letters</div>
      </div>
      {role==='host'&&guest.role!=='host'&&<button type="button" disabled={busy} onClick={()=>void manage(guest,'remove')}>Remove</button>}
     </li>)}</ul>:<p>No one online.</p>}
    {role==='host'&&<>
     <h3>Removed sessions</h3>
     {removed.length?<ul>{removed.map(guest=><li key={guest.visitorId}><strong>{guest.name}</strong><button type="button" disabled={busy} onClick={()=>void manage(guest,'readmit')}>Readmit</button></li>)}</ul>:<p>No removed guests.</p>}
    </>}
   </div>
  </Sheet>}
 </>;
}
