import { DIETARY_OPTIONS, RECIPES, consolidateGroceryList, filterRecipes } from '../content/recipes.js';
import { calculateRecipeNutrition } from '../content/nutrition.js';

const PLAN_STORAGE_KEY = 'healthier_chef_meal_plan_v1';
const CHECKED_STORAGE_KEY = 'healthier_chef_grocery_checked_v1';
const SCALE_STORAGE_KEY = 'healthier_chef_portion_scale_v1';
const GENERATED_STORAGE_KEY = 'healthier_chef_generated_recipes_v1';

const DAYS = [
  { id: 'mon', label: 'Monday', short: 'Mon' },
  { id: 'tue', label: 'Tuesday', short: 'Tue' },
  { id: 'wed', label: 'Wednesday', short: 'Wed' },
  { id: 'thu', label: 'Thursday', short: 'Thu' },
  { id: 'fri', label: 'Friday', short: 'Fri' },
  { id: 'sat', label: 'Saturday', short: 'Sat' },
  { id: 'sun', label: 'Sunday', short: 'Sun' },
];

const SLOTS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
];

const SAMPLE_WEEK = {
  mon: { breakfast: 'reishi-cacao-elixir', lunch: 'seasonal-citrus-turmeric-salad', dinner: 'ginger-lime-wild-salmon' },
  tue: { breakfast: 'collagen-berry-smoothie', lunch: 'hemp-seed-pesto-zoodles', dinner: 'coconut-curry-cauliflower' },
  wed: { breakfast: 'cacao-chaga-energy-balls', lunch: 'red-quinoa-green-beans-kraut', dinner: 'black-bean-sweet-potato-stew' },
  thu: { breakfast: 'reishi-cacao-elixir', lunch: 'japanese-rice-balls', dinner: 'roasted-beets-basil-hazelnuts' },
  fri: { breakfast: 'collagen-berry-smoothie', lunch: 'arugula-roasted-potato-mushroom', dinner: 'ginger-lime-wild-salmon' },
  sat: { breakfast: 'cacao-chaga-energy-balls', lunch: 'hemp-seed-pesto-zoodles', dinner: 'coconut-curry-cauliflower' },
  sun: { breakfast: 'seasonal-citrus-turmeric-salad', lunch: 'roasted-beets-basil-hazelnuts', dinner: 'black-bean-sweet-potato-stew' },
};

const esc = value => String(value || '').replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));

function readStorageJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function readGeneratedRecipes() {
  const saved = readStorageJSON(GENERATED_STORAGE_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

function getAllRecipes() {
  return [...readGeneratedRecipes(), ...RECIPES];
}

function findRecipeById(id) {
  return getAllRecipes().find(recipe => recipe.id === id) || null;
}

const state = {
  plan: readStorageJSON(PLAN_STORAGE_KEY, {}),
  checkedItems: new Set(readStorageJSON(CHECKED_STORAGE_KEY, [])),
  scale: Number(readStorageJSON(SCALE_STORAGE_KEY, 1)) || 1,
  query: '',
  diets: new Set(),
  maxPrepMinutes: 0,
  dragPayload: null,
  assignRecipe: null,
};

const libraryListEl = document.getElementById('plannerRecipeList');
const dietFiltersEl = document.getElementById('plannerDietFilters');
const searchInputEl = document.getElementById('plannerSearch');
const maxTimeEl = document.getElementById('plannerMaxTime');
const daysGridEl = document.getElementById('plannerDaysGrid');
const summaryEl = document.getElementById('plannerSummary');
const portionScaleEl = document.getElementById('portionScale');
const loadSampleBtn = document.getElementById('loadSampleWeek');
const clearWeekBtn = document.getElementById('clearWeekBtn');
const bannerEl = document.getElementById('plannerBanner');

const groceryGridEl = document.getElementById('groceryGrid');
const groceryEmptyEl = document.getElementById('groceryEmpty');
const grocerySubtitleEl = document.getElementById('grocerySubtitle');
const groceryStatusEl = document.getElementById('groceryStatus');
const copyGroceryBtn = document.getElementById('copyGroceryBtn');
const printGroceryBtn = document.getElementById('printGroceryBtn');
const uncheckGroceryBtn = document.getElementById('uncheckGroceryBtn');

const assignModal = document.getElementById('assignModal');
const assignTitleEl = document.getElementById('assignModalTitle');
const assignMetaEl = document.getElementById('assignModalMeta');
const assignDescEl = document.getElementById('assignModalDesc');
const assignDaySelect = document.getElementById('assignDaySelect');
const assignSlotSelect = document.getElementById('assignSlotSelect');
const assignConfirmBtn = document.getElementById('assignConfirmBtn');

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

function showBanner(text) {
  if (!bannerEl) return;
  if (!text) {
    bannerEl.hidden = true;
    bannerEl.textContent = '';
    return;
  }
  bannerEl.textContent = text;
  bannerEl.hidden = false;
}

function setSlotRecipe(dayId, slotId, recipeId) {
  if (!state.plan[dayId] || typeof state.plan[dayId] !== 'object') {
    state.plan[dayId] = {};
  }
  if (recipeId) state.plan[dayId][slotId] = recipeId;
  else delete state.plan[dayId][slotId];
  writeStorageJSON(PLAN_STORAGE_KEY, state.plan);
  renderCalendar();
  renderGroceryList();
}

function moveOrSwapSlot(fromDay, fromSlot, toDay, toSlot) {
  if (fromDay === toDay && fromSlot === toSlot) return;
  const sourceId = state.plan?.[fromDay]?.[fromSlot];
  if (!sourceId) return;
  const targetId = state.plan?.[toDay]?.[toSlot] || null;
  if (!state.plan[toDay]) state.plan[toDay] = {};
  state.plan[toDay][toSlot] = sourceId;
  if (targetId) {
    state.plan[fromDay][fromSlot] = targetId;
  } else {
    delete state.plan[fromDay][fromSlot];
  }
  writeStorageJSON(PLAN_STORAGE_KEY, state.plan);
  renderCalendar();
  renderGroceryList();
}

function renderDietFilters() {
  if (!dietFiltersEl) return;
  dietFiltersEl.innerHTML = DIETARY_OPTIONS.map(opt => {
    const active = state.diets.has(opt.id);
    return `<button class="filter-pill${active ? ' is-active' : ''}" type="button" data-planner-diet="${esc(opt.id)}" aria-pressed="${active}">${esc(opt.label)}</button>`;
  }).join('');

  dietFiltersEl.querySelectorAll('[data-planner-diet]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.plannerDiet;
      if (state.diets.has(id)) state.diets.delete(id);
      else state.diets.add(id);
      renderDietFilters();
      renderLibrary();
    });
  });
}

function renderLibrary() {
  if (!libraryListEl) return;
  const filtered = filterRecipes(getAllRecipes(), {
    query: state.query,
    diets: Array.from(state.diets),
    maxPrepMinutes: state.maxPrepMinutes,
    sort: 'quickest',
  });

  if (!filtered.length) {
    libraryListEl.innerHTML = '<p class="planner-library-empty">No recipes match those filters.</p>';
    return;
  }

  libraryListEl.innerHTML = filtered.map(recipe => {
    const diets = recipe.diets.slice(0, 3).map(d => DIETARY_OPTIONS.find(o => o.id === d)?.label || d).join(' · ');
    return `
      <div class="planner-library-card" draggable="true" data-recipe-id="${esc(recipe.id)}">
        <img src="${esc(recipe.image)}" alt="${esc(recipe.title)}" loading="lazy" referrerpolicy="no-referrer">
        <div class="planner-library-info">
          <p class="planner-library-meta tabular-nums">${recipe.prepMinutes} min · ${esc(diets)}</p>
          <h3>${esc(recipe.title)}</h3>
        </div>
        <button class="planner-place-btn" type="button" data-assign-recipe="${esc(recipe.id)}" aria-label="Place ${esc(recipe.title)} on calendar">Place</button>
      </div>
    `;
  }).join('');

  libraryListEl.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      if (!img.src.endsWith('/assets/photos/recipe1.jpg')) img.src = 'assets/photos/recipe1.jpg';
    }, { once: true });
  });

  libraryListEl.querySelectorAll('.planner-library-card').forEach(card => {
    card.addEventListener('dragstart', event => {
      const recipeId = card.dataset.recipeId;
      state.dragPayload = { source: 'library', recipeId };
      card.classList.add('is-dragging');
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'copyMove';
        event.dataTransfer.setData('text/plain', JSON.stringify(state.dragPayload));
      }
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('is-dragging');
      state.dragPayload = null;
      document.querySelectorAll('.planner-slot.is-drag-over').forEach(el => el.classList.remove('is-drag-over'));
    });
  });

  libraryListEl.querySelectorAll('[data-assign-recipe]').forEach(btn => {
    btn.addEventListener('click', () => {
      const recipe = findRecipeById(btn.dataset.assignRecipe);
      if (recipe) openAssignModal(recipe);
    });
  });
}

