/**
 * Nutritional calculator and dietary-aware deterministic recipe generator
 * for Healthier Chef. Nutrition values are approximate whole-food estimates
 * per standard culinary unit (kcal, grams of protein, carbs, fat, fiber).
 */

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
  oz: 'oz',
  stalk: 'stalk',
  stalks: 'stalk',
  slice: 'slice',
  slices: 'slice',
  '': '',
};

const VOLUME_TO_TBSP = {
  tsp: 1 / 3,
  tbsp: 1,
  cup: 16,
};

/**
 * Per-base-unit nutrition table.
 * Each entry defines { unit, kcal, protein, carbs, fat, fiber }.
 */
export const INGREDIENT_NUTRITION = {
  // Produce
  'zucchini': { unit: '', kcal: 33, protein: 2.4, carbs: 6.1, fat: 0.6, fiber: 2.0 },
  'cherry tomatoes': { unit: 'pint', kcal: 54, protein: 2.6, carbs: 11.7, fat: 0.6, fiber: 3.6 },
  'red onion': { unit: '', kcal: 44, protein: 1.2, carbs: 10.3, fat: 0.1, fiber: 1.9 },
  'napa cabbage': { unit: 'cup', kcal: 12, protein: 0.9, carbs: 2.5, fat: 0.2, fiber: 0.9 },
  'fresh parsley': { unit: 'cup', kcal: 22, protein: 1.8, carbs: 3.8, fat: 0.5, fiber: 2.0 },
  'fresh basil': { unit: 'cup', kcal: 6, protein: 0.8, carbs: 0.6, fat: 0.2, fiber: 0.4 },
  'baby arugula': { unit: 'cup', kcal: 5, protein: 0.5, carbs: 0.7, fat: 0.1, fiber: 0.3 },
  'garlic': { unit: 'clove', kcal: 4.5, protein: 0.2, carbs: 1.0, fat: 0.0, fiber: 0.1 },
  'lemon': { unit: '', kcal: 17, protein: 0.6, carbs: 5.4, fat: 0.2, fiber: 1.6 },
  'lime': { unit: '', kcal: 20, protein: 0.5, carbs: 7.0, fat: 0.1, fiber: 1.9 },
  'kabocha squash': { unit: 'cup', kcal: 80, protein: 2.2, carbs: 19.0, fat: 0.4, fiber: 3.8 },
  'fresh ginger': { unit: 'tbsp', kcal: 5, protein: 0.1, carbs: 1.1, fat: 0.0, fiber: 0.1 },
  'green onion': { unit: 'tbsp', kcal: 2, protein: 0.1, carbs: 0.4, fat: 0.0, fiber: 0.2 },
  'cauliflower': { unit: 'head', kcal: 146, protein: 11.2, carbs: 29.0, fat: 1.6, fiber: 11.8 },
  'carrots': { unit: '', kcal: 25, protein: 0.6, carbs: 6.0, fat: 0.1, fiber: 1.7 },
  'fresh cilantro': { unit: 'cup', kcal: 4, protein: 0.3, carbs: 0.6, fat: 0.1, fiber: 0.4 },
  'white sweet potatoes': { unit: '', kcal: 112, protein: 2.0, carbs: 26.0, fat: 0.1, fiber: 3.9 },
  'collard greens': { unit: 'bunch', kcal: 115, protein: 10.9, carbs: 19.5, fat: 2.2, fiber: 14.4 },
  'tomatillos': { unit: 'lb', kcal: 145, protein: 4.4, carbs: 26.5, fat: 4.6, fiber: 8.6 },
  'organic strawberries': { unit: 'cup', kcal: 49, protein: 1.0, carbs: 11.7, fat: 0.5, fiber: 3.0 },
  'blueberries': { unit: 'cup', kcal: 84, protein: 1.1, carbs: 21.4, fat: 0.5, fiber: 3.6 },
  'medjool dates': { unit: 'cup', kcal: 415, protein: 2.7, carbs: 112.0, fat: 0.3, fiber: 10.0 },
  'red beets': { unit: '', kcal: 35, protein: 1.3, carbs: 8.0, fat: 0.1, fiber: 2.3 },
  'fresh green beans': { unit: 'cup', kcal: 31, protein: 1.8, carbs: 7.0, fat: 0.2, fiber: 2.7 },
  'fingerling potatoes': { unit: '', kcal: 62, protein: 1.7, carbs: 14.0, fat: 0.1, fiber: 1.8 },
  'shiitake mushrooms': { unit: 'cup', kcal: 24, protein: 1.6, carbs: 4.9, fat: 0.4, fiber: 1.8 },
  'broccoli sprouts': { unit: 'cup', kcal: 15, protein: 1.5, carbs: 2.0, fat: 0.3, fiber: 1.0 },
  'mixed salad greens': { unit: 'cup', kcal: 9, protein: 0.8, carbs: 1.5, fat: 0.1, fiber: 0.8 },
  'cucumber': { unit: '', kcal: 45, protein: 2.0, carbs: 11.0, fat: 0.3, fiber: 1.5 },
  'organic orange': { unit: '', kcal: 62, protein: 1.2, carbs: 15.4, fat: 0.2, fiber: 3.1 },
  'avocado': { unit: '', kcal: 240, protein: 3.0, carbs: 12.8, fat: 22.0, fiber: 10.0 },
  'baby spinach': { unit: 'cup', kcal: 7, protein: 0.9, carbs: 1.1, fat: 0.1, fiber: 0.7 },
  'lacinato kale': { unit: 'cup', kcal: 33, protein: 2.2, carbs: 6.7, fat: 0.5, fiber: 1.3 },
  'asparagus': { unit: 'cup', kcal: 27, protein: 3.0, carbs: 5.2, fat: 0.2, fiber: 2.8 },
  'broccolini': { unit: 'cup', kcal: 35, protein: 2.8, carbs: 6.0, fat: 0.4, fiber: 2.6 },
  'bell pepper': { unit: '', kcal: 37, protein: 1.2, carbs: 7.2, fat: 0.4, fiber: 2.5 },
  'fresh dill': { unit: 'cup', kcal: 4, protein: 0.3, carbs: 0.6, fat: 0.1, fiber: 0.2 },
  'bok choy': { unit: 'cup', kcal: 9, protein: 1.1, carbs: 1.5, fat: 0.1, fiber: 0.7 },
  'fresh mint': { unit: 'cup', kcal: 10, protein: 0.5, carbs: 2.0, fat: 0.1, fiber: 1.1 },

  // Proteins & Eggs
  'pasture-raised eggs': { unit: '', kcal: 72, protein: 6.3, carbs: 0.4, fat: 4.8, fiber: 0.0 },
  'wild salmon fillets': { unit: 'fillet', kcal: 235, protein: 31.0, carbs: 0.0, fat: 11.5, fiber: 0.0 },
  'organic chicken breast': { unit: 'lb', kcal: 540, protein: 102.0, carbs: 0.0, fat: 11.8, fiber: 0.0 },
  'organic tempeh': { unit: 'cup', kcal: 320, protein: 31.0, carbs: 16.0, fat: 18.0, fiber: 9.0 },
  'extra-firm organic tofu': { unit: 'cup', kcal: 180, protein: 20.0, carbs: 4.5, fat: 11.0, fiber: 2.2 },
  'grass-fed pasture beef': { unit: 'lb', kcal: 680, protein: 92.0, carbs: 0.0, fat: 33.0, fiber: 0.0 },

  // Grains & Pantry
  'sushi rice': { unit: 'cup', kcal: 675, protein: 13.0, carbs: 148.0, fat: 1.0, fiber: 2.4 },
  'nori seaweed sheets': { unit: 'sheet', kcal: 10, protein: 1.7, carbs: 1.4, fat: 0.1, fiber: 1.0 },
  'organic coconut milk': { unit: 'can', kcal: 720, protein: 7.0, carbs: 11.0, fat: 74.0, fiber: 0.0 },
  'black turtle beans (cooked)': { unit: 'cup', kcal: 227, protein: 15.2, carbs: 40.8, fat: 0.9, fiber: 15.0 },
  'red quinoa': { unit: 'cup', kcal: 626, protein: 24.0, carbs: 109.0, fat: 10.3, fiber: 11.9 },
  'cooked chickpeas': { unit: 'cup', kcal: 269, protein: 14.5, carbs: 45.0, fat: 4.2, fiber: 12.5 },
  'cauliflower rice': { unit: 'cup', kcal: 27, protein: 2.1, carbs: 5.3, fat: 0.3, fiber: 2.1 },
  'sprouted brown rice': { unit: 'cup', kcal: 216, protein: 5.0, carbs: 45.0, fat: 1.8, fiber: 3.5 },
  'gluten-free buckwheat groats': { unit: 'cup', kcal: 583, protein: 22.5, carbs: 121.0, fat: 5.8, fiber: 17.0 },
  'filtered vegetable broth': { unit: 'cup', kcal: 12, protein: 0.5, carbs: 2.4, fat: 0.1, fiber: 0.2 },

  // Nuts, Seeds & Superfoods
  'raw hemp seeds': { unit: 'tbsp', kcal: 55, protein: 3.2, carbs: 0.9, fat: 4.9, fiber: 0.4 },
  'reishi mushroom capsules': { unit: 'cap', kcal: 2, protein: 0.1, carbs: 0.4, fat: 0.0, fiber: 0.2 },
  'raw cacao powder': { unit: 'tbsp', kcal: 12, protein: 1.0, carbs: 3.1, fat: 0.7, fiber: 1.8 },
  'raw walnuts': { unit: 'cup', kcal: 654, protein: 15.2, carbs: 13.7, fat: 65.2, fiber: 6.7 },
  'chaga mushroom extract': { unit: 'tsp', kcal: 5, protein: 0.1, carbs: 1.0, fat: 0.0, fiber: 0.5 },
  'raw hazelnuts': { unit: 'cup', kcal: 722, protein: 17.2, carbs: 19.2, fat: 69.8, fiber: 11.1 },
  'raw pumpkin seeds': { unit: 'cup', kcal: 721, protein: 38.7, carbs: 19.0, fat: 63.3, fiber: 8.4 },
  'chia seeds': { unit: 'tbsp', kcal: 58, protein: 2.0, carbs: 5.1, fat: 3.7, fiber: 4.1 },
  'tahini': { unit: 'tbsp', kcal: 89, protein: 2.6, carbs: 3.2, fat: 8.0, fiber: 1.4 },
  'raw almonds': { unit: 'cup', kcal: 529, protein: 19.4, carbs: 19.7, fat: 45.8, fiber: 11.5 },
  'organic sunflower seeds': { unit: 'tbsp', kcal: 52, protein: 1.9, carbs: 1.8, fat: 4.6, fiber: 0.8 },

  // Oils & Condiments
  'extra virgin olive oil': { unit: 'tbsp', kcal: 119, protein: 0.0, carbs: 0.0, fat: 13.5, fiber: 0.0 },
  'ume plum vinegar': { unit: 'tsp', kcal: 2, protein: 0.0, carbs: 0.4, fat: 0.0, fiber: 0.0 },
  'virgin coconut oil': { unit: 'tbsp', kcal: 121, protein: 0.0, carbs: 0.0, fat: 13.5, fiber: 0.0 },
  'coconut aminos': { unit: 'tbsp', kcal: 15, protein: 0.0, carbs: 3.0, fat: 0.0, fiber: 0.0 },
  'toasted sesame oil': { unit: 'tbsp', kcal: 120, protein: 0.0, carbs: 0.0, fat: 13.6, fiber: 0.0 },
  'apple cider vinegar': { unit: 'tbsp', kcal: 3, protein: 0.0, carbs: 0.1, fat: 0.0, fiber: 0.0 },
  'raw honey': { unit: 'tsp', kcal: 21, protein: 0.0, carbs: 5.7, fat: 0.0, fiber: 0.0 },

  // Refrigerated & Ferments
  'miso paste': { unit: 'tbsp', kcal: 34, protein: 2.0, carbs: 4.5, fat: 1.0, fiber: 0.9 },
  'unsweetened cashew yogurt': { unit: 'cup', kcal: 140, protein: 4.5, carbs: 10.0, fat: 9.0, fiber: 1.0 },
  'pink sauerkraut': { unit: 'cup', kcal: 27, protein: 1.3, carbs: 6.1, fat: 0.2, fiber: 4.1 },

  // Spices & Herbs
  'curry powder': { unit: 'tbsp', kcal: 20, protein: 0.9, carbs: 3.5, fat: 0.9, fiber: 2.1 },
  'stevia leaf tea': { unit: 'tsp', kcal: 0, protein: 0.0, carbs: 0.0, fat: 0.0, fiber: 0.0 },
  'pure vanilla extract': { unit: 'tsp', kcal: 12, protein: 0.0, carbs: 0.5, fat: 0.0, fiber: 0.0 },
  'ground turmeric': { unit: 'tsp', kcal: 9, protein: 0.3, carbs: 2.0, fat: 0.1, fiber: 0.7 },
  'celtic sea salt': { unit: 'tsp', kcal: 0, protein: 0.0, carbs: 0.0, fat: 0.0, fiber: 0.0 },
  'smoked paprika': { unit: 'tsp', kcal: 6, protein: 0.3, carbs: 1.1, fat: 0.3, fiber: 0.7 },
  'dried oregano': { unit: 'tsp', kcal: 5, protein: 0.2, carbs: 1.2, fat: 0.1, fiber: 0.8 },
  'ground cumin': { unit: 'tsp', kcal: 8, protein: 0.4, carbs: 0.9, fat: 0.5, fiber: 0.2 },
};

