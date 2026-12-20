var ru=document.documentElement.lang==='ru';
(function(){
  var targets = document.querySelectorAll('.reveal, .reveal-stagger');
  if(!('IntersectionObserver' in window) || !targets.length){
    targets.forEach(function(el){ el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  targets.forEach(function(el){ io.observe(el); });
  setTimeout(function(){ targets.forEach(function(el){ el.classList.add('is-visible'); }); }, 4000);
})();

(function(){
  var scroller = document.getElementById('galScroll');
  var prevBtn = document.getElementById('galPrev');
  var nextBtn = document.getElementById('galNext');
  if(!scroller) return;
  function step(dir){
    var card = scroller.querySelector('.gal-card');
    var amount = card ? card.getBoundingClientRect().width + 14 : 300;
    scroller.scrollBy({ left: dir * amount, behavior: 'smooth' });
  }
  if(prevBtn) prevBtn.addEventListener('click', function(){ step(-1); });
  if(nextBtn) nextBtn.addEventListener('click', function(){ step(1); });
  scroller.addEventListener('keydown', function(e){
    if(e.key === 'ArrowRight'){ step(1); e.preventDefault(); }
    if(e.key === 'ArrowLeft'){ step(-1); e.preventDefault(); }
  });
})();

// Header condense, gentle parallax (hero + break photo), and count-up facts.
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('header.site');
  var heroBg = document.querySelector('.hero-bg');
  var breakImg = document.querySelector('.breakshot img');
  var breakSec = document.querySelector('.breakshot');
  var ticking = false;

  function update(){
    var y = window.scrollY || window.pageYOffset;
    if(header) header.classList.toggle('scrolled', y > 40);
    if(!reduce){
      if(heroBg && y < window.innerHeight * 1.2){
        heroBg.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0)';
      }
      if(breakImg && breakSec){
        var r = breakSec.getBoundingClientRect();
        var vh = window.innerHeight;
        if(r.bottom > 0 && r.top < vh){
          var progress = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); // -1..1
          breakImg.style.transform = 'translate3d(0,' + (progress * -9).toFixed(2) + '%,0)';
        }
      }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if(!ticking){ ticking = true; requestAnimationFrame(update); }
  }, { passive:true });
  update();

  // Count-up: numbers already show their final value in the HTML; only animate when JS + motion allowed.
  var nums = document.querySelectorAll('[data-count]');
  if(reduce || !('IntersectionObserver' in window) || !nums.length) return;
  function run(el){
    var to = parseFloat(el.getAttribute('data-count'));
    var from = parseFloat(el.getAttribute('data-from') || '0');
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1800, start = null;
    function frame(t){
      if(!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(from + (to - from) * eased) + suffix;
      if(p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ run(en.target); io.unobserve(en.target); }
    });
  }, { threshold:0.5 });
  nums.forEach(function(n){ io.observe(n); });
})();

(function(){
  var btn=document.getElementById('menuBtn'), hdr=document.querySelector('header.site');
  if(!btn||!hdr) return;
  btn.addEventListener('click',function(){
    var open=hdr.classList.toggle('menu-open'); btn.setAttribute('aria-expanded',open?'true':'false');
  });
  document.querySelectorAll('#siteNav a').forEach(function(a){
    a.addEventListener('click',function(){ hdr.classList.remove('menu-open'); btn.setAttribute('aria-expanded','false'); });
  });
})();

// Hero slideshow: crossfade every 6.5s, Ken-Burns on the active slide; dots jump to a slide.
(function(){
  var slides=[].slice.call(document.querySelectorAll('.hero-bg .slide'));
  var dots=[].slice.call(document.querySelectorAll('.hero-dots .dot'));
  if(slides.length<2) return;
  var reduce=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur=0, timer=null;
  function show(n){
    slides[cur].classList.remove('is-active'); dots[cur]&&dots[cur].classList.remove('is-active');
    cur=(n+slides.length)%slides.length;
    void slides[cur].offsetWidth;
    slides[cur].classList.add('is-active'); dots[cur]&&dots[cur].classList.add('is-active');
  }
  function start(){ stop(); if(!reduce) timer=setInterval(function(){ show(cur+1); },6500); }
  function stop(){ if(timer){ clearInterval(timer); timer=null; } }
  dots.forEach(function(d,i){ d.addEventListener('click',function(){ show(i); start(); }); });
  document.addEventListener('visibilitychange',function(){ document.hidden?stop():start(); });
  if(reduce){ document.querySelector('.hero-dots').classList.add('paused'); }
  start();
})();

// Well: depth counter runs 1550 m -> 0 m in step with the rising water column.
(function(){
  var well=document.querySelector('.well'), el=document.getElementById('wellDepth'), lab=document.getElementById('wellLabel');
  if(!well||!el) return;
  var reduce=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce || !('IntersectionObserver' in window)) return;
  var done=false;
  function run(){
    if(done) return; done=true;
    var start=null, dur=3200;
    lab.textContent=ru?'вода поднимается':"suv ko'tarilmoqda";
    function f(t){
      if(!start) start=t;
      var p=Math.min((t-start)/dur,1), e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
      el.textContent=Math.round(1550*(1-e))+(ru?' м':' m');
      if(p<1) requestAnimationFrame(f); else { el.textContent=ru?'1550 м':'1550 m'; lab.textContent=ru?'глубина скважины':"chuqurlikdan chiqadi"; }
    }
    requestAnimationFrame(f);
  }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ run(); io.disconnect(); } }); },{threshold:.35});
  io.observe(well);
})();

// Qolgan hero suratlari sahifa ochilib bo'lgach yuklanadi
window.addEventListener('load',function(){
  document.querySelectorAll('img[data-srcset]').forEach(function(i){ i.srcset=i.getAttribute('data-srcset'); i.src=i.getAttribute('data-src'); });
});
