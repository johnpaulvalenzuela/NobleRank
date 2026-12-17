/* ═══════════════════════════════════════
   NOBLERANK — payment.js
═══════════════════════════════════════ */

const PAYMENT_ACCOUNTS = {
  gcash:   { number: '0917-123-4567', steps: ['Open your GCash app','Send payment to the number below','Screenshot your receipt and send to our Discord'] },
  maya:    { number: '0917-234-5678', steps: ['Open your Maya app','Send payment to the number below','Screenshot your receipt and send to our Discord'] },
  paymaya: { number: '0917-345-6789', steps: ['Open your PayMaya app','Send payment to the number below','Screenshot your receipt and send to our Discord'] }
};

let orderTotal  = 0;
let selectedSetup  = '';
let selectedMethod = '';
let urlParams;

document.addEventListener('DOMContentLoaded', () => {
  urlParams  = new URLSearchParams(window.location.search);
  const totalStr = urlParams.get('total') || '₱0';
  orderTotal = parseInt(totalStr.replace(/[^0-9]/g, '')) || 0;

  document.getElementById('pa-total').textContent = '₱' + orderTotal.toLocaleString();

  // Setup options
  document.querySelectorAll('input[name="setup"]').forEach(radio => {
    radio.addEventListener('change', () => {
      selectedSetup = radio.value;
      updateAmount();
      checkReady();
    });
  });

  // Method options
  document.querySelectorAll('input[name="method"]').forEach(radio => {
    radio.addEventListener('change', () => {
      selectedMethod = radio.value;
      updateInstructions();
      checkReady();
    });
  });

  // Terms checkbox
  document.getElementById('terms-cb').addEventListener('change', checkReady);

  // Confirm button
  document.getElementById('confirm-btn').addEventListener('click', () => {
    const next = new URLSearchParams(urlParams);
    next.set('setup',  selectedSetup);
    next.set('method', selectedMethod);
    next.set('dueNow', document.getElementById('pay-now').textContent);
    window.location.href = 'accountdetails.html?' + next.toString();
  });
});

function updateAmount() {
  let dueNow = 0, remaining = 0, setupLabel = '';

  if (selectedSetup === '50-50') {
    dueNow = Math.round(orderTotal * 0.5);
    remaining = orderTotal - dueNow;
    setupLabel = '50% Downpayment';
  } else if (selectedSetup === '30-70') {
    dueNow = Math.round(orderTotal * 0.3);
    remaining = orderTotal - dueNow;
    setupLabel = '30% Downpayment';
  } else if (selectedSetup === '100') {
    dueNow = Math.round(orderTotal * 0.9); // 10% discount
    remaining = 0;
    setupLabel = '100% Upfront (-10%)';
  }

  document.getElementById('pay-now').textContent  = '₱' + dueNow.toLocaleString();
  document.getElementById('pay-note').textContent  = remaining > 0 ? '₱' + remaining.toLocaleString() + ' due after completion' : '10% discount applied!';
  document.getElementById('pa-setup').textContent  = setupLabel;
  document.getElementById('pa-due').textContent    = '₱' + dueNow.toLocaleString();
  document.getElementById('amount-note').textContent = remaining > 0 ? 'Remaining ₱' + remaining.toLocaleString() + ' after boost' : '10% discount applied — best deal!';

  const remRow = document.getElementById('remaining-row');
  if (remaining > 0) {
    remRow.style.display = 'flex';
    document.getElementById('pa-remaining').textContent = '₱' + remaining.toLocaleString();
  } else {
    remRow.style.display = 'none';
  }
}

function updateInstructions() {
  const info = PAYMENT_ACCOUNTS[selectedMethod];
  if (!info) return;

  const card = document.getElementById('instructions');
  card.style.display = 'block';

  document.getElementById('inst-1').textContent = info.steps[0];
  document.getElementById('inst-2').textContent = info.steps[1];
  document.getElementById('inst-3').textContent = info.steps[2];
  document.getElementById('pay-account').textContent = info.number;
}

function checkReady() {
  const terms  = document.getElementById('terms-cb').checked;
  const btn    = document.getElementById('confirm-btn');
  btn.disabled = !(selectedSetup && selectedMethod && terms);
}