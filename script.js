/* ── 카카오맵 ── */
window.addEventListener('load', function () {
  if (typeof kakao === 'undefined' || !kakao.maps) return;
  var mapEl = document.getElementById('kakaoMap');
  if (!mapEl) return;
  kakao.maps.load(function () {
    var coords = new kakao.maps.LatLng(37.6937, 126.5483);
    var map = new kakao.maps.Map(mapEl, { center: coords, level: 4 });
    var marker = new kakao.maps.Marker({ map: map, position: coords });
    var infowindow = new kakao.maps.InfoWindow({
      content: '<div style="padding:8px 14px;font-size:13px;font-weight:700;white-space:nowrap;">TY스펀지</div>'
    });
    infowindow.open(map, marker);
  });
});

/* ── Loader ── */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('gone');
  }, 1400);
});

/* ── Header scroll + Top button ── */
const header = document.getElementById('header');
const topBtn = document.getElementById('topBtn');

window.addEventListener('scroll', () => {
  if (header) header.classList.toggle('stuck', window.scrollY > 40);
  if (topBtn) topBtn.classList.toggle('vis', window.scrollY > 400);
}, { passive: true });

if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── Mobile nav ── */
const menuBtn   = document.getElementById('menuBtn');
const mobileGnb = document.getElementById('mobileGnb');
if (menuBtn && mobileGnb) {
  menuBtn.addEventListener('click', () => mobileGnb.classList.toggle('open'));
  mobileGnb.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => mobileGnb.classList.remove('open'))
  );
}

/* ── Canvas particles ── */
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W, H, pts = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth  || 800;
    H = canvas.height = canvas.offsetHeight || 600;
  }

  function init() {
    pts = Array.from({ length: 45 }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      r:  Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      a:  Math.random() * 0.4 + 0.1,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${p.a})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize(); init(); draw();
  window.addEventListener('resize', () => { resize(); init(); });
})();

/* ── Reveal on scroll ── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('on');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('[data-reveal]').forEach(el => revealObs.observe(el));

/* ── Nav active highlight ── */
const secEls = [...document.querySelectorAll('section[id]')];
const gnbAncs = [...document.querySelectorAll('#gnb a')];

window.addEventListener('scroll', () => {
  const y = window.scrollY + 90;
  let cur = '';
  secEls.forEach(s => { if (y >= s.offsetTop) cur = s.id; });
  gnbAncs.forEach(a => {
    if (!a.classList.contains('gnb-cta')) {
      a.style.color = (a.getAttribute('href') === `#${cur}`) ? 'var(--p)' : '';
    }
  });
}, { passive: true });

/* ── Product filter ── */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.product-card').forEach(c =>
      c.classList.toggle('hide', f !== 'all' && c.dataset.category !== f)
    );
  });
});

/* ── Card → pre-select material ── */
document.querySelectorAll('.card-order-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const sel = document.getElementById('materialSelect');
    if (sel && btn.dataset.mat) sel.value = btn.dataset.mat;
  });
});

/* ── FAQ accordion ── */
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    if (!item) return;
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ── Order form: 메일 앱에 견적 내용을 채워 연다 ── */
const ORDER_EMAIL = 'tysponge@naver.com';
const orderForm = document.getElementById('orderForm');

function orderText(form) {
  const val = n => form.elements[n].value.trim();
  const mm  = n => (val(n) ? val(n) + 'mm' : '');
  return [
    ['성함/회사명', val('name')],
    ['연락처', val('phone')],
    ['이메일', val('email')],
    ['희망 소재', form.elements.material.selectedOptions[0].text],
    ['가로', mm('width')],
    ['세로', mm('height')],
    ['두께', mm('thickness')],
    ['수량', val('qty')],
    ['사용 용도', val('purpose')],
    ['추가 요청사항', val('message')]
  ].filter(r => r[1]).map(r => r[0] + ': ' + r[1]).join('\n');
}

function mailUrl(body) {
  return 'mailto:' + ORDER_EMAIL + '?subject=' + encodeURIComponent('[견적 요청] 홈페이지') +
    '&body=' + encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
}

if (orderForm) {
  orderForm.addEventListener('submit', e => {
    e.preventDefault();
    const done = document.getElementById('orderDone');
    const text = orderText(orderForm);
    // Windows는 긴 mailto 주소를 열지 못하므로, 길면 복사해서 붙여넣도록 안내한다
    const limit = /Windows/.test(navigator.userAgent) ? 1900 : 6000;
    let url = mailUrl(text);
    const long = url.length > limit;
    if (long) url = mailUrl('(복사한 견적 내용을 여기에 붙여넣어 주세요)');

    document.getElementById('orderText').value = text;
    document.getElementById('copyMsg').textContent = '';
    document.getElementById('mailLink').href = url;
    document.getElementById('orderGuide').textContent = long
      ? "내용이 길어 메일에 자동으로 채우지 못했습니다. '내용 복사'를 누른 뒤 메일에 붙여넣어 보내 주세요."
      : '메일 앱이 열리지 않으면 내용을 복사해 ' + ORDER_EMAIL + ' 으로 보내 주세요.';

    orderForm.style.display = 'none';
    done.style.display = 'block';
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (!long) window.location.href = url;
  });

  document.getElementById('copyBtn').addEventListener('click', async () => {
    const box = document.getElementById('orderText');
    const msg = document.getElementById('copyMsg');
    try {
      await navigator.clipboard.writeText(box.value);
      msg.textContent = '복사했습니다. ' + ORDER_EMAIL + ' 으로 보내 주세요.';
    } catch (err) {
      box.focus();
      box.select();
      msg.textContent = '내용을 선택했습니다. 직접 복사해 주세요.';
    }
  });
}

function resetOrderForm() {
  document.getElementById('orderDone').style.display = 'none';
  orderForm.style.display = 'block';
  orderForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