function canonicalUnit(unit) {
  const key = String(unit || '').trim().toLowerCase();
  return UNIT_ALIASES[key] ?? key;
}

function conversionFactor(fromUnit, toUnit) {
  const from = canonicalUnit(fromUnit);
  const to = canonicalUnit(toUnit);
  if (from === to) return 1;
  if (from in VOLUME_TO_TBSP && to in VOLUME_TO_TBSP) {
    return VOLUME_TO_TBSP[from] / VOLUME_TO_TBSP[to];
  }
  return 1;
}

/**
 * Estimates nutrition for a single ingredient entry.
 */
export function calculateIngredientNutrition(ingredient, multiplier = 1) {
  const key = String(ingredient?.name || '').trim().toLowerCase();
  const base = INGREDIENT_NUTRITION[key];
  const qty = (Number(ingredient?.qty) || 0) * Math.max(0, Number(multiplier) || 1);
  if (!base || qty <= 0) {
    return { name: ingredient?.name || '', kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, matched: Boolean(base) };
  }
  const factor = qty * conversionFactor(ingredient?.unit, base.unit);
  return {
    name: ingredient.name,
    kcal: base.kcal * factor,
    protein: base.protein * factor,
    carbs: base.carbs * factor,
    fat: base.fat * factor,
    fiber: base.fiber * factor,
    matched: true,
  };
}

