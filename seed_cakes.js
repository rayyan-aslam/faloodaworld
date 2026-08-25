// =============================================================
// seed_cakes.js
// Bulk-inserts all cakes from the CAKE MENU into Supabase.
// Run with: node seed_cakes.js
//
// Image URLs match files in /public/cakes/ using the convention:
//   /cakes/cake_NN_kebab-name.png
// =============================================================

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Service role key bypasses RLS — required for server-side seeding.
// Get it from: Supabase Dashboard → Settings → API → service_role key
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase env vars.');
  console.error('   Make sure .env.local contains NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
});

// ─── SIGNATURE CAKES (cake_01 – cake_20) ───────────────────────
const SIGNATURE = [
  { name: 'Ghee Butter Scotch',    price: 1300, img: '/cakes/sig_01_ghee-butter-scotch.png' },
  { name: 'Milk Butter Scotch',    price: 1300, img: '/cakes/sig_02_milk-butter-scotch.png' },
  { name: 'Mango Milk Fudge',      price: 1300, img: '/cakes/sig_03_mango-milk-fudge.png' },
  { name: 'Butter Fudge',          price: 1300, img: '/cakes/sig_04_butter-fudge.png' },
  { name: 'Almond Bubbly',         price: 1300, img: '/cakes/sig_05_almond-bubbly.png' },
  { name: 'Butter Chocolate',      price: 1300, img: '/cakes/sig_06_butter-chocolate.png' },
  { name: 'Ghee Butternut',        price: 1300, img: '/cakes/sig_07_ghee-butternut.png' },
  { name: 'White Bubbly',          price: 1300, img: '/cakes/sig_08_white-bubbly.png' },
  { name: 'Special Cake',          price: 1400, img: '/cakes/sig_09_special-cake.png',          badge: 'Premium' },
  { name: 'White Almond',          price: 1300, img: '/cakes/sig_10_white-almond.png' },
  { name: 'Honey Nuts',            price: 1300, img: '/cakes/sig_11_honey-nuts.png' },
  { name: 'Ghee Caramel',          price:  900, img: '/cakes/sig_12_ghee-caramel.png' },
  { name: 'Milk Chocolate',        price: 1300, img: '/cakes/sig_13_milk-chocolate.png' },
  { name: 'Ghee White Truffle',    price: 1300, img: '/cakes/sig_14_ghee-white-truffle.png' },
  { name: 'Milky Crunch',          price: 1300, img: '/cakes/sig_15_milky-crunch.png' },
  { name: 'Cocktail',              price: 1300, img: '/cakes/sig_16_cocktail.png' },
  { name: 'Honey Fudge',           price: 1300, img: '/cakes/sig_17_honey-fudge.png' },
  { name: 'Honey Choco Almond',    price: 1300, img: '/cakes/sig_18_honey-choco-almond.png' },
  { name: 'Honey Almond',          price: 1300, img: '/cakes/sig_19_honey-almond.png' },
  { name: 'Pineapple Milk Fudge',  price: 1300, img: '/cakes/sig_20_pineapple-milk-fudge.png' },
];

// ─── PREMIUM CAKES ─────────────────────────
const PREMIUM = [
  { name: 'Pure Chocolate',        price: 1300, img: '/cakes/pre_21_pure-chocolate.png' },
  { name: 'Spanish Delight',       price: 1200, img: '/cakes/pre_22_spanish-delight.png' },
  { name: 'Nutella',               price: 1200, img: '/cakes/pre_23_nutella.png' },
  { name: 'Biscoff Chocolate',     price: 1200, img: '/cakes/pre_24_biscoff-chocolate.png' },
  { name: 'Hazelnut',              price: 1200, img: '/cakes/pre_25_hazelnut.png' },
  { name: 'Tender Coconut',        price: 1200, img: '/cakes/pre_26_tender-coconut.png' },
  { name: 'Pistachio',             price: 1500, img: '/cakes/pre_27_pistachio.png',              badge: 'Premium' },
  { name: 'Rafaello',              price: 1300, img: '/cakes/pre_28_rafaello.png' },
  { name: 'Death By Chocolate',    price: 1300, img: '/cakes/pre_29_death-by-chocolate.png' },
  { name: 'Rainbow',               price: 1200, img: '/cakes/pre_30_rainbow.png' },
  { name: 'Belgium Chocolate',     price: 1300, img: '/cakes/pre_31_belgium-chocolate.png' },
  { name: 'Ferrero Rocher',        price: 1400, img: '/cakes/pre_32_ferrero-rocher.png',         badge: 'Popular' },
  { name: 'Crunch Chocolate',      price: 1300, img: '/cakes/pre_33_crunch-chocolate.png' },
  { name: 'Kitgem',                price: 1500, img: '/cakes/pre_34_kitgem.png',                 badge: 'Premium' },
  { name: 'Russian Honey',         price: 1300, img: '/cakes/pre_35_russian-honey.png' },
  { name: 'Lotus Biscoff',         price: 1300, img: '/cakes/pre_36_lotus-biscoff.png' },
];

