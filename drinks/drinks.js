/*
  This is the only file you need to edit.

  price:   naira, a plain number like 1234. Selar takes 200 to 150000.
  dollars: US dollars, a plain number like 9. Selar takes 5 to 150.

  No commas and no currency signs. The number is filled in for people when
  Selar opens. Use null for one you have not decided: the page shows a marked
  [price], and people type the amount on Selar themselves.

  The two prices are separate. Changing one does not change the other.

  Never put a bank account number, password or secret key in this file.
  Anyone can read it.
*/
window.SELAR_PAGE = 'https://selar.com/showlove/chocolate-cake';

window.DRINKS = [
  { id: 'matcha', name: 'Strawberry matcha', price: 12000, dollars: 9 },
  { id: 'coffee', name: 'Coffee', price: 7000, dollars: 6 },
  { id: 'zobo', name: 'Zobo', price: 2000, dollars: 5 },
  { id: 'chapman', name: 'Chapman', price: 5000, dollars: 5 },
  { id: 'tigernut', name: 'Tigernut', price: 1500, dollars: 5 },
  { id: 'choco', name: 'Nutri Choco', price: 1000, dollars: 5 },
  { id: 'vita', name: 'Vita Milk', price: 1000, dollars: 5 },
  // People type their own amount on this one, so it has no price.
  { id: 'jar', name: 'Any amount', anyAmount: true },
];
