export type MessageDrop={id:number;x:number;z:number};
export type MessageClue={id:number;from:string;hint:string;createdAt:number};
export type CollectedMessage={id:number;from:string;body:string;collectedAt:number};
export type MessageHuntSummary={total:number;collected:number;clues:MessageClue[];nearby:MessageDrop[];letters:CollectedMessage[]};

// These are all in the birthday town. A clue names a broad district, never a route.
export const birthdayMessageSpots=[
 {x:0,z:12,hint:'Somewhere near the birthday entrance'},
 {x:0,z:-10,hint:'Around the central garden road'},
 {x:0,z:-20,hint:'Toward movie night'},
 {x:-27,z:10,hint:'Near the food street'},
 {x:-27,z:-12,hint:'Along the market lane'},
 {x:10,z:15,hint:'Toward the toy car garage'},
 {x:20,z:10,hint:'Near the lake road'},
 {x:31,z:10,hint:'By Rainbow Boulevard'},
] as const;
