const searchInput = document.getElementById('faqSearch');
const clearBtn = document.getElementById('faqClear');
const resetBtn = document.getElementById('faqReset');
const countEl = document.getElementById('faqCount');
const emptyEl = document.getElementById('faqEmpty');
const listEl = document.getElementById('faqList');

if (searchInput && listEl) {
  const items = Array.from(listEl.querySelectorAll('details'));
  const initialOpen = new Map(items.map(item => [item, item.hasAttribute('open')]));

  const normalize = value => String(value || '').toLowerCase().trim();

  const applyFilter = () => {
    const raw = searchInput.value || '';
    const query = normalize(raw);
    const terms = query ? query.split(/\s+/).filter(Boolean) : [];

    let visible = 0;
    for (const item of items) {
      const summary = item.querySelector('summary')?.textContent || '';
      const answer = item.querySelector('p')?.textContent || '';
      const haystack = `${summary} ${answer}`.toLowerCase();
      const matched = !terms.length || terms.every(term => haystack.includes(term));

      item.hidden = !matched;
      if (matched) {
        visible += 1;
        if (terms.length) item.open = true;
        else item.open = Boolean(initialOpen.get(item));
      }
    }

    if (clearBtn) clearBtn.hidden = !raw.length;
    if (emptyEl) emptyEl.hidden = visible > 0;
    listEl.hidden = visible === 0;

    if (countEl) {
      if (!terms.length) {
        countEl.textContent = `${items.length} ${items.length === 1 ? 'question' : 'questions'}`;
      } else if (visible === 0) {
        countEl.textContent = 'No matching questions';
      } else {
        countEl.textContent = `${visible} of ${items.length} ${visible === 1 ? 'question matches' : 'questions match'}`;
      }
    }
  };

  const resetSearch = () => {
    searchInput.value = '';
    applyFilter();
    searchInput.focus();
  };

  searchInput.addEventListener('input', applyFilter);
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchInput.value) {
      event.preventDefault();
      resetSearch();
    }
  });
  clearBtn?.addEventListener('click', resetSearch);
  resetBtn?.addEventListener('click', resetSearch);

  applyFilter();
}
