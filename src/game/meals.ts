export const dinnerMenu = [
  {id:'pizza',name:'Margherita Pizza',icon:'🍕',detail:'Golden crust, tomato and melted cheese.',color:'#f7bf55'},
  {id:'pasta',name:'Garden Pasta',icon:'🍝',detail:'Twisty pasta with tomatoes and garden vegetables.',color:'#efad54'},
  {id:'cupcake',name:'Birthday Cupcake',icon:'🧁',detail:'A little vanilla cake with pink birthday frosting.',color:'#f59ac1'},
  {id:'sundae',name:'Strawberry Sundae',icon:'🍨',detail:'Strawberry and vanilla scoops with a cherry.',color:'#ff9ab5'},
] as const;
export type DinnerDish = typeof dinnerMenu[number]['id'];
export const eatingDuration = 6000;