// ─── EXOTIC CAKES ──────────────────────────
const EXOTIC = [
  { name: 'Pineapple Chocolate',   price: 1000, img: '/cakes/exo_37_pineapple-chocolate.png' },
  { name: 'Chocolate Truffle',     price: 1100, img: '/cakes/exo_38_chocolate-truffle.png' },
  { name: 'White Forest',          price:  700, img: '/cakes/exo_39_white-forest.png' },
  { name: 'Choco Nut',             price: 1100, img: '/cakes/exo_40_choco-nut.png' },
  { name: 'Vancho',                price: 1000, img: '/cakes/exo_41_vancho.png' },
  { name: 'White Nut',             price: 1100, img: '/cakes/exo_42_white-nut.png' },
  { name: 'Choco Chip',            price: 1000, img: '/cakes/exo_43_choco-chip.png' },
  { name: 'Strawberry Truffle',    price: 1100, img: '/cakes/exo_44_strawberry-truffle.png' },
  { name: 'Red B',                 price: 1000, img: '/cakes/exo_45_red-b.png' },
  { name: 'Choco Vancho',          price: 1000, img: '/cakes/exo_46_choco-vancho.png' },
  { name: 'Golden Vancho',         price: 1100, img: '/cakes/exo_47_golden-vancho.png' },
  { name: 'Black Forest',          price:  700, img: '/cakes/exo_48_black-forest.png' },
  { name: 'Blueberry Truffle',     price: 1000, img: '/cakes/exo_49_blueberry-truffle.png' },
  { name: 'Twin Chip',             price: 1000, img: '/cakes/exo_50_twin-chip.png' },
  { name: 'Mango Truffle',         price: 1000, img: '/cakes/exo_51_mango-truffle.png' },
  { name: 'White Truffle',         price: 1000, img: '/cakes/exo_52_white-truffle.png' },
  { name: 'Snickers',              price: 1300, img: '/cakes/exo_53_snickers.png' },
  { name: 'Boost On',              price: 1000, img: '/cakes/exo_54_boost-on.png' },
  { name: 'Red Velvet',            price: 1000, img: '/cakes/exo_55_red-velvet.png',            badge: 'Trending' },
  { name: 'Choco Velvet',          price: 1000, img: '/cakes/exo_56_choco-velvet.png' },
  { name: 'Cotton Candy',          price: 1000, img: '/cakes/exo_57_cotton-candy.png' },
  { name: 'White Fantasy',         price: 1000, img: '/cakes/exo_58_white-fantasy.png' },
  { name: 'Choco Fantasy',         price: 1000, img: '/cakes/exo_59_choco-fantasy.png' },
  { name: 'Choco Red',             price: 1000, img: '/cakes/exo_60_choco-red.png' },
  { name: 'Irish Caramel',         price:  900, img: '/cakes/exo_61_irish-caramel.png' },
  { name: 'Pineapple Truffle',     price:  900, img: '/cakes/exo_62_pineapple-truffle.png' },
  { name: 'Butterscotch',          price:  900, img: '/cakes/exo_63_butterscotch.png' },
  { name: 'Candy Forest',          price:  900, img: '/cakes/exo_64_candy-forest.png' },
  { name: 'Oreo Forest',           price: 1000, img: '/cakes/exo_65_oreo-forest.png' },
  { name: 'German Chocolate',      price: 1000, img: '/cakes/exo_66_german-chocolate.png' },
  { name: 'Marvel',                price:  900, img: '/cakes/exo_67_marvel.png' },
  { name: 'Brownie',               price:  900, img: '/cakes/exo_68_brownie.png' },
  { name: 'Fresh Fruit',           price: 1000, img: '/cakes/exo_69_fresh-fruit.png' },
  { name: 'Rasmalai',              price: 1100, img: '/cakes/exo_70_rasmali.png' },
  { name: 'Gulab Jamun',           price: 1100, img: '/cakes/exo_71_gulab-jamun.png' },
  { name: 'Oreo',                  price: 1000, img: '/cakes/exo_72_oreo.png' },
  { name: 'Rose Petal',            price: 1000, img: '/cakes/exo_73_rose-petal.png' },
  { name: 'Pista Falooda',         price: 1000, img: '/cakes/exo_74_pista-falooda.png' },
  { name: 'Choco Milk',            price: 1000, img: '/cakes/exo_75_choco-milk.png' },
  { name: 'Rabdi',                 price: 1100, img: '/cakes/exo_76_rabdi.png' },
  { name: 'American Chocolates',   price: 1000, img: '/cakes/exo_77_american-chocolates.png' },
  { name: 'Pineapple',             price:  700, img: '/cakes/exo_78_pineapple.png' },
  { name: 'German White Forest',   price:  800, img: '/cakes/exo_79_german-white-forest.png' },
  { name: 'German Black Forest',   price:  800, img: '/cakes/exo_80_german-black-forest.png' },
  { name: 'Rose Falooda',          price: 1000, img: '/cakes/exo_81_rose-falooda.png' },
];

