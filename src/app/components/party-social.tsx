'use client';

import { useCallback,useEffect,useRef,useState,type CSSProperties } from 'react';
import { accessories,defaultAvatar,hairColors,outfitColors,skinColors,type Avatar } from '../../game/avatar';
import { getVisitorId,useMultiplayer } from '../../game/multiplayer';
import { usePartyChat } from '../../game/party-chat';
import { useGame } from '../../game/state';
import { Icon,Sheet } from './game-ui';

function ChoiceRow({label,colors,value,onChange}:{label:string;colors:readonly string[];value:string;onChange:(value:string)=>void}){
 return <div className="avatar-choice"><strong>{label}</strong><div>{colors.map(color=><button key={color} type="button" className="avatar-swatch" style={{background:color}} aria-label={label+' '+color} aria-pressed={value===color} onClick={()=>onChange(color)}/>)}</div></div>;
}

export function PartySocial(){
 const slug=useMultiplayer(s=>s.partySlug);
 const role=useMultiplayer(s=>s.role);
 const name=useMultiplayer(s=>s.guestName);
 const hostName=useMultiplayer(s=>s.hostUsername);
 const avatar=useMultiplayer(s=>s.avatar);
 const panel=useGame(s=>s.panel);
 const players=useMultiplayer(s=>s.players);
 const messages=usePartyChat(s=>s.messages);
 const [draft,setDraft]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [readId,setReadId]=useState(0);
 const [connected,setConnected]=useState(false);
 const chatList=useRef<HTMLDivElement>(null);
 const api='/api/party/'+encodeURIComponent(slug)+'/chat';
 const myId=getVisitorId();
 const fetchMessages=useCallback(async()=>{
  if(!slug)return;
  const last=usePartyChat.getState().messages.at(-1)?.id||0;
  try{
   const response=await fetch(api+'?visitorId='+encodeURIComponent(getVisitorId())+'&after='+last,{cache:'no-store'});
   if(!response.ok)return;
   const data=await response.json();
   setConnected(true);
   if(Array.isArray(data.messages))usePartyChat.getState().setMessages(data.messages);
  }catch{}
 },[api,slug]);
 useEffect(()=>{
  if(!slug)return;
  usePartyChat.getState().clear();
  setConnected(false);
  try{setReadId(Number(sessionStorage.getItem('wonderlaand-chat-read-'+slug)||0));}catch{}
  void fetchMessages();
  const timer=setInterval(()=>void fetchMessages(),2400);
  return()=>clearInterval(timer);
 },[slug,fetchMessages]);
 useEffect(()=>{
  if(panel!=='party-chat')return;
  const latest=messages.at(-1)?.id||0;
  setReadId(latest);
  try{sessionStorage.setItem('wonderlaand-chat-read-'+slug,String(latest));}catch{}
 },[panel,messages,slug]);
 useEffect(()=>{
  if(panel==='party-chat'&&chatList.current)chatList.current.scrollTop=chatList.current.scrollHeight;
 },[panel,messages]);
 if(!slug)return null;
 const updateAvatar=(change:Partial<Avatar>)=>{
  const next={...avatar,...change};
  useMultiplayer.getState().setAvatar(next);
  try{localStorage.setItem('wonderlaand-avatar',JSON.stringify(next));}catch{}
 };
 const send=async()=>{
  if(!draft.trim()||busy)return;
  setBusy(true);setError('');
  try{
   const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId:myId,body:draft})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Message could not be sent.');
   setDraft('');usePartyChat.getState().setMessages([data.message]);
  }catch(cause){setError(cause instanceof Error?cause.message:'Message could not be sent.');}
  finally{setBusy(false);}
 };
 const unread=messages.filter(message=>message.id>readId&&message.visitorId!==myId).length;
 const close=()=>useGame.setState({panel:''});
 return <>
  {!panel&&<div className="party-social-actions">
   <button type="button" aria-label={'Open chat inbox'+(unread?' ('+unread+' unread)':'')} title="Chat inbox" onClick={()=>useGame.setState({panel:'party-chat'})}><Icon name="inbox"/>{unread>0&&<span className="party-unread">{unread>9?'9+':unread}</span>}</button>
   <button type="button" aria-label="Customize avatar" title="Customize avatar" onClick={()=>useGame.setState({panel:'avatar'})}><Icon name="avatar"/></button>
  </div>}
  {panel==='party-chat'&&<Sheet title="Party chat" close={close} kind="party-chat">
   <div className="party-chat-sheet">
    <p>Messages appear over nearby players. The inbox keeps recent party chat for everyone.</p>
    <div ref={chatList} className="party-chat-list" role="log" aria-live="polite">
     {messages.length?messages.map(message=><div key={message.id} className="party-chat-line" data-mine={message.visitorId===myId||undefined}><strong>{message.visitorId===myId?'You':message.sender}</strong><span>{message.body}</span><time>{new Date(message.createdAt).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</time></div>):<p>{connected?'No messages yet. Say hello!':'Connecting to party chat…'}</p>}
    </div>
    <form className="party-chat-compose" onSubmit={event=>{event.preventDefault();void send();}}><input aria-label="Chat message" placeholder="Say hello…" value={draft} maxLength={160} onChange={event=>setDraft(event.target.value)}/><button type="submit" disabled={busy||!draft.trim()}>Send</button></form>
    {error&&<p role="alert" className="party-chat-error">{error}</p>}
   </div>
  </Sheet>}
  {panel==='avatar'&&<Sheet title="Your avatar" close={close} kind="avatar">
   <div className="avatar-sheet">
    <div className="avatar-preview" aria-label="Avatar preview" style={{'--outfit':avatar.outfit,'--skin':avatar.skin,'--hair':avatar.hair} as CSSProperties}><span className="avatar-preview-head">{avatar.accessory==='crown'?'♛':avatar.accessory==='cap'?'▰':''}</span><span className="avatar-preview-body"/></div>
    <p>Choose a look. Others in the party will see changes right away.</p>
    {role==='guest'&&<label className="avatar-name">Your name<input value={name} maxLength={30} placeholder="Guest" onChange={event=>{const value=event.target.value;useMultiplayer.getState().setGuestName(value);try{localStorage.setItem('wonderlaand-guest-name',value);}catch{}}}/></label>}
    {role==='host'&&<p className="avatar-name">Playing as {hostName} (Host)</p>}
    <ChoiceRow label="Outfit" colors={outfitColors} value={avatar.outfit} onChange={outfit=>updateAvatar({outfit})}/>
    <ChoiceRow label="Skin" colors={skinColors} value={avatar.skin} onChange={skin=>updateAvatar({skin})}/>
    <ChoiceRow label="Hair" colors={hairColors} value={avatar.hair} onChange={hair=>updateAvatar({hair})}/>
    <div className="avatar-choice"><strong>Accessory</strong><div>{accessories.map(item=><button key={item} type="button" className="avatar-accessory" aria-pressed={avatar.accessory===item} onClick={()=>updateAvatar({accessory:item})}>{item==='none'?'None':item==='cap'?'Cap':'Crown'}</button>)}</div></div>
    <button type="button" className="avatar-reset" onClick={()=>updateAvatar(defaultAvatar)}>Reset look</button>
    <small>{players.length} people online</small>
   </div>
  </Sheet>}
 </>;
}
