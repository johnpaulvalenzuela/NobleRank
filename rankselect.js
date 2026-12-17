/* ═══════════════════════════════════════
   NOBLERANK — rankselect.js
═══════════════════════════════════════ */

const GAMES = {
  mlbb: {
    name: 'Mobile Legends: Bang Bang',
    type: 'mlbb',
    tiers: ['Warrior','Elite','Master','Grandmaster','Epic','Legend','Mythic','Mythical Honor','Mythical Glory','Immortal'],
    hasDivision: ['Warrior','Elite','Master','Grandmaster','Epic','Legend'],
    mythicTiers: ['Mythic','Mythical Honor','Mythical Glory','Immortal'],
    mythicRanges: { 'Mythic':[0,24], 'Mythical Honor':[25,49], 'Mythical Glory':[50,99], 'Immortal':[100,999] },
    emojis: { Warrior:'⚔️', Elite:'🥉', Master:'🥈', Grandmaster:'🏅', Epic:'💎', Legend:'🌟', Mythic:'🔮', 'Mythical Honor':'👑', 'Mythical Glory':'🏆', Immortal:'💀' },
    pricePerStar: { Warrior:10, Elite:12, Master:14, Grandmaster:16, Epic:18, Legend:20, Mythic:25, 'Mythical Honor':30, 'Mythical Glory':35, Immortal:40 }
  },
  codm: {
    name: 'Call of Duty: Mobile',
    type: 'codm',
    // Each tier has 5 divisions (I-V), Legendary uses points
    tiers: ['Rookie','Veteran','Elite','Pro','Master','Legendary'],
    hasDivision: ['Rookie','Veteran','Elite','Pro','Master'],
    topTier: 'Legendary',
    emojis: { Rookie:'🎖️', Veteran:'🪖', Elite:'🏆', Pro:'⭐', Master:'🔱', Legendary:'💀' },
    // Price per division jump within a tier
    divisionPrice: {
      'Rookie':   30,
      'Veteran':  50,
      'Elite':    70,
      'Pro':      90,
      'Master':   150
    },
    // Price per full tier jump
    tierPrice: {
      'Rookie':   149,
      'Veteran':  199,
      'Elite':    299,
      'Pro':      399,
      'Master':   599
    },
    // Legendary: base ₱500 per 1000pts, scales down
    legendaryBase: 500,
    legendaryPts:  1000
  },
  valorant: {
    name: 'Valorant',
    type: 'valorant',
    // Each rank has 3 divisions (1,2,3), Radiant is top
    tiers: ['Iron','Bronze','Silver','Gold','Platinum','Diamond','Ascendant','Immortal','Radiant'],
    hasDivision: ['Iron','Bronze','Silver','Gold','Platinum','Diamond','Ascendant','Immortal'],
    topTier: 'Radiant',
    emojis: { Iron:'⚙️', Bronze:'🥉', Silver:'🥈', Gold:'🥇', Platinum:'💠', Diamond:'💎', Ascendant:'🌿', Immortal:'🔮', Radiant:'🌟' },
    // Price per division jump (e.g. Diamond 1→2 = ₱250)
    divisionPrice: {
      'Iron':      49,
      'Bronze':    79,
      'Silver':    99,
      'Gold':      129,
      'Platinum':  179,
      'Diamond':   250,
      'Ascendant': 349,
      'Immortal':  449
    },
    // Radiant: per 100 RR = ₱399
    radiantBase: 399,
    radiantPts:  100
  }
};

let currentGame = 'mlbb';

/* ── INIT ───────────────────────────── */
window.addEventListener('DOMContentLoaded', function() {
  var params = new URLSearchParams(window.location.search);
  var game   = params.get('game') || 'mlbb';
  currentGame = GAMES[game] ? game : 'mlbb';
  loadGame(currentGame);

  var btn = document.getElementById('continue-btn');
  if (btn) {
    btn.addEventListener('click', function() {
      var curTier  = document.getElementById('cur-tier').value;
      var desTier  = document.getElementById('des-tier').value;
      var total    = document.getElementById('total-price').textContent;
      var starsEl  = document.getElementById('bd-stars');
      var ppsEl    = document.getElementById('bd-pps');
      var starsVal = starsEl ? starsEl.textContent : '—';
      var ppsVal   = ppsEl   ? ppsEl.textContent   : '—';
      var nextParams = new URLSearchParams({
        game: currentGame, curTier: curTier, desTier: desTier,
        total: total, stars: starsVal, pps: ppsVal
      });
      window.location.href = 'ordersummary.html?' + nextParams.toString();
    });
  }
});

