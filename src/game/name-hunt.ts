import { birthday } from './config';
export const letterGardens = [[3,14],[-8,19],[-25,18],[-30,-27],[7,-43],[29,25],[43,18],[72,20],[88,-18],[73,-43],[43,-43],[30,-17]];
const shopOrder=[0,5,3,4,6,11,1,9,7,12,10,2,8];
const rideOrder=['wheel','coaster','carousel','cups'];
export function nameLetters(){
 return Array.from(birthday.name.trim().normalize('NFC')).filter(letter=>/[\p{L}\p{N}]/u.test(letter)).map((letter,index)=>{
  const source=index%3===0?'world':index%3===1?'shop':'ride';
  const slot=Math.floor(index/3),[gx,z]=letterGardens[slot%letterGardens.length];
  const x=gx+Math.floor(slot/letterGardens.length)*.9;
  return {id:'letter-'+index,letter:letter.toLocaleUpperCase(),index,source,x,z,shop:shopOrder[slot%shopOrder.length],ride:rideOrder[slot%rideOrder.length]};
 });
}
