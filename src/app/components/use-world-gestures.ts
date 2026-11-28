import { useRef,type PointerEvent,type MouseEvent,type WheelEvent } from 'react';
import { input,viewZoom,useGame } from '../../game/state';

type Contact={x:number;y:number};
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
  const finish=(event:PointerEvent<HTMLDivElement>)=>{
    if(!contacts.current.delete(event.pointerId))return;
    const current=gesture.current;
    if(current.pinch||current.travel>6)current.suppress=performance.now()+340;
    current.pinch=spread();
    current.travel=contacts.current.size?7:0;
  };
  return {
    onPointerDown(event:PointerEvent<HTMLDivElement>){
      if((event.pointerType==='mouse'&&event.button!==0)||!canLook())return;
      if(!contacts.current.size)Object.assign(gesture.current,{travel:0,pinch:0,suppress:0});
      contacts.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(contacts.current.size>=2){
        gesture.current.pinch=spread();
        gesture.current.travel=7;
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
        if(current.pinch>10&&next>10)viewZoom.adjust(Math.log(current.pinch/next));
        current.pinch=next;
      }else{
        const gain=event.pointerType==='touch'?1.45:1;
        current.travel+=Math.hypot(dx,dy);
        if(current.travel>6){input.dx+=dx*gain;input.dy+=dy*gain;}
      }
      if(current.travel>6&&!event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.setPointerCapture(event.pointerId);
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
      }
    },
    onWheel(event:WheelEvent<HTMLDivElement>){
      if(canLook())viewZoom.adjust(Math.max(-.24,Math.min(.24,event.deltaY* .0017)));
    },
  };
}
