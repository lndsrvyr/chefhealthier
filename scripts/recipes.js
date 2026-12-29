import { DIETARY_OPTIONS, RECIPES, filterRecipes, formatQuantity } from '../content/recipes.js';
import {
  calculateRecipeNutrition,
  extractRecipeTimers,
  generateRecipe,
  parseStepDurations,
} from '../content/nutrition.js';
import { bindTimerWidgets } from './timers.js';

const PLAN_STORAGE_KEY = 'healthier_chef_meal_plan_v1';
const GENERATED_STORAGE_KEY = 'healthier_chef_generated_recipes_v1';

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const state = {
  query: '',
  diets: new Set(),
  maxPrepMinutes: 0,
  mealType: 'all',
  sort: 'quickest',
  activeRecipe: null,
  modalServings: 2,
  nutritionMode: 'serving', // 'serving' | 'total'
  generatedRecipes: readJSON(GENERATED_STORAGE_KEY, []),
  latestGenerated: null,
  genSeedCounter: Date.now() % 10000,
  cardTimerSelection: new Map(), // recipeId -> timerIndex
};

const searchInput = document.getElementById('recipeSearch');
const clearSearchBtn = document.getElementById('recipeSearchClear');
const prepSelect = document.getElementById('prepTimeSelect');
const mealSelect = document.getElementById('mealTypeSelect');
const sortSelect = document.getElementById('recipeSortSelect');
const dietContainer = document.getElementById('dietFilterButtons');
const countEl = document.getElementById('recipeCount');
const clearAllBtn = document.getElementById('recipeClearAll');
const emptyResetBtn = document.getElementById('recipeEmptyReset');
const gridEl = document.getElementById('recipeGrid');
const emptyEl = document.getElementById('recipeEmpty');

const generatorRestrictionsEl = document.getElementById('generatorRestrictions');
const generatorFocusEl = document.getElementById('generatorFocus');
const generateBtn = document.getElementById('generateRecipeBtn');
const generatorStatusEl = document.getElementById('generatorStatus');
const generatedPreviewEl = document.getElementById('generatedPreview');

const modal = document.getElementById('recipeModal');
const modalTitle = document.getElementById('recipeModalTitle');
const modalMeta = document.getElementById('recipeModalMeta');
const modalDesc = document.getElementById('recipeModalDesc');
const modalImg = document.getElementById('recipeModalImg');
const modalIngredients = document.getElementById('recipeModalIngredients');
const modalSteps = document.getElementById('recipeModalSteps');
const modalCustomTimerWrap = document.getElementById('modalCustomTimerWrap');
const modalPlanDay = document.getElementById('modalPlanDay');
const modalPlanSlot = document.getElementById('modalPlanSlot');
const modalPlanAddBtn = document.getElementById('modalPlanAddBtn');
const modalPlanStatus = document.getElementById('modalPlanStatus');

const servingMinusBtn = document.getElementById('servingMinus');
const servingPlusBtn = document.getElementById('servingPlus');
const servingValueEl = document.getElementById('servingValue');
const nutModeServingBtn = document.getElementById('nutModeServing');
const nutModeTotalBtn = document.getElementById('nutModeTotal');
const nutritionBasisEl = document.getElementById('nutritionBasisLabel');
const macroGridEl = document.getElementById('recipeMacroGrid');
const macroBarEl = document.getElementById('recipeMacroBar');
const macroLegendEl = document.getElementById('recipeMacroLegend');
const nutritionBreakdownBody = document.getElementById('nutritionBreakdownBody');

const esc = value => String(value || '').replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));

function allRecipes() {
  const custom = Array.isArray(state.generatedRecipes) ? state.generatedRecipes : [];
  return [...custom, ...RECIPES];
}

function readMealPlan() {
  return readJSON(PLAN_STORAGE_KEY, {}) || {};
}

function saveToMealPlan(day, slot, recipeId) {
  const plan = readMealPlan();
  if (!plan[day] || typeof plan[day] !== 'object') plan[day] = {};
  plan[day][slot] = recipeId;
  return writeJSON(PLAN_STORAGE_KEY, plan);
}

