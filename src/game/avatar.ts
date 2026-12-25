export const outfitColors=['#9365ef','#ef4983','#39bdf8','#58cd45','#ff943d','#ffd632','#c82333','#1e6f5c','#f4f1ea','#2d3b59','#6d28d9','#0f766e','#be123c','#7c4a32','#64748b','#f472b6'] as const;
export const skinColors=['#f5c9a9','#d99470','#ae6643','#754c3d','#e8eef5','#fde2c8','#5c3828'] as const;
export const hairColors=['#4f2839','#231d32','#8c5438','#e7bc72','#f5f5f7','#9e2a2b','#f472b6','#38bdf8','#c084fc','#c2592c'] as const;
export const accessories=['none','cap','crown'] as const;

export const hairStyleIds=['classic','bob','spiky','ponytail','pigtails','curly','braids','side-part'] as const;
export type HairStyleId=typeof hairStyleIds[number];

export const expressionIds=['happy','wink','grin','sleepy','surprised','blush'] as const;
export type ExpressionId=typeof expressionIds[number];

export const capeIds=['none','winter-cloak','santa-cape','angel-wings','frost-wings'] as const;
export type CapeId=typeof capeIds[number];

export const auraIds=['none','snowflakes','stars','aurora','hearts'] as const;
export type AuraId=typeof auraIds[number];

export const characterPresetIds=[
 'explorer','santa','mrs-claus','elf','snowman','reindeer','robo-cat','sunny-kid','ribbon-pal','cheeky-kid','sinchinu','mizuka','lantern-keeper','northern-postie',
 'conductor','knight','astronaut','ninja','wizard','robot-hero',
] as const;
export type CharacterPresetId=typeof characterPresetIds[number];

export const hatIds=['none','santa','beanie','elf','antlers','earmuffs','top-hat','cap','crown'] as const;
export type HatId=typeof hatIds[number];

export const outfitStyleIds=['classic','sweater','jacket','santa-suit','elf-coat'] as const;
export type OutfitStyleId=typeof outfitStyleIds[number];

export const scarfIds=['none','red','gold','teal','peppermint','pink','aurora'] as const;
export type ScarfId=typeof scarfIds[number];

export const gloveIds=['none','red','cream','mint','navy'] as const;
export type GloveId=typeof gloveIds[number];

export const backpackIds=['none','gift-sack','candy-pack','star-pack','lantern-pack'] as const;
export type BackpackId=typeof backpackIds[number];

export const bootIds=['default','snow-red','leather','frost','gold'] as const;
export type BootId=typeof bootIds[number];

export const glassesIds=['none','round','gold','sunglasses','ski'] as const;
export type GlassesId=typeof glassesIds[number];

export const handheldIds=['none','lantern','candy-cane','gift-box','cocoa','bell','snowball'] as const;
export type HandheldId=typeof handheldIds[number];

export type CharacterEmote='none'|'wave'|'dance'|'jump'|'cheer'|'sit'|'sip'|'laugh'|'kneel'|'sing';

export type Avatar={
 outfit:string;
 skin:string;
 hair:string;
 accessory:typeof accessories[number];
 preset?:CharacterPresetId;
 hat?:HatId;
 outfitStyle?:OutfitStyleId;
 scarf?:ScarfId;
 gloves?:GloveId;
 backpack?:BackpackId;
 boots?:BootId;
 glasses?:GlassesId;
 handheld?:HandheldId;
 hairStyle?:HairStyleId;
 expression?:ExpressionId;
 cape?:CapeId;
 aura?:AuraId;
};
export type ResolvedAvatar=Required<Avatar>;

export type CharacterPreset={
 id:CharacterPresetId;
 name:string;
 tagline:string;
 icon:string;
 category:'festive'|'wonderland'|'original';
 defaults:Avatar;
 /** Optional modular asset URL slot for dropping in future GLB/custom character models. */
 assetUrl?:string;
};

