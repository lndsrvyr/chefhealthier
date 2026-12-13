import test from 'node:test';
import assert from 'node:assert/strict';
import { RECIPES, consolidateGroceryList, filterRecipes, formatQuantity } from '../content/recipes.js';

test('filterRecipes filters by dietary preferences (AND match) and max prep time', () => {
  const veganKetoQuick = filterRecipes(RECIPES, {
    diets: ['vegan', 'keto'],
    maxPrepMinutes: 15,
  });
  assert.ok(veganKetoQuick.length >= 3);
  for (const recipe of veganKetoQuick) {
    assert.ok(recipe.diets.includes('vegan'));
    assert.ok(recipe.diets.includes('keto'));
    assert.ok(recipe.prepMinutes <= 15);
  }
});

test('filterRecipes supports ingredient search, meal type, and sorting', () => {
  const misoMatches = filterRecipes(RECIPES, { query: 'miso', mealType: 'lunch' });
  assert.equal(misoMatches.length, 1);
  assert.equal(misoMatches[0].id, 'japanese-rice-balls');

  const longestFirst = filterRecipes(RECIPES, { sort: 'longest' });
  for (let i = 1; i < longestFirst.length; i++) {
    assert.ok(longestFirst[i - 1].prepMinutes >= longestFirst[i].prepMinutes);
  }

  const alpha = filterRecipes(RECIPES, { sort: 'alpha' });
  for (let i = 1; i < alpha.length; i++) {
    assert.ok(alpha[i - 1].title.localeCompare(alpha[i].title) <= 0);
  }
});

test('consolidateGroceryList merges duplicate ingredients, scales portions, and combines tsp + tbsp', () => {
  const plan = {
    mon: {
      breakfast: 'reishi-cacao-elixir', // 1 tbsp raw cacao, 1 tsp virgin coconut oil, 3 tbsp coconut milk, 1 tsp stevia
      lunch: 'hemp-seed-pesto-zoodles', // 4 tbsp extra virgin olive oil, 1 clove garlic, 0.5 lemon
      dinner: 'coconut-curry-cauliflower', // 1 tbsp virgin coconut oil, 1 can coconut milk, 1 lime
    },
    tue: {
      breakfast: 'cacao-chaga-energy-balls', // 3 tsp raw cacao, 2 tbsp virgin coconut oil
      lunch: 'roasted-beets-basil-hazelnuts', // 2 tbsp extra virgin olive oil, 0.5 cup basil
    },
  };

  const groups = consolidateGroceryList(plan, RECIPES, 1);
  assert.ok(groups.length >= 4);

  const flat = groups.flatMap(g => g.items);
  // Extra virgin olive oil: 4 tbsp + 2 tbsp = 6 tbsp across 2 meals
  const oliveOil = flat.find(item => item.name === 'Extra virgin olive oil');
  assert.ok(oliveOil);
  assert.equal(oliveOil.qty, 6);
  assert.equal(oliveOil.unit, 'tbsp');
  assert.equal(oliveOil.mealCount, 2);

  // Raw cacao powder: 1 tbsp + 3 tsp = 2 tbsp
  const cacao = flat.find(item => item.name === 'Raw cacao powder');
  assert.ok(cacao);
  assert.equal(cacao.qty, 2);
  assert.equal(cacao.unit, 'tbsp');

  // Virgin coconut oil: 1 tsp + 1 tbsp + 2 tbsp = 3.333... tbsp
  const coconutOil = flat.find(item => item.name === 'Virgin coconut oil');
  assert.ok(coconutOil);
  assert.ok(Math.abs(coconutOil.qty - (3 + 1 / 3)) < 0.01);

  // Check portion scaling (2x)
  const doubled = consolidateGroceryList(plan, RECIPES, 2).flatMap(g => g.items);
  const doubledOil = doubled.find(item => item.name === 'Extra virgin olive oil');
  assert.equal(doubledOil.qty, 12);
});

test('formatQuantity renders readable culinary fractions', () => {
  assert.equal(formatQuantity(0.5), '½');
  assert.equal(formatQuantity(1.25), '1 ¼');
  assert.equal(formatQuantity(2.75), '2 ¾');
  assert.equal(formatQuantity(3), '3');
});
