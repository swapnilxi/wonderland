import { useEffect, useRef, type PointerEvent, type MouseEvent, type WheelEvent } from 'react';
import { input, viewZoom, useGame } from '../../game/state';

type Point = {x:number; y:number};
const canLook = () => {
  const game = useGame.getState();
  return !game.panel && (!game.activity || game.driving || game.chairs);
};

export function useWorldGestures() {
  const contacts = useRef(new Map<number,Point>());
  const gesture = useRef({span:0, travel:0, dragged:false, suppress:false});
  const reset = () => {
    contacts.current.clear();
    gesture.current.suppress = true;
  };
  useEffect(() => {
    window.addEventListener('blur',reset);
    const unsubscribe = useGame.subscribe((now,before)=>{
      if(now.activity!==before.activity || now.panel!==before.panel || now.trip!==before.trip) reset();
    });
    return () => {window.removeEventListener('blur',reset); unsubscribe();};
  },[]);
  const span = () => {
    const [a,b] = contacts.current.values();
    return a && b ? Math.hypot(a.x-b.x,a.y-b.y) : 0;
  };
  const finish = (event:PointerEvent<HTMLDivElement>, cancelled:boolean) => {
    if(!contacts.current.delete(event.pointerId))return;
    gesture.current.suppress ||= cancelled || gesture.current.dragged;
    gesture.current.span = span();
  };
  const zoom = (element:HTMLElement,delta:number) => {
    viewZoom.adjust(delta);
    element.dataset.zoom = viewZoom.factor.toFixed(3);
  };

  return {
    onPointerDown(event:PointerEvent<HTMLDivElement>) {
      if(!canLook() || (event.pointerType==='mouse' && event.button!==0))return;
      if(!contacts.current.size) Object.assign(gesture.current,{span:0,travel:0,dragged:false,suppress:false});
      contacts.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(contacts.current.size>1) {
        gesture.current.dragged=true;
        gesture.current.span=span();
      }
    },
    onPointerMove(event:PointerEvent<HTMLDivElement>) {
      const point=contacts.current.get(event.pointerId);
      if(!point || !canLook())return;
      const dx=event.clientX-point.x, dy=event.clientY-point.y;
      point.x=event.clientX;
      point.y=event.clientY;
      const current=gesture.current;
      if(contacts.current.size>1){
        const next=span();
        if(current.span>8 && next>8)zoom(event.currentTarget, Math.log(current.span/next));
        current.span=next;
      }else{
        current.travel+=Math.hypot(dx,dy);
        current.dragged ||= current.travel>=5;
        if(current.dragged){
          input.dx+=dx;
          input.dy+=dy;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      }
    },
    onPointerUp:(event:PointerEvent<HTMLDivElement>)=>finish(event,false),
    onPointerCancel:(event:PointerEvent<HTMLDivElement>)=>finish(event,true),
    onLostPointerCapture:(event:PointerEvent<HTMLDivElement>)=>{
      // Touch browsers may transfer their implicit capture from the canvas to its parent.
      if(event.target===event.currentTarget)finish(event,true);
    },
    onPointerLeave(event:PointerEvent<HTMLDivElement>){
      if(event.pointerType==='mouse'&&!event.currentTarget.hasPointerCapture(event.pointerId))finish(event,true);
    },
    onClickCapture(event:MouseEvent<HTMLDivElement>){
      if(!canLook() || gesture.current.suppress || gesture.current.dragged){
        event.stopPropagation();
        event.preventDefault();
      }
    },
    onWheel(event:WheelEvent<HTMLDivElement>){
      if(canLook())zoom(event.currentTarget,Math.max(-.25,Math.min(.25,event.deltaY*.0018)));
    },
  };
}