export const characterPresets:CharacterPreset[]=[
 {
  id:'explorer',name:'Star Explorer',tagline:'Classic Wonderland traveler',icon:'✨',category:'wonderland',
  defaults:{outfit:'#9365ef',skin:'#d99470',hair:'#4f2839',accessory:'none',preset:'explorer',hat:'beanie',outfitStyle:'jacket',scarf:'gold',gloves:'cream',backpack:'star-pack',boots:'leather',glasses:'none',handheld:'lantern'},
 },
 {
  id:'santa',name:'Santa Claus',tagline:'Keeper of gifts & winter cheer',icon:'🎅',category:'festive',
  defaults:{outfit:'#c82333',skin:'#f5c9a9',hair:'#f5f5f7',accessory:'none',preset:'santa',hat:'santa',outfitStyle:'santa-suit',scarf:'none',gloves:'cream',backpack:'gift-sack',boots:'leather',glasses:'round',handheld:'bell'},
 },
 {
  id:'mrs-claus',name:'Mrs. Claus',tagline:'Master baker of gingerbread lane',icon:'🤶',category:'festive',
  defaults:{outfit:'#9e2a2b',skin:'#f5c9a9',hair:'#f5f5f7',accessory:'none',preset:'mrs-claus',hat:'earmuffs',outfitStyle:'sweater',scarf:'gold',gloves:'cream',backpack:'candy-pack',boots:'snow-red',glasses:'gold',handheld:'cocoa'},
 },
 {
  id:'elf',name:'Jingle Elf',tagline:'Speedy toymaker from the workshop',icon:'🧝',category:'festive',
  defaults:{outfit:'#1e6f5c',skin:'#f5c9a9',hair:'#8c5438',accessory:'none',preset:'elf',hat:'elf',outfitStyle:'elf-coat',scarf:'peppermint',gloves:'red',backpack:'gift-sack',boots:'snow-red',glasses:'none',handheld:'candy-cane'},
 },
 {
  id:'snowman',name:'Frosty Pal',tagline:'Cozy snow friend with carrot nose',icon:'☃️',category:'festive',
  defaults:{outfit:'#f4f1ea',skin:'#e8eef5',hair:'#f5f5f7',accessory:'none',preset:'snowman',hat:'top-hat',outfitStyle:'classic',scarf:'red',gloves:'red',backpack:'none',boots:'default',glasses:'none',handheld:'gift-box'},
 },
 {
  id:'reindeer',name:'Dasher Pal',tagline:'Glowing-nosed forest guide',icon:'🦌',category:'festive',
  defaults:{outfit:'#8c5438',skin:'#ae6643',hair:'#4f2839',accessory:'none',preset:'reindeer',hat:'antlers',outfitStyle:'sweater',scarf:'gold',gloves:'cream',backpack:'lantern-pack',boots:'leather',glasses:'none',handheld:'bell'},
 },
 {
  id:'robo-cat',name:'Blue Robo-Cat',tagline:'Original snowy gadget friend',icon:'🤖',category:'original',
  defaults:{outfit:'#39bdf8',skin:'#39bdf8',hair:'#39bdf8',accessory:'none',preset:'robo-cat',hat:'none',outfitStyle:'classic',scarf:'red',gloves:'cream',backpack:'star-pack',boots:'frost',glasses:'none',handheld:'gift-box'},
 },
 {
  id:'sunny-kid',name:'Sunny Kid',tagline:'Original bright winter dreamer',icon:'🧣',category:'original',
  defaults:{outfit:'#ffd632',skin:'#f5c9a9',hair:'#231d32',accessory:'none',preset:'sunny-kid',hat:'beanie',outfitStyle:'sweater',scarf:'teal',gloves:'navy',backpack:'candy-pack',boots:'leather',glasses:'round',handheld:'cocoa'},
 },
 {
  id:'ribbon-pal',name:'Ribbon Friend',tagline:'Original sweet village caroler',icon:'🎀',category:'original',
  defaults:{outfit:'#ef4983',skin:'#f5c9a9',hair:'#4f2839',accessory:'none',preset:'ribbon-pal',hat:'earmuffs',outfitStyle:'jacket',scarf:'pink',gloves:'cream',backpack:'lantern-pack',boots:'frost',glasses:'none',handheld:'candy-cane'},
 },
 {
  id:'cheeky-kid',name:'Cheeky Kid',tagline:'Playful red-tee cartoon kid with bold brows',icon:'😄',category:'original',
  defaults:{outfit:'#c82333',skin:'#f5c9a9',hair:'#231d32',accessory:'none',preset:'cheeky-kid',hat:'none',outfitStyle:'classic',scarf:'none',gloves:'none',backpack:'none',boots:'gold',glasses:'none',handheld:'none'},
 },
 {
  id:'sinchinu',name:'sinChinu',tagline:'Mischievous oversized-head kid · Classic & Santa outfits!',icon:'😝',category:'original',
  defaults:{outfit:'#c82333',skin:'#f5c9a9',hair:'#231d32',accessory:'none',preset:'sinchinu',hat:'none',outfitStyle:'classic',scarf:'none',gloves:'none',backpack:'none',boots:'default',glasses:'none',handheld:'none',hairStyle:'classic',expression:'happy',cape:'none',aura:'none'},
 },
 {
  id:'mizuka',name:'Mizuka',tagline:'Sweet original friend in pink collared sweater & pigtails',icon:'🌸',category:'original',
  defaults:{outfit:'#ef4983',skin:'#fde2c8',hair:'#231d32',accessory:'none',preset:'mizuka',hat:'none',outfitStyle:'sweater',scarf:'none',gloves:'none',backpack:'none',boots:'leather',glasses:'none',handheld:'none',hairStyle:'pigtails',expression:'happy',cape:'none',aura:'none'},
 },
 {
  id:'lantern-keeper',name:'Lantern Keeper',tagline:'Tends the trails after dark',icon:'🕯️',category:'original',
  defaults:{outfit:'#2d3b59',skin:'#754c3d',hair:'#231d32',accessory:'none',preset:'lantern-keeper',hat:'earmuffs',outfitStyle:'jacket',scarf:'gold',gloves:'cream',backpack:'lantern-pack',boots:'leather',glasses:'gold',handheld:'lantern'},
 },
 {
  id:'northern-postie',name:'Northern Postie',tagline:'Delivers letters across the snow',icon:'✉️',category:'original',
  defaults:{outfit:'#1e6f5c',skin:'#d99470',hair:'#8c5438',accessory:'none',preset:'northern-postie',hat:'beanie',outfitStyle:'jacket',scarf:'teal',gloves:'mint',backpack:'gift-sack',boots:'frost',glasses:'round',handheld:'gift-box'},
 },
 {
  id:'conductor',name:'Train Conductor',tagline:'Captain of the midnight express',icon:'🚂',category:'original',
  defaults:{outfit:'#2d3b59',skin:'#f5c9a9',hair:'#231d32',accessory:'none',preset:'conductor',hat:'cap',outfitStyle:'jacket',scarf:'gold',gloves:'cream',backpack:'lantern-pack',boots:'leather',glasses:'round',handheld:'lantern'},
 },
 {
  id:'knight',name:'Star Knight',tagline:'Frost-armored monster conqueror',icon:'⚔️',category:'original',
  defaults:{outfit:'#39bdf8',skin:'#f5c9a9',hair:'#e7bc72',accessory:'none',preset:'knight',hat:'crown',outfitStyle:'jacket',scarf:'gold',gloves:'navy',backpack:'star-pack',boots:'frost',glasses:'none',handheld:'bell'},
 },
 {
  id:'astronaut',name:'Aurora Pilot',tagline:'Explorer of the liminal sky',icon:'🧑‍🚀',category:'original',
  defaults:{outfit:'#f4f1ea',skin:'#d99470',hair:'#4f2839',accessory:'none',preset:'astronaut',hat:'none',outfitStyle:'jacket',scarf:'none',gloves:'navy',backpack:'star-pack',boots:'frost',glasses:'ski',handheld:'lantern'},
 },
 {
  id:'ninja',name:'Frost Ninja',tagline:'Swift shadows across the rails',icon:'🥷',category:'original',
  defaults:{outfit:'#2d3b59',skin:'#d99470',hair:'#231d32',accessory:'none',preset:'ninja',hat:'none',outfitStyle:'classic',scarf:'teal',gloves:'navy',backpack:'none',boots:'default',glasses:'sunglasses',handheld:'snowball'},
 },
 {
  id:'wizard',name:'Winter Wizard',tagline:'Blasts shadows with starlight',icon:'🧙',category:'original',
  defaults:{outfit:'#9365ef',skin:'#f5c9a9',hair:'#f5f5f7',accessory:'none',preset:'wizard',hat:'elf',outfitStyle:'elf-coat',scarf:'gold',gloves:'cream',backpack:'lantern-pack',boots:'gold',glasses:'gold',handheld:'lantern'},
 },
 {
  id:'robot-hero',name:'Gear Bot',tagline:'Retro brass & mint helper bot',icon:'🦾',category:'original',
  defaults:{outfit:'#58cd45',skin:'#e8eef5',hair:'#231d32',accessory:'none',preset:'robot-hero',hat:'none',outfitStyle:'classic',scarf:'gold',gloves:'navy',backpack:'lantern-pack',boots:'gold',glasses:'ski',handheld:'gift-box'},
 },
];

