import { create } from 'zustand';

export type PartyChatMessage={id:number;visitorId:string;sender:string;body:string;createdAt:number};
type PartyChatState={messages:PartyChatMessage[];setMessages:(messages:PartyChatMessage[])=>void;clear:()=>void};
export const usePartyChat=create<PartyChatState>(set=>({
 messages:[],
 setMessages:incoming=>set(state=>{
  if(!incoming.length||incoming.every(message=>state.messages.some(existing=>existing.id===message.id)))return state;
  const seen=new Map(state.messages.map(message=>[message.id,message]));
  for(const message of incoming)seen.set(message.id,message);
  return {messages:[...seen.values()].sort((a,b)=>a.id-b.id).slice(-80)};
 }),
 clear:()=>set({messages:[]}),
}));
