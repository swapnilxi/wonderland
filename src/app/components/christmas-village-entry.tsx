'use client';

import dynamic from 'next/dynamic';
import {useEffect,useRef,useState} from 'react';

const Village=dynamic(()=>import('./christmas-village-world').then(module=>module.ChristmasVillageExperience),{
 ssr:false,
 loading:()=> <div className="cv-entry-loading" role="status">Opening Christmas Village…</div>,
});

export function ChristmasVillageEntry({description}:{description:string}){
 const [ready,setReady]=useState(false);
 const [entered,setEntered]=useState(false);
 const [checked,setChecked]=useState(false);
 const [unsupported,setUnsupported]=useState(false);
 const [copied,setCopied]=useState(false);
 const shareField=useRef<HTMLInputElement>(null);
 useEffect(()=>setReady(true),[]);

 const enter=()=>{
  if(!checked){
   let webgl:WebGL2RenderingContext|null=null;
   try{webgl=document.createElement('canvas').getContext('webgl2');}catch{}
   if(!webgl){setUnsupported(true);return;}
   webgl.getExtension('WEBGL_lose_context')?.loseContext();
   setChecked(true);
  }
  setEntered(true);
 };
 const copy=async()=>{
  try{await navigator.clipboard.writeText(location.origin+location.pathname);setCopied(true);}
  catch{
   const field=shareField.current;
   if(field){field.hidden=false;field.value=location.origin+location.pathname;field.focus();field.select();}
  }
 };

 return entered?<Village onExit={()=>setEntered(false)}/>:<main id="main" className="cv-entry">
  <nav aria-label="Wonderland worlds" className="cv-entry-nav">
   <a href="/explore">Explore worlds</a>
   <a href="/birthday">Birthday</a>
   <a href="/park">Park</a>
   <a href="/cyberpunk">Cyberpunk</a>
  </nav>
  <section className="cv-entry-card" aria-labelledby="christmas-title">
   <p className="cv-entry-brand">Wonderland</p>
   <h1 id="christmas-title">Christmas Village</h1>
   <p>{description}</p>
   <div className="cv-entry-actions">
    <button className="cv-entry-primary" type="button" disabled={!ready} onClick={enter}>Enter this world</button>
    <button type="button" onClick={()=>void copy()}>{copied?'Link copied':'Copy link'}</button>
   </div>
   <input ref={shareField} hidden readOnly aria-label="World link"/>
   {unsupported&&<p role="status">The 3D village needs WebGL 2. You can still enjoy this view of the plaza.</p>}
   <small>Free to play · Keyboard, mouse, or touch</small>
  </section>
 </main>;
}