function dietLabelList(diets) {
  return (diets || []).map(id => DIETARY_OPTIONS.find(d => d.id === id)?.label || id).join(' · ');
}

function renderTimerMarkup({ id, duration, label, compact = false }) {
  return `
    <div class="step-timer${compact ? ' is-compact' : ''}" data-timer-id="${esc(id)}" data-timer-duration="${duration}" data-timer-label="${esc(label)}">
      <div class="step-timer-top">
        <span class="step-timer-name">${esc(label)}</span>
        <span class="step-timer-readout tabular-nums" data-timer-readout>00:00</span>
      </div>
      <div class="step-timer-track" aria-hidden="true"><span class="step-timer-fill" data-timer-progress></span></div>
      <div class="step-timer-controls">
        <button class="timer-btn timer-btn-primary" type="button" data-timer-toggle>Start</button>
        <button class="timer-btn" type="button" data-timer-minus aria-label="Subtract time">−</button>
        <button class="timer-btn" type="button" data-timer-plus aria-label="Add time">+</button>
        <button class="timer-btn" type="button" data-timer-reset>Reset</button>
      </div>
      <p class="step-timer-status" data-timer-status aria-live="polite" hidden></p>
    </div>
  `;
}

function setupMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('siteMenu');
  const closeBtn = document.getElementById('menuClose');
  if (!toggle || !menu || !closeBtn) return;
  const setOpen = isOpen => {
    menu.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-hidden', String(!isOpen));
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('is-locked', isOpen);
    (isOpen ? closeBtn : toggle).focus();
  };
  toggle.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
}

function updateGeneratorSummary() {
  if (!generatorRestrictionsEl) return;
  const parts = [];
  if (state.diets.size > 0) {
    parts.push(`Restrictions: ${dietLabelList(Array.from(state.diets))}`);
  } else {
    parts.push('Restrictions: All diets (select toggles above to restrict)');
  }
  if (state.mealType !== 'all') {
    parts.push(`Meal: ${state.mealType.charAt(0).toUpperCase() + state.mealType.slice(1)}`);
  }
  if (state.maxPrepMinutes > 0) {
    parts.push(`Max ${state.maxPrepMinutes} min`);
  }
  generatorRestrictionsEl.textContent = parts.join(' · ');
}

function renderDietButtons() {
  if (!dietContainer) return;
  dietContainer.innerHTML = DIETARY_OPTIONS.map(option => {
    const active = state.diets.has(option.id);
    return `<button class="filter-pill${active ? ' is-active' : ''}" type="button" data-diet="${esc(option.id)}" aria-pressed="${active}">${esc(option.label)}</button>`;
  }).join('');

  dietContainer.querySelectorAll('[data-diet]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.diet;
      if (state.diets.has(id)) state.diets.delete(id);
      else state.diets.add(id);
      renderDietButtons();
      updateGeneratorSummary();
      renderRecipes();
    });
  });
}

function hasActiveFilters() {
  return Boolean(state.query.trim() || state.diets.size > 0 || state.maxPrepMinutes > 0 || state.mealType !== 'all');
}

function buildCardTimerBlock(recipe) {
  const timers = extractRecipeTimers(recipe);
  if (!timers.length) return '';
  const selectedIdx = Math.min(state.cardTimerSelection.get(recipe.id) || 0, timers.length - 1);
  const current = timers[selectedIdx];
  const switcher = timers.length > 1
    ? `<div class="card-timer-tabs" role="group" aria-label="Choose cooking step timer">
        ${timers.map((t, idx) => `
          <button type="button" class="card-timer-tab${idx === selectedIdx ? ' is-active' : ''}" data-select-timer="${esc(recipe.id)}:${idx}" aria-pressed="${idx === selectedIdx}">
            Step ${t.stepIndex + 1} · ${esc(t.label)}
          </button>
        `).join('')}
      </div>`
    : `<span class="card-timer-kicker">Step timer · ${esc(current.rangeLabel)}</span>`;

  return `
    <div class="card-timer-block" data-card-timer-host="${esc(recipe.id)}">
      ${switcher}
      ${renderTimerMarkup({
        id: `${recipe.id}:step-${current.stepIndex}`,
        duration: current.seconds,
        label: current.rangeLabel,
        compact: true,
      })}
    </div>
  `;
}

