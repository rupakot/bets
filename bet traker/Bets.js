// bets.js — renders and manages the bet list

const Bets = (() => {

  function formatCurrency(val) {
    const n = parseFloat(val) || 0;
    return '€' + n.toFixed(2);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function getPL(bet) {
    const stake = parseFloat(bet.stake) || 0;
    const ret = parseFloat(bet.potentialReturn) || 0;
    if (bet.status === 'won') return ret - stake;
    if (bet.status === 'lost') return -stake;
    return 0;
  }

  function renderBetCard(bet) {
    const pl = getPL(bet);
    const plClass = pl >= 0 ? 'positive' : 'negative';
    const plText = bet.status === 'pending' ? '' : (pl >= 0 ? '+' : '') + formatCurrency(pl);

    const card = document.createElement('div');
    card.className = `bet-card ${bet.status !== 'pending' ? bet.status : ''}`;
    card.dataset.id = bet.id;

    card.innerHTML = `
      <div>
        <div class="bet-desc">${escapeHtml(bet.description)}</div>
        <div class="bet-date">${formatDate(bet.date)}</div>
      </div>
      <div class="bet-amount">
        <div class="bet-stake">Stake: <span>${formatCurrency(bet.stake)}</span></div>
      </div>
      <div class="bet-return">${formatCurrency(bet.potentialReturn)}</div>
      <div class="bet-profit ${plClass}">${plText}</div>
      <div class="bet-actions">
        <button class="btn-win ${bet.status === 'won' ? 'active' : ''}" title="Mark as Won" data-id="${bet.id}">✓</button>
        <button class="btn-lose ${bet.status === 'lost' ? 'active' : ''}" title="Mark as Lost" data-id="${bet.id}">✕</button>
        <button class="btn-delete" title="Delete" data-id="${bet.id}">🗑</button>
      </div>
    `;
    return card;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function render() {
    const list = document.getElementById('bets-list');
    const bets = Storage.getAll();
    list.innerHTML = '';

    if (bets.length === 0) {
      list.innerHTML = '<div class="bets-empty">No bets yet. Add your first bet above.</div>';
      return;
    }

    bets.forEach(bet => {
      list.appendChild(renderBetCard(bet));
    });

    // Attach events
    list.querySelectorAll('.btn-win').forEach(btn => {
      btn.addEventListener('click', () => {
        const bet = Storage.getAll().find(b => b.id === btn.dataset.id);
        if (!bet) return;
        const newStatus = bet.status === 'won' ? 'pending' : 'won';
        Storage.updateBet(btn.dataset.id, { status: newStatus });
        App.refresh();
      });
    });

    list.querySelectorAll('.btn-lose').forEach(btn => {
      btn.addEventListener('click', () => {
        const bet = Storage.getAll().find(b => b.id === btn.dataset.id);
        if (!bet) return;
        const newStatus = bet.status === 'lost' ? 'pending' : 'lost';
        Storage.updateBet(btn.dataset.id, { status: newStatus });
        App.refresh();
      });
    });

    list.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this bet?')) {
          Storage.deleteBet(btn.dataset.id);
          App.refresh();
        }
      });
    });
  }

  function getStats() {
    const bets = Storage.getAll();
    let totalStaked = 0, totalPL = 0, wins = 0, losses = 0;
    bets.forEach(b => {
      const stake = parseFloat(b.stake) || 0;
      totalStaked += stake;
      if (b.status === 'won') {
        totalPL += (parseFloat(b.potentialReturn) || 0) - stake;
        wins++;
      } else if (b.status === 'lost') {
        totalPL -= stake;
        losses++;
      }
    });
    const settled = wins + losses;
    const winRate = settled > 0 ? Math.round((wins / settled) * 100) : 0;
    return { totalStaked, totalPL, wins, losses, winRate };
  }

  return { render, getStats, getPL, formatCurrency };
})();