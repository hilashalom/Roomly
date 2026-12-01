// Optional: adds a demo user and a few sample listings (without photos).
// Run once after schema.sql and seed.sql:   npm run seed-demo
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/db');

const DEMO_EMAIL = 'demo@roomly.test';
const DEMO_PASSWORD = 'demo1234';

// [category name, title, description, price, condition, city]
const SAMPLE_LISTINGS = [
  ['Sofas & Armchairs', 'Grey 3-seater sofa', 'Comfortable grey fabric sofa, two years old, no stains. Pickup only.', 900, 'Good', 'Tel Aviv'],
  ['Beds & Mattresses', 'Queen size bed frame', 'Solid wood queen bed frame. Mattress not included. Easy to disassemble.', 600, 'Like New', 'Haifa'],
  ['Tables', 'Round dining table', 'Round oak dining table for four people. Small scratch on one side.', 450, 'Fair', 'Jerusalem'],
  ['Chairs & Stools', 'Set of 4 dining chairs', 'Four matching wooden chairs with cushioned seats.', 300, 'Good', 'Tel Aviv'],
  ['Storage & Dressers', 'White 5-drawer dresser', 'Tall white dresser, drawers slide smoothly.', 350, 'Good', 'Ramat Gan'],
  ['Lighting', 'Standing floor lamp', 'Modern black floor lamp with adjustable head. Bulb included.', 120, 'Like New', 'Haifa'],
  ['TVs & Electronics', '43 inch Smart TV', 'Full HD smart TV with remote, works perfectly.', 700, 'Good', 'Beer Sheva'],
  ['Kitchen & Dining', 'Coffee machine', 'Capsule coffee machine, cleaned and fully working.', 150, 'Good', 'Jerusalem'],
];

async function main() {
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [DEMO_EMAIL]);
  if (existing.length > 0) {
    console.log('Demo data already exists. Nothing to do.');
    return;
  }

  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [user] = await pool.query(
    'INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
    ['Demo Seller', DEMO_EMAIL, '050-1234567', hash]
  );

  for (const [categoryName, title, description, price, condition, city] of SAMPLE_LISTINGS) {
    const [cat] = await pool.query('SELECT id FROM categories WHERE name = ?', [categoryName]);
    if (cat.length === 0) throw new Error(`Category not found: ${categoryName}. Run seed.sql first.`);
    await pool.query(
      `INSERT INTO listings (user_id, category_id, title, description, price, item_condition, city)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [user.insertId, cat[0].id, title, description, price, condition, city]
    );
  }
  console.log(`Demo data added. Login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((err) => console.error('Seeding failed:', err.message))
  .finally(() => pool.end());
