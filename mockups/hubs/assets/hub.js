/* Hub mockups – icons, URL constants, small interactions. Hand-written, no libraries. */
(function(){
  // Swappable host constants. Defaults only; Yaseen has not decided the addresses yet.
  window.HUB_HOSTS = {
    fouzaPortal: "portal.fouzaphysiotherapy.co.za",
    fouzaAdmin: "admin.fouzaphysiotherapy.co.za",
    khayrcapePortal: "portal.khayrcapeexperiences.com",
    khayrcapeAdmin: "admin.khayrcapeexperiences.com"
  };
  var P = {
    home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
    cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    dumb:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    file:'<path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5v4h4M9 12h6M9 16h6"/>',
    receipt:'<path d="M6 3.5h12V20l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3L6 20z"/><path d="M9 8h6M9 12h6"/>',
    user:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6"/>',
    users:'<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.9-3.3 3.2-5 6-5s5.1 1.7 6 5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.9c1.8.6 3 2.2 3.5 4.6"/>',
    bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    more:'<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>',
    chev:'<path d="m9.5 6 6 6-6 6"/>',
    back:'<path d="m14.5 6-6 6 6 6"/>',
    x:'<path d="M6 6l12 12M18 6 6 18"/>',
    check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    chat:'<path d="M4 5.5h16v11H9l-5 4z"/>',
    phone:'<path d="M5 4h4l1.5 4.5-2.3 1.6a11 11 0 0 0 5.7 5.7l1.6-2.3L20 15v4a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
    pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    car:'<path d="M4 16v-4l2-5h12l2 5v4"/><path d="M3 12h18v5H3z"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    clip:'<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 10h7M8.5 14h7"/>',
    chart:'<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    tag:'<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.5"/>',
    out:'<path d="M10 4.5H5.5v15H10"/><path d="M14 8.5 17.5 12 14 15.5M8.5 12h9"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    down:'<path d="M12 4.5V15M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    play:'<path d="M8 5.5v13l10-6.5z"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    shield:'<path d="M12 3.5 5 6v5.5c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    mail:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    edit:'<path d="M4.5 19.5h4L19 9l-4-4L4.5 15.5z"/><path d="m13.5 6.5 4 4"/>',
    image:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
    book:'<path d="M4 5.5A2 2 0 0 1 6 4h5v16H6a2 2 0 0 0-2 1.5z"/><path d="M20 5.5A2 2 0 0 0 18 4h-5v16h5a2 2 0 0 1 2 1.5z"/>'
  };
  window.icon = function(n, sm){ return '<svg class="ico'+(sm?' ico-sm':'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(P[n]||'')+'</svg>'; };
  document.addEventListener('DOMContentLoaded', function(){
    document.querySelectorAll('[data-ico]').forEach(function(el){ el.outerHTML = window.icon(el.getAttribute('data-ico'), el.hasAttribute('data-sm')); });
    document.querySelectorAll('[data-host]').forEach(function(el){ el.textContent = window.HUB_HOSTS[el.getAttribute('data-host')] || ''; });

    // More sheet
    var openers = document.querySelectorAll('[data-open-sheet]');
    var sheet = document.getElementById('more-sheet');
    var lastFocus = null;
    function setSheet(open){
      document.body.classList.toggle('sheet-open', open);
      openers.forEach(function(b){ b.setAttribute('aria-expanded', open ? 'true':'false'); });
      if (sheet) sheet.setAttribute('aria-hidden', open ? 'false':'true');
      if (open && sheet){ lastFocus = document.activeElement; var f = sheet.querySelector('button,a'); if (f) f.focus({preventScroll:true}); }
      else if (lastFocus) lastFocus.focus({preventScroll:true});
    }
    openers.forEach(function(b){ b.addEventListener('click', function(){ setSheet(!document.body.classList.contains('sheet-open')); }); });
    document.querySelectorAll('[data-close-sheet]').forEach(function(b){ b.addEventListener('click', function(){ setSheet(false); }); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') setSheet(false); });
    if (location.hash === '#sheet') setSheet(true);

    // Toast
    var toast = document.getElementById('toast');
    var tt;
    window.showToast = function(msg){
      if (!toast) return;
      toast.querySelector('.tm').textContent = msg;
      toast.classList.add('show');
      clearTimeout(tt); tt = setTimeout(function(){ toast.classList.remove('show'); }, 2200);
    };
    document.querySelectorAll('[data-toast]').forEach(function(b){ b.addEventListener('click', function(e){ e.preventDefault(); window.showToast(b.getAttribute('data-toast')); }); });
    if (location.hash === '#toast' && toast) { var m = toast.getAttribute('data-msg'); window.showToast(m || 'Saved'); }

    // Filter chips (visual only)
    document.querySelectorAll('.chips').forEach(function(g){
      g.querySelectorAll('.chip').forEach(function(c){ c.addEventListener('click', function(){
        g.querySelectorAll('.chip').forEach(function(o){ o.setAttribute('aria-pressed','false'); });
        c.setAttribute('aria-pressed','true');
      }); });
    });

    // Skeleton: ?skeleton=1 shows loading state; otherwise skeleton resolves to content.
    if (new URLSearchParams(location.search).get('skeleton') === '1') document.body.classList.add('is-skeleton');
  });
})();
// "more" screens open the More sheet on load (static capture of the sheet)
document.addEventListener('DOMContentLoaded', function(){
  if (document.querySelector('#more-sheet[data-auto]')) { var b = document.querySelector('[data-open-sheet]'); if (b && innerWidth < 1024) b.click(); else if (b) { document.body.classList.add('sheet-open'); } }
});
// Sliding tab indicator: one pill that moves to the active tab (220 ms). Falls back to the per-tab pill without JS.
document.addEventListener('DOMContentLoaded', function(){
  var bar = document.querySelector('.tabbar'); if (!bar) return;
  var act = bar.querySelector('[aria-current="page"], .is-active'); if (!act) return;
  var pill = document.createElement('span'); pill.className = 'slide'; pill.setAttribute('aria-hidden','true');
  bar.appendChild(pill); bar.classList.add('has-slide');
  function place(el, animate){
    var x = el.offsetLeft + el.offsetWidth/2 - 28;
    if (!animate) pill.style.transition = 'none';
    pill.style.transform = 'translateX(' + x + 'px)';
    if (!animate) { void pill.offsetWidth; pill.style.transition = ''; }
  }
  var prev = null;
  try { prev = sessionStorage.getItem('hubPrevTab'); } catch(e){}
  var prevEl = prev ? Array.prototype.find.call(bar.children, function(c){ return c.textContent.trim() === prev; }) : null;
  if (prevEl && prevEl !== act) { place(prevEl, false); requestAnimationFrame(function(){ requestAnimationFrame(function(){ place(act, true); }); }); }
  else place(act, false);
  window.addEventListener('resize', function(){ place(bar.querySelector('[aria-current="page"], .is-active') || act, false); });
  bar.querySelectorAll('.tab').forEach(function(t){ t.addEventListener('click', function(){
    try { sessionStorage.setItem('hubPrevTab', (bar.querySelector('[aria-current="page"], .is-active')||act).textContent.trim()); } catch(e){}
    if (t.tagName === 'A') {
      bar.querySelectorAll('.tab').forEach(function(o){ o.removeAttribute('aria-current'); o.classList.remove('is-active'); });
      t.setAttribute('aria-current','page'); place(t, true);
    }
  }); });
});