function renderCalendar() {
  if (!daysGridEl) return;
  let plannedCount = 0;

  daysGridEl.innerHTML = DAYS.map(day => {
    const dayPlan = state.plan[day.id] || {};
    let dayKcal = 0;
    let dayProtein = 0;

    const slotsHtml = SLOTS.map(slot => {
      const recipeId = dayPlan[slot.id];
      const recipe = recipeId ? findRecipeById(recipeId) : null;
      if (recipe) {
        plannedCount += 1;
        const nut = calculateRecipeNutrition(recipe);
        dayKcal += nut.perServing.calories;
        dayProtein += nut.perServing.protein;
        return `
          <div class="planner-slot is-filled" data-day="${esc(day.id)}" data-slot="${esc(slot.id)}">
            <span class="planner-slot-label">${esc(slot.label)}</span>
            <div class="planner-slot-meal" draggable="true" data-day="${esc(day.id)}" data-slot="${esc(slot.id)}" data-recipe-id="${esc(recipe.id)}">
              <img src="${esc(recipe.image)}" alt="${esc(recipe.title)}" loading="lazy" referrerpolicy="no-referrer">
              <div class="planner-slot-copy">
                <strong title="${esc(recipe.title)}">${esc(recipe.title)}</strong>
                <span class="tabular-nums">${recipe.prepMinutes}m · ${nut.perServing.calories} kcal</span>
              </div>
              <button class="planner-slot-remove" type="button" data-remove-slot="${esc(day.id)}:${esc(slot.id)}" aria-label="Remove ${esc(recipe.title)} from ${esc(day.label)} ${esc(slot.label)}">×</button>
            </div>
          </div>
        `;
      }

      return `
        <div class="planner-slot is-empty" data-day="${esc(day.id)}" data-slot="${esc(slot.id)}">
          <span class="planner-slot-label">${esc(slot.label)}</span>
          <div class="planner-slot-placeholder">Drop recipe</div>
        </div>
      `;
    }).join('');

    const dayNutLine = dayKcal > 0
      ? `<p class="planner-day-macros tabular-nums">${Math.round(dayKcal)} kcal · ${Math.round(dayProtein)}g P</p>`
      : '';

    return `
      <section class="planner-day-col" aria-label="${esc(day.label)}">
        <header class="planner-day-head">
          <h2>${esc(day.label)}</h2>
          <span class="planner-day-short">${esc(day.short)}</span>
        </header>
        ${dayNutLine}
        <div class="planner-day-slots">${slotsHtml}</div>
      </section>
    `;
  }).join('');

  if (summaryEl) {
    summaryEl.textContent = `${plannedCount} of ${DAYS.length * SLOTS.length} slots planned`;
  }

  daysGridEl.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      if (!img.src.endsWith('/assets/photos/recipe1.jpg')) img.src = 'assets/photos/recipe1.jpg';
    }, { once: true });
  });

  daysGridEl.querySelectorAll('[data-remove-slot]').forEach(btn => {
    btn.addEventListener('click', event => {
      event.stopPropagation();
      const [dayId, slotId] = btn.dataset.removeSlot.split(':');
      setSlotRecipe(dayId, slotId, null);
    });
  });

  // Drag between slots
  daysGridEl.querySelectorAll('.planner-slot-meal').forEach(mealEl => {
    mealEl.addEventListener('dragstart', event => {
      const payload = {
        source: 'calendar',
        day: mealEl.dataset.day,
        slot: mealEl.dataset.slot,
        recipeId: mealEl.dataset.recipeId,
      };
      state.dragPayload = payload;
      mealEl.classList.add('is-dragging');
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', JSON.stringify(payload));
      }
    });
    mealEl.addEventListener('dragend', () => {
      mealEl.classList.remove('is-dragging');
      state.dragPayload = null;
      document.querySelectorAll('.planner-slot.is-drag-over').forEach(el => el.classList.remove('is-drag-over'));
    });
  });

  // Drop zones
  daysGridEl.querySelectorAll('.planner-slot').forEach(slotEl => {
    slotEl.addEventListener('dragover', event => {
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = state.dragPayload?.source === 'calendar' ? 'move' : 'copy';
      }
      slotEl.classList.add('is-drag-over');
    });

    slotEl.addEventListener('dragleave', event => {
      if (!slotEl.contains(event.relatedTarget)) {
        slotEl.classList.remove('is-drag-over');
      }
    });

    slotEl.addEventListener('drop', event => {
      event.preventDefault();
      slotEl.classList.remove('is-drag-over');
      let payload = state.dragPayload;
      if (!payload && event.dataTransfer) {
        try {
          payload = JSON.parse(event.dataTransfer.getData('text/plain'));
        } catch {
          payload = null;
        }
      }
      if (!payload || !payload.recipeId) return;

      const targetDay = slotEl.dataset.day;
      const targetSlot = slotEl.dataset.slot;

      if (payload.source === 'calendar' && payload.day && payload.slot) {
        moveOrSwapSlot(payload.day, payload.slot, targetDay, targetSlot);
      } else {
        setSlotRecipe(targetDay, targetSlot, payload.recipeId);
        const recipe = findRecipeById(payload.recipeId);
        const dayObj = DAYS.find(d => d.id === targetDay);
        if (recipe && dayObj) {
          showBanner(`Added "${recipe.title}" to ${dayObj.label} ${targetSlot}.`);
        }
      }
      state.dragPayload = null;
    });
  });
}