/* ── LOAD GAME ──────────────────────── */
function loadGame(gameKey) {
  var game = GAMES[gameKey];
  if (!game) return;
  var tag = document.getElementById('game-tag');
  if (tag) tag.textContent = game.name;
  populateTiers('cur', game);
  populateTiers('des', game);
  resetPanel('cur');
  resetPanel('des');
  calcPrice();
}

function populateTiers(prefix, game) {
  var sel = document.getElementById(prefix + '-tier');
  if (!sel) return;
  sel.innerHTML = '<option value="">— Select Tier —</option>';
  game.tiers.forEach(function(t) {
    var opt = document.createElement('option');
    opt.value = t;
    opt.textContent = t;
    sel.appendChild(opt);
  });
}

/* ── UPDATE PANEL ───────────────────── */
function updatePanel(prefix) {
  var game = GAMES[currentGame];
  if (!game) return;
  var tier = document.getElementById(prefix + '-tier').value;

  var imgEl = document.getElementById(prefix + '-img');
  var lblEl = document.getElementById(prefix + '-img-label');
  if (imgEl) imgEl.textContent = tier ? (game.emojis[tier] || '🎮') : (prefix === 'cur' ? '⚔️' : '🏆');
  if (lblEl) lblEl.textContent = tier || 'Select a rank';

  // Hide all sub-groups
  ['division','stars','mythic','honor','glory','immortal','points','radiant','codm-top','valo-top'].forEach(function(g) {
    hideGroup(prefix, g);
  });

  if (!tier) { calcPrice(); return; }

  if (game.type === 'mlbb') {
    if (game.hasDivision.includes(tier)) {
      showGroup(prefix, 'division');
      showGroup(prefix, 'stars');
      buildStarOptions(document.getElementById(prefix + '-stars'));
    } else if (tier === 'Mythic')          showGroup(prefix, 'mythic');
    else if (tier === 'Mythical Honor')    showGroup(prefix, 'honor');
    else if (tier === 'Mythical Glory')    showGroup(prefix, 'glory');
    else if (tier === 'Immortal')          showGroup(prefix, 'immortal');
  } else if (game.type === 'codm') {
    if (game.hasDivision.includes(tier)) {
      showGroup(prefix, 'division');
      buildDivisionOptions(document.getElementById(prefix + '-division'), 5);
    } else {
      // Legendary — points
      showGroup(prefix, 'codm-top');
    }
  } else if (game.type === 'valorant') {
    if (game.hasDivision.includes(tier)) {
      showGroup(prefix, 'division');
      buildDivisionOptions(document.getElementById(prefix + '-division'), 3);
    } else {
      // Radiant — points
      showGroup(prefix, 'valo-top');
    }
  }

  calcPrice();
}

function showGroup(prefix, group) {
  var el = document.getElementById(prefix + '-' + group + '-group');
  if (el) el.style.display = 'block';
}

function hideGroup(prefix, group) {
  var el = document.getElementById(prefix + '-' + group + '-group');
  if (el) el.style.display = 'none';
}

function resetPanel(prefix) {
  var tierEl = document.getElementById(prefix + '-tier');
  if (tierEl) tierEl.value = '';
  var imgEl = document.getElementById(prefix + '-img');
  var lblEl = document.getElementById(prefix + '-img-label');
  if (imgEl) imgEl.textContent = prefix === 'cur' ? '⚔️' : '🏆';
  if (lblEl) lblEl.textContent = 'Select a rank';
  ['division','stars','mythic','honor','glory','immortal','codm-top','valo-top'].forEach(function(g) {
    hideGroup(prefix, g);
  });
}

