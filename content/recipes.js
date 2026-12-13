export const DIETARY_OPTIONS = [
  { id: 'vegan', label: 'Vegan' },
  { id: 'keto', label: 'Keto' },
  { id: 'gluten-free', label: 'Gluten-Free' },
  { id: 'dairy-free', label: 'Dairy-Free' },
  { id: 'paleo', label: 'Paleo' },
  { id: 'raw', label: 'Raw' },
];

export const PREP_TIME_OPTIONS = [
  { value: 0, label: 'Any time' },
  { value: 15, label: '15 min or less' },
  { value: 30, label: '30 min or less' },
  { value: 45, label: '45 min or less' },
];

export const MEAL_TYPES = [
  { id: 'all', label: 'All meals' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
];

export const AISLE_ORDER = [
  'Produce',
  'Proteins & Eggs',
  'Grains & Pantry',
  'Nuts, Seeds & Superfoods',
  'Oils & Condiments',
  'Refrigerated & Ferments',
  'Spices & Herbs',
];

export const RECIPES = [
  {
    id: 'hemp-seed-pesto-zoodles',
    title: 'Hemp Seed Pesto with Zucchini Noodles',
    description: 'Low-starch, low-glycemic Mediterranean zucchini noodles tossed with fresh arugula, cherry tomatoes, and vibrant raw hemp-basil pesto.',
    image: 'assets/textures/recipe4.png',
    prepMinutes: 15,
    servings: 2,
    mealTypes: ['lunch', 'dinner'],
    diets: ['vegan', 'keto', 'gluten-free', 'dairy-free', 'paleo', 'raw'],
    journalUrl: 'journal/hemp-seed-pesto-with-zucchini-noodle-recipe.html',
    ingredients: [
      { name: 'Zucchini', qty: 4, unit: '', aisle: 'Produce' },
      { name: 'Cherry tomatoes', qty: 0.5, unit: 'pint', aisle: 'Produce' },
      { name: 'Red onion', qty: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Napa cabbage', qty: 2, unit: 'cups', aisle: 'Produce' },
      { name: 'Fresh parsley', qty: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Fresh basil', qty: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Baby arugula', qty: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Garlic', qty: 1, unit: 'clove', aisle: 'Produce' },
      { name: 'Lemon', qty: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Raw hemp seeds', qty: 3, unit: 'tbsp', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Extra virgin olive oil', qty: 4, unit: 'tbsp', aisle: 'Oils & Condiments' },
    ],
    steps: [
      'Spiralize the zucchini into delicate noodles. Thinly slice the red onion and napa cabbage, and halve the cherry tomatoes.',
      'In a high-speed blender, combine hemp seeds, olive oil, basil, arugula, garlic, lemon juice, and a pinch of sea salt until creamy.',
      'Warm the zucchini noodles gently in a pot on low heat for 4–5 minutes with the cabbage and tomatoes, or serve raw for maximum enzymes.',
      'Fold in the hemp seed pesto and fresh chopped parsley just before serving.',
    ],
  },
  {
    id: 'japanese-rice-balls',
    title: 'Japanese Rice Balls with Miso Ginger Sauce',
    description: 'Nori-wrapped onigiri filled with sweet steamed kabocha squash, paired with a bright ginger, garlic, and mellow miso dipping sauce.',
    image: 'assets/textures/rice-balls.jpg',
    prepMinutes: 30,
    servings: 4,
    mealTypes: ['lunch', 'dinner'],
    diets: ['vegan', 'gluten-free', 'dairy-free'],
    journalUrl: 'index.html#featured-recipe',
    ingredients: [
      { name: 'Sushi rice', qty: 1, unit: 'cup', aisle: 'Grains & Pantry' },
      { name: 'Kabocha squash', qty: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Nori seaweed sheets', qty: 2, unit: 'sheets', aisle: 'Grains & Pantry' },
      { name: 'Ume plum vinegar', qty: 2, unit: 'tsp', aisle: 'Oils & Condiments' },
      { name: 'Miso paste', qty: 1.5, unit: 'tbsp', aisle: 'Refrigerated & Ferments' },
      { name: 'Fresh ginger', qty: 1, unit: 'tsp', aisle: 'Produce' },
      { name: 'Garlic', qty: 1, unit: 'clove', aisle: 'Produce' },
      { name: 'Green onion', qty: 2, unit: 'tbsp', aisle: 'Produce' },
    ],
    steps: [
      'Steam sushi rice with 1½ cups filtered water until tender, then season lightly with ume plum vinegar while warm.',
      'Steam or roast cubed kabocha squash until fork-tender and let cool slightly.',
      'Press a handful of seasoned rice around a spoonful of kabocha squash, shape into a firm triangle or ball, and wrap with a strip of nori.',
      'Blend miso paste, fresh shredded ginger, garlic, and 4–5 tablespoons filtered water until smooth; garnish with green onion.',
    ],
  },
  {
    id: 'coconut-curry-cauliflower',
    title: 'Coconut Curry Cauliflower & Carrot Bowl',
    description: 'Fragrant yellow coconut curry simmered with crisp cauliflower florets, sweet carrots, fresh ginger, cilantro, and a bright squeeze of lime.',
    image: 'assets/gallery/curry-lime.jpg',
    prepMinutes: 25,
    servings: 3,
    mealTypes: ['lunch', 'dinner'],
    diets: ['vegan', 'keto', 'gluten-free', 'dairy-free', 'paleo'],
    ingredients: [
      { name: 'Cauliflower', qty: 1, unit: 'head', aisle: 'Produce' },
      { name: 'Carrots', qty: 2, unit: '', aisle: 'Produce' },
      { name: 'Organic coconut milk', qty: 1, unit: 'can', aisle: 'Grains & Pantry' },
      { name: 'Lime', qty: 1, unit: '', aisle: 'Produce' },
      { name: 'Fresh cilantro', qty: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Fresh ginger', qty: 1, unit: 'tbsp', aisle: 'Produce' },
      { name: 'Virgin coconut oil', qty: 1, unit: 'tbsp', aisle: 'Oils & Condiments' },
      { name: 'Curry powder', qty: 1, unit: 'tbsp', aisle: 'Spices & Herbs' },
    ],
    steps: [
      'Warm virgin coconut oil in a wide skillet over medium heat and bloom the curry powder and grated ginger for 45 seconds.',
      'Toss in bite-sized cauliflower florets and sliced carrots, coating evenly in the spices.',
      'Pour in the organic coconut milk, cover, and simmer gently for 12–15 minutes until tender.',
      'Finish with fresh lime juice and generous torn cilantro.',
    ],
  },
  {
    id: 'black-bean-sweet-potato-stew',
    title: 'Black Bean & Coconut Sweet Potato Stew',
    description: 'Earthy turtle beans, white sweet potatoes, collard greens, and coconut milk topped with bright tomatillo cilantro salsa.',
    image: 'assets/textures/recipe3.png',
    prepMinutes: 45,
    servings: 4,
    mealTypes: ['dinner', 'lunch'],
    diets: ['vegan', 'gluten-free', 'dairy-free'],
    journalUrl: 'journal/black-bean-soup-recipe.html',
    ingredients: [
      { name: 'Black turtle beans (cooked)', qty: 3, unit: 'cups', aisle: 'Grains & Pantry' },
      { name: 'White sweet potatoes', qty: 2, unit: '', aisle: 'Produce' },
      { name: 'Collard greens', qty: 0.5, unit: 'bunch', aisle: 'Produce' },
      { name: 'Organic coconut milk', qty: 1, unit: 'can', aisle: 'Grains & Pantry' },
      { name: 'Red onion', qty: 1, unit: '', aisle: 'Produce' },
      { name: 'Garlic', qty: 4, unit: 'cloves', aisle: 'Produce' },
      { name: 'Tomatillos', qty: 1, unit: 'lb', aisle: 'Produce' },
      { name: 'Fresh cilantro', qty: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Lime', qty: 1, unit: '', aisle: 'Produce' },
      { name: 'Virgin coconut oil', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
    ],
    steps: [
      'Sauté diced onion and 2 cloves garlic in coconut oil with chili powder until fragrant.',
      'Add diced white sweet potatoes and filtered water, bring to a boil, and simmer 20 minutes until softening.',
      'Stir in cooked black beans and coconut milk; fold in destemmed, chopped collard greens and simmer 5 minutes.',
      'Blend tomatillos, cilantro, remaining garlic, lime juice, and serrano for a fresh table sauce.',
    ],
  },
  {
    id: 'collagen-berry-smoothie',
    title: 'Collagen Berry Gut-Healing Smoothie',
    description: 'A deeply nourishing, low-sugar breakfast blend of pasture-raised eggs, organic strawberries, blueberries, and probiotic cashew yogurt.',
    image: 'assets/photos/recipe1.jpg',
    prepMinutes: 10,
    servings: 1,
    mealTypes: ['breakfast'],
    diets: ['keto', 'gluten-free', 'dairy-free', 'paleo'],
    journalUrl: 'journal/the-raw-egg-berry-smoothie-and-why-it-detoxifies-and-rebuilds-tissues.html',
    ingredients: [
      { name: 'Pasture-raised eggs', qty: 2, unit: '', aisle: 'Proteins & Eggs' },
      { name: 'Organic strawberries', qty: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Blueberries', qty: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Unsweetened cashew yogurt', qty: 0.5, unit: 'cup', aisle: 'Refrigerated & Ferments' },
      { name: 'Stevia leaf tea', qty: 1, unit: 'tsp', aisle: 'Spices & Herbs' },
    ],
    steps: [
      'Rinse pasture-raised eggs thoroughly in filtered water before cracking.',
      'Combine strawberries, blueberries, cashew yogurt, steeped stevia leaf tea, and ½ cup filtered water in a blender.',
      'Add eggs and blend until silky smooth. Enjoy slowly to support gut lining repair and morning satiety.',
    ],
  },
  {
    id: 'reishi-cacao-elixir',
    title: 'Reishi Cacao Adaptogenic Elixir',
    description: 'Earthy, heart-opening raw cacao whisked with adaptogenic reishi mushroom extract, virgin coconut oil, and creamy coconut milk.',
    image: 'assets/textures/recipe2.png',
    prepMinutes: 10,
    servings: 1,
    mealTypes: ['breakfast'],
    diets: ['vegan', 'keto', 'gluten-free', 'dairy-free', 'paleo'],
    journalUrl: 'journal/reishi-cacao-elixir-the-loving-king-of-healing.html',
    ingredients: [
      { name: 'Reishi mushroom capsules', qty: 2, unit: 'caps', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Raw cacao powder', qty: 1, unit: 'tbsp', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Virgin coconut oil', qty: 1, unit: 'tsp', aisle: 'Oils & Condiments' },
      { name: 'Organic coconut milk', qty: 3, unit: 'tbsp', aisle: 'Grains & Pantry' },
      { name: 'Stevia leaf tea', qty: 1, unit: 'tsp', aisle: 'Spices & Herbs' },
    ],
    steps: [
      'Boil 2 cups of filtered water in a kettle.',
      'Pour hot water into a heat-safe blender with opened reishi capsules, raw cacao, coconut oil, coconut milk, and a pinch of Celtic sea salt.',
      'Blend for 20 seconds until frothy and velvety; sip warm as a calm, caffeine-free morning ritual.',
    ],
  },
  {
    id: 'cacao-chaga-energy-balls',
    title: 'Raw Cacao Chaga & Walnut Energy Balls',
    description: 'Rich, naturally sweet superfood bites made from raw walnuts, wild chaga mushroom, raw cacao, and medjool dates—no refined sugar.',
    image: 'assets/textures/recipe1.png',
    prepMinutes: 15,
    servings: 12,
    mealTypes: ['breakfast', 'lunch'],
    diets: ['vegan', 'gluten-free', 'dairy-free', 'paleo', 'raw'],
    journalUrl: 'journal/my-top-3-energy-ball-recipes.html',
    ingredients: [
      { name: 'Raw walnuts', qty: 3, unit: 'cups', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Medjool dates', qty: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Raw cacao powder', qty: 3, unit: 'tsp', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Chaga mushroom extract', qty: 2, unit: 'tsp', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Virgin coconut oil', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
      { name: 'Pure vanilla extract', qty: 0.5, unit: 'tsp', aisle: 'Spices & Herbs' },
    ],
    steps: [
      'Pulse raw walnuts in a food processor until finely chopped—avoid over-processing into nut butter.',
      'Add pitted medjool dates, cacao powder, chaga extract, coconut oil, vanilla, and a pinch of Celtic sea salt.',
      'Pulse until the mixture holds together when pressed, then roll into 1-inch spheres and chill.',
    ],
  },
  {
    id: 'ginger-lime-wild-salmon',
    title: 'Ginger-Lime Glazed Wild Salmon',
    description: 'Tender wild salmon fillets gently braised with fresh ginger root, lime zest, toasted sesame oil, coconut aminos, and crisp scallions.',
    image: 'assets/textures/hero-salmon.jpg',
    prepMinutes: 25,
    servings: 2,
    mealTypes: ['dinner'],
    diets: ['keto', 'gluten-free', 'dairy-free', 'paleo'],
    ingredients: [
      { name: 'Wild salmon fillets', qty: 2, unit: 'fillets', aisle: 'Proteins & Eggs' },
      { name: 'Lime', qty: 1, unit: '', aisle: 'Produce' },
      { name: 'Fresh ginger', qty: 1, unit: 'tbsp', aisle: 'Produce' },
      { name: 'Coconut aminos', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
      { name: 'Toasted sesame oil', qty: 1, unit: 'tbsp', aisle: 'Oils & Condiments' },
      { name: 'Green onion', qty: 2, unit: 'tbsp', aisle: 'Produce' },
    ],
    steps: [
      'Whisk together coconut aminos, sesame oil, freshly grated ginger, and juice of half a lime.',
      'Sear wild salmon fillets gently in a heavy steel pan for 3 minutes, then pour in the ginger-lime glaze and cover for 4–5 minutes.',
      'Finish with sliced green onions and fresh lime wedges.',
    ],
  },
  {
    id: 'roasted-beets-basil-hazelnuts',
    title: 'Roasted Beets with Basil & Hazelnuts',
    description: 'Sweet roasted garden beets tossed warm with crunchy toasted hazelnuts, torn sweet basil, and bright apple cider vinaigrette.',
    image: 'assets/textures/hero-beets.jpg',
    prepMinutes: 40,
    servings: 4,
    mealTypes: ['lunch', 'dinner'],
    diets: ['vegan', 'gluten-free', 'dairy-free', 'paleo'],
    ingredients: [
      { name: 'Red beets', qty: 4, unit: '', aisle: 'Produce' },
      { name: 'Raw hazelnuts', qty: 0.5, unit: 'cup', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Fresh basil', qty: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Extra virgin olive oil', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
      { name: 'Apple cider vinegar', qty: 1, unit: 'tbsp', aisle: 'Oils & Condiments' },
    ],
    steps: [
      'Scrub and roast whole beets wrapped in parchment at 400°F for 35 minutes until tender; slip off skins and slice into wedges.',
      'Dry-toast hazelnuts lightly in a skillet until fragrant and roughly chop.',
      'Toss warm beets with olive oil, raw apple cider vinegar, sea salt, chopped hazelnuts, and fresh basil.',
    ],
  },
  {
    id: 'red-quinoa-green-beans-kraut',
    title: 'Red Quinoa, Green Beans & Pink Kraut Bowl',
    description: 'Protein-rich red quinoa layered with crisp-tender green beans, toasted pepitas, and probiotic pink cabbage kraut for gut vitality.',
    image: 'assets/gallery/quinoa-green-beans.jpg',
    prepMinutes: 25,
    servings: 3,
    mealTypes: ['lunch', 'dinner'],
    diets: ['vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      { name: 'Red quinoa', qty: 1, unit: 'cup', aisle: 'Grains & Pantry' },
      { name: 'Fresh green beans', qty: 2, unit: 'cups', aisle: 'Produce' },
      { name: 'Raw pumpkin seeds', qty: 0.25, unit: 'cup', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Pink sauerkraut', qty: 0.5, unit: 'cup', aisle: 'Refrigerated & Ferments' },
      { name: 'Extra virgin olive oil', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
      { name: 'Lemon', qty: 0.5, unit: '', aisle: 'Produce' },
    ],
    steps: [
      'Rinse red quinoa well and simmer in 2 cups filtered water for 15 minutes until the spirals release.',
      'Steam trimmed green beans for 4 minutes so they stay vibrant green and crisp-tender.',
      'Assemble bowls with warm quinoa, green beans, olive oil, lemon juice, pumpkin seeds, and raw probiotic sauerkraut on top.',
    ],
  },
  {
    id: 'arugula-roasted-potato-mushroom',
    title: 'Arugula, Roasted Potato & Mushroom Salad',
    description: 'Peppery baby arugula topped with golden roasted fingerling potatoes, savory mushrooms, crunchy sprouts, and lemon olive oil dressing.',
    image: 'assets/gallery/potato-arugula.jpg',
    prepMinutes: 35,
    servings: 2,
    mealTypes: ['lunch', 'dinner'],
    diets: ['vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      { name: 'Baby arugula', qty: 3, unit: 'cups', aisle: 'Produce' },
      { name: 'Fingerling potatoes', qty: 3, unit: '', aisle: 'Produce' },
      { name: 'Shiitake mushrooms', qty: 1, unit: 'cup', aisle: 'Produce' },
      { name: 'Broccoli sprouts', qty: 0.5, unit: 'cup', aisle: 'Produce' },
      { name: 'Extra virgin olive oil', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
      { name: 'Lemon', qty: 0.5, unit: '', aisle: 'Produce' },
    ],
    steps: [
      'Halve fingerling potatoes and roast at 400°F for 25 minutes with a drizzle of olive oil until golden.',
      'Sauté sliced shiitake mushrooms in the last 8 minutes until browned at the edges.',
      'Toss baby arugula with lemon juice and olive oil, then top with warm potatoes, mushrooms, and fresh sprouts.',
    ],
  },
  {
    id: 'seasonal-citrus-turmeric-salad',
    title: 'Seasonal Citrus, Greens & Turmeric Salad',
    description: 'Crisp mixed greens, cucumber ribbons, sweet citrus segments, and toasted walnuts dressed in an anti-inflammatory turmeric lemon vinaigrette.',
    image: 'assets/photos/seasonal-salads-900.webp',
    prepMinutes: 15,
    servings: 2,
    mealTypes: ['breakfast', 'lunch'],
    diets: ['vegan', 'keto', 'gluten-free', 'dairy-free', 'paleo', 'raw'],
    ingredients: [
      { name: 'Mixed salad greens', qty: 4, unit: 'cups', aisle: 'Produce' },
      { name: 'Cucumber', qty: 1, unit: '', aisle: 'Produce' },
      { name: 'Organic orange', qty: 1, unit: '', aisle: 'Produce' },
      { name: 'Raw walnuts', qty: 0.25, unit: 'cup', aisle: 'Nuts, Seeds & Superfoods' },
      { name: 'Extra virgin olive oil', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
      { name: 'Lemon', qty: 0.5, unit: '', aisle: 'Produce' },
      { name: 'Ground turmeric', qty: 1, unit: 'tsp', aisle: 'Spices & Herbs' },
    ],
    steps: [
      'Whisk extra virgin olive oil, fresh lemon juice, ground turmeric, and a pinch of black pepper.',
      'Slice cucumber thinly and peel orange segments over a bed of crisp mixed greens.',
      'Drizzle with turmeric vinaigrette and finish with raw walnuts.',
    ],
  },
];

export function recipeById(id) {
  return RECIPES.find(recipe => recipe.id === id) || null;
}

export function filterRecipes(recipes, options = {}) {
  const {
    query = '',
    diets = [],
    maxPrepMinutes = 0,
    mealType = 'all',
    sort = 'quickest',
  } = options;

  const normalizedQuery = String(query || '').toLowerCase().trim();
  const terms = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];
  const requiredDiets = Array.isArray(diets) ? diets.filter(Boolean) : [];
  const maxMinutes = Number(maxPrepMinutes) || 0;
  const targetMeal = String(mealType || 'all').toLowerCase();

  const filtered = recipes.filter(recipe => {
    if (requiredDiets.length && !requiredDiets.every(diet => recipe.diets.includes(diet))) {
      return false;
    }
    if (maxMinutes > 0 && recipe.prepMinutes > maxMinutes) {
      return false;
    }
    if (targetMeal !== 'all' && !recipe.mealTypes.includes(targetMeal)) {
      return false;
    }
    if (terms.length) {
      const ingredientText = recipe.ingredients.map(item => item.name).join(' ');
      const haystack = `${recipe.title} ${recipe.description} ${recipe.diets.join(' ')} ${recipe.mealTypes.join(' ')} ${ingredientText}`.toLowerCase();
      if (!terms.every(term => haystack.includes(term))) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  if (sort === 'alpha') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === 'longest') {
    sorted.sort((a, b) => b.prepMinutes - a.prepMinutes || a.title.localeCompare(b.title));
  } else {
    sorted.sort((a, b) => a.prepMinutes - b.prepMinutes || a.title.localeCompare(b.title));
  }
  return sorted;
}

const UNIT_ALIASES = {
  cup: 'cup',
  cups: 'cup',
  tbsp: 'tbsp',
  tsp: 'tsp',
  clove: 'clove',
  cloves: 'clove',
  can: 'can',
  cans: 'can',
  sheet: 'sheet',
  sheets: 'sheet',
  fillet: 'fillet',
  fillets: 'fillet',
  cap: 'cap',
  caps: 'cap',
  head: 'head',
  heads: 'head',
  bunch: 'bunch',
  bunches: 'bunch',
  pint: 'pint',
  pints: 'pint',
  lb: 'lb',
  lbs: 'lb',
};

function pluralizeUnit(unit, qty) {
  if (!unit) return '';
  const singular = UNIT_ALIASES[unit.toLowerCase()] || unit;
  if (qty <= 1) return singular;
  if (['tbsp', 'tsp', 'lb'].includes(singular)) return singular;
  if (singular === 'bunch') return 'bunches';
  return `${singular}s`;
}

export function formatQuantity(qty) {
  const rounded = Math.round(qty * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  const whole = Math.floor(rounded);
  const frac = Math.round((rounded - whole) * 100) / 100;
  const fractionMap = [
    [0.25, '¼'],
    [0.33, '⅓'],
    [0.5, '½'],
    [0.67, '⅔'],
    [0.75, '¾'],
  ];
  const match = fractionMap.find(([val]) => Math.abs(frac - val) < 0.04);
  if (match) return whole > 0 ? `${whole} ${match[1]}` : match[1];
  return String(rounded);
}

/**
 * Aggregates every recipe scheduled in a weekly meal plan into an aisle-grouped
 * consolidated grocery shopping list.
 */
export function consolidateGroceryList(plan, recipes = RECIPES, multiplier = 1) {
  const byKey = new Map();
  const scale = Math.max(1, Number(multiplier) || 1);

  for (const dayKey of Object.keys(plan || {})) {
    const daySlots = plan[dayKey] || {};
    for (const slotKey of Object.keys(daySlots)) {
      const recipeId = daySlots[slotKey];
      if (!recipeId) continue;
      const recipe = recipes.find(item => item.id === recipeId);
      if (!recipe) continue;

      for (const ing of recipe.ingredients) {
        const canonicalName = ing.name.trim().toLowerCase();
        const canonicalUnit = UNIT_ALIASES[(ing.unit || '').toLowerCase()] || (ing.unit || '').toLowerCase();
        const key = `${canonicalName}::${canonicalUnit}`;
        const existing = byKey.get(key);
        if (existing) {
          existing.qty += ing.qty * scale;
          existing.mealCount += 1;
          existing.recipes.add(recipe.title);
        } else {
          byKey.set(key, {
            id: key,
            name: ing.name,
            qty: ing.qty * scale,
            unit: canonicalUnit,
            aisle: ing.aisle || 'Grains & Pantry',
            mealCount: 1,
            recipes: new Set([recipe.title]),
          });
        }
      }
    }
  }

  // Combine tsp + tbsp when both exist for the same ingredient name
  const mergedByIngredient = new Map();
  for (const entry of byKey.values()) {
    const baseName = entry.name.trim().toLowerCase();
    const list = mergedByIngredient.get(baseName) || [];
    list.push(entry);
    mergedByIngredient.set(baseName, list);
  }

  const flatItems = [];
  for (const entries of mergedByIngredient.values()) {
    if (entries.length === 2) {
      const tspEntry = entries.find(e => e.unit === 'tsp');
      const tbspEntry = entries.find(e => e.unit === 'tbsp');
      if (tspEntry && tbspEntry) {
        const totalTbsp = tbspEntry.qty + tspEntry.qty / 3;
        const combinedRecipes = new Set([...tbspEntry.recipes, ...tspEntry.recipes]);
        flatItems.push({
          id: tbspEntry.id,
          name: tbspEntry.name,
          qty: totalTbsp,
          unit: 'tbsp',
          aisle: tbspEntry.aisle,
          mealCount: tbspEntry.mealCount + tspEntry.mealCount,
          recipes: Array.from(combinedRecipes),
        });
        continue;
      }
    }
    for (const entry of entries) {
      flatItems.push({
        id: entry.id,
        name: entry.name,
        qty: entry.qty,
        unit: entry.unit,
        aisle: entry.aisle,
        mealCount: entry.mealCount,
        recipes: Array.from(entry.recipes),
      });
    }
  }

  const groups = new Map();
  for (const aisle of AISLE_ORDER) groups.set(aisle, []);

  for (const item of flatItems) {
    const aisle = groups.has(item.aisle) ? item.aisle : 'Grains & Pantry';
    const qtyText = formatQuantity(item.qty);
    const unitText = pluralizeUnit(item.unit, item.qty);
    groups.get(aisle).push({
      ...item,
      displayAmount: unitText ? `${qtyText} ${unitText}` : qtyText,
    });
  }

  const result = [];
  for (const [aisle, items] of groups.entries()) {
    if (!items.length) continue;
    items.sort((a, b) => a.name.localeCompare(b.name));
    result.push({ aisle, items });
  }
  return result;
}
