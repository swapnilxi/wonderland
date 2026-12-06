'use client';
import { useEffect,useState,type FormEvent } from 'react';
import { defaultSettings,validateSettings,type WonderlandSettings } from '../../game/settings';

type OwnerState={storageReady:boolean;initialized:boolean;signedIn:boolean;googleEnabled?:boolean;host?:{id?:number;username:string;slug:string;passcode?:string}|null};
type WishlistItem={id:number;title:string;icon:string;note:string;claimedBy:string;claimedById:string;claimedAt:number};
const wishlistIcons=['🎁','🎂','💐','📚','🎧','🕯️','☕','🧸','💍','🎨','📷','🎮'];
export default function ConfigPage(){
 const [settings,setSettings]=useState<WonderlandSettings>({...defaultSettings});
 const [revision,setRevision]=useState(0);
 const [owner,setOwner]=useState<OwnerState|null>(null);
 const [passcode,setPasscode]=useState('');
 const [copied,setCopied]=useState(false);
 const [authMode,setAuthMode]=useState<'signin'|'signup'>('signin');
 const [signupStyle,setSignupStyle]=useState<WonderlandSettings['worldStyle']>('toy');
 const [username,setUsername]=useState('');
 const [password,setPassword]=useState('');
 const [confirm,setConfirm]=useState('');
 const [setupKey,setSetupKey]=useState('');
 const [busy,setBusy]=useState(false);
 const [worldKey,setWorldKey]=useState('');
 const [worldKeySaved,setWorldKeySaved]=useState(false);
 const [worldKeyBusy,setWorldKeyBusy]=useState(false);
 const [wishlist,setWishlist]=useState<WishlistItem[]>([]);
 const [giftTitle,setGiftTitle]=useState('');
 const [giftIcon,setGiftIcon]=useState('🎁');
 const [giftNote,setGiftNote]=useState('');
 const [giftBusy,setGiftBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  const fragment=new URLSearchParams(location.hash.slice(1));
  setSetupKey(fragment.get('setup')||'');
  const err=new URLSearchParams(location.search).get('error');
  history.replaceState(null,'',location.pathname);
  void load().then(()=>{
   if(err==='google-not-configured'){setFailed(true);setMessage('Google sign-in needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in environment variables.');}
   else if(err==='google-unverified'){setFailed(true);setMessage('Please use a verified Google account.');}
   else if(err){setFailed(true);setMessage('Google sign-in could not be completed. Please retry.');}
  });
 },[]);
 useEffect(()=>{
  if(!owner?.signedIn)return;
  void fetch('/api/worlds/key',{cache:'no-store'}).then(r=>r.json()).then(data=>setWorldKeySaved(!!data.available)).catch(()=>{});
  const slug=owner.host?.slug;
  if(!slug)return;
  let active=true;
  const fetchWishlist=()=>{
   fetch('/api/party/'+encodeURIComponent(slug)+'/wishlist',{cache:'no-store'})
    .then(r=>r.ok?r.json():null)
    .then(data=>{if(active&&data&&Array.isArray(data.items))setWishlist(data.items);})
    .catch(()=>{});
  };
  fetchWishlist();
  const timer=setInterval(fetchWishlist,3000);
  return ()=>{active=false;clearInterval(timer);};
 },[owner?.signedIn,owner?.host?.slug]);
 async function load(){
  setMessage('');setFailed(false);
  try{
   const [stateResponse,settingsResponse]=await Promise.all([fetch('/api/config/session',{cache:'no-store'}),fetch('/api/config',{cache:'no-store'})]);
   if(!stateResponse.ok){const problem=await stateResponse.json().catch(()=>null);throw new Error(problem?.error||'Settings could not be loaded. Please retry.');}
   if(!settingsResponse.ok){const problem=await settingsResponse.json().catch(()=>null);throw new Error(problem?.error||'Settings could not be loaded. Please retry.');}
   const [state,data]=await Promise.all([stateResponse.json(),settingsResponse.json()]);
   setOwner({...state,host:data.host??state.host??null});setSettings(validateSettings(data.settings));setRevision(data.revision);setPasscode(data.host?.passcode??'');setFailed(false);
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:'Unable to load settings.');}
 }
 function update<K extends keyof WonderlandSettings>(key:K,value:WonderlandSettings[K]){setSettings(current=>({...current,[key]:value}));}
 async function signIn(event:FormEvent){
  event.preventDefault();setMessage('');setFailed(false);
  if(authMode==='signup'&&password!==confirm){setFailed(true);setMessage('The passwords must match.');return;}
  setBusy(true);
  try{
   const response=await fetch('/api/config/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:authMode,username,password,setupKey,worldStyle:signupStyle})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Unable to sign in.');
   setUsername('');setPassword('');setConfirm('');setSetupKey('');
   await load();
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:'Unable to sign in.');}
  finally{setBusy(false);}
 }
 async function save(event:FormEvent){
  event.preventDefault();setBusy(true);setMessage('');setFailed(false);
  try{
   const validated=validateSettings(settings);
   const response=await fetch('/api/config',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({settings:validated,passcode,revision})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Unable to save changes.');
   setSettings(data.settings);setRevision(data.revision);setPasscode(data.host?.passcode??passcode);setMessage('Saved for all visitors. Open Wonderland to see your changes.');
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:'Unable to save changes.');}
  finally{setBusy(false);}
 }
 const text=(key:keyof WonderlandSettings,label:string,max=100)=><label>{label}<input value={String(settings[key])} maxLength={max} required onChange={event=>update(key,event.target.value as never)}/></label>;
 return <main className="config-page">
  <header className="config-header"><a href="/">← Wonderland</a><span>Owner settings</span></header>
  <section className="config-shell">
   <div className="config-intro"><p className="eyebrow">A celebration of your own</p><h1>Configure Wonderland</h1><p>Personalize the birthday experience for everyone who visits.</p></div>
   {message&&<div className="config-message" role={failed?'alert':'status'}>{message}{failed&&owner?.signedIn&&<button type="button" onClick={()=>void load()}>Reload saved settings</button>}</div>}
   {!owner?<div className="config-card"><p>Loading settings…</p>{failed&&<button onClick={()=>void load()}>Retry</button>}</div>
   :!owner.storageReady?<div className="config-card"><h2>Shared storage needs a connection</h2><p>Connect the Turso database to this Vercel project to enable shared settings.</p><button onClick={()=>void load()}>Check connection</button></div>
   :!owner.signedIn?<form className="config-card config-login" onSubmit={signIn}>
     <div className="config-tabs" role="tablist" aria-label="Authentication mode" style={{display:'flex',gap:'8px',marginBottom:'12px'}}>
      <button type="button" role="tab" aria-selected={authMode==='signin'} className={authMode==='signin'?'primary':''} onClick={()=>{setAuthMode('signin');setMessage('');setFailed(false);}}>Sign in</button>
      <button type="button" role="tab" aria-selected={authMode==='signup'} className={authMode==='signup'?'primary':''} onClick={()=>{setAuthMode('signup');setMessage('');setFailed(false);}}>Sign up</button>
     </div>
     <h2>{authMode==='signup'?'Create owner account':'Owner sign-in'}</h2>
     {owner.googleEnabled&&<div style={{marginBottom:'14px'}}>
      <a href="/api/auth/google" className="primary" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',textDecoration:'none',padding:'10px 14px',borderRadius:'10px',width:'100%',boxSizing:'border-box'}}>
       <span>Continue with Google</span>
      </a>
      <div style={{textAlign:'center',margin:'10px 0 4px',fontSize:'.85rem',opacity:.65}}>or use username &amp; password</div>
     </div>}
     <label>Username<input type="text" autoComplete="username" maxLength={128} required value={username} onChange={event=>setUsername(event.target.value)}/></label>
     <label>{authMode==='signup'?'Choose a password':'Password'}<input type="password" autoComplete={authMode==='signup'?'new-password':'current-password'} minLength={1} maxLength={128} required value={password} onChange={event=>setPassword(event.target.value)}/></label>
     {authMode==='signup'&&<label>Confirm password<input type="password" autoComplete="new-password" minLength={1} maxLength={128} required value={confirm} onChange={event=>setConfirm(event.target.value)}/></label>}
     {authMode==='signup'&&<label>Starting world style<select value={signupStyle} onChange={event=>setSignupStyle(event.target.value as WonderlandSettings['worldStyle'])}><option value="toy">Toy birthday world</option><option value="christmas">Christmas world</option><option value="cyberpunk">Cyberpunk world</option></select></label>}
     <button className="primary" disabled={busy}>{busy?'Please wait…':authMode==='signup'?'Sign up':'Sign in'}</button>
   </form>:<form onSubmit={save} className="config-form">
    {owner.host&&<fieldset className="config-card"><legend>Your party invite link</legend>
     <p style={{margin:'0 0 8px'}}>Signed in as <strong>{owner.host.username}</strong>. Share this link so guests can join your personalized world together:</p>
     <div style={{display:'flex',gap:'8px',flexWrap:'wrap',alignItems:'center'}}>
      <input type="text" readOnly value={(typeof window!=='undefined'?window.location.origin:'')+'/'+(settings.worldStyle==='toy'?'birthday':settings.worldStyle)+'?party='+owner.host.slug} onFocus={e=>e.target.select()} style={{flex:'1 1 240px'}}/>
      <button type="button" className="primary" onClick={()=>{
       const url=(typeof window!=='undefined'?window.location.origin:'')+'/'+(settings.worldStyle==='toy'?'birthday':settings.worldStyle)+'?party='+owner.host!.slug;
       void navigator.clipboard?.writeText(url).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2500);});
      }}>{copied?'Copied!':'Copy invite link'}</button>
      <a href={'/'+(settings.worldStyle==='toy'?'birthday':settings.worldStyle)+'?party='+owner.host.slug}>Open party →</a>
     </div>
     <label style={{marginTop:'12px',display:'block'}}>Party passcode (protects your invite link)<input type="text" maxLength={64} placeholder="Leave blank for open party, or set a passcode" value={passcode} onChange={event=>setPasscode(event.target.value)}/></label>
    </fieldset>}
    {owner.host&&<fieldset className="config-card"><legend>Wishlist Center · Live ({wishlist.filter(i=>i.claimedBy).length}/{wishlist.length} chosen)</legend>
     <p className="config-help">Add gifts you would love. Friends in your party can pick a gift, and you will see their choices update live here.</p>
     <div style={{display:'flex',flexWrap:'wrap',gap:'6px',margin:'8px 0'}}>
      {wishlistIcons.map(icon=><button key={icon} type="button" onClick={()=>setGiftIcon(icon)} style={{fontSize:'1.2rem',padding:'4px 8px',borderRadius:'8px',border:giftIcon===icon?'2px solid #87254d':'1px solid rgba(0,0,0,.15)',background:giftIcon===icon?'rgba(135,37,77,.12)':'transparent',cursor:'pointer'}} aria-label={'Choose icon '+icon}>{icon}</button>)}
     </div>
     <div style={{display:'flex',flexWrap:'wrap',gap:'8px',marginBottom:'12px'}}>
      <input type="text" maxLength={80} placeholder="Gift name (e.g. Polaroid Camera)" value={giftTitle} onChange={e=>setGiftTitle(e.target.value)} style={{flex:'2 1 180px'}}/>
      <input type="text" maxLength={160} placeholder="Note or link (optional)" value={giftNote} onChange={e=>setGiftNote(e.target.value)} style={{flex:'2 1 180px'}}/>
      <button type="button" className="primary" disabled={giftBusy||!giftTitle.trim()} onClick={async()=>{
       setGiftBusy(true);setMessage('');setFailed(false);
       try{
        const res=await fetch('/api/party/'+encodeURIComponent(owner.host!.slug)+'/wishlist',{
         method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:giftTitle,icon:giftIcon,note:giftNote}),
        });
        const data=await res.json();
        if(!res.ok)throw new Error(data.error||'Could not add gift.');
        setWishlist(data.items);setGiftTitle('');setGiftNote('');
       }catch(err){setFailed(true);setMessage(err instanceof Error?err.message:'Could not add gift.');}
       finally{setGiftBusy(false);}
      }}>{giftBusy?'Adding…':'Add gift'}</button>
     </div>
     {wishlist.length===0?<p className="config-help">No gifts added yet.</p>:<div style={{display:'grid',gap:'8px'}}>
      {wishlist.map(item=><div key={item.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'10px',padding:'8px 10px',borderRadius:'10px',background:'rgba(255,255,255,.6)',border:'1px solid rgba(135,37,77,.15)'}}>
       <div style={{display:'flex',alignItems:'center',gap:'8px',minWidth:0}}>
        <span style={{fontSize:'1.35rem'}}>{item.icon}</span>
        <div>
         <strong>{item.title}</strong>
         {item.note&&<div style={{fontSize:'.85rem',opacity:.8}}>{item.note}</div>}
         <div style={{fontSize:'.82rem',color:item.claimedBy?'#157347':'#6c757d',fontWeight:600}}>{item.claimedBy?`Chosen by ${item.claimedBy}`:'Available'}</div>
        </div>
       </div>
       <button type="button" onClick={async()=>{
        const res=await fetch('/api/party/'+encodeURIComponent(owner.host!.slug)+'/wishlist',{
         method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item.id}),
        });
        const data=await res.json().catch(()=>null);
        if(res.ok&&data?.items)setWishlist(data.items);
       }}>Remove</button>
      </div>)}
     </div>}
    </fieldset>}
    <fieldset className="config-card"><legend>Birthday & invitation</legend>
     <div className="config-grid">{text('name','Birthday person’s name',40)}{text('event','Event name',80)}{text('date','Date shown on ticket',60)}{text('time','Time shown on ticket',60)}</div>
     {text('welcomeMessage','Ticket welcome line',100)}
     <label>Finale message<textarea value={settings.finaleMessage} maxLength={180} required onChange={event=>update('finaleMessage',event.target.value)}/></label>
    </fieldset>
    <fieldset className="config-card"><legend>World style</legend><label>Starting world for your invite link<select value={settings.worldStyle} onChange={event=>update('worldStyle',event.target.value as WonderlandSettings['worldStyle'])}><option value="toy">Toy birthday world</option><option value="christmas">Christmas world</option><option value="cyberpunk">Cyberpunk world</option></select></label><p className="config-help">Every guest can still open the birthday, park, Christmas, and cyberpunk worlds from the Explore Worlds gate.</p></fieldset>
    <fieldset className="config-card"><legend>Music & graphics</legend>
     <label className="config-toggle"><input type="checkbox" checked={settings.musicEnabled} onChange={event=>update('musicEnabled',event.target.checked)}/>Start music after opening the envelope</label>
     <label>Default music volume · {Math.round(settings.musicVolume*100)}%<input type="range" min="0" max="1" step=".05" value={settings.musicVolume} onChange={event=>update('musicVolume',+event.target.value)}/></label>
     <label>Default graphics<select value={settings.graphics} onChange={event=>update('graphics',event.target.value as WonderlandSettings['graphics'])}><option value="auto">Automatic for the device</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
     <p className="config-help">Visitors can still mute music and adjust their own controls while playing.</p>
    </fieldset>
    <fieldset className="config-card"><legend>Day & night</legend><div className="config-grid">
     <label>Day duration in seconds<input type="number" min="30" max="3600" required value={settings.daySeconds} onChange={event=>update('daySeconds',+event.target.value)}/></label>
     <label>Night duration in seconds<input type="number" min="30" max="3600" required value={settings.nightSeconds} onChange={event=>update('nightSeconds',+event.target.value)}/></label>
    </div></fieldset>
    <fieldset className="config-card"><legend>Cinema</legend>
     {text('movieTitle','Movie title',100)}{text('movieUrl','MP4 URL or local path',2048)}
     <p className="config-help">Use an H.264 MP4. External videos must allow cross-origin playback. Names inside a video belong to that video and are independent of the birthday name setting.</p>
    </fieldset>
    <fieldset className="config-card"><legend>Explore worlds · AI</legend>
     <p className="config-help">Guests can explore code-made worlds without a key. Add an OpenAI API key to let them describe AI-assisted worlds. The key is encrypted on the server and never shown to guests.</p>
     <label>OpenAI API key<input type="password" autoComplete="off" value={worldKey} onChange={event=>setWorldKey(event.target.value)} placeholder={worldKeySaved?'Key saved · enter a new key to replace it':'sk-…'}/></label>
     <div className="config-footer"><button type="button" className="primary" disabled={worldKeyBusy||!worldKey.trim()} onClick={async()=>{
      setWorldKeyBusy(true);setMessage('');setFailed(false);
      try{
       const response=await fetch('/api/worlds/key',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:worldKey})});
       const data=await response.json();
       if(!response.ok)throw new Error(data.error||'The API key could not be saved.');
       setWorldKey('');setWorldKeySaved(true);setMessage('Explore Worlds API key saved.');
      }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:'The API key could not be saved.');}
      finally{setWorldKeyBusy(false);}
     }}>{worldKeyBusy?'Saving…':'Save API key'}</button>
     {worldKeySaved&&<button type="button" disabled={worldKeyBusy} onClick={async()=>{
      setWorldKeyBusy(true);setMessage('');setFailed(false);
      try{
       const response=await fetch('/api/worlds/key',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:''})});
       if(!response.ok)throw new Error('The API key could not be removed.');
       setWorldKey('');setWorldKeySaved(false);setMessage('Explore Worlds API key removed.');
      }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:'The API key could not be removed.');}
      finally{setWorldKeyBusy(false);}
     }}>Remove saved key</button>}
     <span className="config-help">{worldKeySaved?'A key is saved for this party.':'No host key is saved.'}</span></div>
    </fieldset>
    <div className="config-footer">
     <button className="primary" disabled={busy}>{busy?'Saving…':'Save for all visitors'}</button>
     <a href={owner.host?'/?party='+owner.host.slug:'/'}>Open Wonderland</a>
     <button type="button" disabled={busy} onClick={async()=>{
       const response=await fetch('/api/config/session',{method:'DELETE'});
       if(response.ok){setOwner({...owner,signedIn:false});setMessage('Signed out.');}
       else {setFailed(true);setMessage('Sign-out could not be completed.');}
     }}>Sign out</button>
    </div>
   </form>}
  </section>
 </main>;
}