const round1 = value => Math.round(value * 10) / 10;

/**
 * Calculates total and per-serving macros for a recipe based on its ingredients.
 */
export function calculateRecipeNutrition(recipe, servingsOverride = null) {
  const baseServings = Math.max(1, Number(recipe?.servings) || 1);
  const targetServings = servingsOverride ? Math.max(1, Number(servingsOverride) || baseServings) : baseServings;
  const scale = targetServings / baseServings;

  let kcal = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let fiber = 0;

  const items = (recipe?.ingredients || []).map(ing => {
    const est = calculateIngredientNutrition(ing, scale);
    kcal += est.kcal;
    protein += est.protein;
    carbs += est.carbs;
    fat += est.fat;
    fiber += est.fiber;
    return {
      ...est,
      kcal: Math.round(est.kcal),
      protein: round1(est.protein),
      carbs: round1(est.carbs),
      fat: round1(est.fat),
      fiber: round1(est.fiber),
    };
  });

  const totalMacroCals = Math.max(1, protein * 4 + carbs * 4 + fat * 9);
  return {
    servings: targetServings,
    baseServings,
    scale,
    total: {
      calories: Math.round(kcal),
      protein: round1(protein),
      carbs: round1(carbs),
      fat: round1(fat),
      fiber: round1(fiber),
    },
    perServing: {
      calories: Math.round(kcal / targetServings),
      protein: round1(protein / targetServings),
      carbs: round1(carbs / targetServings),
      fat: round1(fat / targetServings),
      fiber: round1(fiber / targetServings),
    },
    macroPercent: {
      protein: Math.round(((protein * 4) / totalMacroCals) * 100),
      carbs: Math.round(((carbs * 4) / totalMacroCals) * 100),
      fat: Math.round(((fat * 9) / totalMacroCals) * 100),
    },
    items,
  };
}