function renderGroceryList() {
  const groups = consolidateGroceryList(state.plan, getAllRecipes(), state.scale);
  const totalItems = groups.reduce((sum, g) => sum + g.items.length, 0);

  if (grocerySubtitleEl) {
    if (!totalItems) {
      grocerySubtitleEl.textContent = 'Schedule meals above to generate a merged shopping list grouped by aisle.';
    } else {
      grocerySubtitleEl.textContent = `${totalItems} consolidated ${totalItems === 1 ? 'ingredient' : 'ingredients'} across ${groups.length} store ${groups.length === 1 ? 'section' : 'sections'} (${state.scale}× portions).`;
    }
  }

  if (!groceryGridEl || !groceryEmptyEl) return;
  if (!totalItems) {
    groceryGridEl.innerHTML = '';
    groceryGridEl.hidden = true;
    groceryEmptyEl.hidden = false;
    return;
  }

  groceryGridEl.hidden = false;
  groceryEmptyEl.hidden = true;

  groceryGridEl.innerHTML = groups.map(group => `
    <article class="grocery-aisle-card">
      <header class="grocery-aisle-head">
        <h3>${esc(group.aisle)}</h3>
        <span class="tabular-nums">${group.items.length}</span>
      </header>
      <ul class="grocery-items">
        ${group.items.map(item => {
          const checked = state.checkedItems.has(item.id);
          return `
            <li class="grocery-item${checked ? ' is-checked' : ''}">
              <label>
                <input type="checkbox" data-grocery-id="${esc(item.id)}"${checked ? ' checked' : ''}>
                <span class="grocery-item-qty tabular-nums">${esc(item.displayAmount)}</span>
                <span class="grocery-item-name">${esc(item.name)}</span>
                <small class="grocery-item-count tabular-nums">${item.mealCount} ${item.mealCount === 1 ? 'meal' : 'meals'}</small>
              </label>
            </li>
          `;
        }).join('')}
      </ul>
    </article>
  `).join('');

  groceryGridEl.querySelectorAll('[data-grocery-id]').forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      const id = checkbox.dataset.groceryId;
      if (checkbox.checked) state.checkedItems.add(id);
      else state.checkedItems.delete(id);
      writeStorageJSON(CHECKED_STORAGE_KEY, Array.from(state.checkedItems));
      checkbox.closest('.grocery-item')?.classList.toggle('is-checked', checkbox.checked);
    });
  });
}

let lastFocus = null;