function buildStarOptions(sel) {
  if (!sel) return;
  sel.innerHTML = '';
  for (var i = 1; i <= 5; i++) {
    var opt = document.createElement('option');
    opt.value = i; opt.textContent = i + ' ★';
    sel.appendChild(opt);
  }
}

function buildDivisionOptions(sel, max) {
  if (!sel) return;
  sel.innerHTML = '';
  for (var i = 1; i <= max; i++) {
    var opt = document.createElement('option');
    opt.value = i; opt.textContent = i;
    sel.appendChild(opt);
  }
}

/* ── GET POINTS (internal score) ───── */
function getPoints(prefix) {
  var game = GAMES[currentGame];
  var tier = document.getElementById(prefix + '-tier').value;
  if (!tier) return null;

  var tierIndex = game.tiers.indexOf(tier);
  var pts = tierIndex * 10000;

  if (game.type === 'mlbb') {
    if (game.hasDivision.includes(tier)) {
      var div   = parseInt(document.getElementById(prefix + '-division').value) || 1;
      var stars = parseInt(document.getElementById(prefix + '-stars').value)    || 1;
      pts += (5 - div) * 5 + stars;
    } else {
      var ids = { 'Mythic': prefix+'-mythic-stars', 'Mythical Honor': prefix+'-honor-stars', 'Mythical Glory': prefix+'-glory-stars', 'Immortal': prefix+'-immortal-stars' };
      var el = document.getElementById(ids[tier]);
      pts += el ? (parseInt(el.value) || 0) : 0;
    }
  } else if (game.type === 'codm') {
    if (game.hasDivision.includes(tier)) {
      var div2 = parseInt(document.getElementById(prefix + '-division').value) || 1;
      pts += (5 - div2) * 100;
    } else {
      var topEl = document.getElementById(prefix + '-codm-pts');
      pts += topEl ? (parseInt(topEl.value) || 0) : 0;
    }
  } else if (game.type === 'valorant') {
    if (game.hasDivision.includes(tier)) {
      var div3 = parseInt(document.getElementById(prefix + '-division').value) || 1;
      pts += (3 - div3) * 100;
    } else {
      var topEl2 = document.getElementById(prefix + '-valo-pts');
      pts += topEl2 ? (parseInt(topEl2.value) || 0) : 0;
    }
  }

  return pts;
}

