export type WorldPoint={x:number;z:number};

export type WorldInteraction=WorldPoint & {
 id:string;
 label:string;
 icon:string;
 reach:number;
 key?:string;
 secondary?:{label:string;action:()=>void};
};

export function nearestInteraction<T extends WorldInteraction>(items:readonly T[],x:number,z:number):T|null{
 let nearest:T|null=null;
 let distance=Infinity;
 for(const item of items){
  const d=Math.hypot(item.x-x,item.z-z);
  if(d<=item.reach&&d<distance){nearest=item;distance=d;}
 }
 return nearest;
}

export type WorldEventWindow={start:number;duration:number;period:number};

export function worldEventProgress(elapsed:number,event:WorldEventWindow):number|null{
 if(elapsed<event.start)return null;
 const phase=(elapsed-event.start)%event.period;
 return phase<event.duration?phase/event.duration:null;
}

export function addUnique(items:string[],id:string){
 return items.includes(id)?items:[...items,id];
}
