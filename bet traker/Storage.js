// storage.js — handles saving and loading bets from localStorage

const Storage = (() => {
  const KEY = 'bettracker_bets';

  function getAll() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveAll(bets) {
    localStorage.setItem(KEY, JSON.stringify(bets));
  }

  function addBet(bet) {
    const bets = getAll();
    bet.id = Date.now().toString();
    bet.status = 'pending'; // 'pending' | 'won' | 'lost'
    bets.unshift(bet);
    saveAll(bets);
    return bet;
  }

  function updateBet(id, changes) {
    const bets = getAll();
    const idx = bets.findIndex(b => b.id === id);
    if (idx !== -1) {
      bets[idx] = { ...bets[idx], ...changes };
      saveAll(bets);
      return bets[idx];
    }
    return null;
  }

  function deleteBet(id) {
    const bets = getAll().filter(b => b.id !== id);
    saveAll(bets);
  }

  function getBetsForDate(dateStr) {
    // dateStr format: 'YYYY-MM-DD'
    return getAll().filter(b => b.date === dateStr);
  }

  function getBetsForMonth(year, month) {
    // month is 0-indexed
    return getAll().filter(b => {
      if (!b.date) return false;
      const d = new Date(b.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }

  return { getAll, addBet, updateBet, deleteBet, getBetsForDate, getBetsForMonth };
})();