export const defaultAvatar:Avatar={
 outfit:'#9365ef',skin:'#d99470',hair:'#4f2839',accessory:'none',
 preset:'explorer',hat:'santa',outfitStyle:'sweater',scarf:'red',
 gloves:'cream',backpack:'none',boots:'default',glasses:'none',handheld:'none',
 hairStyle:'classic',expression:'happy',cape:'none',aura:'none',
};

export const scarfColorMap:Record<ScarfId,string>={none:'transparent',red:'#d62839',gold:'#f4c95d',teal:'#2a9d8f',peppermint:'#e63946',pink:'#ff75a0',aurora:'#9fd9d4'};
export const gloveColorMap:Record<GloveId,string>={none:'transparent',red:'#c82333',cream:'#f7efe2',mint:'#5cc9a7',navy:'#2b3a67'};
export const bootColorMap:Record<BootId,string>={default:'#513969','snow-red':'#b52332',leather:'#5c3d2e',frost:'#74c0dc',gold:'#d9a441'};

export const hatLabels:Record<HatId,string>={none:'None',santa:'Santa Hat',beanie:'Pom Beanie',elf:'Elf Cap',antlers:'Antlers',earmuffs:'Earmuffs','top-hat':'Top Hat',cap:'Cap',crown:'Crown'};
export const outfitStyleLabels:Record<OutfitStyleId,string>={classic:'Classic',sweater:'Knit Sweater',jacket:'Winter Jacket','santa-suit':'Santa Coat','elf-coat':'Elf Tunic'};
export const scarfLabels:Record<ScarfId,string>={none:'None',red:'Cranberry',gold:'Starlight Gold',teal:'Pine Teal',peppermint:'Peppermint',pink:'Rose',aurora:'Aurora Weave'};
export const gloveLabels:Record<GloveId,string>={none:'None',red:'Red Mittens',cream:'Cream Wool',mint:'Mint Mittens',navy:'Midnight'};
export const backpackLabels:Record<BackpackId,string>={none:'None','gift-sack':'Gift Sack','candy-pack':'Candy Pack','star-pack':'Star Pack','lantern-pack':'Lantern Pack'};
export const bootLabels:Record<BootId,string>={default:'Classic','snow-red':'Holiday Red',leather:'Snow Boots',frost:'Ice Skates',gold:'Golden'};
export const glassesLabels:Record<GlassesId,string>={none:'None',round:'Round Specs',gold:'Gold Frames',sunglasses:'Shades',ski:'Ski Goggles'};
export const handheldLabels:Record<HandheldId,string>={none:'None',lantern:'Lantern','candy-cane':'Candy Cane','gift-box':'Gift Box',cocoa:'Hot Cocoa',bell:'Jingle Bell',snowball:'Snowball'};
export const hairStyleLabels:Record<HairStyleId,string>={classic:'Classic',bob:'Cozy Bob',spiky:'Spiky',ponytail:'Ponytail',pigtails:'Twin Pigtails',curly:'Curly Puff',braids:'Twin Braids','side-part':'Side Part'};
export const expressionLabels:Record<ExpressionId,string>={happy:'Happy',wink:'Wink',grin:'Big Grin',sleepy:'Cozy Sleepy',surprised:'Surprised',blush:'Rosy Blush'};
export const capeLabels:Record<CapeId,string>={none:'None','winter-cloak':'Winter Cloak','santa-cape':'Santa Cape','angel-wings':'Angel Wings','frost-wings':'Frost Wings'};
export const auraLabels:Record<AuraId,string>={none:'None',snowflakes:'Snowflakes',stars:'Gold Stars',aurora:'Aurora Halo',hearts:'Hearts'};

