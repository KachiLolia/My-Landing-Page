/*
  This is the only file you need to edit.

  price: a plain number in naira, like 1234. No commas, no naira sign.
         Selar takes 200 to 150000. The number is filled in for people
         when Selar opens. Leave it as null and the page shows a marked
         [price], and people type the amount on Selar themselves.

  Never put a bank account number, password or secret key in this file.
  Anyone can read it.
*/
window.SELAR_PAGE = 'https://selar.com/showlove/chocolate-cake';

window.DRINKS = [
  { id: 'matcha', name: 'Strawberry matcha', price: 12000 },
  { id: 'coffee', name: 'Coffee', price: 7000 },
  { id: 'zobo', name: 'Zobo', price: 2000 },
  { id: 'chapman', name: 'Chapman', price: 5000 },
  { id: 'tigernut', name: 'Tigernut', price: 1500 },
  { id: 'choco', name: 'Nutri Choco', price: 1000 },
  { id: 'vita', name: 'Vita Milk', price: 1000 },
  // People type their own amount on this one, so it has no price.
  { id: 'jar', name: 'Any amount', anyAmount: true },
];
