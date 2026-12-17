const GAME_NAMES   = { mlbb:'Mobile Legends', codm:'Call of Duty: Mobile', valorant:'Valorant' };
const METHOD_NAMES = { gcash:'GCash', maya:'Maya', paymaya:'PayMaya' };
const SETUP_NAMES  = { '50-50':'50/50 Split', '30-70':'30/70 Split', '100':'100% Upfront' };

window.addEventListener('DOMContentLoaded', function() {
  var urlParams = new URLSearchParams(window.location.search);

  // Populate sidebar
  var gameEl   = document.getElementById('ac-game');
  var curEl    = document.getElementById('ac-cur');
  var desEl    = document.getElementById('ac-des');
  var methodEl = document.getElementById('ac-method');
  var setupEl  = document.getElementById('ac-setup');
  var dueEl    = document.getElementById('ac-due');

  if (gameEl)   gameEl.textContent   = GAME_NAMES[urlParams.get('game')]     || '—';
  if (curEl)    curEl.textContent    = urlParams.get('curTier')               || '—';
  if (desEl)    desEl.textContent    = urlParams.get('desTier')               || '—';
  if (methodEl) methodEl.textContent = METHOD_NAMES[urlParams.get('method')] || '—';
  if (setupEl)  setupEl.textContent  = SETUP_NAMES[urlParams.get('setup')]   || '—';
  if (dueEl)    dueEl.textContent    = urlParams.get('dueNow')               || '—';

  // Watch all inputs
  var fields = ['full-name','email','contact','ign','game-id','login-platform','login-user','login-pass'];
  fields.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('input',  checkReady);
      el.addEventListener('change', checkReady);
    }
  });

  // Confirm button
  var confirmBtn = document.getElementById('confirm-btn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', function() {
      var data = new URLSearchParams(urlParams);
      data.set('fullName',  document.getElementById('full-name').value.trim());
      data.set('email',     document.getElementById('email').value.trim());
      data.set('contact',   document.getElementById('contact').value.trim());
      data.set('ign',       document.getElementById('ign').value.trim());
      data.set('gameId',    document.getElementById('game-id').value.trim());
      data.set('serverId',  document.getElementById('server-id') ? document.getElementById('server-id').value.trim() : '');
      data.set('platform',  document.getElementById('login-platform').value);
      data.set('loginUser', document.getElementById('login-user').value.trim());
      data.set('loginPass', document.getElementById('login-pass').value.trim());
      window.location.href = 'confirmation.html?' + data.toString();
    });
  }
});

function checkReady() {
  var fields = ['full-name','email','contact','ign','game-id','login-platform','login-user','login-pass'];
  var allFilled = true;
  fields.forEach(function(id) {
    var el = document.getElementById(id);
    if (!el || el.value.trim() === '') {
      allFilled = false;
    }
    if (el && el.value.trim() !== '') {
      el.style.borderColor = 'rgba(34,197,94,0.4)';
    } else if (el) {
      el.style.borderColor = '';
    }
  });
  var btn = document.getElementById('confirm-btn');
  if (btn) {
    btn.disabled = !allFilled;
    btn.style.opacity = allFilled ? '1' : '0.5';
    btn.style.cursor  = allFilled ? 'pointer' : 'not-allowed';
  }
}

function togglePass() {
  var input = document.getElementById('login-pass');
  var btn   = document.getElementById('pass-btn');
  if (!input) return;
  if (input.type === 'password') {
    input.type = 'text';
    if (btn) btn.textContent = '🙈';
  } else {
    input.type = 'password';
    if (btn) btn.textContent = '👁';
  }
}