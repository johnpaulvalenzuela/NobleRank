/* ═══════════════════════════════════════
   NOBLERANK — thankyou.js
═══════════════════════════════════════ */

const GAME_NAMES   = { mlbb:'Mobile Legends: Bang Bang', codm:'Call of Duty: Mobile', valorant:'Valorant' };
const METHOD_NAMES = { gcash:'GCash', maya:'Maya', paymaya:'PayMaya' };
const SETUP_NAMES  = { '50-50':'50% Down / 50% After', '30-70':'30% Down / 70% After', '100':'100% Upfront (-10%)' };

document.addEventListener('DOMContentLoaded', () => {
  const p = new URLSearchParams(window.location.search);

  // Generate Order ID
  const orderId = 'NR-' + Date.now().toString().slice(-6).toUpperCase();
  document.getElementById('ty-orderid').textContent = orderId;

  // Date
  const now = new Date();
  document.getElementById('ty-date').textContent = now.toLocaleDateString('en-PH', {
    year:'numeric', month:'long', day:'numeric',
    hour:'2-digit', minute:'2-digit'
  });

  // Personal
  document.getElementById('ty-name').textContent    = p.get('fullName') || '—';
  document.getElementById('ty-email').textContent   = p.get('email')    || '—';
  document.getElementById('ty-contact').textContent = p.get('contact')  || '—';

  // Order
  document.getElementById('ty-game').textContent = GAME_NAMES[p.get('game')] || '—';
  document.getElementById('ty-cur').textContent  = p.get('curTier') || '—';
  document.getElementById('ty-des').textContent  = p.get('desTier') || '—';

  // Payment
  document.getElementById('ty-method').textContent = METHOD_NAMES[p.get('method')] || '—';
  document.getElementById('ty-setup').textContent  = SETUP_NAMES[p.get('setup')]   || '—';
  document.getElementById('ty-due').textContent    = p.get('dueNow') || '—';
});