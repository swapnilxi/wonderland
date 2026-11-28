import { useRef,type PointerEvent,type MouseEvent,type WheelEvent } from 'react';
import { input,viewZoom,useGame } from '../../game/state';

type Contact={x:number;y:number;startX:number;startY:number;startTime:number};
export function useWorldGestures(){
  const contacts=useRef(new Map<number,Contact>());
  const gesture=useRef({pinch:0,travel:0,suppress:0});
  const canLook=()=>{
    const state=useGame.getState();
    return !state.show&&!state.surprise&&!state.giftView&&!state.panel&&!state.watching&&!state.ride;
  };
  const spread=()=>{
    const [a,b]=contacts.current.values();
    return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;
  };
  const triggerSkyTap=(clientY:number)=>{
    if(!canLook())return;
    const h=typeof window!=='undefined'?window.innerHeight:600;
    if(clientY<=Math.max(120,h*0.38)){
      const state=useGame.getState();
      if(!state.show&&!state.surprise&&!state.giftView&&!state.panel&&!state.watching&&!state.ride){
        state.startShow();
      }
    }
  };
  const finish=(event:PointerEvent<HTMLDivElement>)=>{
    const c=contacts.current.get(event.pointerId);
    if(!contacts.current.delete(event.pointerId))return;
    const current=gesture.current;
    const dur=c?performance.now()-c.startTime:0;
    const isCleanTap=current.travel<8&&dur<400&&current.pinch<8;
    if(current.pinch>10||(current.travel>12&&dur>130))current.suppress=performance.now()+260;
    current.pinch=spread();
    current.travel=contacts.current.size?8:0;
    if(isCleanTap)triggerSkyTap(event.clientY);
  };
  return {
    onPointerDown(event:PointerEvent<HTMLDivElement>){
      if((event.pointerType==='mouse'&&event.button!==0)||!canLook())return;
      if(!contacts.current.size)Object.assign(gesture.current,{travel:0,pinch:0,suppress:0});
      contacts.current.set(event.pointerId,{
        x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,startTime:performance.now()
      });
      if(contacts.current.size>=2){
        gesture.current.pinch=spread();
        gesture.current.travel=8;
      }
    },
    onPointerMove(event:PointerEvent<HTMLDivElement>){
      const point=contacts.current.get(event.pointerId);
      if(!point)return;
      if(!canLook()){contacts.current.clear();return;}
      const dx=event.clientX-point.x,dy=event.clientY-point.y;
      point.x=event.clientX;
      point.y=event.clientY;
      const current=gesture.current;
      if(contacts.current.size>1){
        const next=spread();
        if(current.pinch>10&&next>10){
          const ratio=current.pinch/next;
          if(Math.abs(ratio-1)>0.005){
            viewZoom.adjust(Math.log(ratio)*1.35);
          }
        }
        current.pinch=next;
      }else{
        const gain=event.pointerType==='touch'?1.12:1.0;
        current.travel+=Math.hypot(dx,dy);
        if(current.travel>2){
          input.dx+=dx*gain;
          input.dy+=dy*gain;
          if(!event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.setPointerCapture(event.pointerId);
        }
      }
    },
    onPointerUp:finish,
    onPointerCancel:finish,
    onLostPointerCapture:finish,
    onPointerLeave(event:PointerEvent<HTMLDivElement>){
      if(!event.currentTarget.hasPointerCapture(event.pointerId))finish(event);
    },
    onClickCapture(event:MouseEvent<HTMLDivElement>){
      if(performance.now()<gesture.current.suppress||contacts.current.size>1){
        event.stopPropagation();
        event.preventDefault();
        return;
      }
      triggerSkyTap(event.clientY);
    },
    onWheel(event:WheelEvent<HTMLDivElement>){
      if(canLook())viewZoom.adjust(Math.max(-.25,Math.min(.25,event.deltaY*.0018)));
    },
  };
}
