import test from 'node:test';
import assert from 'node:assert/strict';
import { RECIPES } from '../content/recipes.js';
import {
  calculateRecipeNutrition,
  extractRecipeTimers,
  formatTimerSeconds,
  generateRecipe,
  parseStepDurations,
} from '../content/nutrition.js';

test('calculateRecipeNutrition matches every ingredient across all curated recipes', () => {
  for (const recipe of RECIPES) {
    const nut = calculateRecipeNutrition(recipe);
    assert.ok(nut.perServing.calories > 50, `${recipe.id} should have realistic calories`);
    assert.ok(nut.perServing.fat >= 0 && nut.perServing.carbs >= 0 && nut.perServing.protein >= 0);
    const unmatched = nut.items.filter(item => !item.matched).map(item => item.name);
    assert.deepEqual(unmatched, [], `Unmatched nutrition ingredients in ${recipe.id}: ${unmatched.join(', ')}`);
  }
});

test('calculateRecipeNutrition scales batch totals and preserves per-serving macros', () => {
  const recipe = RECIPES.find(r => r.id === 'ginger-lime-wild-salmon');
  const base = calculateRecipeNutrition(recipe, 2);
  const doubled = calculateRecipeNutrition(recipe, 4);
  assert.ok(Math.abs(doubled.total.calories - base.total.calories * 2) <= 2);
  assert.ok(Math.abs(doubled.perServing.calories - base.perServing.calories) <= 1);
  assert.equal(base.macroPercent.protein + base.macroPercent.carbs + base.macroPercent.fat,
    Math.round(((base.total.protein * 4) / Math.max(1, base.total.protein * 4 + base.total.carbs * 4 + base.total.fat * 9)) * 100) +
    Math.round(((base.total.carbs * 4) / Math.max(1, base.total.protein * 4 + base.total.carbs * 4 + base.total.fat * 9)) * 100) +
    Math.round(((base.total.fat * 9) / Math.max(1, base.total.protein * 4 + base.total.carbs * 4 + base.total.fat * 9)) * 100)
  );
});

test('parseStepDurations and formatTimerSeconds handle ranges, seconds, and minutes', () => {
  const range = parseStepDurations('Cover and simmer gently for 12–15 minutes until tender.');
  assert.equal(range.length, 1);
  assert.equal(range[0].seconds, 720);
  assert.equal(range[0].rangeLabel, '12–15 min');

  const secs = parseStepDurations('Bloom curry powder and ginger for 45 seconds.');
  assert.equal(secs.length, 1);
  assert.equal(secs[0].seconds, 45);
  assert.equal(secs[0].label, '45 sec');

  assert.equal(formatTimerSeconds(0), '00:00');
  assert.equal(formatTimerSeconds(75), '01:15');
  assert.equal(formatTimerSeconds(3661), '1:01:01');

  const curry = RECIPES.find(r => r.id === 'coconut-curry-cauliflower');
  const timers = extractRecipeTimers(curry);
  assert.ok(timers.length >= 2);
});

test('generateRecipe strictly respects vegan, keto, dairy-free, gluten-free, paleo, and raw restrictions', () => {
  const combos = [
    ['vegan'],
    ['keto'],
    ['vegan', 'keto', 'dairy-free', 'gluten-free'],
    ['vegan', 'keto', 'dairy-free', 'gluten-free', 'paleo', 'raw'],
    ['keto', 'paleo', 'dairy-free', 'gluten-free'],
    ['vegan', 'gluten-free', 'dairy-free'],
  ];

  for (const diets of combos) {
    for (let seed = 1; seed <= 6; seed++) {
      const res = generateRecipe({ diets, seed });
      assert.equal(res.ok, true, `Expected valid recipe for [${diets.join(', ')}] seed ${seed}: ${res.error}`);
      for (const diet of diets) {
        assert.ok(res.recipe.diets.includes(diet), `Generated recipe ${res.recipe.title} missing ${diet}`);
      }
      assert.ok(res.nutrition.perServing.calories > 50, 'Generated recipe must compute nutrition');
      const unmatched = res.nutrition.items.filter(item => !item.matched);
      assert.equal(unmatched.length, 0, `Unmatched generated ingredients: ${unmatched.map(u => u.name).join(', ')}`);
      const timers = extractRecipeTimers(res.recipe);
      assert.ok(timers.length >= 1, 'Generated recipe must include at least one step timer');
    }
  }
});
