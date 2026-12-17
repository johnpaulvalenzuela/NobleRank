document.addEventListener('DOMContentLoaded', () => {
  const p = new URLSearchParams(window.location.search);
  const GAME_NAMES   = { mlbb:'Mobile Legends: Bang Bang', codm:'Call of Duty: Mobile', valorant:'Valorant' };
  const METHOD_NAMES = { gcash:'GCash', maya:'Maya', paymaya:'PayMaya' };
  const SETUP_NAMES  = { '50-50':'50/50', '30-70':'30/70', '100':'100% Upfront' };

  setText('cf-name',    p.get('fullName'));
  setText('cf-email',   p.get('email'));
  setText('cf-contact', p.get('contact'));
  setText('cf-ign',     p.get('ign'));
  setText('cf-gameid',  p.get('gameId'));
  setText('cf-platform',p.get('platform'));
  setText('cf-game',    GAME_NAMES[p.get('game')]);
  setText('cf-cur',     p.get('curTier'));
  setText('cf-des',     p.get('desTier'));
  setText('cf-stars',   p.get('stars') ? p.get('stars') + ' stars' : '—');
  setText('cf-method',  METHOD_NAMES[p.get('method')]);
  setText('cf-setup',   SETUP_NAMES[p.get('setup')]);
  setText('cf-total',   p.get('total'));
  setText('cf-due',     p.get('dueNow'));

  document.getElementById('submit-btn').addEventListener('click', submitOrder);
});

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value || '—';
}

async function submitOrder() {
  const p = new URLSearchParams(window.location.search);
  const submitBtn = document.getElementById('submit-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ Submitting...';

  const orderData = {
    game:          p.get('game'),
    currentRank:   p.get('curTier'),
    desiredRank:   p.get('desTier'),
    stars:         p.get('stars'),
    totalPrice:    p.get('total'),
    dueNow:        p.get('dueNow'),
    paymentMethod: p.get('method'),
    paymentSetup:  p.get('setup'),
    fullName:      p.get('fullName'),
    email:         p.get('email'),
    contact:       p.get('contact'),
    inGameName:    p.get('ign'),
    gameId:        p.get('gameId'),
    serverId:      p.get('serverId'),
    loginPlatform: p.get('platform'),
    loginUsername: p.get('loginUser'),
    loginPassword: p.get('loginPass'),
  };

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });

    const result = await response.json();

    if (result.success) {
      localStorage.setItem('nr_order_id', result.orderId);
      window.location.href = 'thankyou.html?' + p.toString();
    } else {
      alert('Something went wrong. Please try again.');
      submitBtn.disabled = false;
      submitBtn.textContent = '✔ Submit Order';
    }
  } catch (error) {
    console.error('Submit error:', error);
    alert('Could not connect to server. Please try again.');
    submitBtn.disabled = false;
    submitBtn.textContent = '✔ Submit Order';
  }
}