const pick=<T extends string>(list:readonly T[],value:unknown,fallback:T):T=>
 list.find(item=>item===value)??fallback;

export function validAvatar(value:unknown):Avatar{
 const input=value&&typeof value==='object'?value as Partial<Avatar>:{};
 const legacyAccessory=accessories.find(item=>item===input.accessory)||'none';
 const out:Avatar={
  outfit:outfitColors.find(color=>color===input.outfit)||characterPresets.find(p=>p.id===input.preset&&p.defaults.outfit===input.outfit)?.defaults.outfit||defaultAvatar.outfit,
  skin:skinColors.find(color=>color===input.skin)||defaultAvatar.skin,
  hair:hairColors.find(color=>color===input.hair)||defaultAvatar.hair,
  accessory:legacyAccessory,
 };
 if(input.preset)out.preset=pick(characterPresetIds,input.preset,'explorer');
 if(input.hat)out.hat=pick(hatIds,input.hat,legacyAccessory==='cap'?'cap':legacyAccessory==='crown'?'crown':'none');
 if(input.outfitStyle)out.outfitStyle=pick(outfitStyleIds,input.outfitStyle,'classic');
 if(input.scarf)out.scarf=pick(scarfIds,input.scarf,'none');
 if(input.gloves)out.gloves=pick(gloveIds,input.gloves,'none');
 if(input.backpack)out.backpack=pick(backpackIds,input.backpack,'none');
 if(input.boots)out.boots=pick(bootIds,input.boots,'default');
 if(input.glasses)out.glasses=pick(glassesIds,input.glasses,'none');
 if(input.handheld)out.handheld=pick(handheldIds,input.handheld,'none');
 if(input.hairStyle)out.hairStyle=pick(hairStyleIds,input.hairStyle,'classic');
 if(input.expression)out.expression=pick(expressionIds,input.expression,'happy');
 if(input.cape)out.cape=pick(capeIds,input.cape,'none');
 if(input.aura)out.aura=pick(auraIds,input.aura,'none');
 return out;
}

