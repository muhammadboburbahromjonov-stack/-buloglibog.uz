/* Yengil animatsiyalar: elementlar ekranga kirganda silliq paydo bo'ladi (faqat transform/opacity — qotmaydi) */
(function () {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel = '.hcard, .pack, .who-card, .step, .doc, .review, .room, .incl-item, .faq details, .head, .pgroup, .pg, .extra div, .contact-card, .incl-photos img, .strip a, .hero-facts div';
  var els = document.querySelectorAll(sel);
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('m-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  els.forEach(function (el) {
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty('--d', Math.min(sib, 5) * 70 + 'ms');
    el.classList.add('m');
    io.observe(el);
  });
})();
