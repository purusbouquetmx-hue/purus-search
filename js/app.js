// app.js — buscador purus completo
(function () {
  'use strict';

  // ============================================================
  // MOCK DATA
  // ============================================================
  const MOCK_CLUSTERS = {
    default: [
      {
        title: 'Conceptos',
        items: [
          {
            title: 'Definición general',
            snippet: 'Una aproximación al término desde el plano material.',
            preview: 'El concepto se articula a partir de tres ejes: la materialidad tangible, la percepción sensorial y la relación con los planos superiores.',
            url: 'https://purusbouquetmx-hue.github.io/hub/',
          },
          {
            title: 'Etimología',
            snippet: 'Origen y evolución del concepto.',
            preview: 'Rastreamos el término desde sus raíces latinas hasta las variantes contemporáneas en los cuatro planos.',
            url: 'https://purusbouquetmx-hue.github.io/hub/',
          },
        ],
      },
      {
        title: 'Relaciones',
        items: [
          {
            title: 'Conceptos asociados',
            snippet: 'Términos que aparecen con frecuencia junto a tu búsqueda.',
            preview: 'Los términos que co-ocurren con mayor frecuencia en el corpus analizado.',
            url: 'https://purusbouquetmx-hue.github.io/hub/',
          },
        ],
      },
      {
        title: 'Referencias',
        items: [
          {
            title: 'Fuentes consultadas',
            snippet: 'Documentos y artículos relacionados.',
            preview: 'Selección curada de fuentes primarias y secundarias.',
            url: 'https://purusbouquetmx-hue.github.io/hub/',
          },
        ],
      },
    ],
  };

  const SYNTHESIS_TEMPLATES = {
    material: [
      'Según {n} fuentes del plano material, "{q}" se asocia principalmente a {c1} y {c2}. Los resultados se agrupan en {cl} categorías, destacando {top} con {ni} elementos.',
      'En el plano material, "{q}" aparece vinculado a {c1}, con conexiones hacia {c2}. Se identificaron {cl} agrupaciones temáticas, siendo {top} la más densa ({ni} elementos).',
    ],
    onirico: [
      'En el plano onírico, "{q}" resuena con {c1} y se entrelaza con {c2}. {cl} constelaciones emergen del análisis, y {top} concentra {ni} símbolos.',
      'Soñar "{q}" abre {cl} rutas simbólicas: {c1}, {c2} y otras. La constelación {top} agrupa {ni} elementos oníricos.',
    ],
    thalassia: [
      'Bajo las corrientes de Thalassia, "{q}" se manifiesta en {c1} y fluye hacia {c2}. {cl} corrientes temáticas se detectan, con {top} arrastrando {ni} fragmentos.',
      '"{q}" emerge desde las profundidades de Thalassia vinculado a {c1}. Se identifican {cl} corrientes, destacando {top} con {ni} elementos.',
    ],
    umbraflora: [
      'Entre las sombras de Umbraflora, "{q}" germina en {c1} y se enreda con {c2}. {cl} raíces temáticas se reconocen, y {top} florece con {ni} elementos.',
      '"{q}" crece en la penumbra de Umbraflora, asociado a {c1}. {cl} raíces emergen, siendo {top} la más fértil ({ni} elementos).',
    ],
    starfield: [
      'Entre las estrellas, "{q}" resuena en {c1} y se expande hacia {c2}. {cl} constelaciones de datos emergen, y {top} concentra {ni} señales.',
      'En la vastedad del campo estelar, "{q}" se ancla a {c1} y traza rutas hacia {c2}. {cl} agrupaciones estelares se detectan, con {top} brillando con {ni} elementos.',
    ],
  };

  const MOCK_SUGGESTIONS = [
    'material', 'materialidad', 'materialismo',
    'onírico', 'onirismo', 'onírico y real',
    'thalassia', 'thalassia profunda', 'thalassia y el mar',
    'umbraflora', 'umbraflora y la sombra', 'umbraflora nocturna',
    'constelaciones', 'constelaciones de thalassia',
    'ecos', 'ecos de umbraflora',
    'luz', 'luz y sombra', 'luz material',
    'sombra', 'sombra onírica', 'sombra profunda',
    'plano material', 'plano onírico', 'plano thalassia', 'plano umbraflora',
    'buscador semántico', 'buscador por planos',
    'clusters', 'clustering semántico',
    'serpapi', 'fastapi', 'three.js', 'starfield', 'estrellas',
  ];

  const PLACEHOLDERS_BY_THEME = {
    material:   ['busca luz y sombra material…', 'busca conceptos del plano material…', 'busca ecos en lo tangible…'],
    onirico:    ['busca constelaciones oníricas…', 'busca lo que sueñas…', 'busca símbolos del plano onírico…'],
    thalassia:  ['busca corrientes profundas…', 'busca ecos del mar…', 'busca lo que yace en thalassia…'],
    umbraflora: ['busca sombras que florecen…', 'busca lo oculto en umbraflora…', 'busca raíces nocturnas…'],
    starfield:  ['busca entre las estrellas…', 'busca señales en el vacío…', 'busca constelaciones de datos…'],
  };

  // ============================================================
  // DOM
  // ============================================================
  const input       = document.getElementById('query');
  const button      = document.getElementById('search-btn');
  const results     = document.getElementById('results');
  const suggestions = document.getElementById('suggestions');
  const synthesis        = document.getElementById('synthesis');
  const synthesisText    = document.getElementById('synthesis-text');
  const synthesisMeta    = document.getElementById('synthesis-meta');
  const synthesisSources = document.getElementById('synthesis-sources');
  const history       = document.getElementById('history');
  const historyChips  = document.getElementById('history-chips');
  const historyClear  = document.getElementById('history-clear');
  const deepBtn     = document.getElementById('deep-btn');
  const deepStatus  = document.getElementById('deep-status');
  const deepSteps   = document.getElementById('deep-steps');
  const deepMeta    = document.getElementById('deep-meta');
  const filters      = document.getElementById('filters');
  const filtersChips = document.getElementById('filters-chips');
  const quickAccess       = document.getElementById('quick-access');
  const quickAccessGrid   = document.getElementById('quick-access-grid');
  const quickAccessClear  = document.getElementById('quick-access-clear');
  const clearBtn = document.getElementById('clear-btn');

  if (!input || !results || !suggestions) {
    console.warn('[app] faltan elementos del DOM, abortando');
    return;
  }

  // ============================================================
  // BACKEND (opcional). Define window.PURUS_API en index.html, p. ej.
  //   <script>window.PURUS_API = 'https://tu-backend.onrender.com';</script>
  // Si no está definido o el backend falla, se usan los datos mock.
  // ============================================================
  const API_BASE = (window.PURUS_API || '').replace(/\/$/, '');
  let lastClusters = MOCK_CLUSTERS.default;

  async function apiGet(path, params, timeoutMs = 8000) {
    if (!API_BASE) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const url = API_BASE + path + '?' + new URLSearchParams(params);
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  let activeIndex = -1;
  let currentSuggestions = [];
  let activeFilter = null;
  let deepRunning = false;

  // ============================================================
  // UTILIDADES
  // ============================================================
  function debounce(fn, ms) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlight(text, query) {
    if (!query) return esc(text);
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return esc(text);
    return (
      esc(text.slice(0, idx)) +
      '<mark>' + esc(text.slice(idx, idx + query.length)) + '</mark>' +
      esc(text.slice(idx + query.length))
    );
  }

  function levenshtein(a, b) {
    a = a.toLowerCase();
    b = b.toLowerCase();
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const prev = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      let curr = [i];
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
    }
    return prev[b.length];
  }

  function buscarSugerencias(query) {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    const exactas = [];
    const difusas = [];
    for (const s of MOCK_SUGGESTIONS) {
      const ls = s.toLowerCase();
      if (ls.startsWith(q)) {
        exactas.push({ text: s, type: 'startsWith', score: 0 });
      } else if (ls.includes(q)) {
        exactas.push({ text: s, type: 'includes', score: 1 });
      } else if (q.length >= 4 && ls.length >= 4) {
        const d = levenshtein(q, ls);
        const maxDist = q.length <= 6 ? 1 : 2;
        if (d <= maxDist) {
          difusas.push({ text: s, type: 'typo', score: 2 + d, original: q });
        }
      }
    }
    exactas.sort((a, b) => a.score - b.score);
    difusas.sort((a, b) => a.score - b.score);
    return [...exactas, ...difusas].slice(0, 6);
  }

  // ============================================================
  // SUGERENCIAS
  // ============================================================
  function renderSuggestions(items, query) {
    currentSuggestions = items;
    activeIndex = -1;
    if (history) history.hidden = true;
    if (!items.length) {
      if (query.length >= 2) {
        suggestions.innerHTML =
          '<li class="empty">Sin sugerencias — pulsa Enter para buscar igualmente</li>';
        suggestions.classList.add('visible');
      } else {
        hideSuggestions();
      }
      return;
    }
    suggestions.innerHTML = items.map((it, i) => {
      const icon = it.type === 'typo' ? '✎' : '🔍';
      const hint = it.type === 'typo' ? '<span class="hint">quizá quisiste decir</span>' : '';
      return `
        <li data-index="${i}" data-text="${esc(it.text)}" role="option">
          <span class="icon">${icon}</span>
          <span class="label">${highlight(it.text, query)}</span>
          ${hint}
        </li>
      `;
    }).join('');
    suggestions.classList.add('visible');
  }

  function hideSuggestions() {
    suggestions.classList.remove('visible');
    suggestions.innerHTML = '';
    currentSuggestions = [];
    activeIndex = -1;
  }

  function setActive(index) {
    const lis = suggestions.querySelectorAll('li[data-index]');
    lis.forEach((li) => li.classList.remove('active'));
    if (index >= 0 && index < lis.length) {
      lis[index].classList.add('active');
      activeIndex = index;
    } else {
      activeIndex = -1;
    }
  }

  // ============================================================
  // HISTORIAL
  // ============================================================
  const HISTORY_KEY = 'purus-history';
  const HISTORY_MAX = 8;

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((s) => typeof s === 'string') : [];
    } catch { return []; }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, HISTORY_MAX)));
    } catch {}
  }

  function addToHistory(query) {
    const q = String(query || '').trim();
    if (!q) return;
    const list = loadHistory().filter((s) => s.toLowerCase() !== q.toLowerCase());
    list.unshift(q);
    saveHistory(list);
    renderHistory();
  }

  function renderHistory() {
    if (!history || !historyChips) return;
    const list = loadHistory();
    const shouldShow = list.length > 0 && document.activeElement === input && input.value.trim() === '';
    if (!shouldShow) { history.hidden = true; return; }
    historyChips.innerHTML = list.map((q) =>
      `<button class="history-chip" type="button" data-query="${esc(q)}">${esc(q)}</button>`
    ).join('');
    history.hidden = false;
  }

  function clearHistory() {
    try { localStorage.removeItem(HISTORY_KEY); } catch {}
    if (history) history.hidden = true;
    if (historyChips) historyChips.innerHTML = '';
  }

  if (historyChips) {
    historyChips.addEventListener('click', (e) => {
      const btn = e.target.closest('.history-chip');
      if (!btn) return;
      const q = btn.dataset.query;
      if (q) {
        window.purusUI?.('click');
        ejecutarBusqueda(q);
        renderHistory();
      }
    });
  }

  if (historyClear) {
    historyClear.addEventListener('click', (e) => {
      e.stopPropagation();
      clearHistory();
    });
  }

  input.addEventListener('focus', () => renderHistory());
  input.addEventListener('blur', () => setTimeout(renderHistory, 150));
  input.addEventListener('input', () => renderHistory());

  // ============================================================
  // LIMPIAR TODO
  // ============================================================
  function limpiarTodo() {
    if (results && results.children.length > 0) {
      results.style.transition = 'opacity 0.25s ease';
      results.style.opacity = '0';
      setTimeout(() => {
        results.innerHTML = '';
        results.style.opacity = '1';
        results.style.transition = '';
        updateClearButton();
      }, 250);
    } else if (results) {
      results.innerHTML = '';
    }

    if (synthesis) synthesis.hidden = true;
    if (filters) filters.hidden = true;
    if (deepStatus) deepStatus.hidden = true;
    if (filtersChips) filtersChips.innerHTML = '';

    input.value = '';
    hideSuggestions();
    activeFilter = null;
    if (results) results.classList.remove('filtered');
    renderHistory();
    updateClearButton();
    input.focus();
    window.purusUI?.('click');
  }

  function updateClearButton() {
    if (!clearBtn) return;
    const hasResults = results && results.children.length > 0;
    const hasSynthesis = synthesis && !synthesis.hidden;
    const hasFilters = filters && !filters.hidden;
    const hasDeep = deepStatus && !deepStatus.hidden;
    clearBtn.hidden = !(hasResults || hasSynthesis || hasFilters || hasDeep);
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', limpiarTodo);
  }

  // ============================================================
  // ACCESOS RÁPIDOS
  // ============================================================
  const QUICK_KEY = 'purus-quick-access';
  const QUICK_MAX = 6;

  function getDomain(url) {
    try {
      const u = new URL(url);
      return u.hostname;
    } catch { return null; }
  }

  function getFaviconUrl(domain) {
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`;
  }

  function loadQuickAccess() {
    try {
      const raw = localStorage.getItem(QUICK_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }

  function saveQuickAccess(list) {
    try {
      localStorage.setItem(QUICK_KEY, JSON.stringify(list.slice(0, QUICK_MAX)));
    } catch {}
  }

  function addQuickAccess(url, title) {
    const domain = getDomain(url);
    if (!domain) return;
    const list = loadQuickAccess().filter(item => item.domain !== domain);
    list.unshift({ domain, url, title: title || domain });
    saveQuickAccess(list);
    renderQuickAccess();
  }

  function renderQuickAccess() {
    if (!quickAccess || !quickAccessGrid) return;
    const list = loadQuickAccess();
    if (!list.length) {
      quickAccess.hidden = true;
      return;
    }
    quickAccessGrid.innerHTML = list.map(item => `
      <a class="quick-access-item" href="${esc(item.url)}" target="_blank" rel="noopener" title="${esc(item.title)}">
        <img src="${getFaviconUrl(item.domain)}" alt="" loading="lazy" onerror="this.style.display='none'">
        <span>${esc(item.title)}</span>
      </a>
    `).join('');
    quickAccess.hidden = false;
  }

  if (quickAccessClear) {
    quickAccessClear.addEventListener('click', () => {
      try { localStorage.removeItem(QUICK_KEY); } catch {}
      if (quickAccess) quickAccess.hidden = true;
      if (quickAccessGrid) quickAccessGrid.innerHTML = '';
    });
  }

  renderQuickAccess();

  // ============================================================
  // SÍNTESIS
  // ============================================================
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') || 'material';
  }

  function pickTemplate() {
    const pool = SYNTHESIS_TEMPLATES[currentTheme()] || SYNTHESIS_TEMPLATES.material;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function buildSynthesisText(query, clusters) {
    const template = pickTemplate();
    const totalClusters = clusters.length;
    const totalItems = clusters.reduce((acc, c) => acc + c.items.length, 0);
    const [c1, c2] = clusters;
    const top = clusters[0];
    const ni = top ? top.items.length : 0;
    return template
      .replace(/\{q\}/g, query)
      .replace(/\{n\}/g, totalItems)
      .replace(/\{cl\}/g, totalClusters)
      .replace(/\{c1\}/g, c1 ? c1.title.toLowerCase() : 'lo general')
      .replace(/\{c2\}/g, c2 ? c2.title.toLowerCase() : 'lo particular')
      .replace(/\{top\}/g, top ? top.title.toLowerCase() : 'la primera categoría')
      .replace(/\{ni\}/g, ni);
  }

  function typeWriter(el, text, speed = 18) {
    el.innerHTML = '';
    const caret = document.createElement('span');
    caret.className = 'caret';
    el.appendChild(caret);
    let i = 0;
    return new Promise((resolve) => {
      function step() {
        if (i < text.length) {
          caret.insertAdjacentText('beforebegin', text[i]);
          i++;
          const ch = text[i - 1];
          let delay = speed;
          if (ch === ',' || ch === ';') delay = speed * 6;
          else if (ch === '.' || ch === '…') delay = speed * 10;
          setTimeout(step, delay);
        } else {
          caret.remove();
          resolve();
        }
      }
      step();
    });
  }

  async function showSynthesis(query, clusters, serverText) {
    if (!synthesis) return;
    synthesis.hidden = false;
    synthesisText.innerHTML = '';
    synthesisSources.innerHTML = '';
    synthesisMeta.textContent = '';
    const text = serverText || buildSynthesisText(query, clusters);
    const totalItems = clusters.reduce((acc, c) => acc + c.items.length, 0);
    synthesisMeta.textContent = `${totalItems} fuentes · ${clusters.length} agrupaciones · ${currentTheme()}`;
    clusters.forEach((c, i) => {
      const chip = document.createElement('button');
      chip.className = 'chip';
      chip.type = 'button';
      chip.dataset.target = String(i);
      chip.innerHTML = `<span class="num">${i + 1}</span>${esc(c.title)}`;
      chip.addEventListener('click', () => {
        const target = results.querySelectorAll('.cluster')[i];
        if (!target) return;
        target.classList.add('open');
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.add('flash');
        setTimeout(() => target.classList.remove('flash'), 900);
      });
      synthesisSources.appendChild(chip);
    });
    await typeWriter(synthesisText, text);
    window.purusUI?.('chime');
  }

  // ============================================================
  // FILTROS
  // ============================================================
  function renderFilters(clusters) {
    if (!filters || !filtersChips) return;
    if (!clusters || clusters.length < 2) {
      filters.hidden = true;
      filtersChips.innerHTML = '';
      activeFilter = null;
      return;
    }
    filtersChips.innerHTML = clusters.map((c, i) => `
      <button class="filter-chip" type="button" data-index="${i}">
        ${esc(c.title)} <span class="count">${c.items.length}</span>
      </button>
    `).join('');
    activeFilter = null;
    results.classList.remove('filtered');
    filters.hidden = false;
  }

  function applyFilter(index) {
    if (!results) return;
    const clusterEls = results.querySelectorAll('.cluster');
    if (!clusterEls.length) return;
    activeFilter = (activeFilter === index) ? null : index;
    filtersChips.querySelectorAll('.filter-chip').forEach((chip) => {
      const idx = parseInt(chip.dataset.index, 10);
      chip.classList.toggle('active', idx === activeFilter);
    });
    if (activeFilter === null) {
      results.classList.remove('filtered');
      clusterEls.forEach((el) => el.classList.remove('filtered-out'));
      return;
    }
    window.purusUI?.('pop');
    results.classList.add('filtered');
    clusterEls.forEach((el, i) => {
      el.classList.toggle('filtered-out', i !== activeFilter);
    });
  }

  if (filtersChips) {
    filtersChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      const idx = parseInt(chip.dataset.index, 10);
      if (!isNaN(idx)) applyFilter(idx);
    });
  }

  // ============================================================
  // DEEP SEARCH
  // ============================================================
  const DEEP_STEPS = [
    'Analizando consulta',
    'Consultando fuentes',
    'Agrupando por conceptos',
    'Sintetizando respuesta',
  ];

  let deepMode = false;

  async function runDeepSearch(query) {
    if (deepRunning) return;
    const q = String(query || '').trim();
    if (!q) return;
    window.purusUI?.('whoosh');
    deepRunning = true;
    if (deepBtn) {
      deepBtn.disabled = true;
      deepBtn.classList.add('working');
    }
    if (synthesis) synthesis.hidden = true;
    if (filters) filters.hidden = true;
    results.innerHTML = '';
    hideSuggestions();
    deepSteps.innerHTML = DEEP_STEPS.map((label, i) => `
      <li data-step="${i}">
        <span class="step-icon">${i + 1}</span>
        <span class="step-label">${label}…</span>
      </li>
    `).join('');
    deepMeta.textContent = 'procesando…';
    deepStatus.hidden = false;
    updateClearButton();
    const items = deepSteps.querySelectorAll('li');
    const durations = [420, 620, 520, 680];
    for (let i = 0; i < items.length; i++) {
      items[i].classList.add('active');
      window.dispatchEvent(new CustomEvent('purus:search'));
      await sleep(durations[i]);
      items[i].classList.remove('active');
      items[i].classList.add('done');
      items[i].querySelector('.step-icon').textContent = '✓';
    }
    deepMeta.textContent = 'listo';
    await sleep(180);
    deepStatus.hidden = true;
    deepMode = true;
    await ejecutarBusqueda(q);
    deepMode = false;
    deepRunning = false;
    if (deepBtn) {
      deepBtn.disabled = false;
      deepBtn.classList.remove('working');
    }
  }

  // ============================================================
  // EJECUTAR BÚSQUEDA
  // ============================================================
  async function ejecutarBusqueda(query) {
    const q = (query || input.value || '').trim();
    if (!q) return;

    hideSuggestions();
    input.value = q;
    addToHistory(q);

    // backend → si no responde, mock
    const data = await apiGet('/api/search', {
      q,
      theme: currentTheme(),
      deep: String(deepMode),
    });
    const clusters = (data && Array.isArray(data.clusters) && data.clusters.length)
      ? data.clusters
      : MOCK_CLUSTERS.default;
    const serverText = data && data.synthesis ? data.synthesis : null;
    lastClusters = clusters;

    results.innerHTML = clusters.map((c, i) => `
      <div class="cluster ${i === 0 ? 'open' : ''}" style="--i:${i}">
        <div class="cluster-header">${esc(c.title)} (${c.items.length})</div>
        <div class="cluster-body">
          ${c.items.map((it) => `
            <a class="result-card" href="${esc(it.url)}"${it.url && it.url !== '#' ? ' target="_blank" rel="noopener"' : ''}>
              <strong>${esc(it.title)}</strong>
              <p>${esc(it.snippet)}</p>
              <div class="preview">
                <p class="preview-text">${esc(it.preview || it.snippet)}</p>
                <div class="preview-meta">
                  <span class="preview-url">${esc(it.url === '#' ? 'purus.local/' + encodeURIComponent(it.title.toLowerCase().replace(/\s+/g, '-')) : it.url)}</span>
                  <span class="preview-chip">↗ abrir</span>
                </div>
              </div>
            </a>
          `).join('')}
        </div>
      </div>
    `).join('');

    results.querySelectorAll('.cluster-header').forEach((h) => {
      h.addEventListener('click', () => {
        h.parentElement.classList.toggle('open');
      });
    });

    results.querySelectorAll('.result-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const url = card.getAttribute('href');
        if (!url || url === '#' || url.startsWith('javascript:')) {
          e.preventDefault();
          return;
        }
        const titleEl = card.querySelector('strong');
        const title = titleEl ? titleEl.textContent : '';
        addQuickAccess(url, title);
      });
    });

    showSynthesis(q, clusters, serverText);
    renderFilters(clusters);
    updateClearButton();
    window.dispatchEvent(new CustomEvent('purus:search'));
  }

  // ============================================================
  // EVENTOS
  // ============================================================
  const onInput = debounce(async () => {
    const q = input.value.trim();
    if (q.length < 2) {
      hideSuggestions();
      return;
    }
    const data = await apiGet('/api/suggest', { q }, 2500);
    // descarta respuestas viejas si el usuario ya siguió escribiendo
    if (input.value.trim() !== q) return;
    const items = data && Array.isArray(data.suggestions) ? data.suggestions : buscarSugerencias(q);
    renderSuggestions(items, q);
  }, 200);

  input.addEventListener('input', onInput);
  input.addEventListener('input', () => {
    window.dispatchEvent(new CustomEvent('purus:typing'));
  });

  input.addEventListener('focus', () => {
    const q = input.value.trim();
    if (q.length >= 2) {
      renderSuggestions(buscarSugerencias(q), q);
    }
  });

  input.addEventListener('keydown', (e) => {
    const visible = suggestions.classList.contains('visible');
    if (e.key === 'ArrowDown') {
      if (!visible) return;
      e.preventDefault();
      window.purusUI?.('tick');
      const next = activeIndex + 1;
      setActive(next >= currentSuggestions.length ? 0 : next);
    } else if (e.key === 'ArrowUp') {
      if (!visible) return;
      e.preventDefault();
      window.purusUI?.('tick');
      const prev = activeIndex - 1;
      setActive(prev < 0 ? currentSuggestions.length - 1 : prev);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) {
        hideSuggestions();
        runDeepSearch(input.value);
        return;
      }
      if (visible && activeIndex >= 0) {
        ejecutarBusqueda(currentSuggestions[activeIndex].text);
      } else {
        ejecutarBusqueda(input.value);
      }
    } else if (e.key === 'Escape') {
      hideSuggestions();
      input.blur();
    }
  });

  suggestions.addEventListener('click', (e) => {
    const li = e.target.closest('li[data-index]');
    if (!li) return;
    const text = li.dataset.text;
    if (text) {
      window.purusUI?.('click');
      ejecutarBusqueda(text);
    }
  });

  suggestions.addEventListener('mousemove', (e) => {
    const li = e.target.closest('li[data-index]');
    if (!li) return;
    const idx = parseInt(li.dataset.index, 10);
    if (!isNaN(idx) && idx !== activeIndex) setActive(idx);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) hideSuggestions();
  });

  button.addEventListener('click', () => {
    window.purusUI?.('click');
    ejecutarBusqueda(input.value);
  });

  if (deepBtn) {
    deepBtn.addEventListener('click', () => runDeepSearch(input.value));
  }

  // ============================================================
  // PLACEHOLDER DINÁMICO
  // ============================================================
  let phIndex = 0;
  let phTimer = null;

  function updatePlaceholder() {
    const theme = document.documentElement.getAttribute('data-theme') || 'material';
    const pool = PLACEHOLDERS_BY_THEME[theme] || PLACEHOLDERS_BY_THEME.material;
    phIndex = 0;
    input.placeholder = pool[phIndex];
    clearInterval(phTimer);
    phTimer = setInterval(() => {
      phIndex = (phIndex + 1) % pool.length;
      input.placeholder = pool[phIndex];
    }, 4500);
  }

  const themeObserver = new MutationObserver(updatePlaceholder);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  updatePlaceholder();

  const synthesisThemeObserver = new MutationObserver(() => {
    if (synthesis && !synthesis.hidden) {
      const q = input.value.trim();
      if (q) showSynthesis(q, lastClusters);
    }
  });
  synthesisThemeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  const filtersThemeObserver = new MutationObserver(() => {
    if (results && results.classList.contains('filtered')) {
      activeFilter = null;
      results.classList.remove('filtered');
      results.querySelectorAll('.cluster').forEach((el) => el.classList.remove('filtered-out'));
      if (filtersChips) {
        filtersChips.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      }
    }
  });
  filtersThemeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  // ============================================================
  // PANEL DE ATAJOS
  // ============================================================
  const shortcutsHelp  = document.getElementById('shortcuts-help');
  const shortcutsPanel = document.getElementById('shortcuts-panel');

  if (shortcutsHelp && shortcutsPanel) {
    shortcutsHelp.addEventListener('click', (e) => {
      e.stopPropagation();
      shortcutsPanel.hidden = !shortcutsPanel.hidden;
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#shortcuts-panel') && !e.target.closest('#shortcuts-help')) {
        shortcutsPanel.hidden = true;
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') shortcutsPanel.hidden = true;
    });
  }

  // ============================================================
  // ATAJOS DE TECLADO
  // ============================================================
  document.addEventListener('keydown', (e) => {
    const isInputFocused =
      document.activeElement === input ||
      document.activeElement?.tagName === 'INPUT' ||
      document.activeElement?.tagName === 'TEXTAREA';

    if (!isInputFocused && (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'))) {
      e.preventDefault();
      input.focus();
      input.select();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      limpiarTodo();
      return;
    }

    if (isInputFocused) return;
    if (e.key === 'Escape') { hideSuggestions(); return; }

    if (e.key.toLowerCase() === 'g') {
      e.preventDefault();
      let comboUsed = false;
      function onCombo(ev) {
        if (comboUsed) return;
        comboUsed = true;
        document.removeEventListener('keydown', onCombo, true);
        const map = {
          m: 'material',
          o: 'onirico',
          t: 'thalassia',
          u: 'umbraflora',
          s: 'starfield',
        };
        const theme = map[ev.key.toLowerCase()];
        if (theme) {
          ev.preventDefault();
          const prevTheme = document.documentElement.getAttribute('data-theme');
          document.documentElement.setAttribute('data-theme', theme);
          try { localStorage.setItem('purus-theme', theme); } catch {}
          document.querySelectorAll('.plan-selector button').forEach((b) => {
            b.classList.toggle('active', b.dataset.plan === theme);
          });
          if (prevTheme === 'starfield' || theme === 'starfield') {
            setTimeout(() => location.reload(), 150);
          }
        }
      }
      document.addEventListener('keydown', onCombo, true);
      setTimeout(() => {
        if (!comboUsed) {
          comboUsed = true;
          document.removeEventListener('keydown', onCombo, true);
        }
      }, 1200);
    }
  });
  // ============================================================
  // MODAL ACERCA DE
  // ============================================================
  const aboutBtn     = document.getElementById('about-btn');
  const aboutOverlay = document.getElementById('about-overlay');
  const aboutClose   = document.getElementById('about-close');

  function openAbout() {
    if (aboutOverlay) {
      aboutOverlay.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  }

  function closeAbout() {
    if (aboutOverlay) {
      aboutOverlay.hidden = true;
      document.body.style.overflow = '';
    }
  }

  if (aboutBtn) {
    aboutBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openAbout();
    });
  }

  if (aboutClose) {
    aboutClose.addEventListener('click', closeAbout);
  }

  if (aboutOverlay) {
    aboutOverlay.addEventListener('click', (e) => {
      if (e.target === aboutOverlay) closeAbout();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aboutOverlay && !aboutOverlay.hidden) {
      closeAbout();
    }
  });

})();
