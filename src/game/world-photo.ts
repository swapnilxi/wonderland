export type PhotoFilter='none'|'warm'|'frost'|'starlight';
export type PhotoFrame='none'|'postcard'|'snow';
export type PhotoSettings={
 filter:PhotoFilter;
 frame:PhotoFrame;
 exposure:number;
 focus:number;
 zoom:number;
 orbit:number;
};

export const defaultPhotoSettings:PhotoSettings={filter:'none',frame:'none',exposure:1,focus:0,zoom:8.5,orbit:0};

export const photoFilters:Record<PhotoFilter,string>={
 none:'',
 warm:'sepia(.23) saturate(1.16)',
 frost:'hue-rotate(12deg) saturate(.9)',
 starlight:'contrast(1.12) saturate(1.14)',
};

export function photoFilterCss(settings:PhotoSettings){
 return [photoFilters[settings.filter],`brightness(${settings.exposure})`].filter(Boolean).join(' ');
}

export async function downloadWorldPhoto(source:HTMLCanvasElement,settings:PhotoSettings,title:string){
 const image=document.createElement('canvas');
 image.width=source.width;image.height=source.height;
 const ctx=image.getContext('2d');
 if(!ctx)throw new Error('Canvas capture unavailable');
 const {width,height}=image;
 const unit=Math.min(width,height)/720;
 ctx.filter=photoFilterCss(settings);
 ctx.drawImage(source,0,0);
 ctx.filter='none';
 if(settings.frame!=='none'){
  ctx.strokeStyle=settings.frame==='postcard'?'#ede1c4':'#dceefa';
  ctx.lineWidth=14*unit;
  ctx.strokeRect(18*unit,18*unit,width-36*unit,height-36*unit);
  ctx.lineWidth=2*unit;
  ctx.strokeRect(31*unit,31*unit,width-62*unit,height-62*unit);
  ctx.textAlign='center';
  ctx.textBaseline='bottom';
  ctx.font=`italic ${35*unit}px Georgia`;
  ctx.fillStyle=ctx.strokeStyle;
  ctx.shadowColor='#11192e';
  ctx.shadowBlur=7*unit;
  ctx.fillText(settings.frame==='postcard'?title:'❄',width*.5,height-44*unit);
 }
 const blob=await new Promise<Blob>((resolve,reject)=>image.toBlob(result=>result?resolve(result):reject(new Error('Canvas capture unavailable')),'image/png'));
 const url=URL.createObjectURL(blob);
 const link=document.createElement('a');
 link.href=url;link.download=`${title.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${Date.now()}.png`;
 link.click();
 window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
