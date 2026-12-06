export const outfitColors=['#9365ef','#ef4983','#39bdf8','#58cd45','#ff943d','#ffd632'] as const;
export const skinColors=['#f5c9a9','#d99470','#ae6643','#754c3d'] as const;
export const hairColors=['#4f2839','#231d32','#8c5438','#e7bc72'] as const;
export const accessories=['none','cap','crown'] as const;
export type Avatar={outfit:string;skin:string;hair:string;accessory:typeof accessories[number]};
export const defaultAvatar:Avatar={outfit:'#9365ef',skin:'#d99470',hair:'#4f2839',accessory:'none'};
export function validAvatar(value:unknown):Avatar{
 const input=value&&typeof value==='object'?value as Partial<Avatar>:{};
 return {
  outfit:outfitColors.find(color=>color===input.outfit)||defaultAvatar.outfit,
  skin:skinColors.find(color=>color===input.skin)||defaultAvatar.skin,
  hair:hairColors.find(color=>color===input.hair)||defaultAvatar.hair,
  accessory:accessories.find(item=>item===input.accessory)||'none',
 };
}