// ─── CHEESE CAKES ──────────────────────────
const CHEESE = [
  { name: 'Mango Cheese',              price: 1300, img: '/cakes/che_82_mango-cheese.png' },
  { name: 'Rich Chocolate Cheese',     price: 1300, img: '/cakes/che_83_rich-chocolate-cheese.png' },
  { name: 'Strawberry Cheese',         price: 1300, img: '/cakes/che_84_strawberry-cheese.png' },
  { name: 'Blueberry Cheese',          price: 1300, img: '/cakes/che_85_blueberry-cheese.png' },
  { name: 'Tender Coconut Cheese',     price: 1300, img: '/cakes/che_86_tender-coconut-cheese.png' },
  { name: 'Triple Chocolate Cheese',   price: 1300, img: '/cakes/che_87_triple-chocolate-cheese.png' },
  { name: 'Lotus Cheese',              price: 1300, img: '/cakes/che_88_lotus-cheese.png' },
  { name: 'Hazelnut Cheese',           price: 1300, img: '/cakes/che_89_hazelnut-cheese.png' },
];

// ─── DREAM CAKES ───────────────────────────
const DREAM = [
  { name: '5 In 1 Chocolate Dream',  price: 1400, img: '/cakes/dre_90_5-in-1-chocolate-dream.png', badge: 'Best Seller' },
  { name: 'Tres Leches',             price: 1100, img: '/cakes/dre_91_tres-leches.png' },
  { name: 'Mango Dream Cake',        price: 1400, img: '/cakes/dre_92_mango-dream.png' },
  { name: 'Nutella Tres Leches',     price: 1100, img: '/cakes/dre_93_nutella-tres-leches.png' },
  { name: 'Tender Coconut Dream',    price: 1400, img: '/cakes/dre_94_tender-coconut-dream.png' },
];

// ─── Category groups ────────────────────────────────────────────
const ALL_CATEGORIES = [
  { category: 'Signature Cakes', items: SIGNATURE },
  { category: 'Premium Cakes',   items: PREMIUM   },
  { category: 'Exotic Cakes',    items: EXOTIC    },
  { category: 'Cheese Cakes',    items: CHEESE    },
  { category: 'Dream Cakes',     items: DREAM     },
];

// ─── Seed function ───────────────────────────────────────────────
async function seed() {
  const CAKE_CATEGORIES = [
    'Signature Cakes',
    'Premium Cakes',
    'Exotic Cakes',
    'Cheese Cakes',
    'Dream Cakes',
  ];

  const insertData = [];
  for (const group of ALL_CATEGORIES) {
    for (const item of group.items) {
      insertData.push({
        name:        item.name,
        price:       item.price,
        category:    group.category,
        image_url:   item.img,
        description: item.badge || null, // badge label e.g. "Premium", "Popular"
      });
    }
  }

  console.log(`\n🎂 Seeding ${insertData.length} cakes into the 'products' table...`);
  console.log(`   Categories: ${ALL_CATEGORIES.map(c => `${c.category} (${c.items.length})`).join(', ')}\n`);

  // Step 1: Remove all existing cake rows so we can re-insert cleanly
  console.log('🗑️  Removing existing cake rows...');
  const { error: delError } = await supabase
    .from('products')
    .delete()
    .in('category', CAKE_CATEGORIES);

  if (delError) {
    console.error('❌ Error clearing existing rows:', delError.message);
    process.exit(1);
  }

  // Step 2: Bulk insert all cakes
  const { data, error: insError } = await supabase
    .from('products')
    .insert(insertData)
    .select();

  if (insError) {
    console.error('❌ Error inserting cakes:', insError.message);
    process.exit(1);
  }

  console.log(`✅ Success! Inserted ${data.length} records.`);
  const summary = CAKE_CATEGORIES.map(cat => {
    const count = data.filter(r => r.category === cat).length;
    return `   • ${cat}: ${count}`;
  }).join('\n');
  console.log('\nBreakdown:\n' + summary);
}

seed().catch(err => {
  console.error('❌ Unexpected error:', err);
  process.exit(1);
});