function renderGeneratedPreview() {
  if (!generatedPreviewEl) return;
  const recipe = state.latestGenerated;
  if (!recipe) {
    generatedPreviewEl.hidden = true;
    generatedPreviewEl.innerHTML = '';
    return;
  }

  const nut = calculateRecipeNutrition(recipe);
  const isSaved = state.generatedRecipes.some(item => item.id === recipe.id);
  const timers = extractRecipeTimers(recipe);
  const firstTimer = timers[0];

  generatedPreviewEl.hidden = false;
  generatedPreviewEl.innerHTML = `
    <div class="generated-card">
      <div class="generated-card-media">
        <img src="${esc(recipe.image)}" alt="${esc(recipe.title)}" referrerpolicy="no-referrer">
      </div>
      <div class="generated-card-body">
        <p class="recipe-meta-line tabular-nums">Generated · ${recipe.prepMinutes} min · Serves ${recipe.servings}</p>
        <h3>${esc(recipe.title)}</h3>
        <p class="recipe-catalog-desc">${esc(recipe.description)}</p>
        <p class="recipe-diet-line">${esc(dietLabelList(recipe.diets))}</p>

        <div class="generated-macros tabular-nums" aria-label="Estimated nutrition per serving">
          <div><strong>${nut.perServing.calories}</strong><span>kcal</span></div>
          <div><strong>${nut.perServing.protein}g</strong><span>Protein</span></div>
          <div><strong>${nut.perServing.carbs}g</strong><span>Carbs</span></div>
          <div><strong>${nut.perServing.fat}g</strong><span>Fat</span></div>
        </div>

        ${firstTimer ? renderTimerMarkup({
          id: `${recipe.id}:step-${firstTimer.stepIndex}`,
          duration: firstTimer.seconds,
          label: `Step ${firstTimer.stepIndex + 1} · ${firstTimer.rangeLabel}`,
          compact: true,
        }) : ''}

        <div class="generated-actions">
          <button class="button button-dark" type="button" id="genOpenModalBtn">View full recipe &amp; timers</button>
          <button class="button button-light" type="button" id="genSaveBtn"${isSaved ? ' disabled' : ''}>${isSaved ? 'Saved to catalog' : 'Save to my recipes'}</button>
          <button class="text-link" type="button" id="genRegenerateBtn">Generate another <span>↻</span></button>
        </div>
      </div>
    </div>
  `;

  bindTimerWidgets(generatedPreviewEl);

  generatedPreviewEl.querySelector('#genOpenModalBtn')?.addEventListener('click', () => {
    openRecipeModal(recipe);
  });
  generatedPreviewEl.querySelector('#genSaveBtn')?.addEventListener('click', () => {
    if (state.generatedRecipes.some(item => item.id === recipe.id)) return;
    state.generatedRecipes = [recipe, ...state.generatedRecipes];
    writeJSON(GENERATED_STORAGE_KEY, state.generatedRecipes);
    renderGeneratedPreview();
    renderRecipes();
    generatorStatusEl.textContent = `Saved "${recipe.title}" to your recipe catalog and weekly meal planner.`;
  });
  generatedPreviewEl.querySelector('#genRegenerateBtn')?.addEventListener('click', handleGenerateRecipe);
}

