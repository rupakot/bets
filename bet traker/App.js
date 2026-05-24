// app.js — main entry point, wires everything together

const App = (() => {

  function updateHeader() {
    const stats = Bets.getStats();
    const pl = stats.totalPL;

    const bankrollEl = document.getElementById('header-bankroll');
    const plEl = document.getElementById('header-pl');
    const wrEl = document.getElementById('header-winrate');

    // Bankroll = total staked (simplified display)
    bankrollEl.textContent = Bets.formatCurrency(stats.totalStaked);
    plEl.textContent = (pl >= 0 ? '+' : '') + Bets.formatCurrency(pl);
    plEl.className = 'stat-value ' + (pl >= 0 ? 'positive' : 'negative');
    wrEl.textContent = stats.winRate + '%';
  }

  function refresh() {
    Bets.render();
    updateHeader();
    // Re-render calendar if it's visible
    const calTab = document.getElementById('tab-calendar');
    if (calTab.classList.contains('active')) {
      Calendar.render();
    }
  }

  function initTabs() {
    document.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        tab.classList.add('active');
        const target = document.getElementById('tab-' + tab.dataset.tab);
        target.classList.add('active');

        if (tab.dataset.tab === 'calendar') Calendar.render();
      });
    });
  }

  function initAddBet() {
    // Set today as default date
    const dateInput = document.getElementById('bet-date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    document.getElementById('btn-add-bet').addEventListener('click', () => {
      const desc = document.getElementById('bet-desc').value.trim();
      const stake = parseFloat(document.getElementById('bet-stake').value);
      const ret = parseFloat(document.getElementById('bet-return').value);
      const date = document.getElementById('bet-date').value;

      if (!desc) { alert('Please enter a description.'); return; }
      if (!stake || stake <= 0) { alert('Please enter a valid stake.'); return; }
      if (!ret || ret <= 0) { alert('Please enter a valid potential return.'); return; }
      if (!date) { alert('Please enter a date.'); return; }

      Storage.addBet({ description: desc, stake, potentialReturn: ret, date });

      // Reset form
      document.getElementById('bet-desc').value = '';
      document.getElementById('bet-stake').value = '';
      document.getElementById('bet-return').value = '';
      document.getElementById('bet-date').value = today;

      refresh();
    });

    // Allow Enter key on last input
    document.getElementById('bet-return').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('btn-add-bet').click();
    });
  }

  function initCalendarNav() {
    document.getElementById('cal-prev').addEventListener('click', Calendar.prev);
    document.getElementById('cal-next').addEventListener('click', Calendar.next);
  }

  function initModal() {
    document.getElementById('modal-close').addEventListener('click', () => {
      document.getElementById('modal-overlay').classList.remove('open');
    });
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === document.getElementById('modal-overlay')) {
        document.getElementById('modal-overlay').classList.remove('open');
      }
    });
  }

  function init() {
    initTabs();
    initAddBet();
    initCalendarNav();
    initModal();
    refresh();
  }

  return { init, refresh };
})();

document.addEventListener('DOMContentLoaded', App.init);