function openAssignModal(recipe) {
  if (!assignModal) return;
  state.assignRecipe = recipe;
  lastFocus = document.activeElement;
  assignMetaEl.textContent = `${recipe.prepMinutes} min · Serves ${recipe.servings}`;
  assignTitleEl.textContent = recipe.title;
  assignDescEl.textContent = recipe.description;
  if (recipe.mealTypes[0] && assignSlotSelect) {
    assignSlotSelect.value = recipe.mealTypes[0];
  }
  assignModal.classList.add('is-open');
  assignModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  assignModal.querySelector('.modal-close')?.focus();
}

function closeAssignModal() {
  if (!assignModal) return;
  assignModal.classList.remove('is-open');
  assignModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
  lastFocus?.focus?.();
}

if (assignDaySelect) {
  assignDaySelect.innerHTML = DAYS.map(d => `<option value="${esc(d.id)}">${esc(d.label)}</option>`).join('');
}

assignModal?.querySelectorAll('[data-close-modal]').forEach(el => {
  el.addEventListener('click', closeAssignModal);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && assignModal?.classList.contains('is-open')) {
    closeAssignModal();
  }
});

assignConfirmBtn?.addEventListener('click', () => {
  if (!state.assignRecipe) return;
  const dayId = assignDaySelect?.value || 'mon';
  const slotId = assignSlotSelect?.value || 'dinner';
  setSlotRecipe(dayId, slotId, state.assignRecipe.id);
  const dayObj = DAYS.find(d => d.id === dayId);
  showBanner(`Placed "${state.assignRecipe.title}" on ${dayObj?.label || dayId} (${slotId}).`);
  closeAssignModal();
});

searchInputEl?.addEventListener('input', event => {
  state.query = event.target.value;
  renderLibrary();
});

maxTimeEl?.addEventListener('change', event => {
  state.maxPrepMinutes = Number(event.target.value) || 0;
  renderLibrary();
});

if (portionScaleEl) {
  portionScaleEl.value = String(state.scale);
  portionScaleEl.addEventListener('change', event => {
    state.scale = Number(event.target.value) || 1;
    writeStorageJSON(SCALE_STORAGE_KEY, state.scale);
    renderGroceryList();
  });
}

loadSampleBtn?.addEventListener('click', () => {
  state.plan = JSON.parse(JSON.stringify(SAMPLE_WEEK));
  writeStorageJSON(PLAN_STORAGE_KEY, state.plan);
  renderCalendar();
  renderGroceryList();
  showBanner('Sample 7-day holistic menu loaded. Drag any meal to adjust your week.');
});

clearWeekBtn?.addEventListener('click', () => {
  state.plan = {};
  writeStorageJSON(PLAN_STORAGE_KEY, state.plan);
  renderCalendar();
  renderGroceryList();
  showBanner('Weekly calendar cleared.');
});

copyGroceryBtn?.addEventListener('click', async () => {
  const groups = consolidateGroceryList(state.plan, getAllRecipes(), state.scale);
  if (!groups.length) {
    groceryStatusEl.textContent = 'Add at least one meal to copy a grocery list.';
    return;
  }
  const lines = [`Healthier Chef — Weekly Grocery List (${state.scale}× portions)`, ''];
  for (const group of groups) {
    lines.push(group.aisle.toUpperCase());
    for (const item of group.items) {
      const mark = state.checkedItems.has(item.id) ? '[x]' : '[ ]';
      lines.push(`${mark} ${item.displayAmount} ${item.name}`);
    }
    lines.push('');
  }
  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    groceryStatusEl.textContent = 'Consolidated grocery list copied to clipboard.';
  } catch {
    groceryStatusEl.textContent = 'Could not access clipboard—use Print list instead.';
  }
});

printGroceryBtn?.addEventListener('click', () => {
  window.print();
});

uncheckGroceryBtn?.addEventListener('click', () => {
  state.checkedItems.clear();
  writeStorageJSON(CHECKED_STORAGE_KEY, []);
  renderGroceryList();
  groceryStatusEl.textContent = 'All grocery checkboxes cleared.';
});

// Support ?add=<recipeId> deep link from Recipes page or Homepage
const params = new URLSearchParams(location.search);
const addId = params.get('add');
if (addId) {
  const preselected = findRecipeById(addId);
  if (preselected) {
    setTimeout(() => openAssignModal(preselected), 80);
  }
}

setupMobileMenu();
renderDietFilters();
renderLibrary();
renderCalendar();
renderGroceryList();