/* ── CALC PRICE ─────────────────────── */
function calcPrice() {
  var game  = GAMES[currentGame];
  var cp    = getPoints('cur');
  var dp    = getPoints('des');
  var btn   = document.getElementById('continue-btn');
  var errEl = document.getElementById('rank-error');

  ['bd-stars','bd-pps','bd-total'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.textContent = '—';
  });
  var bdGame = document.getElementById('bd-game');
  if (bdGame) bdGame.textContent = game.name;
  if (errEl) errEl.style.display = 'none';

  if (cp === null || dp === null) {
    setPrice('₱0', 'Select both ranks to see pricing', true); return;
  }
  if (dp <= cp) {
    setPrice('—', '', true);
    if (errEl) errEl.style.display = 'block'; return;
  }

  var total = 0;
  var label = '';
  var ppsLabel = '';

  if (game.type === 'mlbb') {
    var stars   = dp - cp;
    var desTier = document.getElementById('des-tier').value;
    var pps     = game.pricePerStar[desTier] || 20;
    total       = stars * pps;
    label       = stars + ' stars';
    ppsLabel    = '₱' + pps + '/star';

  } else if (game.type === 'codm') {
    var curTier = document.getElementById('cur-tier').value;
    var desTier2 = document.getElementById('des-tier').value;
    var curIdx  = game.tiers.indexOf(curTier);
    var desIdx  = game.tiers.indexOf(desTier2);
    var curDiv  = parseInt(document.getElementById('cur-division') ? document.getElementById('cur-division').value : 1) || 1;
    var desDiv  = parseInt(document.getElementById('des-division') ? document.getElementById('des-division').value : 1) || 1;

    if (curTier === 'Legendary' && desTier2 === 'Legendary') {
      // Both legendary — points
      var curPts = parseInt(document.getElementById('cur-codm-pts') ? document.getElementById('cur-codm-pts').value : 0) || 0;
      var desPts = parseInt(document.getElementById('des-codm-pts') ? document.getElementById('des-codm-pts').value : 0) || 0;
      var ptsDiff = desPts - curPts;
      total    = Math.round((ptsDiff / game.legendaryPts) * game.legendaryBase);
      label    = ptsDiff + ' pts';
      ppsLabel = '₱' + game.legendaryBase + '/1000pts';
    } else {
      // Count tier + division jumps
      if (curIdx === desIdx) {
        // Same tier, different divisions
        var divDiff = curDiv - desDiv;
        total    = divDiff * game.divisionPrice[curTier];
        label    = divDiff + ' division(s)';
        ppsLabel = '₱' + game.divisionPrice[curTier] + '/div';
      } else {
        // Cross tiers
        for (var i = curIdx; i < desIdx; i++) {
          total += game.tierPrice[game.tiers[i]] || 0;
        }
        var tierDiff = desIdx - curIdx;
        label    = tierDiff + ' tier(s)';
        ppsLabel = '₱' + Math.round(total/tierDiff) + '/tier avg';
      }
    }

  } else if (game.type === 'valorant') {
    var curTier3  = document.getElementById('cur-tier').value;
    var desTier3  = document.getElementById('des-tier').value;
    var curIdx3   = game.tiers.indexOf(curTier3);
    var desIdx3   = game.tiers.indexOf(desTier3);
    var curDiv3   = parseInt(document.getElementById('cur-division') ? document.getElementById('cur-division').value : 1) || 1;
    var desDiv3   = parseInt(document.getElementById('des-division') ? document.getElementById('des-division').value : 1) || 1;

    if (curTier3 === 'Radiant' && desTier3 === 'Radiant') {
      var curRR  = parseInt(document.getElementById('cur-valo-pts') ? document.getElementById('cur-valo-pts').value : 0) || 0;
      var desRR  = parseInt(document.getElementById('des-valo-pts') ? document.getElementById('des-valo-pts').value : 0) || 0;
      var rrDiff = desRR - curRR;
      total    = Math.round((rrDiff / game.radiantPts) * game.radiantBase);
      label    = rrDiff + ' RR';
      ppsLabel = '₱' + game.radiantBase + '/100RR';
    } else if (curIdx3 === desIdx3) {
      // Same tier, different divisions
      var divDiff3 = curDiv3 - desDiv3;
      total    = divDiff3 * game.divisionPrice[curTier3];
      label    = divDiff3 + ' division(s)';
      ppsLabel = '₱' + game.divisionPrice[curTier3] + '/div';
    } else {
      // Cross tiers — sum division prices
      for (var j = curIdx3; j < desIdx3; j++) {
        var t = game.tiers[j];
        if (game.divisionPrice[t]) {
          // 3 divisions per tier
          total += game.divisionPrice[t] * 3;
        }
      }
      // Add remaining divisions in des tier
      total += (3 - desDiv3 + 1) * (game.divisionPrice[desTier3] || 0);
      var tierDiff3 = desIdx3 - curIdx3;
      label    = tierDiff3 + ' tier(s)';
      ppsLabel = '₱' + game.divisionPrice[desTier3] + '/div';
    }
  }

  var bs = document.getElementById('bd-stars');
  var bp = document.getElementById('bd-pps');
  var bt = document.getElementById('bd-total');
  if (bs) bs.textContent = label;
  if (bp) bp.textContent = ppsLabel;
  if (bt) bt.textContent = '₱' + total.toLocaleString();
  setPrice('₱' + total.toLocaleString(), 'Estimated completion: 12–24 hours', false);
}

function setPrice(price, note, disabled) {
  var tp  = document.getElementById('total-price');
  var pn  = document.getElementById('price-note');
  var btn = document.getElementById('continue-btn');
  if (tp)  tp.textContent  = price;
  if (pn)  pn.textContent  = note;
  if (btn) btn.disabled    = disabled;
}