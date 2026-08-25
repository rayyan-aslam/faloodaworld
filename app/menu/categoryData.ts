export type Variant = { name: string; price: string; desc: string; isVeg: boolean; badge?: string };
export type Category = { slug: string; name: string; emoji: string; tagline: string; img: string; variants: Variant[] };

export const restaurantCategories: Category[] = [
  {
    slug: "burgers", name: "Burgers", emoji: "🍔",
    tagline: "Smash patties, brioche buns & bold flavours",
    img: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=600&q=80",
    variants: [
      { name: "Classic Veg Burger",      price: "₹ 179", isVeg: true,  desc: "Aloo tikki, fresh veggies, house sauce in a sesame bun." },
      { name: "Cheese Burst Veg",        price: "₹ 219", isVeg: true,  desc: "Veg patty with a molten cheese core and lettuce." },
      { name: "Paneer Tikka Burger",     price: "₹ 239", isVeg: true,  desc: "Grilled paneer tikka, mint chutney, pickled onions.", badge: "Popular" },
      { name: "Mushroom Swiss Burger",   price: "₹ 249", isVeg: true,  desc: "Sautéed mushrooms, Swiss cheese, garlic aioli." },
      { name: "Chicken Burger",          price: "₹ 259", isVeg: false, desc: "Juicy fried chicken, lettuce, mayo & pickles." },
      { name: "Double Decker Burger",    price: "₹ 299", isVeg: false, desc: "Two patties, double cheese — the ultimate loaded burger.", badge: "Best Seller" },
      { name: "Crispy Chicken Zinger",   price: "₹ 279", isVeg: false, desc: "Extra-crispy spiced chicken, coleslaw & burger sauce." },
      { name: "BBQ Bacon Burger",        price: "₹ 319", isVeg: false, desc: "Smoky BBQ sauce, crispy bacon, caramelised onions." },
    ]
  },
  {
    slug: "pasta", name: "Pasta", emoji: "🍝",
    tagline: "Al-dente classics with bold sauces",
    img: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=600&q=80",
    variants: [
      { name: "Arrabiata Veg Pasta",      price: "₹ 299", isVeg: true,  desc: "Spicy tomato arrabiata with fresh basil and parmesan." },
      { name: "Arrabiata Chicken Pasta",  price: "₹ 392", isVeg: false, desc: "Al-dente pasta in spicy arrabiata with chicken chunks.", badge: "Popular" },
      { name: "White Sauce Pasta",        price: "₹ 319", isVeg: true,  desc: "Creamy béchamel with mushrooms and fresh herbs." },
      { name: "Pink Sauce Pasta",         price: "₹ 339", isVeg: true,  desc: "Perfect blend of tomato and cream sauce with vegetables." },
      { name: "Pesto Pasta",              price: "₹ 349", isVeg: true,  desc: "Fresh basil pesto, cherry tomatoes, pine nuts & parmesan." },
      { name: "Chicken Alfredo",          price: "₹ 379", isVeg: false, desc: "Rich Alfredo sauce with grilled chicken and garlic bread." },
    ]
  },
  {
    slug: "pizza", name: "Pizza", emoji: "🍕",
    tagline: "Hand-tossed, stone-baked perfection",
    img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80",
    variants: [
      { name: "Margherita",              price: "₹ 249", isVeg: true,  desc: "Classic San Marzano tomato, fresh mozzarella, basil." },
      { name: "Paneer Tikka Pizza",      price: "₹ 299", isVeg: true,  desc: "Tandoori paneer, peppers, onions on a spiced masala base.", badge: "Popular" },
      { name: "Farm Fresh Veggie",       price: "₹ 279", isVeg: true,  desc: "Bell peppers, mushrooms, olives, corn and jalapeños." },
      { name: "BBQ Chicken Pizza",       price: "₹ 349", isVeg: false, desc: "Smoky BBQ base, chicken chunks, red onion & coriander." },
      { name: "Pepperoni Classic",       price: "₹ 369", isVeg: false, desc: "Generous pepperoni, mozzarella, oregano & chilli flakes.", badge: "Best Seller" },
      { name: "Double Cheese Burst",     price: "₹ 319", isVeg: true,  desc: "Cheese-stuffed crust, extra mozzarella, three-cheese blend." },
      { name: "Mexican Fiesta",          price: "₹ 329", isVeg: true,  desc: "Jalapeños, black beans, corn, chipotle sauce & sour cream." },
    ]
  },
  {
    slug: "momos", name: "Momos", emoji: "🥟",
    tagline: "Steamed, fried or tossed — pick your style",
    img: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&q=80",
    variants: [
      { name: "Veg Steam Momos",           price: "₹ 173", isVeg: true,  desc: "Classic steamed vegetable momos with chilli sauce." },
      { name: "Paneer Momos",              price: "₹ 199", isVeg: true,  desc: "Cottage cheese & herb filled steamed momos." },
      { name: "Corn & Cheese Momos",       price: "₹ 199", isVeg: true,  desc: "Sweet corn and melted cheese pocket momos." },
      { name: "Schezwan Momos",            price: "₹ 247", isVeg: false, desc: "Steamed momos tossed in fiery schezwan sauce.", badge: "⭐ 4.0" },
      { name: "Mix Momos Platter (12 Pcs)",price: "₹ 539", isVeg: false, desc: "Assorted steamed momos with three dipping sauces.", badge: "Sharing" },
      { name: "Fried Momos",               price: "₹ 199", isVeg: true,  desc: "Crispy pan-fried veg momos with spicy mayo dip." },
      { name: "Tandoori Momos",            price: "₹ 229", isVeg: true,  desc: "Smoked tandoori momos with mint chutney." },
    ]
  },
  {
    slug: "soups", name: "Soups", emoji: "🍲",
    tagline: "Warm, nourishing bowls made fresh daily",
    img: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80",
    variants: [
      { name: "Tomato Basil Soup",      price: "₹ 149", isVeg: true,  desc: "Roasted tomato and fresh basil with a garlic crouton." },
      { name: "Sweet Corn Soup",        price: "₹ 159", isVeg: true,  desc: "Thick and creamy corn soup with spring onion garnish.", badge: "Popular" },
      { name: "Hot & Sour Soup",        price: "₹ 169", isVeg: true,  desc: "Classic Indo-Chinese hot and sour vegetable soup." },
      { name: "Mushroom Cream Soup",    price: "₹ 179", isVeg: true,  desc: "Wild mushrooms in a velvety cream base with truffle oil." },
      { name: "Manchow Soup",           price: "₹ 169", isVeg: true,  desc: "Thick spicy manchow with crispy fried noodles on top." },
      { name: "Chicken Sweet Corn",     price: "₹ 199", isVeg: false, desc: "Hearty chicken and sweet corn soup with egg ribbons." },
    ]
  },
  {
    slug: "starters", name: "Starters", emoji: "🌮",
    tagline: "Sharing plates to kick off any meal",
    img: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600&q=80",
    variants: [
      { name: "Dahi Papdi",             price: "₹ 133", isVeg: true,  desc: "Crispy papdis, curd, tamarind chutney & chaat masala." },
      { name: "Sev Puri",               price: "₹ 133", isVeg: true,  desc: "Crispy puris with spiced potato, chutneys and fine sev." },
      { name: "Dahi Puri",              price: "₹ 133", isVeg: true,  desc: "Hollow puris filled with spiced potato, yogurt & chutneys." },
      { name: "Special Papdi Chaat",    price: "₹ 173", isVeg: true,  desc: "Extra loaded papdi chaat, sev, pomegranate & chutneys.", badge: "Popular" },
      { name: "Cheese Paav Bhaji",      price: "₹ 173", isVeg: true,  desc: "Mumbai-style pav bhaji loaded with extra butter & cheese." },
      { name: "Paneer Tikka",           price: "₹ 259", isVeg: true,  desc: "Marinated paneer cubes grilled in tandoor with mint chutney." },
      { name: "Veg Spring Rolls",       price: "₹ 149", isVeg: true,  desc: "Crispy spring rolls stuffed with cabbage, carrot & noodles." },
      { name: "Crispy Chicken Wings",   price: "₹ 299", isVeg: false, desc: "Glazed chicken wings with blue cheese dip.", badge: "Spicy" },
    ]
  },
  {
    slug: "chinese", name: "Chinese", emoji: "🍜",
    tagline: "Indo-Chinese wok magic — bold & fiery",
    img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80",
    variants: [
      { name: "Veg Fried Rice",         price: "₹ 199", isVeg: true,  desc: "Wok-tossed rice with fresh vegetables and soy-garlic sauce." },
      { name: "Chicken Fried Rice",     price: "₹ 249", isVeg: false, desc: "Classic Indo-Chinese fried rice with diced chicken.", badge: "Popular" },
      { name: "Veg Hakka Noodles",      price: "₹ 199", isVeg: true,  desc: "Stir-fried hakka noodles with crisp veggies and soy sauce." },
      { name: "Chicken Hakka Noodles",  price: "₹ 249", isVeg: false, desc: "Wok-tossed noodles with juicy chicken and chilli oil." },
      { name: "Gobi Manchurian",        price: "₹ 219", isVeg: true,  desc: "Crispy cauliflower in a tangy manchurian sauce.", badge: "Best Seller" },
      { name: "Chilli Paneer",          price: "₹ 249", isVeg: true,  desc: "Paneer cubes tossed in garlic chilli soy sauce." },
      { name: "Chicken Manchurian",     price: "₹ 279", isVeg: false, desc: "Juicy chicken balls in spicy manchurian gravy." },
      { name: "Mixed Chow Mein",        price: "₹ 259", isVeg: false, desc: "Stir-fried noodles with veg, chicken and egg, wok-style." },
    ]
  },
];
