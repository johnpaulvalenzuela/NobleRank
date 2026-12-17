/* ═══════════════════════════════════════
   NOBLERANK — script.js
   Navigation + Game Card Linking
═══════════════════════════════════════ */

/* ── MOBILE NAV ─────────────────────── */
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

/* ── GAME CARD → RANK SELECT ────────── */
document.addEventListener('DOMContentLoaded', () => {

  const gameRadios = document.querySelectorAll('input[name="game"]');
  const proceedBtn = document.getElementById('proceed-btn');

  if (gameRadios.length > 0 && proceedBtn) {
    gameRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        proceedBtn.disabled = false;
        proceedBtn.style.opacity = '1';
        proceedBtn.style.cursor = 'pointer';
        proceedBtn.textContent = 'Continue with ' + getGameName(radio.value) + ' →';
      });
    });

    proceedBtn.addEventListener('click', () => {
      const selected = document.querySelector('input[name="game"]:checked');
      if (selected) {
        window.location.href = 'rankselect.html?game=' + selected.value;
      }
    });
  }

  // FAQ accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const q = item.querySelector('.faq-question');
    if (q) {
      q.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        faqItems.forEach(i => i.classList.remove('open'));
        if (!isOpen) item.classList.add('open');
      });
    }
  });

});

function getGameName(value) {
  const names = { mlbb: 'Mobile Legends', codm: 'CODM', valorant: 'Valorant' };
  return names[value] || value;
}