/**
 * Formats seconds into MM:SS or H:MM:SS for countdown displays.
 */
export function formatTimerSeconds(totalSeconds) {
  const safe = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Parses cooking, steaming, roasting, simmering, or blending durations
 * directly from a recipe step string.
 * Examples:
 *  - "Steam for 12–15 minutes" -> [{ seconds: 720, label: '12 min', rangeLabel: '12–15 min' }]
 *  - "Bloom spices for 45 seconds" -> [{ seconds: 45, label: '45 sec', rangeLabel: '45 sec' }]
 */
export function parseStepDurations(stepText) {
  const text = String(stepText || '');
  const regex = /(\d+(?:\.\d+)?)\s*(?:[–-]|to)\s*(\d+(?:\.\d+)?)\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)|(\d+(?:\.\d+)?)\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)/gi;
  const results = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    const startVal = Number(match[1] ?? match[4]);
    const endVal = match[2] ? Number(match[2]) : null;
    const rawUnit = String(match[3] ?? match[5]).toLowerCase();
    if (!Number.isFinite(startVal) || startVal <= 0) continue;

    let multiplier = 60;
    let shortUnit = 'min';
    if (rawUnit.startsWith('sec')) {
      multiplier = 1;
      shortUnit = 'sec';
    } else if (rawUnit.startsWith('h')) {
      multiplier = 3600;
      shortUnit = 'hr';
    }

    const seconds = Math.round(startVal * multiplier);
    const label = `${startVal} ${shortUnit}`;
    const rangeLabel = endVal ? `${startVal}–${endVal} ${shortUnit}` : label;
    results.push({ seconds, label, rangeLabel });
  }
  return results;
}

/**
 * Extracts all timed steps from a recipe (or uses total prepMinutes as fallback).
 */
export function extractRecipeTimers(recipe) {
  const timers = [];
  (recipe?.steps || []).forEach((step, idx) => {
    const parsed = parseStepDurations(step);
    if (parsed.length) {
      const first = parsed[0];
      const snippet = step.length > 52 ? `${step.slice(0, 49).trim()}…` : step;
      timers.push({
        id: `step-${idx}`,
        stepIndex: idx,
        seconds: first.seconds,
        label: first.label,
        rangeLabel: first.rangeLabel,
        title: `Step ${idx + 1}: ${snippet}`,
      });
    }
  });
  if (!timers.length && Number(recipe?.prepMinutes) > 0) {
    timers.push({
      id: 'prep-total',
      stepIndex: 0,
      seconds: Math.round(Number(recipe.prepMinutes) * 60),
      label: `${recipe.prepMinutes} min`,
      rangeLabel: `${recipe.prepMinutes} min`,
      title: `Prep & assemble (${recipe.prepMinutes} min)`,
    });
  }
  return timers;
}

/**
 * Dietary-aware ingredient building blocks for the deterministic recipe generator.
 * Every ingredient explicitly lists its supported dietary restrictions.
 */
const ALL_DIETS = ['vegan', 'keto', 'gluten-free', 'dairy-free', 'paleo', 'raw'];
const COOKED_KETO_VEGAN = ['vegan', 'keto', 'gluten-free', 'dairy-free', 'paleo'];
const PLANT_NON_KETO = ['vegan', 'gluten-free', 'dairy-free'];
const ANIMAL_KETO = ['keto', 'gluten-free', 'dairy-free', 'paleo'];

