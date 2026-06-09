// =====================================================
// Thai Phrases — interaction logic
// =====================================================

(function () {
  'use strict';

  // Phrase dataset (read-only API exposed by phrases.js)
  const PHRASES = (window.ThaiPhrases && window.ThaiPhrases.categories) || {};

  // -------- Constants --------
  const BADGES = new Set(['essential', 'useful', 'emergency']);
  const FAV_CATEGORY = '__favorites__';
  const ALL_CATEGORY = '__all__';

  // -------- Progress (localStorage-backed) --------
  const progress = (function () {
    const KEY = 'thai-phrases:progress';
    let map = {};
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) map = JSON.parse(raw) || {};
    } catch (e) { map = {}; }

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) { /* ignore */ }
    }
    function id(categoryKey, item) { return categoryKey + '|' + item.thai; }
    function get(categoryKey, item) { return map[id(categoryKey, item)] || null; }
    function set(categoryKey, item, status) {
      const k = id(categoryKey, item);
      if (status) map[k] = status; else delete map[k];
      save();
    }
    return { get, set };
  })();

  // -------- Favorites (localStorage-backed) --------
  const favorites = (function () {
    const KEY = 'thai-phrases:favorites';
    let set = new Set();

    try {
      const raw = localStorage.getItem(KEY);
      if (raw) set = new Set(JSON.parse(raw));
    } catch (e) { /* storage unavailable or corrupt — start empty */ }

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch (e) { /* ignore */ }
    }
    function id(categoryKey, item) { return categoryKey + '|' + item.thai; }
    function has(categoryKey, item) { return set.has(id(categoryKey, item)); }
    function toggle(categoryKey, item) {
      const k = id(categoryKey, item);
      if (set.has(k)) set.delete(k); else set.add(k);
      save();
      return set.has(k);
    }
    function count() { return set.size; }

    return { has, toggle, count };
  })();

  // -------- Speech (text-to-speech) --------
  const speech = (function () {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    const supported = !!synth && typeof window.SpeechSynthesisUtterance === 'function';
    let thaiVoice = null;
    let current = null;

    function pickVoice() {
      if (!supported) return;
      const voices = synth.getVoices() || [];
      thaiVoice =
        voices.find((v) => /^th([-_]|$)/i.test(v.lang)) ||
        voices.find((v) => /thai/i.test(v.name)) ||
        null;
    }

    if (supported) {
      pickVoice();
      // Voices often load asynchronously
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', pickVoice);
      } else {
        synth.onvoiceschanged = pickVoice;
      }
    }

    function speak(text, handlers) {
      if (!supported || !text) return false;
      synth.cancel(); // stop anything in flight
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'th-TH';
      if (thaiVoice) u.voice = thaiVoice;
      u.rate = 0.9;
      u.pitch = 1;
      if (handlers) {
        u.onstart = handlers.onstart || null;
        u.onend = handlers.onend || null;
        u.onerror = handlers.onend || null;
      }
      current = u;
      synth.speak(u);
      return true;
    }

    function stop() {
      if (supported) synth.cancel();
      current = null;
    }

    return { supported, speak, stop };
  })();

  // -------- State --------
  const state = {
    currentCategory: 'greetings',
    flashcardOpen: false,
    deck: [],
    deckPos: 0,
    openedFromPos: 0,
    listDirty: false,
    revealed: false,
    visibleDeck: [],
    lastFocusedEl: null
  };

  // -------- DOM refs --------
  const $ = (sel) => document.querySelector(sel);
  const categoriesEl = $('#categories');
  const phraseListEl = $('#phraseList');
  const flashcardEl  = $('#flashcard');
  const fcCategoryEl = $('#fcCategory');
  const fcCounterEl  = $('#fcCounter');
  const fcEnglishEl  = $('#fcEnglish');
  const fcThaiEl     = $('#fcThai');
  const fcPronEl     = $('#fcPron');
  const fcTipEl      = $('#fcTip');
  const fcStageEl    = $('#fcStage');
  const fcAudioEl    = $('#fcAudio');
  const fcFavEl      = $('#fcFav');
  const closeBtn     = $('#closeBtn');
  const prevBtn      = $('#prevBtn');
  const nextBtn      = $('#nextBtn');
  const searchInput  = $('#searchInput');
  const searchClear  = $('#searchClear');
  const progressFill = $('#progressFill');
  const progressLabel= $('#progressLabel');
  const studyBtn     = $('#studyBtn');
  const shuffleBtn   = $('#shuffleBtn');
  const fcRating     = $('#fcRating');
  const rateLearning = $('#rateLearning');
  const rateKnown    = $('#rateKnown');
  const dailyEl      = $('#dailyPhrase');
  const dailyEnEl    = $('#dailyEn');
  const dailyThEl    = $('#dailyTh');
  const dailyPronEl  = $('#dailyPron');

  // -------- Render: category nav --------
  function renderCategories() {
    const inner = document.createElement('div');
    inner.className = 'categories__inner';

    // Favorites pseudo-category (always first)
    const favBtn = document.createElement('button');
    favBtn.className = 'category-btn category-btn--fav';
    favBtn.dataset.category = FAV_CATEGORY;
    favBtn.innerHTML =
      `<span class="category-btn__icon" aria-hidden="true">★</span>Saved` +
      `<span class="category-btn__count" id="favCount"></span>`;
    if (state.currentCategory === FAV_CATEGORY) favBtn.classList.add('is-active');
    favBtn.addEventListener('click', () => setCategory(FAV_CATEGORY));
    inner.appendChild(favBtn);

    // All-phrases pseudo-category
    const allBtn = document.createElement('button');
    allBtn.className = 'category-btn category-btn--all';
    allBtn.dataset.category = ALL_CATEGORY;
    allBtn.innerHTML = '<span class="category-btn__icon" aria-hidden="true">✨</span>All';
    if (state.currentCategory === ALL_CATEGORY) allBtn.classList.add('is-active');
    allBtn.addEventListener('click', () => setCategory(ALL_CATEGORY));
    inner.appendChild(allBtn);

    Object.entries(PHRASES).forEach(([key, cat]) => {
      const btn = document.createElement('button');
      btn.className = 'category-btn';
      btn.dataset.category = key;
      btn.innerHTML = `<span class="category-btn__icon">${cat.icon}</span>${cat.name}`;
      if (key === state.currentCategory) btn.classList.add('is-active');
      btn.addEventListener('click', () => setCategory(key));
      inner.appendChild(btn);
    });

    categoriesEl.innerHTML = '';
    categoriesEl.appendChild(inner);
    updateFavCount();
  }

  function updateFavCount() {
    const el = $('#favCount');
    if (!el) return;
    const n = favorites.count();
    el.textContent = n ? String(n) : '';
  }

  function setCategory(key) {
    state.currentCategory = key;
    if (searchInput) { searchInput.value = ''; updateClearBtn(); }
    document.querySelectorAll('.category-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.category === key);
    });
    renderPhraseList();
  }

  // -------- Data helpers --------
  function normalize(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function deckFromCategory(key) {
    return PHRASES[key].items.map((item) => ({ categoryKey: key, item }));
  }

  function allEntries() {
    const out = [];
    Object.keys(PHRASES).forEach((key) => {
      PHRASES[key].items.forEach((item) => out.push({ categoryKey: key, item }));
    });
    return out;
  }

  function favEntries() {
    return allEntries().filter((e) => favorites.has(e.categoryKey, e.item));
  }

  function deckForCurrent() {
    if (state.currentCategory === FAV_CATEGORY) return favEntries();
    if (state.currentCategory === ALL_CATEGORY) return allEntries();
    return deckFromCategory(state.currentCategory);
  }

  function isCrossCategoryView() {
    return state.currentCategory === FAV_CATEGORY || state.currentCategory === ALL_CATEGORY;
  }

  // -------- Render: phrase list --------
  function makeRow(entry, deck, pos, showCat) {
    const item = entry.item;
    const row = document.createElement('div');
    row.className = 'phrase-row';
    row.tabIndex = 0;
    row.setAttribute('role', 'button');
    row.setAttribute('aria-label', `Open flashcard: ${item.english}`);

    const badge = BADGES.has(item.badge) ? item.badge : null;
    const badgeHtml = badge
      ? `<span class="phrase-row__badge phrase-row__badge--${badge}">${escapeHtml(badge)}</span>`
      : '';

    const cat = PHRASES[entry.categoryKey];
    const catHtml = showCat
      ? `<div class="phrase-row__cat"><span aria-hidden="true">${cat.icon}</span>${escapeHtml(cat.name)}</div>`
      : '';

    const faved = favorites.has(entry.categoryKey, item);
    const status = progress.get(entry.categoryKey, item); // 'known' | 'learning' | null
    const statusHtml = `<span class="phrase-row__status${status ? ' is-' + status : ''}" aria-hidden="true"></span>`;
    row.innerHTML = `
      <div class="phrase-row__main">
        <div class="phrase-row__english">${statusHtml}${escapeHtml(item.english)}${badgeHtml}</div>
        <div class="phrase-row__pron">${escapeHtml(item.pron)}</div>
        ${catHtml}
      </div>
      <div class="phrase-row__thai">${escapeHtml(item.thai)}</div>
      <button class="phrase-row__fav${faved ? ' is-faved' : ''}" type="button"
              aria-label="${faved ? 'Remove from favorites' : 'Save to favorites'}" aria-pressed="${faved}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 18.5 6.2 21.6l1.1-6.5L2.6 9.5l6.5-.9z"/>
        </svg>
      </button>
    `;

    const open = () => openFlashcard(deck, pos);
    row.addEventListener('click', open);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });

    const favBtn = row.querySelector('.phrase-row__fav');
    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nowFaved = favorites.toggle(entry.categoryKey, item);
      favBtn.classList.toggle('is-faved', nowFaved);
      favBtn.setAttribute('aria-pressed', String(nowFaved));
      favBtn.setAttribute('aria-label', nowFaved ? 'Remove from favorites' : 'Save to favorites');
      updateFavCount();
      // If we're viewing the Saved list, drop the row when un-favorited
      if (state.currentCategory === FAV_CATEGORY && !searchActive() && !nowFaved) renderPhraseList();
    });
    favBtn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });

    return row;
  }

  function renderRows(deck, showCat) {
    state.visibleDeck = deck;
    phraseListEl.innerHTML = '';
    if (!deck.length) {
      const empty = document.createElement('p');
      empty.className = 'phrase-empty';
      empty.innerHTML = state.currentCategory === FAV_CATEGORY && !searchActive()
        ? 'No saved phrases yet. Tap the <strong>★ star</strong> on any phrase to save it here.'
        : 'No phrases match <strong>that search</strong>. Try another word.';
      phraseListEl.appendChild(empty);
      updateStudyBar();
      return;
    }
    deck.forEach((entry, pos) => phraseListEl.appendChild(makeRow(entry, deck, pos, showCat)));
    updateStudyBar();
  }

  function searchActive() {
    return !!(searchInput && searchInput.value.trim());
  }

  function renderPhraseList() {
    renderRows(deckForCurrent(), isCrossCategoryView());
  }

  // Re-render whichever list view is currently active (search vs category/favorites)
  function refreshList() {
    if (searchActive()) renderSearchResults(searchInput.value.trim());
    else renderPhraseList();
  }

  // -------- Study bar (progress + Study/Shuffle) --------
  function updateStudyBar() {
    const deck = state.visibleDeck;
    const total = deck.length;
    const known = deck.filter((e) => progress.get(e.categoryKey, e.item) === 'known').length;
    const pct = total ? Math.round((known / total) * 100) : 0;
    if (progressFill) progressFill.style.width = pct + '%';
    if (progressLabel) progressLabel.textContent = total ? `${known} / ${total} learned` : 'No phrases';
    if (studyBtn) studyBtn.disabled = total === 0;
    if (shuffleBtn) shuffleBtn.disabled = total === 0;
  }

  function shuffleInPlace(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Weak-first: learning, then unseen, then known — shuffled within each tier
  function weakFirstShuffle(deck) {
    const learning = [], unseen = [], known = [];
    deck.forEach((e) => {
      const s = progress.get(e.categoryKey, e.item);
      if (s === 'learning') learning.push(e);
      else if (s === 'known') known.push(e);
      else unseen.push(e);
    });
    return shuffleInPlace(learning).concat(shuffleInPlace(unseen), shuffleInPlace(known));
  }

  function renderSearchResults(query) {
    const nq = normalize(query);
    const matches = allEntries().filter(({ item }) =>
      normalize(item.english).includes(nq) ||
      normalize(item.pron).includes(nq) ||
      item.thai.includes(query)
    );
    renderRows(matches, true);
  }

  function updateClearBtn() {
    if (!searchClear) return;
    searchClear.hidden = searchInput.value.length === 0;
  }

  function handleSearch() {
    const q = searchInput.value.trim();
    updateClearBtn();
    if (q === '') {
      document.querySelectorAll('.category-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.category === state.currentCategory);
      });
      renderPhraseList();
    } else {
      document.querySelectorAll('.category-btn').forEach((b) => b.classList.remove('is-active'));
      renderSearchResults(q);
    }
  }

  // -------- Flashcard --------
  function openFlashcard(deck, pos) {
    state.flashcardOpen = true;
    state.deck = deck;
    state.deckPos = pos;
    state.openedFromPos = pos;
    state.listDirty = false;
    state.revealed = false;
    state.lastFocusedEl = document.activeElement;
    flashcardEl.hidden = false;
    document.body.style.overflow = 'hidden';
    updateFlashcard();
    // focus stage for keyboard nav once it's painted
    requestAnimationFrame(() => fcStageEl.focus());
  }

  function closeFlashcard() {
    state.flashcardOpen = false;
    flashcardEl.hidden = true;
    flashcardEl.classList.remove('is-revealed');
    fcAudioEl.classList.remove('is-speaking');
    speech.stop();
    document.body.style.overflow = '';

    if (state.listDirty) {
      // a favorite or progress value changed in the card — rebuild list, then focus a row
      const pos = state.openedFromPos;
      refreshList();
      const rows = phraseListEl.querySelectorAll('.phrase-row');
      const target = rows[Math.min(pos, rows.length - 1)];
      if (target) target.focus();
    } else if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
      // nothing changed — restore focus to the exact triggering row
      state.lastFocusedEl.focus();
    }
    state.lastFocusedEl = null;
    state.listDirty = false;
  }

  // Focusable controls inside the flashcard, in DOM order
  function getFlashcardFocusables() {
    return Array.from(
      flashcardEl.querySelectorAll(
        'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.tabIndex !== -1 && (el.offsetParent !== null || el === document.activeElement));
  }

  function updateFlashcard() {
    const entry = state.deck[state.deckPos];
    if (!entry) return;
    const cat = PHRASES[entry.categoryKey];
    const item = entry.item;

    fcCategoryEl.textContent = cat.name;
    fcCounterEl.textContent = `${state.deckPos + 1} / ${state.deck.length}`;
    fcEnglishEl.textContent = item.english;
    fcThaiEl.textContent = item.thai;
    fcPronEl.textContent = item.pron;
    fcTipEl.textContent = item.tip || '';

    // reset reveal state
    state.revealed = false;
    flashcardEl.classList.remove('is-revealed');
    fcAudioEl.classList.remove('is-speaking');
    setRatingEnabled(false);
    speech.stop();

    // reflect favorite state
    const faved = favorites.has(entry.categoryKey, item);
    fcFavEl.classList.toggle('is-faved', faved);
    fcFavEl.setAttribute('aria-pressed', String(faved));
    fcFavEl.setAttribute('aria-label', faved ? 'Remove from favorites' : 'Save to favorites');

    // disable nav at boundaries
    prevBtn.disabled = state.deckPos === 0;
    nextBtn.disabled = state.deckPos === state.deck.length - 1;
  }

  function toggleReveal() {
    state.revealed = !state.revealed;
    flashcardEl.classList.toggle('is-revealed', state.revealed);
    setRatingEnabled(state.revealed);
  }

  function setRatingEnabled(on) {
    if (!fcRating) return;
    fcRating.setAttribute('aria-hidden', String(!on));
    rateLearning.disabled = !on;
    rateKnown.disabled = !on;
  }

  function rate(status) {
    const entry = state.deck[state.deckPos];
    if (!entry) return;
    progress.set(entry.categoryKey, entry.item, status);
    state.listDirty = true;
    // auto-advance; close on the last card to signal the deck is done
    if (state.deckPos < state.deck.length - 1) {
      nextPhrase();
      // return focus to the stage so Space flips the next card (not the rating button)
      requestAnimationFrame(() => fcStageEl.focus());
    } else {
      closeFlashcard();
    }
  }

  function currentItem() {
    const entry = state.deck[state.deckPos];
    return entry ? entry.item : null;
  }

  function playCurrentAudio() {
    const item = currentItem();
    if (!item) return;
    speech.speak(item.thai, {
      onstart: () => fcAudioEl.classList.add('is-speaking'),
      onend: () => fcAudioEl.classList.remove('is-speaking')
    });
  }

  function nextPhrase() {
    if (state.deckPos < state.deck.length - 1) {
      state.deckPos++;
      updateFlashcard();
    }
  }

  function prevPhrase() {
    if (state.deckPos > 0) {
      state.deckPos--;
      updateFlashcard();
    }
  }

  // -------- Wire flashcard controls --------
  fcStageEl.addEventListener('click', toggleReveal);
  fcAudioEl.addEventListener('click', (e) => { e.stopPropagation(); playCurrentAudio(); });
  fcFavEl.addEventListener('click', (e) => {
    e.stopPropagation();
    const entry = state.deck[state.deckPos];
    if (!entry) return;
    const nowFaved = favorites.toggle(entry.categoryKey, entry.item);
    fcFavEl.classList.toggle('is-faved', nowFaved);
    fcFavEl.setAttribute('aria-pressed', String(nowFaved));
    fcFavEl.setAttribute('aria-label', nowFaved ? 'Remove from favorites' : 'Save to favorites');
    updateFavCount();
    state.listDirty = true;
  });
  closeBtn.addEventListener('click', closeFlashcard);
  prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevPhrase(); });
  nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextPhrase(); });
  rateLearning.addEventListener('click', (e) => { e.stopPropagation(); rate('learning'); });
  rateKnown.addEventListener('click', (e) => { e.stopPropagation(); rate('known'); });

  // -------- Swipe gestures (touch) --------
  (function attachSwipe() {
    let startX = 0, startY = 0, dx = 0, dy = 0, dragging = false, swiped = false, horizontal = false;
    const THRESHOLD = 55; // px of travel to trigger navigation
    const LOCK = 10;      // px before deciding horizontal vs vertical intent

    fcStageEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dx = dy = 0;
      dragging = true;
      swiped = false;
      horizontal = false;
    }, { passive: true });

    fcStageEl.addEventListener('touchmove', (e) => {
      if (!dragging) return;
      dx = e.touches[0].clientX - startX;
      dy = e.touches[0].clientY - startY;
      if (!horizontal && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > LOCK) {
        horizontal = true;
        fcStageEl.classList.add('is-dragging');
      }
      if (horizontal) {
        swiped = true;
        const clamped = Math.max(-120, Math.min(120, dx));
        fcStageEl.style.transform = `translateX(${clamped}px)`;
        fcStageEl.style.opacity = String(1 - Math.min(0.45, Math.abs(clamped) / 320));
      }
    }, { passive: true });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      fcStageEl.classList.remove('is-dragging');
      fcStageEl.style.transform = '';
      fcStageEl.style.opacity = '';
      if (swiped && Math.abs(dx) > THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) nextPhrase(); else prevPhrase();
      }
    }
    fcStageEl.addEventListener('touchend', endDrag);
    fcStageEl.addEventListener('touchcancel', endDrag);

    // suppress the flip-on-click that browsers synthesize after a swipe
    fcStageEl.addEventListener('click', (e) => {
      if (swiped) { e.stopImmediatePropagation(); e.preventDefault(); swiped = false; }
    }, true);
  })();

  // -------- Keyboard --------
  document.addEventListener('keydown', (e) => {
    if (!state.flashcardOpen) return;

    // Trap Tab within the flashcard dialog
    if (e.key === 'Tab') {
      const focusables = getFlashcardFocusables();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !flashcardEl.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !flashcardEl.contains(active))) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        closeFlashcard();
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextPhrase();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        prevPhrase();
        break;
      case ' ':
      case 'Enter':
        // only handle if focus is on stage or body, not nav buttons
        if (e.target === fcStageEl || e.target === document.body) {
          e.preventDefault();
          toggleReveal();
        }
        break;
      case 'p':
      case 'P':
        if (speech.supported) {
          e.preventDefault();
          playCurrentAudio();
        }
        break;
      case '1':
        if (state.revealed) { e.preventDefault(); rate('learning'); }
        break;
      case '2':
        if (state.revealed) { e.preventDefault(); rate('known'); }
        break;
    }
  });

  // -------- Utils --------
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // -------- Wire search --------
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchInput.value) {
        e.stopPropagation();
        searchInput.value = '';
        handleSearch();
      }
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      handleSearch();
      searchInput.focus();
    });
  }

  // -------- Wire study / shuffle --------
  if (studyBtn) {
    studyBtn.addEventListener('click', () => {
      const deck = state.visibleDeck.slice();
      if (deck.length) openFlashcard(deck, 0);
    });
  }
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      const deck = weakFirstShuffle(state.visibleDeck.slice());
      if (deck.length) openFlashcard(deck, 0);
    });
  }

  // -------- Phrase of the day --------
  function renderDailyPhrase() {
    const all = allEntries();
    if (!all.length) return;
    // deterministic per calendar day, rotates through the whole set
    const day = Math.floor(Date.now() / 86400000);
    const entry = all[day % all.length];
    dailyEnEl.textContent = entry.item.english;
    dailyThEl.textContent = entry.item.thai;
    dailyPronEl.textContent = entry.item.pron;
    dailyEl.hidden = false;
    dailyEl.onclick = () => openFlashcard([entry], 0);
  }

  // -------- Theme (light / dark / system) --------
  const theme = (function () {
    const KEY = 'thai-phrases:theme';
    const toggleEl = $('#themeToggle');
    const metaEl = document.getElementById('metaTheme');
    const ORDER = ['system', 'light', 'dark'];
    const LABEL = { system: 'System', light: 'Light', dark: 'Dark' };
    const PAPER = { light: '#F7F3EB', dark: '#1A1815' };
    const ICON = {
      system: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
      light: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
      dark: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8z"/></svg>'
    };

    function getPref() {
      try { return localStorage.getItem(KEY) || 'system'; } catch (e) { return 'system'; }
    }
    function systemDark() {
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    function apply(pref) {
      const dark = pref === 'dark' || (pref === 'system' && systemDark());
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      if (metaEl) metaEl.setAttribute('content', dark ? PAPER.dark : PAPER.light);
      if (toggleEl) {
        toggleEl.innerHTML = ICON[pref];
        toggleEl.setAttribute('aria-label', 'Theme: ' + LABEL[pref] + '. Tap to change.');
        toggleEl.title = 'Theme: ' + LABEL[pref];
      }
    }
    function cycle() {
      const next = ORDER[(ORDER.indexOf(getPref()) + 1) % ORDER.length];
      try { localStorage.setItem(KEY, next); } catch (e) { /* ignore */ }
      apply(next);
    }

    if (toggleEl) toggleEl.addEventListener('click', cycle);
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = () => { if (getPref() === 'system') apply('system'); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }

    return { init: () => apply(getPref()) };
  })();

  // -------- Init --------
  if (speech.supported) fcAudioEl.hidden = false;
  theme.init();
  renderCategories();
  renderPhraseList();
  renderDailyPhrase();
})();