function handleGenerateRecipe() {
  state.genSeedCounter += 1;
  const result = generateRecipe({
    diets: Array.from(state.diets),
    mealType: state.mealType,
    maxPrepMinutes: state.maxPrepMinutes,
    focusIngredient: generatorFocusEl?.value || '',
    seed: state.genSeedCounter,
  });

  if (!result.ok) {
    state.latestGenerated = null;
    renderGeneratedPreview();
    if (generatorStatusEl) generatorStatusEl.textContent = result.error;
    return;
  }

  state.latestGenerated = result.recipe;
  if (generatorStatusEl) {
    const activeLabel = state.diets.size
      ? `Verified for ${dietLabelList(Array.from(state.diets))}.`
      : 'Generated using whole-food kitchen staples.';
    generatorStatusEl.textContent = `${activeLabel} Estimated ${result.nutrition.perServing.calories} kcal per serving.`;
  }
  renderGeneratedPreview();
}

function renderRecipes() {
  const pool = allRecipes();
  const results = filterRecipes(pool, {
    query: state.query,
    diets: Array.from(state.diets),
    maxPrepMinutes: state.maxPrepMinutes,
    mealType: state.mealType,
    sort: state.sort,
  });

  if (clearSearchBtn) clearSearchBtn.hidden = !state.query.length;
  if (clearAllBtn) clearAllBtn.hidden = !hasActiveFilters();
  if (countEl) {
    countEl.textContent = `Showing ${results.length} of ${pool.length} ${pool.length === 1 ? 'recipe' : 'recipes'}`;
  }

  if (!gridEl) return;
  if (!results.length) {
    gridEl.innerHTML = '';
    gridEl.hidden = true;
    if (emptyEl) emptyEl.hidden = false;
    return;
  }

  gridEl.hidden = false;
  if (emptyEl) emptyEl.hidden = true;

  gridEl.innerHTML = results.map(recipe => {
    const nut = calculateRecipeNutrition(recipe);
    const mealLabels = recipe.mealTypes.map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(', ');
    return `
      <article class="recipe-catalog-card" data-recipe-id="${esc(recipe.id)}">
        <div class="recipe-catalog-media">
          <img src="${esc(recipe.image)}" alt="${esc(recipe.title)}" loading="lazy" referrerpolicy="no-referrer">
        </div>
        <div class="recipe-catalog-body">
          <p class="recipe-meta-line tabular-nums">${recipe.isGenerated ? 'Custom · ' : ''}${recipe.prepMinutes} min <span aria-hidden="true">·</span> ${esc(mealLabels)} <span aria-hidden="true">·</span> Serves ${recipe.servings}</p>
          <h2>${esc(recipe.title)}</h2>
          <p class="recipe-catalog-desc">${esc(recipe.description)}</p>
          <p class="recipe-macro-line tabular-nums" aria-label="Estimated nutrition per serving">${nut.perServing.calories} kcal · ${nut.perServing.protein}g P · ${nut.perServing.carbs}g C · ${nut.perServing.fat}g F</p>
          <p class="recipe-diet-line">${esc(dietLabelList(recipe.diets))}</p>
          ${buildCardTimerBlock(recipe)}
          <div class="recipe-card-actions">
            <button class="button button-dark" type="button" data-open-recipe="${esc(recipe.id)}">View recipe</button>
            <div class="recipe-card-secondary">
              ${recipe.isGenerated ? `<button class="text-link recipe-delete-btn" type="button" data-delete-recipe="${esc(recipe.id)}">Remove</button>` : ''}
              <a class="text-link" href="meal-planner.html?add=${encodeURIComponent(recipe.id)}">Plan meal <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  gridEl.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      if (!img.src.endsWith('/assets/photos/recipe1.jpg')) img.src = 'assets/photos/recipe1.jpg';
    }, { once: true });
  });

  bindTimerWidgets(gridEl);

  gridEl.querySelectorAll('[data-select-timer]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [recipeId, idxStr] = btn.dataset.selectTimer.split(':');
      state.cardTimerSelection.set(recipeId, Number(idxStr) || 0);
      const host = gridEl.querySelector(`[data-card-timer-host="${recipeId}"]`);
      const recipe = pool.find(r => r.id === recipeId);
      if (host && recipe) {
        host.outerHTML = buildCardTimerBlock(recipe);
        const updatedHost = gridEl.querySelector(`[data-card-timer-host="${recipeId}"]`);
        if (updatedHost) {
          bindTimerWidgets(updatedHost);
          bindCardTimerTabClicks(updatedHost);
        }
      }
    });
  });

  gridEl.querySelectorAll('[data-open-recipe]').forEach(btn => {
    btn.addEventListener('click', () => {
      const recipe = pool.find(r => r.id === btn.dataset.openRecipe);
      if (recipe) openRecipeModal(recipe);
    });
  });

  gridEl.querySelectorAll('[data-delete-recipe]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteRecipe;
      state.generatedRecipes = state.generatedRecipes.filter(r => r.id !== id);
      writeJSON(GENERATED_STORAGE_KEY, state.generatedRecipes);
      renderRecipes();
      if (state.latestGenerated?.id === id) renderGeneratedPreview();
    });
  });
}

function bindCardTimerTabClicks(container) {
  const pool = allRecipes();
  container.querySelectorAll('[data-select-timer]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [recipeId, idxStr] = btn.dataset.selectTimer.split(':');
      state.cardTimerSelection.set(recipeId, Number(idxStr) || 0);
      const recipe = pool.find(r => r.id === recipeId);
      if (recipe) {
        container.outerHTML = buildCardTimerBlock(recipe);
        const nextHost = gridEl.querySelector(`[data-card-timer-host="${recipeId}"]`);
        if (nextHost) {
          bindTimerWidgets(nextHost);
          bindCardTimerTabClicks(nextHost);
        }
      }
    });
  });
}

function renderModalNutritionAndIngredients() {
  const recipe = state.activeRecipe;
  if (!recipe) return;

  const nut = calculateRecipeNutrition(recipe, state.modalServings);
  const scale = nut.scale;
  const active = state.nutritionMode === 'total' ? nut.total : nut.perServing;

  if (servingValueEl) {
    servingValueEl.textContent = `${state.modalServings} ${state.modalServings === 1 ? 'serving' : 'servings'}`;
  }
  if (nutModeServingBtn && nutModeTotalBtn) {
    nutModeServingBtn.classList.toggle('is-active', state.nutritionMode === 'serving');
    nutModeServingBtn.setAttribute('aria-pressed', String(state.nutritionMode === 'serving'));
    nutModeTotalBtn.classList.toggle('is-active', state.nutritionMode === 'total');
    nutModeTotalBtn.setAttribute('aria-pressed', String(state.nutritionMode === 'total'));
  }
  if (nutritionBasisEl) {
    nutritionBasisEl.textContent = state.nutritionMode === 'total'
      ? `Whole recipe total (${state.modalServings} ${state.modalServings === 1 ? 'serving' : 'servings'})`
      : `Per serving (recipe scaled to ${state.modalServings} ${state.modalServings === 1 ? 'serving' : 'servings'})`;
  }

  if (macroGridEl) {
    macroGridEl.innerHTML = `
      <div class="macro-cell"><span class="macro-label">Calories</span><strong class="tabular-nums">${active.calories}</strong><small>kcal</small></div>
      <div class="macro-cell"><span class="macro-label">Protein</span><strong class="tabular-nums">${active.protein}g</strong><small>${nut.macroPercent.protein}% of energy</small></div>
      <div class="macro-cell"><span class="macro-label">Carbs</span><strong class="tabular-nums">${active.carbs}g</strong><small>${active.fiber}g fiber</small></div>
      <div class="macro-cell"><span class="macro-label">Fats</span><strong class="tabular-nums">${active.fat}g</strong><small>${nut.macroPercent.fat}% of energy</small></div>
    `;
  }

  if (macroBarEl) {
    macroBarEl.innerHTML = `
      <span class="macro-seg-protein" style="width:${nut.macroPercent.protein}%"></span>
      <span class="macro-seg-carbs" style="width:${nut.macroPercent.carbs}%"></span>
      <span class="macro-seg-fat" style="width:${nut.macroPercent.fat}%"></span>
    `;
  }
  if (macroLegendEl) {
    macroLegendEl.textContent = `Energy split: Protein ${nut.macroPercent.protein}% · Carbohydrates ${nut.macroPercent.carbs}% · Fats ${nut.macroPercent.fat}%`;
  }

  if (nutritionBreakdownBody) {
    const divisor = state.nutritionMode === 'total' ? 1 : state.modalServings;
    nutritionBreakdownBody.innerHTML = nut.items.map(item => `
      <tr>
        <td>${esc(item.name)}</td>
        <td class="tabular-nums">${Math.round(item.kcal / divisor)} kcal</td>
        <td class="tabular-nums">${(item.protein / divisor).toFixed(1)}g</td>
        <td class="tabular-nums">${(item.carbs / divisor).toFixed(1)}g</td>
        <td class="tabular-nums">${(item.fat / divisor).toFixed(1)}g</td>
      </tr>
    `).join('');
  }

  if (modalIngredients) {
    modalIngredients.innerHTML = recipe.ingredients.map(ing => {
      const scaledQty = formatQuantity(ing.qty * scale);
      const amount = ing.unit ? `${scaledQty} ${ing.unit}` : scaledQty;
      return `<li><span class="tabular-nums">${esc(amount)}</span> ${esc(ing.name)}</li>`;
    }).join('');
  }
}

let lastFocused = null;

function openRecipeModal(recipe) {
  if (!modal) return;
  state.activeRecipe = recipe;
  state.modalServings = Math.max(1, Number(recipe.servings) || 2);
  lastFocused = document.activeElement;

  modalMeta.textContent = `${recipe.isGenerated ? 'Custom Recipe · ' : ''}${recipe.prepMinutes} min prep · ${dietLabelList(recipe.diets)}`;
  modalTitle.textContent = recipe.title;
  modalDesc.textContent = recipe.description;
  modalImg.src = recipe.image;
  modalImg.alt = recipe.title;
  modalPlanStatus.textContent = '';

  if (recipe.mealTypes[0] && modalPlanSlot) {
    modalPlanSlot.value = recipe.mealTypes[0];
  }

  renderModalNutritionAndIngredients();

  modalSteps.innerHTML = recipe.steps.map((step, idx) => {
    const parsed = parseStepDurations(step);
    const timerHtml = parsed.length
      ? renderTimerMarkup({
          id: `${recipe.id}:step-${idx}`,
          duration: parsed[0].seconds,
          label: `Step ${idx + 1} · ${parsed[0].rangeLabel}`,
          compact: true,
        })
      : '';
    return `<li><p class="recipe-step-text">${esc(step)}</p>${timerHtml}</li>`;
  }).join('');

  if (modalCustomTimerWrap) {
    modalCustomTimerWrap.innerHTML = `
      <span class="eyebrow">Extra kitchen timer</span>
      <form class="custom-timer-form" id="modalCustomTimerForm">
        <label><span class="visually-hidden">Minutes</span><input id="customTimerMinutes" type="number" min="1" max="180" value="5"></label>
        <span>min</span>
        <button class="timer-btn timer-btn-primary" type="submit">Set timer</button>
      </form>
      <div id="modalCustomTimerHost"></div>
    `;
    const form = modalCustomTimerWrap.querySelector('#modalCustomTimerForm');
    const host = modalCustomTimerWrap.querySelector('#modalCustomTimerHost');
    form?.addEventListener('submit', event => {
      event.preventDefault();
      const mins = Math.max(1, Math.min(180, Number(form.querySelector('#customTimerMinutes').value) || 5));
      const customId = `${recipe.id}:custom-${Date.now()}`;
      host.innerHTML = renderTimerMarkup({
        id: customId,
        duration: mins * 60,
        label: `Custom · ${mins} min`,
        compact: true,
      });
      bindTimerWidgets(host);
    });
  }

  bindTimerWidgets(modalSteps);

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  modal.querySelector('.modal-close')?.focus();
}

function closeRecipeModal() {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
  lastFocused?.focus?.();
}

function resetAllFilters() {
  state.query = '';
  state.diets.clear();
  state.maxPrepMinutes = 0;
  state.mealType = 'all';
  if (searchInput) searchInput.value = '';
  if (prepSelect) prepSelect.value = '0';
  if (mealSelect) mealSelect.value = 'all';
  renderDietButtons();
  updateGeneratorSummary();
  renderRecipes();
}

// URL query support (e.g. ?diet=vegan&maxTime=30)
const params = new URLSearchParams(location.search);
if (params.get('q')) {
  state.query = params.get('q');
  if (searchInput) searchInput.value = state.query;
}
if (params.get('diet')) {
  params.get('diet').split(',').map(s => s.trim().toLowerCase()).forEach(d => {
    if (DIETARY_OPTIONS.some(opt => opt.id === d)) state.diets.add(d);
  });
}
if (params.get('maxTime')) {
  const mt = Number(params.get('maxTime'));
  if ([15, 30, 45].includes(mt)) {
    state.maxPrepMinutes = mt;
    if (prepSelect) prepSelect.value = String(mt);
  }
}

searchInput?.addEventListener('input', event => {
  state.query = event.target.value;
  renderRecipes();
});
clearSearchBtn?.addEventListener('click', () => {
  state.query = '';
  if (searchInput) {
    searchInput.value = '';
    searchInput.focus();
  }
  renderRecipes();
});
prepSelect?.addEventListener('change', event => {
  state.maxPrepMinutes = Number(event.target.value) || 0;
  updateGeneratorSummary();
  renderRecipes();
});
mealSelect?.addEventListener('change', event => {
  state.mealType = event.target.value || 'all';
  updateGeneratorSummary();
  renderRecipes();
});
sortSelect?.addEventListener('change', event => {
  state.sort = event.target.value || 'quickest';
  renderRecipes();
});
clearAllBtn?.addEventListener('click', resetAllFilters);
emptyResetBtn?.addEventListener('click', resetAllFilters);
generateBtn?.addEventListener('click', handleGenerateRecipe);

servingMinusBtn?.addEventListener('click', () => {
  state.modalServings = Math.max(1, state.modalServings - 1);
  renderModalNutritionAndIngredients();
});
servingPlusBtn?.addEventListener('click', () => {
  state.modalServings = Math.min(12, state.modalServings + 1);
  renderModalNutritionAndIngredients();
});
nutModeServingBtn?.addEventListener('click', () => {
  state.nutritionMode = 'serving';
  renderModalNutritionAndIngredients();
});
nutModeTotalBtn?.addEventListener('click', () => {
  state.nutritionMode = 'total';
  renderModalNutritionAndIngredients();
});

modal?.querySelectorAll('[data-close-modal]').forEach(el => {
  el.addEventListener('click', closeRecipeModal);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && modal?.classList.contains('is-open')) {
    closeRecipeModal();
  }
});

modalPlanAddBtn?.addEventListener('click', () => {
  if (!state.activeRecipe) return;
  // Auto-save custom generated recipe so the Meal Planner can resolve its ingredients
  if (state.activeRecipe.isGenerated && !state.generatedRecipes.some(r => r.id === state.activeRecipe.id)) {
    state.generatedRecipes = [state.activeRecipe, ...state.generatedRecipes];
    writeJSON(GENERATED_STORAGE_KEY, state.generatedRecipes);
    renderRecipes();
  }
  const day = modalPlanDay?.value || 'mon';
  const slot = modalPlanSlot?.value || 'dinner';
  const dayLabel = modalPlanDay?.options[modalPlanDay.selectedIndex]?.textContent || day;
  const slotLabel = modalPlanSlot?.options[modalPlanSlot.selectedIndex]?.textContent || slot;
  const saved = saveToMealPlan(day, slot, state.activeRecipe.id);
  modalPlanStatus.textContent = saved
    ? `Added to ${dayLabel} ${slotLabel}.`
    : 'Unable to save to browser storage.';
});

setupMobileMenu();
renderDietButtons();
updateGeneratorSummary();
renderRecipes();
