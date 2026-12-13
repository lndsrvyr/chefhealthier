import { DIETARY_OPTIONS, RECIPES, filterRecipes, formatQuantity } from '../content/recipes.js';

const PLAN_STORAGE_KEY = 'healthier_chef_meal_plan_v1';

const state = {
  query: '',
  diets: new Set(),
  maxPrepMinutes: 0,
  mealType: 'all',
  sort: 'quickest',
  activeRecipe: null,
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

const modal = document.getElementById('recipeModal');
const modalTitle = document.getElementById('recipeModalTitle');
const modalMeta = document.getElementById('recipeModalMeta');
const modalDesc = document.getElementById('recipeModalDesc');
const modalImg = document.getElementById('recipeModalImg');
const modalIngredients = document.getElementById('recipeModalIngredients');
const modalSteps = document.getElementById('recipeModalSteps');
const modalPlanDay = document.getElementById('modalPlanDay');
const modalPlanSlot = document.getElementById('modalPlanSlot');
const modalPlanAddBtn = document.getElementById('modalPlanAddBtn');
const modalPlanStatus = document.getElementById('modalPlanStatus');

const esc = value => String(value || '').replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));

function readMealPlan() {
  try {
    return JSON.parse(localStorage.getItem(PLAN_STORAGE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function saveToMealPlan(day, slot, recipeId) {
  const plan = readMealPlan();
  if (!plan[day] || typeof plan[day] !== 'object') plan[day] = {};
  plan[day][slot] = recipeId;
  try {
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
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
      renderRecipes();
    });
  });
}

function hasActiveFilters() {
  return Boolean(state.query.trim() || state.diets.size > 0 || state.maxPrepMinutes > 0 || state.mealType !== 'all');
}

function renderRecipes() {
  const results = filterRecipes(RECIPES, {
    query: state.query,
    diets: Array.from(state.diets),
    maxPrepMinutes: state.maxPrepMinutes,
    mealType: state.mealType,
    sort: state.sort,
  });

  if (clearSearchBtn) clearSearchBtn.hidden = !state.query.length;
  if (clearAllBtn) clearAllBtn.hidden = !hasActiveFilters();
  if (countEl) {
    countEl.textContent = `Showing ${results.length} of ${RECIPES.length} ${RECIPES.length === 1 ? 'recipe' : 'recipes'}`;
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
    const dietLabels = recipe.diets.map(id => DIETARY_OPTIONS.find(d => d.id === id)?.label || id).join(' · ');
    const mealLabels = recipe.mealTypes.map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(', ');
    return `
      <article class="recipe-catalog-card" data-recipe-id="${esc(recipe.id)}">
        <div class="recipe-catalog-media">
          <img src="${esc(recipe.image)}" alt="${esc(recipe.title)}" loading="lazy" referrerpolicy="no-referrer">
        </div>
        <div class="recipe-catalog-body">
          <p class="recipe-meta-line tabular-nums">${recipe.prepMinutes} min <span aria-hidden="true">·</span> ${esc(mealLabels)} <span aria-hidden="true">·</span> Serves ${recipe.servings}</p>
          <h2>${esc(recipe.title)}</h2>
          <p class="recipe-catalog-desc">${esc(recipe.description)}</p>
          <p class="recipe-diet-line">${esc(dietLabels)}</p>
          <div class="recipe-card-actions">
            <button class="button button-dark" type="button" data-open-recipe="${esc(recipe.id)}">View recipe</button>
            <a class="text-link" href="meal-planner.html?add=${encodeURIComponent(recipe.id)}">Plan meal <span aria-hidden="true">↗</span></a>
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

  gridEl.querySelectorAll('[data-open-recipe]').forEach(btn => {
    btn.addEventListener('click', () => {
      const recipe = RECIPES.find(r => r.id === btn.dataset.openRecipe);
      if (recipe) openRecipeModal(recipe);
    });
  });
}

let lastFocused = null;

function openRecipeModal(recipe) {
  if (!modal) return;
  state.activeRecipe = recipe;
  lastFocused = document.activeElement;

  const dietLabels = recipe.diets.map(id => DIETARY_OPTIONS.find(d => d.id === id)?.label || id).join(' · ');
  modalMeta.textContent = `${recipe.prepMinutes} min prep · Serves ${recipe.servings} · ${dietLabels}`;
  modalTitle.textContent = recipe.title;
  modalDesc.textContent = recipe.description;
  modalImg.src = recipe.image;
  modalImg.alt = recipe.title;
  modalPlanStatus.textContent = '';

  if (recipe.mealTypes[0] && modalPlanSlot) {
    modalPlanSlot.value = recipe.mealTypes[0];
  }

  modalIngredients.innerHTML = recipe.ingredients.map(ing => {
    const qty = formatQuantity(ing.qty);
    const amount = ing.unit ? `${qty} ${ing.unit}` : qty;
    return `<li><span class="tabular-nums">${esc(amount)}</span> ${esc(ing.name)}</li>`;
  }).join('');

  modalSteps.innerHTML = recipe.steps.map(step => `<li>${esc(step)}</li>`).join('');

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
  renderRecipes();
});
mealSelect?.addEventListener('change', event => {
  state.mealType = event.target.value || 'all';
  renderRecipes();
});
sortSelect?.addEventListener('change', event => {
  state.sort = event.target.value || 'quickest';
  renderRecipes();
});
clearAllBtn?.addEventListener('click', resetAllFilters);
emptyResetBtn?.addEventListener('click', resetAllFilters);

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
renderRecipes();
