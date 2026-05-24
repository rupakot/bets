// calendar.js — renders the monthly calendar view

const Calendar = (() => {
  let currentYear = new Date().getFullYear();
  let currentMonth = new Date().getMonth();

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  function toDateStr(year, month, day) {
    return `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  }

  function render() {
    const grid = document.getElementById('calendar-grid');
    const label = document.getElementById('cal-month-label');
    const summary = document.getElementById('month-summary');

    label.textContent = `${MONTHS[currentMonth]} ${currentYear}`;
    grid.innerHTML = '';

    // Day headers
    DAYS.forEach(d => {
      const el = document.createElement('div');
      el.className = 'cal-day-header';
      el.textContent = d;
      grid.appendChild(el);
    });

    const firstDay = new Date(currentYear, currentMonth, 1);
    // getDay() returns 0=Sun..6=Sat, we want Mon=0
    let startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const today = new Date();

    const monthBets = Storage.getBetsForMonth(currentYear, currentMonth);

    // Group bets by date
    const betsByDate = {};
    monthBets.forEach(b => {
      if (!betsByDate[b.date]) betsByDate[b.date] = [];
      betsByDate[b.date].push(b);
    });

    // Empty cells before month start
    for (let i = 0; i < startOffset; i++) {
      const empty = document.createElement('div');
      empty.className = 'cal-day empty';
      grid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = toDateStr(currentYear, currentMonth, day);
      const bets = betsByDate[dateStr] || [];
      const isToday = today.getFullYear() === currentYear && today.getMonth() === currentMonth && today.getDate() === day;

      const pl = bets.reduce((sum, b) => sum + Bets.getPL(b), 0);
      const wins = bets.filter(b => b.status === 'won').length;
      const losses = bets.filter(b => b.status === 'lost').length;

      const cell = document.createElement('div');
      cell.className = 'cal-day';
      if (isToday) cell.classList.add('today');
      if (bets.length > 0) {
        if (wins > 0 && losses === 0) cell.classList.add('has-win');
        else if (losses > 0 && wins === 0) cell.classList.add('has-loss');
        else if (wins > 0 && losses > 0) cell.classList.add('has-mixed');
      }

      const plText = bets.length > 0 ? (pl >= 0 ? '+' : '') + Bets.formatCurrency(pl) : '';
      const plClass = pl >= 0 ? 'positive' : 'negative';

      cell.innerHTML = `
        <div class="cal-day-num">${day}</div>
        ${plText ? `<div class="cal-day-pl ${plClass}">${plText}</div>` : ''}
        ${bets.length > 0 ? `<div class="cal-day-count">${bets.length} bet${bets.length !== 1 ? 's' : ''}</div>` : ''}
      `;

      if (bets.length > 0) {
        cell.addEventListener('click', () => openModal(dateStr, bets));
      }

      grid.appendChild(cell);
    }

    // Month summary
    const totalPL = monthBets.reduce((sum, b) => sum + Bets.getPL(b), 0);
    const totalStaked = monthBets.reduce((sum, b) => sum + (parseFloat(b.stake) || 0), 0);
    const won = monthBets.filter(b => b.status === 'won').length;
    const lost = monthBets.filter(b => b.status === 'lost').length;
    const settled = won + lost;
    const wr = settled > 0 ? Math.round((won / settled) * 100) : 0;

    summary.innerHTML = `
      <div class="summary-item">
        <div class="summary-label">Month P/L</div>
        <div class="summary-val ${totalPL >= 0 ? 'positive' : 'negative'}">${totalPL >= 0 ? '+' : ''}${Bets.formatCurrency(totalPL)}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">Total Staked</div>
        <div class="summary-val">${Bets.formatCurrency(totalStaked)}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">Bets</div>
        <div class="summary-val">${monthBets.length}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">Won / Lost</div>
        <div class="summary-val">${won} / ${lost}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">Win Rate</div>
        <div class="summary-val">${wr}%</div>
      </div>
    `;
  }

  function openModal(dateStr, bets) {
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-date-title');
    const betsList = document.getElementById('modal-bets-list');
    const modalSummary = document.getElementById('modal-summary');

    const d = new Date(dateStr + 'T00:00:00');
    title.textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase();

    betsList.innerHTML = '';
    bets.forEach(b => {
      const pl = Bets.getPL(b);
      const el = document.createElement('div');
      el.className = `modal-bet ${b.status}`;
      el.innerHTML = `
        <div class="modal-bet-desc">${b.description}</div>
        <div class="modal-bet-info">
          <span>Stake: ${Bets.formatCurrency(b.stake)}</span>
          <span>Return: ${Bets.formatCurrency(b.potentialReturn)}</span>
          ${b.status !== 'pending' ? `<span class="${b.status === 'won' ? 'win' : 'loss'}">${b.status === 'won' ? '+' + Bets.formatCurrency(pl) : Bets.formatCurrency(pl)}</span>` : '<span>Pending</span>'}
        </div>
      `;
      betsList.appendChild(el);
    });

    const totalPL = bets.reduce((s, b) => s + Bets.getPL(b), 0);
    const staked = bets.reduce((s, b) => s + (parseFloat(b.stake) || 0), 0);
    modalSummary.innerHTML = `
      <span>Staked: <strong>${Bets.formatCurrency(staked)}</strong></span>
      <span>P/L: <strong style="color:${totalPL >= 0 ? 'var(--accent)' : 'var(--red)'}">${totalPL >= 0 ? '+' : ''}${Bets.formatCurrency(totalPL)}</strong></span>
    `;

    overlay.classList.add('open');
  }

  function prev() {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    render();
  }

  function next() {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    render();
  }

  return { render, prev, next };
})();