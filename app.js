
// ── Constants ────────────────────────────────────────────────────────────────
const CATS = [
    {id:'food',          label:'Food',     emoji:'🍜', color:'#EF9F27'},
    {id:'travel',        label:'Travel',   emoji:'✈️', color:'#378ADD'},
    {id:'bills',         label:'Bills',    emoji:'⚡', color:'#E24B4A'},
    {id:'health',        label:'Health',   emoji:'💊', color:'#639922'},
    {id:'entertainment', label:'Fun',      emoji:'🎬', color:'#7F77DD'},
    {id:'shopping',      label:'Shopping', emoji:'🛍', color:'#D4537E'},
    {id:'other',         label:'Other',    emoji:'📌', color:'#888780'},
  ];
  const getCat = id => CATS.find(c => c.id === id) || CATS[CATS.length - 1];
  
  // ── Storage ──────────────────────────────────────────────────────────────────
  const LS = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  
  let expenses = LS.get('df_expenses', []);
  let journals = LS.get('df_journals', []);
  let budgets  = LS.get('df_budgets',  {food:5000,travel:3000,bills:4000,health:2000,entertainment:2000,shopping:3000,other:1000});
  let dark     = LS.get('df_dark', false);
  
  const saveExpenses = () => LS.set('df_expenses', expenses);
  const saveJournals = () => LS.set('df_journals', journals);
  const saveBudgets  = () => LS.set('df_budgets',  budgets);
  
  // ── Helpers ──────────────────────────────────────────────────────────────────
  const uid   = () => Math.random().toString(36).slice(2, 9);
  const today = () => new Date().toISOString().slice(0, 10);
  const thisMonth = () => new Date().toISOString().slice(0, 7);
  const fmtCur = n => new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', minimumFractionDigits:0, maximumFractionDigits:0}).format(n);
  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'});
  const esc = s => (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  
  const EDIT_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
  const DEL_ICON  = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`;
  
  // ── Navigation ───────────────────────────────────────────────────────────────
  let currentPage = 'dashboard';
  
  function goTo(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('show'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('pg-' + page).classList.add('show');
    document.querySelectorAll('.nav-item').forEach(n => {
      if (n.getAttribute('onclick') === `goTo('${page}')`) n.classList.add('active');
    });
    currentPage = page;
    if (page === 'dashboard') renderDashboard();
    if (page === 'expenses')  renderExpenses();
    if (page === 'journal')   renderJournal();
    if (page === 'budget')    renderBudget();
  }
  
  // ── Dark mode ────────────────────────────────────────────────────────────────
  function applyDark() {
    document.documentElement.toggleAttribute('data-dark', dark);
    document.getElementById('darkLbl').textContent = dark ? 'Light mode' : 'Dark mode';
    document.getElementById('darkBtn').innerHTML = dark
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg><span id="darkLbl">Light mode</span>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg><span id="darkLbl">Dark mode</span>`;
  }
  function toggleDark() { dark = !dark; LS.set('df_dark', dark); applyDark(); }
  
  // ── Dashboard ────────────────────────────────────────────────────────────────
  function renderDashboard() {
    const hr = new Date().getHours();
    document.getElementById('d-greeting').textContent =
      'Good ' + (hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening');
    document.getElementById('d-date').textContent =
      new Date().toLocaleDateString('en-IN', {weekday:'long', year:'numeric', month:'long', day:'numeric'});
  
    const todayStr = today(), monthStr = thisMonth();
    const todayExp = expenses.filter(e => e.date === todayStr);
    const monthExp = expenses.filter(e => e.date.startsWith(monthStr));
    const todayTotal = todayExp.reduce((s, e) => s + e.amount, 0);
    const monthTotal = monthExp.reduce((s, e) => s + e.amount, 0);
  
    document.getElementById('d-today').textContent   = fmtCur(todayTotal);
    document.getElementById('d-today-c').textContent = todayExp.length + ' transactions';
    document.getElementById('d-month').textContent   = fmtCur(monthTotal);
    document.getElementById('d-month-c').textContent = monthExp.length + ' transactions';
    document.getElementById('d-journals').textContent = journals.length;
  
    const sortedJ = [...journals].sort((a,b) => b.date.localeCompare(a.date));
    document.getElementById('d-jlast').textContent = sortedJ[0] ? 'Last: ' + fmtDate(sortedJ[0].date) : 'No entries yet';
  
    // Top category
    const catTotals = {};
    monthExp.forEach(e => { catTotals[e.category] = (catTotals[e.category]||0) + e.amount; });
    const top = Object.entries(catTotals).sort((a,b) => b[1]-a[1])[0];
    if (top) {
      const c = getCat(top[0]);
      document.getElementById('d-topcat').textContent = c.emoji + ' ' + c.label;
      document.getElementById('d-topcat-a').textContent = fmtCur(top[1]) + ' this month';
    } else {
      document.getElementById('d-topcat').textContent = '—';
      document.getElementById('d-topcat-a').textContent = 'No data yet';
    }
  
    // Recent expenses
    const recent = [...expenses].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 5);
    const reEl = document.getElementById('d-recent-exp');
    reEl.innerHTML = recent.length === 0
      ? '<div class="empty">No expenses yet</div>'
      : recent.map(e => expItemHTML(e, false)).join('');
  
    // Recent journals
    const recentJ = sortedJ.slice(0, 3);
    const rjEl = document.getElementById('d-recent-jl');
    rjEl.innerHTML = recentJ.length === 0
      ? '<div class="empty">Start writing your first entry</div>'
      : recentJ.map(j => `
        <div class="jl-item">
          <div class="jl-date">${esc(fmtDate(j.date))}</div>
          <div class="jl-title">${esc(j.title || 'Untitled')}</div>
          <div class="jl-preview">${esc(j.content)}</div>
        </div>`).join('');
  }
  
  // ── Expenses ─────────────────────────────────────────────────────────────────
  let expCatFilter = 'all';
  let editingExpId = null;
  
  function renderExpenses() {
    const monthTotal = expenses.filter(e => e.date.startsWith(thisMonth())).reduce((s,e) => s+e.amount, 0);
    document.getElementById('e-summary').textContent = fmtCur(monthTotal) + ' spent this month';
    buildFilters();
    renderExpList();
    renderExpCharts();
  }
  
  function buildFilters() {
    const el = document.getElementById('e-filters');
    el.innerHTML = `<div class="chip ${expCatFilter==='all'?'active':''}" onclick="setFilter('all')">All</div>`
      + CATS.map(c => `<div class="chip ${expCatFilter===c.id?'active':''}" onclick="setFilter('${c.id}')">${c.emoji} ${c.label}</div>`).join('');
  }
  
  function setFilter(id) { expCatFilter = id; buildFilters(); renderExpList(); }
  
  function renderExpList() {
    const search = (document.getElementById('e-search')?.value || '').toLowerCase();
    const filtered = expenses.filter(e => {
      if (expCatFilter !== 'all' && e.category !== expCatFilter) return false;
      if (search) {
        const c = getCat(e.category);
        if (!(e.notes||'').toLowerCase().includes(search) && !c.label.toLowerCase().includes(search)) return false;
      }
      return true;
    }).sort((a,b) => b.date.localeCompare(a.date));
  
    const el = document.getElementById('e-list');
    el.innerHTML = filtered.length === 0
      ? `<div class="empty">${expenses.length === 0 ? 'No expenses yet. Add your first one!' : 'No expenses match your filters.'}</div>`
      : filtered.map(e => expItemHTML(e, true)).join('');
  }
  
  function expItemHTML(e, actions) {
    const c = getCat(e.category);
    return `<div class="exp-item">
      <div class="exp-icon" style="background:${c.color}22">${c.emoji}</div>
      <div class="exp-info">
        <div class="exp-name">${esc(e.notes || c.label)}</div>
        <div class="exp-meta">${esc(fmtDate(e.date))} · ${esc(c.label)}</div>
      </div>
      <div class="exp-amt">${fmtCur(e.amount)}</div>
      ${actions ? `<div class="exp-actions">
        <button class="icon-btn" onclick="openModal('${e.id}')" title="Edit">${EDIT_ICON}</button>
        <button class="icon-btn del" onclick="deleteExp('${e.id}')" title="Delete">${DEL_ICON}</button>
      </div>` : ''}
    </div>`;
  }
  
  function deleteExp(id) {
    expenses = expenses.filter(e => e.id !== id);
    saveExpenses();
    renderExpenses();
    if (currentPage === 'dashboard') renderDashboard();
  }
  
  function switchTab(name) {
    document.getElementById('tab-list').classList.toggle('active', name === 'list');
    document.getElementById('tab-charts').classList.toggle('active', name === 'charts');
    document.getElementById('exp-list-panel').style.display   = name === 'list'   ? '' : 'none';
    document.getElementById('exp-charts-panel').style.display = name === 'charts' ? '' : 'none';
    if (name === 'charts') renderExpCharts();
  }
  
  function renderExpCharts() {
    const monthExp = expenses.filter(e => e.date.startsWith(thisMonth()));
    const catTotal = monthExp.reduce((s,e) => s+e.amount, 0);
    const catEl = document.getElementById('e-cat-chart');
    const catData = CATS.map(c => ({c, val: monthExp.filter(e=>e.category===c.id).reduce((s,e)=>s+e.amount,0)}))
      .filter(d => d.val > 0);
    catEl.innerHTML = catData.length === 0 ? '<div class="empty">No data yet</div>'
      : catData.map(d => `
        <div style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px">
            <span style="font-size:13px">${d.c.label}</span>
            <span style="font-size:12px;color:var(--text3)">${fmtCur(d.val)} · ${Math.round(d.val/catTotal*100)}%</span>
          </div>
          <div class="pbar"><div class="pfill" style="width:${Math.round(d.val/catTotal*100)}%;background:${d.c.color}"></div></div>
        </div>`).join('');
  
    // Bar chart – last 7 days
    const bars = Array.from({length:7}, (_,i) => {
      const d = new Date(); d.setDate(d.getDate() - 6 + i);
      const ds = d.toISOString().slice(0,10);
      return {name: d.toLocaleDateString('en',{weekday:'short'}), amount: expenses.filter(e=>e.date===ds).reduce((s,e)=>s+e.amount,0)};
    });
    const maxBar = Math.max(...bars.map(b => b.amount), 1);
    document.getElementById('e-bar-chart').innerHTML = bars.map(b => `
      <div class="bc">
        ${b.amount > 0 ? `<span class="bc-val">${fmtCur(b.amount)}</span>` : '<span class="bc-val"></span>'}
        <div class="bc-bar" style="height:${Math.round((b.amount/maxBar)*100)}px;min-height:${b.amount>0?4:0}px"></div>
        <span class="bc-lbl">${b.name}</span>
      </div>`).join('');
  }
  
  // ── Expense Modal ─────────────────────────────────────────────────────────────
  function openModal(editId) {
    editingExpId = editId || null;
    const exp = editId ? expenses.find(e => e.id === editId) : null;
    document.getElementById('modal-ttl').textContent = exp ? 'Edit expense' : 'Add expense';
    // populate category select
    const sel = document.getElementById('m-cat');
    sel.innerHTML = CATS.map(c => `<option value="${c.id}">${c.emoji} ${c.label}</option>`).join('');
    if (exp) {
      document.getElementById('m-amt').value   = exp.amount;
      sel.value                                 = exp.category;
      document.getElementById('m-date').value  = exp.date;
      document.getElementById('m-notes').value = exp.notes || '';
    } else {
      document.getElementById('m-amt').value   = '';
      sel.value                                 = 'food';
      document.getElementById('m-date').value  = today();
      document.getElementById('m-notes').value = '';
    }
    document.getElementById('modal').classList.add('open');
  }
  function closeModal() { document.getElementById('modal').classList.remove('open'); }
  
  function saveExpense() {
    const amt = parseFloat(document.getElementById('m-amt').value);
    if (!amt || isNaN(amt)) return;
    const exp = {
      id:       editingExpId || uid(),
      amount:   amt,
      category: document.getElementById('m-cat').value,
      date:     document.getElementById('m-date').value,
      notes:    document.getElementById('m-notes').value,
    };
    if (editingExpId) {
      const idx = expenses.findIndex(e => e.id === editingExpId);
      if (idx >= 0) expenses[idx] = exp;
    } else {
      expenses.unshift(exp);
    }
    saveExpenses();
    closeModal();
    renderExpenses();
    if (currentPage === 'dashboard') renderDashboard();
  }
  
  // ── Journal ───────────────────────────────────────────────────────────────────
  let selectedJId = null;
  let journalMode = 'placeholder'; // 'placeholder' | 'viewer' | 'editor'
  let editingJId  = null;
  
  function showJPanel(mode) {
    journalMode = mode;
    document.getElementById('j-placeholder').style.display = mode === 'placeholder' ? '' : 'none';
    document.getElementById('j-viewer').style.display      = mode === 'viewer'      ? '' : 'none';
    document.getElementById('j-editor').style.display      = mode === 'editor'      ? 'flex' : 'none';
  }
  
  function renderJournal() {
    document.getElementById('j-count').textContent = journals.length + ' entries';
    renderJList();
    if (selectedJId && !journals.find(j => j.id === selectedJId)) {
      selectedJId = null; showJPanel('placeholder');
    }
  }
  
  function renderJList() {
    const search = (document.getElementById('j-search')?.value || '').toLowerCase();
    const filtered = [...journals]
      .filter(j => !search || (j.title||'').toLowerCase().includes(search) || (j.content||'').toLowerCase().includes(search))
      .sort((a,b) => b.date.localeCompare(a.date));
    const el = document.getElementById('j-list');
    el.innerHTML = filtered.length === 0
      ? `<div class="empty">${journals.length === 0 ? 'No entries yet' : 'No entries match your search'}</div>`
      : filtered.map(j => `
        <div class="jl-item ${selectedJId===j.id?'active':''}" onclick="selectEntry('${j.id}')">
          <div class="jl-date">${esc(fmtDate(j.date))}</div>
          <div class="jl-title">${esc(j.title || 'Untitled')}</div>
          <div class="jl-preview">${esc(j.content)}</div>
        </div>`).join('');
  }
  
  function selectEntry(id) {
    selectedJId = id;
    const j = journals.find(j => j.id === id);
    if (!j) return;
    document.getElementById('jv-date').textContent  = fmtDate(j.date);
    document.getElementById('jv-title').textContent = j.title || 'Untitled';
    document.getElementById('jv-body').textContent  = j.content;
    showJPanel('viewer');
    renderJList();
  }
  
  function newEntry() {
    editingJId = null;
    selectedJId = null;
    document.getElementById('je-title').value = '';
    document.getElementById('je-date').value  = today();
    document.getElementById('je-body').value  = '';
    document.getElementById('je-cancel').textContent = 'Cancel';
    showJPanel('editor');
    renderJList();
  }
  
  function editEntry() {
    const j = journals.find(j => j.id === selectedJId);
    if (!j) return;
    editingJId = j.id;
    document.getElementById('je-title').value = j.title || '';
    document.getElementById('je-date').value  = j.date;
    document.getElementById('je-body').value  = j.content;
    document.getElementById('je-cancel').textContent = 'Discard changes';
    showJPanel('editor');
  }
  
  function cancelEdit() {
    if (selectedJId) selectEntry(selectedJId);
    else { showJPanel('placeholder'); renderJList(); }
  }
  
  function saveEntry() {
    const content = document.getElementById('je-body').value.trim();
    if (!content) return;
    const entry = {
      id:      editingJId || uid(),
      title:   document.getElementById('je-title').value.trim(),
      date:    document.getElementById('je-date').value,
      content,
    };
    if (editingJId) {
      const idx = journals.findIndex(j => j.id === editingJId);
      if (idx >= 0) journals[idx] = entry;
    } else {
      journals.unshift(entry);
    }
    saveJournals();
    selectedJId = entry.id;
    editingJId  = null;
    document.getElementById('j-count').textContent = journals.length + ' entries';
    selectEntry(entry.id);
    renderJList();
  }
  
  function deleteEntry() {
    journals = journals.filter(j => j.id !== selectedJId);
    saveJournals();
    selectedJId = null;
    showJPanel('placeholder');
    renderJournal();
  }
  
  // ── Budget ────────────────────────────────────────────────────────────────────
  function renderBudget() {
    const monthExp = expenses.filter(e => e.date.startsWith(thisMonth()));
    const catSpend = {};
    CATS.forEach(c => { catSpend[c.id] = monthExp.filter(e=>e.category===c.id).reduce((s,e)=>s+e.amount,0); });
  
    const over = CATS.some(c => catSpend[c.id] > (budgets[c.id]||0) && (budgets[c.id]||0) > 0);
    document.getElementById('bgt-alert').style.display = over ? 'flex' : 'none';
  
    document.getElementById('bgt-list').innerHTML = CATS.map(c => {
      const spent = catSpend[c.id]||0, bgt = budgets[c.id]||0;
      const pct   = bgt > 0 ? Math.min(Math.round((spent/bgt)*100), 100) : 0;
      const isOver = spent > bgt && bgt > 0;
      return `<div class="bgt-row">
        <div style="display:flex;align-items:center;gap:10px;flex:1;margin-right:16px">
          <span style="font-size:18px">${c.emoji}</span>
          <div style="flex:1">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px">
              <span style="font-weight:500;font-size:13px">${c.label}</span>
              <span style="font-size:12px;color:${isOver?'#E24B4A':'var(--text3)'}">${fmtCur(spent)} / ${fmtCur(bgt)}</span>
            </div>
            <div class="pbar"><div class="pfill" style="width:${pct}%;background:${isOver?'#E24B4A':c.color}"></div></div>
          </div>
        </div>
        <input type="number" value="${bgt}" style="width:90px" onchange="setBudget('${c.id}',this.value)">
      </div>`;
    }).join('');
  }
  
  function setBudget(id, val) {
    budgets[id] = parseFloat(val) || 0;
    saveBudgets();
    renderBudget();
  }
  
  // ── Init ─────────────────────────────────────────────────────────────────────
  applyDark();
  renderDashboard();