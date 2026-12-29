import { calculateRecipeNutrition } from '../content/nutrition.js';
import { recipeById } from '../content/recipes.js';
import { bindTimerWidgets } from './timers.js';

function initFeaturedRecipeEnhancements() {
  const section = document.getElementById('featured-recipe');
  if (!section) return;
  const recipe = recipeById('japanese-rice-balls');
  if (!recipe) return;

  const intro = section.querySelector('.section-intro');
  const methodCol = section.querySelector('.recipe-method');

  if (intro && !section.querySelector('.featured-nutrition-line')) {
    const nut = calculateRecipeNutrition(recipe);
    const bar = document.createElement('div');
    bar.className = 'featured-nutrition-line tabular-nums';
    bar.setAttribute('aria-label', 'Estimated nutrition per serving');
    bar.innerHTML = `
      <span><strong>${nut.perServing.calories}</strong> kcal</span>
      <span aria-hidden="true">·</span>
      <span><strong>${nut.perServing.protein}g</strong> protein</span>
      <span aria-hidden="true">·</span>
      <span><strong>${nut.perServing.carbs}g</strong> carbs</span>
      <span aria-hidden="true">·</span>
      <span><strong>${nut.perServing.fat}g</strong> fat</span>
      <span aria-hidden="true">·</span>
      <span class="featured-nut-note">per serving (est.)</span>
    `;
    const actions = intro.querySelector('.featured-recipe-actions');
    if (actions) intro.insertBefore(bar, actions);
    else intro.appendChild(bar);
  }

  if (methodCol && !methodCol.querySelector('.featured-timers-panel')) {
    const panel = document.createElement('div');
    panel.className = 'featured-timers-panel';
    panel.innerHTML = `
      <span class="eyebrow">Built-in cooking &amp; steaming timers</span>
      <div class="featured-timers-grid">
        ${[
          { id: 'featured:rice', label: 'Steam rice', duration: 20 * 60 },
          { id: 'featured:squash', label: 'Steam squash or chicken', duration: 15 * 60 },
          { id: 'featured:sauce', label: 'Blend & rest sauce', duration: 60 },
        ].map(t => `
          <div class="step-timer" data-timer-id="${t.id}" data-timer-duration="${t.duration}" data-timer-label="${t.label}">
            <div class="step-timer-top">
              <span class="step-timer-name">${t.label}</span>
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
        `).join('')}
      </div>
    `;
    methodCol.appendChild(panel);
    bindTimerWidgets(panel);
  }
}

initFeaturedRecipeEnhancements();
