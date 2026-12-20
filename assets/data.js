/* Admin panel o'zgartiradigan ma'lumotlar: data/sayt.json
   HTML'da boshlang'ich qiymat yoziladi, sahifa ochilganda shu fayldagi yangisi qo'yiladi.
   Belgilar: data-narx="oddiy|pol_lyuks|lyuks" (data-kun="7" bo'lsa, shuncha kunga ko'paytiriladi),
   data-jami="xona" (hisoblagichda tanlangan kunlar uchun), data-telefon, data-shior, data-ariza. */
(function () {
  var D = {
    telefon: "+998 77 324 00 03",
    narx_oddiy: 360000, narx_pol_lyuks: 420000, narx_lyuks: 470000
  };
  var ru = document.documentElement.lang === 'ru';
  var ENG_KAM = 1, ENG_KOP = 60, kun = 10;

  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }
  function each(s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); }
  function kunSoz(n) {
    if (!ru) return n + ' kun';
    var a = n % 10, b = n % 100;
    return n + (a === 1 && b !== 11 ? ' день' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? ' дня' : ' дней');
  }

  // Summa eski qiymatdan yangisiga sanalib o'tadi
  var tinch = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sana(e, yangi) {
    var eski = e._q; e._q = yangi; cancelAnimationFrame(e._r);
    if (eski === undefined || eski === yangi || tinch) { e.textContent = fmt(yangi); return; }
    var t0 = performance.now();
    (function qadam(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / 600)), k = 1 - Math.pow(1 - p, 4);
      e.textContent = fmt(p === 1 ? yangi : Math.round((eski + (yangi - eski) * k) / 10000) * 10000);
      if (p < 1) e._r = requestAnimationFrame(qadam);
    })(t0);
  }

  // Tanlangan kun narxini Telegram orqali yuborish havolasi
  function yubor() {
    var s = ru ? ' сум' : " so'm", j = function (k) { return fmt(D['narx_' + k] * kun) + s; };
    var m = ru
      ? "Санаторий «Buloglibog' chiroyi», Коканд. " + kunSoz(kun) + ', за 1 человека:\nСтандарт: ' + j('oddiy') + '\nПолулюкс: ' + j('pol_lyuks') + '\nЛюкс: ' + j('lyuks')
      : "Buloglibog' chiroyi sanatoriyasi, Qo'qon. " + kunSoz(kun) + ', 1 kishi uchun:\nOddiy: ' + j('oddiy') + '\nPol-lyuks: ' + j('pol_lyuks') + '\nLyuks: ' + j('lyuks');
    each('[data-yubor]', function (a) {
      a.href = 'https://t.me/share/url?url=' + encodeURIComponent('https://www.buloglibog.uz/' + (ru ? 'ru.html' : '') + '#narxlar') + '&text=' + encodeURIComponent(m);
    });
  }

  function narxlar() {
    each('[data-narx]', function (e) {
      e.textContent = fmt(D['narx_' + e.getAttribute('data-narx')] * (Number(e.getAttribute('data-kun')) || 1));
    });
    each('[data-jami]', function (e) { sana(e, D['narx_' + e.getAttribute('data-jami')] * kun); });
    yubor();
    each('[data-kun-soz]', function (e) { e.textContent = kunSoz(kun); });
    each('[data-tanla]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-tanla')) === kun)); });
    each('[data-qadam]', function (b) {
      var y = kun + Number(b.getAttribute('data-qadam'));
      b.disabled = y < ENG_KAM || y > ENG_KOP;
    });
  }

  each('[data-tanla]', function (b) {
    b.addEventListener('click', function () { kun = Number(b.getAttribute('data-tanla')); narxlar(); });
  });
  each('[data-qadam]', function (b) {
    b.addEventListener('click', function () {
      kun = Math.min(ENG_KOP, Math.max(ENG_KAM, kun + Number(b.getAttribute('data-qadam')))); narxlar();
    });
  });

  // Kurs tanlagich kunni shu hodisa orqali o'zgartiradi
  document.addEventListener('kun-tanla', function (e) { kun = e.detail; narxlar(); });

  function qoy(N) {
    ['narx_oddiy', 'narx_pol_lyuks', 'narx_lyuks'].forEach(function (k) {
      if (typeof N[k] === 'number' && N[k] > 0) D[k] = N[k];
    });
    narxlar();
    if (N.telefon) {
      each('[data-telefon]', function (e) { e.textContent = N.telefon; });
      each('a[href^="tel:"]', function (a) { a.setAttribute('href', 'tel:' + String(N.telefon).replace(/[^\d+]/g, '')); });
    }
    var shior = ru ? N.shior_ru : N.shior_uz;
    if (shior) each('[data-shior]', function (e) { if (e.textContent.trim() !== shior) e.textContent = shior; });
    if (N.ariza_havola && /^https?:\/\//.test(N.ariza_havola)) {
      each('a[data-ariza]', function (a) { a.setAttribute('href', N.ariza_havola); });
    }
  }

  // Til almashtirganda ochiq bo'limni saqlash
  each('.lang a', function (a) {
    a.addEventListener('click', function () { if (location.hash) a.href = a.getAttribute('href').split('#')[0] + location.hash; });
  });

  narxlar();
  try {
    fetch('data/sayt.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (N) { if (N) qoy(N); })
      .catch(function () {});
  } catch (e) {}
})();