export function resolveAvatar(avatar:Avatar):Required<Avatar>{
 const legacyHat:HatId=avatar.accessory==='cap'?'cap':avatar.accessory==='crown'?'crown':'none';
 return {
  outfit:avatar.outfit||defaultAvatar.outfit,
  skin:avatar.skin||defaultAvatar.skin,
  hair:avatar.hair||defaultAvatar.hair,
  accessory:avatar.accessory||'none',
  preset:avatar.preset||'explorer',
  hat:avatar.hat??legacyHat,
  outfitStyle:avatar.outfitStyle||'sweater',
  scarf:avatar.scarf||'none',
  gloves:avatar.gloves||'none',
  backpack:avatar.backpack||'none',
  boots:avatar.boots||'default',
  glasses:avatar.glasses||'none',
  handheld:avatar.handheld||'none',
  hairStyle:avatar.hairStyle||'classic',
  expression:avatar.expression||'happy',
  cape:avatar.cape||'none',
  aura:avatar.aura||'none',
 };
}

export function randomizeAvatar(current?:Avatar):Avatar{
 const r=<T,>(arr:readonly T[])=>arr[Math.floor(Math.random()*arr.length)];
 const preset=r(characterPresets);
 const hat=r(hatIds);
 return {
  ...preset.defaults,
  outfit:r(outfitColors),
  skin:current?.skin??r(skinColors),
  hair:r(hairColors),
  hat,
  accessory:hat==='cap'?'cap':hat==='crown'?'crown':'none',
  outfitStyle:r(outfitStyleIds),
  scarf:r(scarfIds),
  gloves:r(gloveIds),
  backpack:r(backpackIds),
  boots:r(bootIds),
  glasses:r(glassesIds),
  handheld:r(handheldIds),
  hairStyle:r(hairStyleIds),
  expression:r(expressionIds),
  cape:r(capeIds),
  aura:r(auraIds),
 };
}

const SLOTS_KEY='wonderlaand-avatar-slots-v1';
export function loadAvatarSlots():(Avatar|null)[]{
 if(typeof window==='undefined')return [null,null,null];
 try{
  const raw=JSON.parse(localStorage.getItem(SLOTS_KEY)||'[]');
  return [0,1,2].map(i=>raw[i]?validAvatar(raw[i]):null);
 }catch{return [null,null,null];}
}
export function saveAvatarSlot(index:number,avatar:Avatar){
 if(typeof window==='undefined')return;
 try{
  const next=loadAvatarSlots();
  next[index]=avatar;
  localStorage.setItem(SLOTS_KEY,JSON.stringify(next));
 }catch{}
}

export function loadSavedAvatar():Avatar{
 if(typeof window==='undefined')return defaultAvatar;
 try{
  const raw=localStorage.getItem('wonderlaand-avatar');
  if(!raw)return defaultAvatar;
  return validAvatar(JSON.parse(raw));
 }catch{
  return defaultAvatar;
 }
}

export function saveAvatar(avatar:Avatar){
 if(typeof window==='undefined')return;
 try{localStorage.setItem('wonderlaand-avatar',JSON.stringify(avatar));}catch{}
}

export function avatarLoadoutLabel(avatar:Avatar){
 return characterPresets.find(preset=>preset.id===avatar.preset)?.name??'Explorer outfit';
}
