/* ═══════════════════════════════════════
   NOBLERANK — ordersummary.js
   Reads URL params and populates summary
═══════════════════════════════════════ */

const GAME_NAMES = {
  mlbb: 'Mobile Legends: Bang Bang',
  codm: 'Call of Duty: Mobile',
  valorant: 'Valorant'
};

const GAME_EMOJIS = {
  mlbb: '⚔️',
  codm: '🎖️',
  valorant: '🎯'
};

const RANK_EMOJIS = {
  // MLBB
  Warrior:'⚔️', Elite:'🥉', Master:'🥈', Grandmaster:'🏅',
  Epic:'💎', Legend:'🌟', Mythic:'🔮', 'Mythical Honor':'👑',
  'Mythical Glory':'🏆', Immortal:'💀',
  // CODM
  Rookie:'🎖️', Veteran:'🪖', Pro:'⭐', Legendary:'💀',
  // Valorant
  Iron:'⚙️', Bronze:'🥉', Silver:'🥈', Gold:'🥇',
  Platinum:'💠', Diamond:'💎', Ascendant:'🌿', Radiant:'🌟'
};

document.addEventListener('DOMContentLoaded', () => {
  const params  = new URLSearchParams(window.location.search);
  const game    = params.get('game')    || 'mlbb';
  const curTier = params.get('curTier') || '—';
  const desTier = params.get('desTier') || '—';
  const total   = params.get('total')   || '—';
  const stars   = params.get('stars')   || '—';
  const pps     = params.get('pps')     || '—';

  // Game
  document.getElementById('game-emoji').textContent  = GAME_EMOJIS[game] || '🎮';
  document.getElementById('sum-game').textContent     = GAME_NAMES[game]  || game;

  // Ranks
  document.getElementById('sum-cur-emoji').textContent = RANK_EMOJIS[curTier] || '⚔️';
  document.getElementById('sum-cur-rank').textContent   = curTier;
  document.getElementById('sum-des-emoji').textContent  = RANK_EMOJIS[desTier] || '🏆';
  document.getElementById('sum-des-rank').textContent   = desTier;

  // Details
  document.getElementById('sum-stars').textContent = stars !== '—' ? stars + ' stars' : '—';
  document.getElementById('sum-pps').textContent   = pps   !== '—' ? '₱' + pps + '/star' : '—';

  // Price card
  document.getElementById('pc-stars').textContent = stars !== '—' ? stars + ' stars' : '—';
  document.getElementById('pc-pps').textContent   = pps   !== '—' ? '₱' + pps + '/star' : '—';
  document.getElementById('pc-base').textContent  = total;
  document.getElementById('pc-total').textContent = total;

  // Proceed button
  document.getElementById('proceed-btn').addEventListener('click', () => {
    const next = new URLSearchParams({ game, curTier, desTier, total, stars, pps });
    window.location.href = 'payment.html?' + next.toString();
  });
});