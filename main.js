/* RTLH — Main JS */
'use strict';

/* --- NAV --- */
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.nav-toggle');
const mobileMenu = document.querySelector('.nav-mobile');

if (nav) window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 40), {passive:true});

if (toggle && mobileMenu) {
  toggle.addEventListener('click', () => {
    const isOpen = toggle.classList.toggle('open');
    mobileMenu.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    toggle.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }));
}

/* --- ACTIVE LINK --- */
(function() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
})();

/* --- SCROLL REVEAL --- */
const ro = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); }
  });
}, {threshold: 0.07, rootMargin: '0px 0px -30px 0px'});
document.querySelectorAll('.reveal, .reveal-left, .reveal-scale').forEach(el => ro.observe(el));

/* --- TICKER DUPLICATE --- */
const ticker = document.querySelector('.ticker-track');
if (ticker) ticker.innerHTML += ticker.innerHTML;

/* --- ANIMATE NUMBER --- */
function animNum(el, from, to, ms=500) {
  const s = performance.now();
  (function step(now) {
    const p = Math.min((now-s)/ms, 1);
    const e = 1 - Math.pow(1-p, 3);
    el.textContent = Math.round(from + (to-from)*e);
    if (p < 1) requestAnimationFrame(step);
  })(s);
}

/* --- QUOTE CALCULATOR --- */
const TIERS = {
  mubkhar: { name:'Mubkhar',        tiers:[[1,10,110],[10,20,75],[20,50,55],[50,Infinity,40]] },
  mirror:  { name:'Pocket Mirror',  tiers:[[1,10,35],[10,20,25],[20,50,15],[50,Infinity,13]] },
  charm:   { name:'Leather Charm',  tiers:[[1,10,35],[10,20,20],[20,50,15],[50,Infinity,10]] },
  magsafe: { name:'MagSafe Wallet', tiers:[[1,10,70],[10,20,50],[20,50,35],[50,Infinity,25]] },
};

function getPrice(key, qty) {
  if (!qty) return 0;
  for (const [mn,mx,pr] of TIERS[key].tiers) if (qty >= mn && qty < mx) return pr;
  return TIERS[key].tiers.at(-1)[2];
}
function getTierStr(key, qty) {
  if (!qty) return '—';
  for (const [mn,mx,pr] of TIERS[key].tiers) {
    if (qty >= mn && qty < mx) return `${mn}${mx===Infinity?'+':'–'+mx} units · AED ${pr}/pc`;
  }
  const l = TIERS[key].tiers.at(-1);
  return `${l[0]}+ units · AED ${l[2]}/pc`;
}

function initQuote() {
  const calc = document.getElementById('quoteCalc');
  if (!calc) return;
  const qtys = {mubkhar:0, mirror:0, charm:0, magsafe:0};
  const grandEl = document.getElementById('grandTotal');
  const waBtn = document.getElementById('waBtn');

  function update() {
    let grand = 0;
    Object.keys(qtys).forEach(k => {
      const q = qtys[k]; const pr = getPrice(k,q); const lt = q*pr; grand += lt;
      const te = document.getElementById('tier-'+k);
      const le = document.getElementById('line-'+k);
      if (te) te.textContent = getTierStr(k,q);
      if (le) le.textContent = q===0 ? '—' : 'AED '+lt.toLocaleString();
    });
    if (grandEl) { const prev=parseInt(grandEl.dataset.val||0); grandEl.dataset.val=grand; animNum(grandEl,prev,grand); }
    if (waBtn) {
      const lines = Object.keys(qtys).filter(k=>qtys[k]>0)
        .map(k=>`${TIERS[k].name}: ${qtys[k]} units @ AED ${getPrice(k,qtys[k])}/pc`).join('%0A');
      waBtn.href = `https://wa.me/971500000000?text=Hello RTLH,%0A%0AQuote Request:%0A${lines}%0ATotal: AED ${grand.toLocaleString()}%0A%0AKindly confirm availability.`;
    }
  }

  calc.querySelectorAll('[data-product]').forEach(row => {
    const k = row.dataset.product;
    const inp = row.querySelector('.qty-inp');
    const bm = row.querySelector('.qty-minus');
    const bp = row.querySelector('.qty-plus');
    if (!inp) return;
    const set = v => { qtys[k] = Math.max(0,Math.min(999,parseInt(v)||0)); inp.value=qtys[k]; update(); };
    inp.addEventListener('input', () => set(inp.value));
    inp.addEventListener('blur', () => set(inp.value));
    if (bm) bm.addEventListener('click', () => set(qtys[k]-1));
    if (bp) bp.addEventListener('click', () => set(qtys[k]+1));
  });
  update();
}
document.addEventListener('DOMContentLoaded', initQuote);

/* --- PRODUCT FILTER --- */
function initFilter() {
  const btns = document.querySelectorAll('.filter-btn');
  if (!btns.length) return;
  btns.forEach(btn => btn.addEventListener('click', () => {
    btns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.cat;
    document.querySelectorAll('.filterable').forEach(c => {
      const show = cat === 'all' || c.dataset.cat === cat;
      c.style.transition = 'opacity 0.3s, transform 0.3s';
      c.style.opacity = show ? '1' : '0';
      c.style.transform = show ? 'scale(1)' : 'scale(0.97)';
      c.style.pointerEvents = show ? '' : 'none';
      if (!show) setTimeout(() => { if (c.style.opacity==='0') c.style.display='none'; }, 300);
      else c.style.display = '';
    });
  }));
}
document.addEventListener('DOMContentLoaded', initFilter);

/* --- SUBTLE CURSOR GLOW (desktop) --- */
if (window.matchMedia('(pointer:fine)').matches) {
  const g = document.createElement('div');
  Object.assign(g.style, {
    position:'fixed', pointerEvents:'none', zIndex:'9999',
    width:'320px', height:'320px', borderRadius:'50%',
    background:'radial-gradient(circle, rgba(196,163,90,0.045) 0%, transparent 70%)',
    transform:'translate(-50%,-50%)',
    transition:'left 0.7s cubic-bezier(0.16,1,0.3,1), top 0.7s cubic-bezier(0.16,1,0.3,1)',
    top:'-400px', left:'-400px'
  });
  document.body.appendChild(g);
  window.addEventListener('mousemove', e => { g.style.left=e.clientX+'px'; g.style.top=e.clientY+'px'; }, {passive:true});
}
