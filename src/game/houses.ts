export type HouseKind =
  | 'sweet'
  | 'icecream'
  | 'popcorn'
  | 'bakery'
  | 'gift'
  | 'flower'
  | 'toy'
  | 'balloon'
  | 'candy'
  | 'craft'
  | 'cafe'
  | 'music'
  | 'photo';

export type HouseOffer = {
  id: string;
  label: string;
  emoji: string;
  message: string;
  effect?: 'confetti' | 'heart' | 'spark';
  chime?: 'discover' | 'celebrate' | 'toast';
  reward?: 'decorate-car' | 'candles';
};

export type HouseDef = {
  index: number;
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  kind: HouseKind;
  wallColor: string;
  accentColor: string;
  floorColor: string;
  shopkeeperName: string;
  shopkeeperColor: string;
  shopkeeperSkin: string;
  offers: HouseOffer[];
};

export const houses: HouseDef[] = [
  {
    index: 0,
    id: 'sweet-shop',
    name: 'Sweet Shop',
    shortName: 'Sweet Shop',
    tagline: 'Sugar swirls, rainbow drops & party treats',
    kind: 'sweet',
    wallColor: '#ffe7f2',
    accentColor: '#ff73bb',
    floorColor: '#f7d5b2',
    shopkeeperName: 'Mimi',
    shopkeeperColor: '#ff73bb',
    shopkeeperSkin: '#e6a682',
    offers: [
      { id: 'rainbow-swirl', label: 'Rainbow Lollipop', emoji: '🍭', message: 'Picked up a giant Rainbow Lollipop!', effect: 'confetti', chime: 'discover' },
      { id: 'candy-jar', label: 'Starlight Drops', emoji: '🍬', message: 'Tasted fizzing Starlight Drops!', effect: 'spark', chime: 'celebrate' },
      { id: 'party-fudge', label: 'Berry Fudge Box', emoji: '🍓', message: 'Packed a Berry Fudge Box for the party!', effect: 'heart', chime: 'toast' },
    ],
  },
  {
    index: 1,
    id: 'ice-cream',
    name: 'Ice Cream Parlor',
    shortName: 'Ice Cream',
    tagline: 'Chilled scoops, waffle cones & sprinkles',
    kind: 'icecream',
    wallColor: '#e9f9ff',
    accentColor: '#39bdf8',
    floorColor: '#f2e2c8',
    shopkeeperName: 'Pip',
    shopkeeperColor: '#39bdf8',
    shopkeeperSkin: '#d9956e',
    offers: [
      { id: 'triple-cone', label: 'Triple Scoop Cone', emoji: '🍦', message: 'Scooped a strawberry-vanilla-mint cone!', effect: 'spark', chime: 'discover' },
      { id: 'birthday-sundae', label: 'Birthday Sundae', emoji: '🍨', message: 'Topped a Birthday Sundae with gold sprinkles!', effect: 'confetti', chime: 'celebrate' },
      { id: 'berry-float', label: 'Sparkle Float', emoji: '🥤', message: 'Sipped a fizzy Berry Ice Cream Float!', effect: 'heart', chime: 'toast' },
    ],
  },
  {
    index: 2,
    id: 'popcorn-stand',
    name: 'Popcorn House',
    shortName: 'Popcorn',
    tagline: 'Warm buttered kernels & caramel crunch',
    kind: 'popcorn',
    wallColor: '#fff5dc',
    accentColor: '#ff6f59',
    floorColor: '#e9c496',
    shopkeeperName: 'Koko',
    shopkeeperColor: '#ff943d',
    shopkeeperSkin: '#8e4b38',
    offers: [
      { id: 'caramel-bucket', label: 'Caramel Bucket', emoji: '🍿', message: 'Grabbed a warm Caramel Popcorn bucket!', effect: 'spark', chime: 'discover' },
      { id: 'rainbow-pop', label: 'Confetti Popcorn', emoji: '🌈', message: 'Popped a batch of sweet Confetti Popcorn!', effect: 'confetti', chime: 'celebrate' },
      { id: 'movie-combo', label: 'Cinema Treat Pack', emoji: '🎬', message: 'Ready for the Outdoor Cinema with snacks!', effect: 'heart', chime: 'toast' },
    ],
  },
  {
    index: 3,
    id: 'birthday-bakery',
    name: 'Birthday Bakery',
    shortName: 'Bakery',
    tagline: 'Freshly frosted cakes, cupcakes & warm croissants',
    kind: 'bakery',
    wallColor: '#fff0e6',
    accentColor: '#ff85a1',
    floorColor: '#e8c19a',
    shopkeeperName: 'Chef Coco',
    shopkeeperColor: '#ff85a1',
    shopkeeperSkin: '#c9825c',
    offers: [
      { id: 'frost-cupcake', label: 'Strawberry Cupcake', emoji: '🧁', message: 'Frosted a Strawberry Cupcake with heart sprinkles!', effect: 'heart', chime: 'discover' },
      { id: 'mini-cake', label: 'Decorate Mini Cake', emoji: '🎂', message: 'Decorated a mini Birthday Cake for {{name}}!', effect: 'confetti', chime: 'celebrate' },
      { id: 'warm-pastry', label: 'Honey Croissant', emoji: '🥐', message: 'Enjoyed a warm golden Honey Croissant!', effect: 'spark', chime: 'toast' },
    ],
  },
  {
    index: 4,
    id: 'gift-shop',
    name: 'Gift Shop',
    shortName: 'Gift Shop',
    tagline: 'Wrapped surprises, ribbons & birthday keepsakes',
    kind: 'gift',
    wallColor: '#f5ebff',
    accentColor: '#9365ef',
    floorColor: '#ebd4b5',
    shopkeeperName: 'Ria',
    shopkeeperColor: '#9365ef',
    shopkeeperSkin: '#e09d78',
    offers: [
      { id: 'wrap-gift', label: 'Wrap Mystery Box', emoji: '🎁', message: 'Wrapped a shimmering Mystery Gift Box!', effect: 'confetti', chime: 'celebrate' },
      { id: 'plush-bear', label: 'Cuddly Plushie', emoji: '🧸', message: 'Picked out a soft Birthday Plushie!', effect: 'heart', chime: 'discover' },
      { id: 'car-ribbon', label: 'Car Party Ribbon', emoji: '🎀', message: 'Added party balloons & ribbons for your toy car!', effect: 'spark', chime: 'toast', reward: 'decorate-car' },
    ],
  },
  {
    index: 5,
    id: 'flower-shop',
    name: 'Flower Shop',
    shortName: 'Flower Shop',
    tagline: 'Fresh blooms, petals & fairy wreaths',
    kind: 'flower',
    wallColor: '#ebfff1',
    accentColor: '#39b96a',
    floorColor: '#dfbe99',
    shopkeeperName: 'Flora',
    shopkeeperColor: '#39b96a',
    shopkeeperSkin: '#d48d68',
    offers: [
      { id: 'rose-bouquet', label: 'Birthday Bouquet', emoji: '💐', message: 'Tied a bright Birthday Bouquet!', effect: 'heart', chime: 'discover' },
      { id: 'flower-crown', label: 'Petal Crown', emoji: '🌸', message: 'Wove a delicate Fairy Petal Crown!', effect: 'confetti', chime: 'celebrate' },
      { id: 'sunflower', label: 'Sunny Pot', emoji: '🌻', message: 'Watered a cheerful dancing Sunflower!', effect: 'spark', chime: 'toast' },
    ],
  },
  {
    index: 6,
    id: 'toy-depot',
    name: 'Toy Depot',
    shortName: 'Toy Depot',
    tagline: 'Wind-up trains, star wands & wooden blocks',
    kind: 'toy',
    wallColor: '#fff8e0',
    accentColor: '#ff9f43',
    floorColor: '#e4c298',
    shopkeeperName: 'Toby',
    shopkeeperColor: '#2fb8e8',
    shopkeeperSkin: '#b46f4e',
    offers: [
      { id: 'star-wand', label: 'Sparkle Star Wand', emoji: '🪄', message: 'Waved a glowing Sparkle Star Wand!', effect: 'spark', chime: 'celebrate' },
      { id: 'toy-train', label: 'Wind-Up Train', emoji: '🚂', message: 'Wound up the tiny Wonderland Express!', effect: 'confetti', chime: 'discover' },
      { id: 'party-kite', label: 'Rainbow Kite', emoji: '🪁', message: 'Picked a colorful Rainbow Kite!', effect: 'heart', chime: 'toast' },
    ],
  },
  {
    index: 7,
    id: 'balloon-studio',
    name: 'Balloon Studio',
    shortName: 'Balloons',
    tagline: 'Floating hearts, helium stars & confetti pops',
    kind: 'balloon',
    wallColor: '#ffeef6',
    accentColor: '#ff5d8f',
    floorColor: '#ecd2b3',
    shopkeeperName: 'Bibi',
    shopkeeperColor: '#ff5d8f',
    shopkeeperSkin: '#e7ab88',
    offers: [
      { id: 'heart-balloon', label: 'Heart Balloon', emoji: '🎈', message: 'Inflated a floating Heart Balloon!', effect: 'heart', chime: 'discover' },
      { id: 'car-balloons', label: 'Decorate My Car', emoji: '🚗', message: 'Tied party balloons onto your toy car!', effect: 'confetti', chime: 'celebrate', reward: 'decorate-car' },
      { id: 'confetti-pop', label: 'Confetti Popper', emoji: '🎉', message: 'Popped a giant Birthday Confetti Cannon!', effect: 'confetti', chime: 'toast' },
    ],
  },
  {
    index: 8,
    id: 'candy-drivethru',
    name: 'Candy Drive-Thru',
    shortName: 'Candy Shop',
    tagline: 'Cotton candy clouds, truffles & fizzy soda',
    kind: 'candy',
    wallColor: '#f0f8ff',
    accentColor: '#6c63ff',
    floorColor: '#e8cba8',
    shopkeeperName: 'Zoe',
    shopkeeperColor: '#6c63ff',
    shopkeeperSkin: '#9f5940',
    offers: [
      { id: 'cotton-candy', label: 'Cotton Candy Cloud', emoji: '☁️', message: 'Spun a fluffy pink Cotton Candy cloud!', effect: 'heart', chime: 'discover' },
      { id: 'choco-truffle', label: 'Choco Truffles', emoji: '🍫', message: 'Sampled handmade Chocolate Truffles!', effect: 'spark', chime: 'toast' },
      { id: 'fizz-soda', label: 'Rainbow Soda', emoji: '🧃', message: 'Mixed a sparkling Rainbow Party Soda!', effect: 'confetti', chime: 'celebrate' },
    ],
  },
  {
    index: 9,
    id: 'paint-studio',
    name: 'Craft & Paint Studio',
    shortName: 'Craft Studio',
    tagline: 'Party masks, golden crowns & watercolor cards',
    kind: 'craft',
    wallColor: '#fff5eb',
    accentColor: '#ff7b54',
    floorColor: '#e2c09a',
    shopkeeperName: 'Artie',
    shopkeeperColor: '#ff7b54',
    shopkeeperSkin: '#c9805b',
    offers: [
      { id: 'gold-crown', label: 'Craft Paper Crown', emoji: '👑', message: 'Crafted a glittering Golden Birthday Crown!', effect: 'spark', chime: 'celebrate' },
      { id: 'party-mask', label: 'Paint Party Mask', emoji: '🎭', message: 'Painted a colorful Masquerade Mask!', effect: 'confetti', chime: 'discover' },
      { id: 'wish-card', label: 'Paint Wish Card', emoji: '🎨', message: 'Painted a handmade Birthday Card for {{name}}!', effect: 'heart', chime: 'toast' },
    ],
  },
  {
    index: 10,
    id: 'windmill-cafe',
    name: 'Windmill Café',
    shortName: 'Café',
    tagline: 'Cozy hot cocoa, berry tarts & warm music',
    kind: 'cafe',
    wallColor: '#fff4e4',
    accentColor: '#c96f4b',
    floorColor: '#dcb58c',
    shopkeeperName: 'Milo',
    shopkeeperColor: '#c96f4b',
    shopkeeperSkin: '#854736',
    offers: [
      { id: 'hot-cocoa', label: 'Marshmallow Cocoa', emoji: '☕', message: 'Warmed up with Marshmallow Hot Cocoa!', effect: 'heart', chime: 'toast' },
      { id: 'berry-tart', label: 'Berry Tart', emoji: '🥧', message: 'Shared a fresh glazed Berry Tart!', effect: 'spark', chime: 'discover' },
      { id: 'cinnamon-roll', label: 'Cinnamon Swirl', emoji: '🥨', message: 'Enjoyed a warm glazed Cinnamon Swirl!', effect: 'confetti', chime: 'celebrate' },
    ],
  },
  {
    index: 11,
    id: 'music-house',
    name: 'Music & Record House',
    shortName: 'Music House',
    tagline: 'Birthday vinyls, tambourines & party chimes',
    kind: 'music',
    wallColor: '#f3eeff',
    accentColor: '#7b5cf0',
    floorColor: '#e4c7a4',
    shopkeeperName: 'Jazz',
    shopkeeperColor: '#7b5cf0',
    shopkeeperSkin: '#713c2f',
    offers: [
      { id: 'spin-vinyl', label: 'Spin Birthday Vinyl', emoji: '💿', message: 'Spun a cheerful Birthday Party Vinyl!', effect: 'confetti', chime: 'celebrate' },
      { id: 'ring-bells', label: 'Shake Jingle Bells', emoji: '🔔', message: 'Rang the golden Wonderland Jingle Bells!', effect: 'spark', chime: 'discover' },
      { id: 'play-drum', label: 'Play Parade Drum', emoji: '🥁', message: 'Tapped a joyful Parade Drumbeat!', effect: 'heart', chime: 'toast' },
    ],
  },
  {
    index: 12,
    id: 'photo-booth',
    name: 'Photo & Souvenir Booth',
    shortName: 'Photo Booth',
    tagline: 'Instant polaroids, party pins & keepsakes',
    kind: 'photo',
    wallColor: '#eefaff',
    accentColor: '#1fb6e0',
    floorColor: '#ead0af',
    shopkeeperName: 'Snap',
    shopkeeperColor: '#1fb6e0',
    shopkeeperSkin: '#dda07a',
    offers: [
      { id: 'polaroid', label: 'Snap Party Polaroid', emoji: '📸', message: 'Snapped a glowing Wonderland Polaroid!', effect: 'spark', chime: 'celebrate' },
      { id: 'party-pin', label: 'Collect Star Pin', emoji: '📌', message: 'Collected a shiny Birthday Star Pin!', effect: 'confetti', chime: 'discover' },
      { id: 'postcard', label: 'Stamp Postcard', emoji: '💌', message: 'Stamped a keepsake {{name}}’s Wonderland Postcard!', effect: 'heart', chime: 'toast' },
    ],
  },
];

export function houseAt(index: number): HouseDef {
  return houses[((index % houses.length) + houses.length) % houses.length];
}