export const GENERATOR_POOL = {
  bases: [
    {
      name: 'Cauliflower rice',
      qty: 3, unit: 'cups', aisle: 'Produce',
      titleWord: 'Cauliflower Rice',
      diets: COOKED_KETO_VEGAN,
      cookMinutes: 8,
      cookVerb: 'Steam the cauliflower rice gently for 8 minutes until tender yet airy.',
      mealTypes: ['lunch', 'dinner'],
    },
    {
      name: 'Baby spinach',
      qty: 4, unit: 'cups', aisle: 'Produce',
      titleWord: 'Spinach',
      diets: ALL_DIETS,
      cookMinutes: 3,
      cookVerb: 'Toss baby spinach gently for 3 minutes until bright and lightly wilted.',
      rawVerb: 'Arrange crisp baby spinach in shallow serving bowls.',
      mealTypes: ['breakfast', 'lunch', 'dinner'],
    },
    {
      name: 'Mixed salad greens',
      qty: 4, unit: 'cups', aisle: 'Produce',
      titleWord: 'Garden Greens',
      diets: ALL_DIETS,
      cookMinutes: 0,
      cookVerb: 'Rinse and spin the mixed salad greens until crisp.',
      rawVerb: 'Layer crisp mixed salad greens across chilled bowls.',
      mealTypes: ['lunch', 'dinner'],
    },
    {
      name: 'Zucchini',
      qty: 3, unit: '', aisle: 'Produce',
      titleWord: 'Zucchini Ribbon',
      diets: ALL_DIETS,
      cookMinutes: 5,
      cookVerb: 'Lightly steam zucchini ribbons for 5 minutes until silky.',
      rawVerb: 'Spiralize or ribbon the zucchini raw for maximum crunch.',
      mealTypes: ['lunch', 'dinner'],
    },
    {
      name: 'Red quinoa',
      qty: 1, unit: 'cup', aisle: 'Grains & Pantry',
      titleWord: 'Red Quinoa',
      diets: PLANT_NON_KETO,
      cookMinutes: 15,
      cookVerb: 'Simmer rinsed red quinoa in 2 cups filtered water for 15 minutes until spirals open.',
      mealTypes: ['lunch', 'dinner'],
    },
    {
      name: 'Sprouted brown rice',
      qty: 2, unit: 'cups', aisle: 'Grains & Pantry',
      titleWord: 'Sprouted Rice',
      diets: PLANT_NON_KETO,
      cookMinutes: 18,
      cookVerb: 'Steam sprouted brown rice with filtered water for 18 minutes until fluffy.',
      mealTypes: ['lunch', 'dinner'],
    },
    {
      name: 'Gluten-free buckwheat groats',
      qty: 1, unit: 'cup', aisle: 'Grains & Pantry',
      titleWord: 'Buckwheat',
      diets: PLANT_NON_KETO,
      cookMinutes: 12,
      cookVerb: 'Simmer toasted buckwheat groats in 2 cups filtered water for 12 minutes.',
      mealTypes: ['breakfast', 'lunch'],
    },
    {
      name: 'Lacinato kale',
      qty: 3, unit: 'cups', aisle: 'Produce',
      titleWord: 'Lacinato Kale',
      diets: ALL_DIETS,
      cookMinutes: 6,
      cookVerb: 'Steam destemmed lacinato kale for 6 minutes until emerald and tender.',
      rawVerb: 'Massage thinly sliced lacinato kale with oil and citrus for 2 minutes until softened.',
      mealTypes: ['breakfast', 'lunch', 'dinner'],
    },
  ],
  proteins: [
    {
      name: 'Wild salmon fillets',
      qty: 2, unit: 'fillets', aisle: 'Proteins & Eggs',
      titleWord: 'Wild Salmon',
      diets: ANIMAL_KETO,
      cookMinutes: 9,
      cookVerb: 'Braise wild salmon fillets gently covered for 9 minutes until flaky.',
      mealTypes: ['lunch', 'dinner'],
      image: 'assets/textures/hero-salmon.jpg',
    },
    {
      name: 'Pasture-raised eggs',
      qty: 4, unit: '', aisle: 'Proteins & Eggs',
      titleWord: 'Soft-Egg',
      diets: ANIMAL_KETO,
      cookMinutes: 7,
      cookVerb: 'Simmer pasture-raised eggs for 7 minutes for jammy yolks, then chill and halve.',
      mealTypes: ['breakfast', 'lunch', 'dinner'],
      image: 'assets/photos/recipe1.jpg',
    },
    {
      name: 'Organic chicken breast',
      qty: 0.75, unit: 'lb', aisle: 'Proteins & Eggs',
      titleWord: 'Herb Chicken',
      diets: ANIMAL_KETO,
      cookMinutes: 14,
      cookVerb: 'Steam seasoned organic chicken breast gently for 14 minutes until cooked through.',
      mealTypes: ['lunch', 'dinner'],
      image: 'assets/textures/rice-balls.jpg',
    },
    {
      name: 'Organic tempeh',
      qty: 1, unit: 'cup', aisle: 'Proteins & Eggs',
      titleWord: 'Marinated Tempeh',
      diets: ['vegan', 'gluten-free', 'dairy-free'],
      cookMinutes: 10,
      cookVerb: 'Steam cubed organic tempeh for 10 minutes to soften, then lightly sear until golden.',
      mealTypes: ['lunch', 'dinner'],
      image: 'assets/gallery/quinoa-green-beans.jpg',
    },
    {
      name: 'Extra-firm organic tofu',
      qty: 1.5, unit: 'cups', aisle: 'Proteins & Eggs',
      titleWord: 'Golden Tofu',
      diets: ['vegan', 'keto', 'gluten-free', 'dairy-free'],
      cookMinutes: 10,
      cookVerb: 'Steam or pan-sear pressed organic tofu cubes for 10 minutes until lightly crisp.',
      mealTypes: ['breakfast', 'lunch', 'dinner'],
      image: 'assets/gallery/curry-lime.jpg',
    },
    {
      name: 'Cooked chickpeas',
      qty: 1.5, unit: 'cups', aisle: 'Grains & Pantry',
      titleWord: 'Warm Chickpea',
      diets: PLANT_NON_KETO,
      cookMinutes: 6,
      cookVerb: 'Warm chickpeas with aromatics for 6 minutes so they absorb the spices.',
      mealTypes: ['lunch', 'dinner'],
      image: 'assets/textures/recipe3.png',
    },
    {
      name: 'Raw hemp seeds',
      qty: 4, unit: 'tbsp', aisle: 'Nuts, Seeds & Superfoods',
      titleWord: 'Hemp Seed',
      diets: ALL_DIETS,
      cookMinutes: 0,
      cookVerb: 'Scatter raw hemp seeds generously over the dish for plant protein and omega fats.',
      mealTypes: ['breakfast', 'lunch', 'dinner'],
      image: 'assets/textures/recipe4.png',
    },
    {
      name: 'Raw pumpkin seeds',
      qty: 0.5, unit: 'cup', aisle: 'Nuts, Seeds & Superfoods',
      titleWord: 'Pepita',
      diets: ALL_DIETS,
      cookMinutes: 3,
      cookVerb: 'Dry-toast pumpkin seeds for 3 minutes until fragrant (or leave raw for living enzymes).',
      rawVerb: 'Sprinkle raw pumpkin seeds on top for crisp texture.',
      mealTypes: ['breakfast', 'lunch', 'dinner'],
      image: 'assets/photos/seasonal-salads-900.webp',
    },
  ],
  veggies: [
    { name: 'Asparagus', qty: 1.5, unit: 'cups', aisle: 'Produce', diets: ALL_DIETS, cookMinutes: 5, image: 'assets/gallery/quinoa-green-beans.jpg' },
    { name: 'Broccolini', qty: 1.5, unit: 'cups', aisle: 'Produce', diets: COOKED_KETO_VEGAN, cookMinutes: 6 },
    { name: 'Bok choy', qty: 2, unit: 'cups', aisle: 'Produce', diets: ALL_DIETS, cookMinutes: 4 },
    { name: 'Cherry tomatoes', qty: 0.5, unit: 'pint', aisle: 'Produce', diets: ALL_DIETS, cookMinutes: 4 },
    { name: 'Avocado', qty: 1, unit: '', aisle: 'Produce', diets: ALL_DIETS, cookMinutes: 0 },
    { name: 'Cucumber', qty: 1, unit: '', aisle: 'Produce', diets: ALL_DIETS, cookMinutes: 0 },
    { name: 'Bell pepper', qty: 1, unit: '', aisle: 'Produce', diets: ALL_DIETS, cookMinutes: 5 },
    { name: 'Shiitake mushrooms', qty: 1, unit: 'cup', aisle: 'Produce', diets: COOKED_KETO_VEGAN, cookMinutes: 7 },
    { name: 'Roasted beets', displayName: 'Red beets', qty: 2, unit: '', aisle: 'Produce', diets: PLANT_NON_KETO.concat(['paleo']), cookMinutes: 25, image: 'assets/textures/hero-beets.jpg' },
    { name: 'Carrots', qty: 2, unit: '', aisle: 'Produce', diets: ALL_DIETS, cookMinutes: 8 },
    { name: 'Broccoli sprouts', qty: 0.5, unit: 'cup', aisle: 'Produce', diets: ALL_DIETS, cookMinutes: 0 },
  ],
  sauces: [
    {
      name: 'Lemon-Turmeric Herb Dressing',
      diets: ALL_DIETS,
      ingredients: [
        { name: 'Extra virgin olive oil', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
        { name: 'Lemon', qty: 1, unit: '', aisle: 'Produce' },
        { name: 'Ground turmeric', qty: 1, unit: 'tsp', aisle: 'Spices & Herbs' },
        { name: 'Fresh dill', qty: 0.25, unit: 'cup', aisle: 'Produce' },
      ],
      verb: 'Whisk olive oil, fresh lemon juice, ground turmeric, and chopped dill until emulsified.',
    },
    {
      name: 'Ginger-Sesame Coconut Aminos',
      diets: COOKED_KETO_VEGAN.concat(['raw']),
      ingredients: [
        { name: 'Coconut aminos', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
        { name: 'Toasted sesame oil', qty: 1, unit: 'tbsp', aisle: 'Oils & Condiments' },
        { name: 'Fresh ginger', qty: 1, unit: 'tbsp', aisle: 'Produce' },
        { name: 'Lime', qty: 1, unit: '', aisle: 'Produce' },
      ],
      verb: 'Stir coconut aminos, sesame oil, grated fresh ginger, and bright lime juice together.',
    },
    {
      name: 'Tahini Citrus Drizzle',
      diets: ALL_DIETS,
      ingredients: [
        { name: 'Tahini', qty: 2, unit: 'tbsp', aisle: 'Nuts, Seeds & Superfoods' },
        { name: 'Lemon', qty: 0.5, unit: '', aisle: 'Produce' },
        { name: 'Garlic', qty: 1, unit: 'clove', aisle: 'Produce' },
        { name: 'Fresh parsley', qty: 0.25, unit: 'cup', aisle: 'Produce' },
      ],
      verb: 'Blend tahini, lemon juice, garlic, parsley, and 2–3 tablespoons water until silky.',
    },
    {
      name: 'Miso Ginger Ferment Glaze',
      diets: ['vegan', 'gluten-free', 'dairy-free', 'raw'],
      ingredients: [
        { name: 'Miso paste', qty: 1.5, unit: 'tbsp', aisle: 'Refrigerated & Ferments' },
        { name: 'Fresh ginger', qty: 1, unit: 'tsp', aisle: 'Produce' },
        { name: 'Apple cider vinegar', qty: 1, unit: 'tbsp', aisle: 'Oils & Condiments' },
        { name: 'Green onion', qty: 2, unit: 'tbsp', aisle: 'Produce' },
      ],
      verb: 'Whisk miso paste, shredded ginger, apple cider vinegar, and warm filtered water until smooth.',
    },
    {
      name: 'Oregano Olive Oil Vinaigrette',
      diets: ALL_DIETS,
      ingredients: [
        { name: 'Extra virgin olive oil', qty: 2, unit: 'tbsp', aisle: 'Oils & Condiments' },
        { name: 'Apple cider vinegar', qty: 1, unit: 'tbsp', aisle: 'Oils & Condiments' },
        { name: 'Dried oregano', qty: 1, unit: 'tsp', aisle: 'Spices & Herbs' },
        { name: 'Fresh mint', qty: 0.25, unit: 'cup', aisle: 'Produce' },
      ],
      verb: 'Shake extra virgin olive oil, raw apple cider vinegar, oregano, and chopped mint.',
    },
  ],
};

function supportsAll(itemDiets, requiredDiets) {
  return requiredDiets.every(diet => itemDiets.includes(diet));
}

function deterministicPick(list, seed) {
  if (!list.length) return null;
  const idx = Math.abs(Math.floor(seed)) % list.length;
  return list[idx];
}

function intersectsDiets(...dietLists) {
  const all = ['vegan', 'keto', 'gluten-free', 'dairy-free', 'paleo', 'raw'];
  return all.filter(diet => dietLists.every(list => list.includes(diet)));
}

/**
 * Generates a balanced whole-food recipe strictly adhering to the requested
 * dietary restrictions, meal type, and maximum preparation time.
 */
export function generateRecipe(options = {}) {
  const {
    diets = [],
    mealType = 'all',
    maxPrepMinutes = 0,
    focusIngredient = '',
    seed = Date.now(),
  } = options;

  const requiredDiets = Array.isArray(diets) ? diets.filter(Boolean) : [];
  const targetMeal = String(mealType || 'all').toLowerCase();
  const maxMins = Number(maxPrepMinutes) || 0;
  const isRaw = requiredDiets.includes('raw');
  const focus = String(focusIngredient || '').trim().toLowerCase();

  let basePool = GENERATOR_POOL.bases.filter(b =>
    supportsAll(b.diets, requiredDiets) &&
    (targetMeal === 'all' || b.mealTypes.includes(targetMeal))
  );
  let proteinPool = GENERATOR_POOL.proteins.filter(p =>
    supportsAll(p.diets, requiredDiets) &&
    (targetMeal === 'all' || p.mealTypes.includes(targetMeal))
  );
  let vegPool = GENERATOR_POOL.veggies.filter(v => supportsAll(v.diets, requiredDiets));
  let saucePool = GENERATOR_POOL.sauces.filter(s => supportsAll(s.diets, requiredDiets));

  if (!basePool.length) {
    basePool = GENERATOR_POOL.bases.filter(b => supportsAll(b.diets, requiredDiets));
  }
  if (!proteinPool.length) {
    proteinPool = GENERATOR_POOL.proteins.filter(p => supportsAll(p.diets, requiredDiets));
  }

  // Respect maxPrepMinutes by excluding slow components when a tight cap is active
  if (maxMins > 0) {
    const quickBases = basePool.filter(b => (isRaw ? 0 : b.cookMinutes) + 7 <= maxMins);
    const quickProteins = proteinPool.filter(p => (isRaw ? 0 : p.cookMinutes) + 7 <= maxMins);
    const quickVeggies = vegPool.filter(v => (isRaw ? 0 : v.cookMinutes) + 7 <= maxMins);
    if (quickBases.length) basePool = quickBases;
    if (quickProteins.length) proteinPool = quickProteins;
    if (quickVeggies.length) vegPool = quickVeggies;
  }

  if (!basePool.length || !proteinPool.length || vegPool.length < 2 || !saucePool.length) {
    return {
      ok: false,
      error: 'No ingredient combination matches all selected restrictions and prep-time limits. Try loosening one filter.',
    };
  }

  // Prefer matching focus ingredient when compatible with restrictions
  if (focus) {
    const matchBase = basePool.filter(b => b.name.toLowerCase().includes(focus));
    const matchProtein = proteinPool.filter(p => p.name.toLowerCase().includes(focus));
    const matchVeg = vegPool.filter(v => (v.displayName || v.name).toLowerCase().includes(focus));
    if (matchBase.length) basePool = matchBase;
    if (matchProtein.length) proteinPool = matchProtein;
    if (matchVeg.length) {
      vegPool = [...matchVeg, ...vegPool.filter(v => !matchVeg.includes(v))];
    }
  }

  const base = deterministicPick(basePool, seed);
  const protein = deterministicPick(proteinPool, seed + 3);
  const veg1 = focus && (vegPool[0].displayName || vegPool[0].name).toLowerCase().includes(focus)
    ? vegPool[0]
    : deterministicPick(vegPool, seed + 7);
  const remainingVeg = vegPool.filter(v => v.name !== veg1.name);
  const veg2 = deterministicPick(remainingVeg, seed + 11) || veg1;
  const sauce = deterministicPick(saucePool, seed + 17);

  const ingredients = [
    { name: base.name, qty: base.qty, unit: base.unit, aisle: base.aisle },
    { name: protein.name, qty: protein.qty, unit: protein.unit, aisle: protein.aisle },
    { name: veg1.displayName || veg1.name, qty: veg1.qty, unit: veg1.unit, aisle: veg1.aisle },
    ...(veg2.name !== veg1.name ? [{ name: veg2.displayName || veg2.name, qty: veg2.qty, unit: veg2.unit, aisle: veg2.aisle }] : []),
    ...sauce.ingredients,
  ];

  // Deduplicate identical ingredients while summing quantities
  const dedupedMap = new Map();
  for (const ing of ingredients) {
    const key = `${ing.name.toLowerCase()}::${canonicalUnit(ing.unit)}`;
    const existing = dedupedMap.get(key);
    if (existing) existing.qty += ing.qty;
    else dedupedMap.set(key, { ...ing });
  }
  const finalIngredients = Array.from(dedupedMap.values());

  const vegCookMins = isRaw ? 0 : Math.max(veg1.cookMinutes, veg2.cookMinutes);
  const baseCookMins = isRaw ? 0 : base.cookMinutes;
  const proteinCookMins = isRaw ? 0 : protein.cookMinutes;
  const activeMinutes = 5 + Math.max(baseCookMins, proteinCookMins) + Math.min(vegCookMins, 10);
  const prepMinutes = maxMins > 0 ? Math.min(maxMins, Math.max(10, activeMinutes)) : Math.max(10, activeMinutes);

  const steps = [];
  if (isRaw) {
    steps.push('Wash, peel, and slice all fresh organic produce into crisp bite-sized ribbons or cubes.');
    steps.push(base.rawVerb || base.cookVerb);
    steps.push(`${protein.rawVerb || protein.cookVerb}`);
    steps.push(`${sauce.verb} Let the flavors marinate for 5 minutes before plating.`);
  } else {
    steps.push(base.cookVerb);
    steps.push(protein.cookVerb);
    if (vegCookMins > 0) {
      const vegNames = [veg1.displayName || veg1.name, veg2.displayName || veg2.name].join(' and ').toLowerCase();
      steps.push(`Steam or lightly sauté ${vegNames} for ${vegCookMins} minutes until vibrant and tender-crisp.`);
    } else {
      steps.push(`Slice ${(veg1.displayName || veg1.name).toLowerCase()} and ${(veg2.displayName || veg2.name).toLowerCase()} fresh just before assembling.`);
    }
    steps.push(`${sauce.verb} Drizzle generously over the warm bowls and serve immediately.`);
  }

  const verifiedDiets = intersectsDiets(
    base.diets,
    protein.diets,
    veg1.diets,
    veg2.diets,
    sauce.diets
  );

  // Confirm all requested diets are strictly satisfied
  if (!supportsAll(verifiedDiets, requiredDiets)) {
    return {
      ok: false,
      error: 'Unable to satisfy every selected dietary restriction simultaneously with this combination.',
    };
  }

  const title = `${protein.titleWord} & ${base.titleWord} Bowl with ${sauce.name}`;
  const slugBase = `${protein.titleWord}-${base.titleWord}-${Math.abs(Math.floor(seed)) % 10000}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const assignedMeals = targetMeal !== 'all'
    ? [targetMeal]
    : Array.from(new Set([...base.mealTypes, ...protein.mealTypes])).filter(m => ['breakfast', 'lunch', 'dinner'].includes(m)).slice(0, 2);

  const recipe = {
    id: `gen-${slugBase}`,
    title,
    description: `Custom whole-food bowl pairing ${protein.name.toLowerCase()}, ${base.name.toLowerCase()}, and fresh produce with ${sauce.name.toLowerCase()}.`,
    image: protein.image || veg1.image || 'assets/textures/recipe4.png',
    prepMinutes,
    servings: 2,
    mealTypes: assignedMeals.length ? assignedMeals : ['lunch', 'dinner'],
    diets: verifiedDiets,
    ingredients: finalIngredients,
    steps,
    isGenerated: true,
    createdAt: new Date().toISOString(),
  };

  return { ok: true, recipe, nutrition: calculateRecipeNutrition(recipe) };
}
