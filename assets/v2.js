/* Sahifa harakati. JS faqat sinf qo'yadi, harakatni CSS (transform/opacity) bajaradi; aylantirishga bog'langan JS hisob-kitob yo'q. */
(function(){
  var d=document, ru=d.documentElement.lang==='ru';
  var $=function(s,k){ return (k||d).querySelector(s); }, $$=function(s,k){ return [].slice.call((k||d).querySelectorAll(s)); };
  // "Animatsiyani kamaytirish" (ko'p telefonda quvvat tejash yoqadi) CSS'da yumshoq variantga o'tadi; butunlay o'chish faqat juda eski brauzerda
  var tinch=!('IntersectionObserver' in window);
  var header=$('header.site'), hero=$('.hero');

  /* ---------- Ekranga kirganda ochilish ---------- */
  function sozlar(h){
    if(h.children.length) return;
    h.innerHTML=h.textContent.trim().split(/ +/).map(function(w,n){
      var x=d.createElement('i'); x.textContent=w; return '<span class="soz" style="--d:'+n*45+'ms">'+x.outerHTML+'</span>';
    }).join(' ');
  }
  var ROYXAT='.timeline,.water-facts,.faq-list,.action-list,.trust-row';
  function tayyorla(el){
    var n=0;
    (function yur(k){
      [].slice.call(k.children).forEach(function(c){
        if(c.tagName==='H2') sozlar(c);
        else if($('h2',c) || c.matches(ROYXAT) || $(ROYXAT,c) || $('.doc-row,.contact-row',c)) yur(c);
        else { c.classList.add('kel'); c.style.setProperty('--d',Math.min(n++,6)*55+'ms'); }
      });
    })(el);
    el.classList.add('bolak');
  }
  var jami=$$('.reveal,.reveal-stagger');
  if(tinch) jami.forEach(function(e){ e.classList.add('is-visible'); });
  else {
    jami.forEach(function(e){
      if(e.matches('.reveal-stagger')) [].forEach.call(e.children,function(c,i){ c.style.setProperty('--i',i); });
      else if(!e.matches('.img-reveal,.well,.gal-scroll')) tayyorla(e);
    });
    $$('.gal-scroll').forEach(function(g){ g.classList.add('bolak'); $$('.gal-card',g).slice(0,4).forEach(function(c,i){ c.classList.add('kel','yon'); c.style.setProperty('--d',i*70+'ms'); }); });
    var tozala=function(t){ // tugagach ortiqcha sinflar olinadi
      if(t.matches('.reveal-stagger')) t.classList.remove('reveal-stagger');
      else (t.matches('.kel')?[t]:$$('.kel',t)).forEach(function(k){ k.classList.remove('kel','yon'); });
    };
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(!en.isIntersecting) return;
        var t=en.target; io.unobserve(t); t.classList.add('is-visible');
        if(!t.matches('.well,.img-reveal')) setTimeout(function(){ tozala(t); },1500);
      });
    },{rootMargin:'0px 0px -10% 0px'});
    $$('.masonry button').forEach(function(b,i){ b.classList.add('kel'); b.style.setProperty('--d',i%3*55+'ms'); jami.push(b); });
    jami.forEach(function(e){ io.observe(e); });
    var h1=$('.hero h1'); if(h1) sozlar(h1);
  }
  d.documentElement.classList.add('js','tayyor'); // internet sekin bo'lib, 'js' olib tashlangan bo'lsa ham qaytadi

  /* ---------- Tepa qism soyasi ---------- */
  if(header && 'IntersectionObserver' in window){
    var belgi=d.createElement('i'); belgi.style.cssText='position:absolute;top:0;left:0;width:1px;height:50px;pointer-events:none'; d.body.prepend(belgi);
    new IntersectionObserver(function(es){ header.classList.toggle('scrolled',!es[0].isIntersecting); }).observe(belgi);
  }

  /* ---------- Raqamlar sanalishi ---------- */
  function sana(dur,f,tugadi){ // soniyasiga ~25 marta yangilanadi, shu yetarli
    var t0=performance.now(), h=setInterval(function(){ var p=Math.min(1,(performance.now()-t0)/dur); f(p); if(p===1){ clearInterval(h); tugadi&&tugadi(); } },40);
  }
  if(!tinch) $$('[data-count]').forEach(function(el){
    var to=+el.getAttribute('data-count'), from=+(el.getAttribute('data-from')||0), s=el.getAttribute('data-suffix')||'';
    setTimeout(function(){ sana(1200,function(p){ el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-p,3)))+s; }); },350);
  });

  /* ---------- Birinchi ekran suratlari: keyingisi kerak bo'lishidan oldin, bittadan yuklanadi ---------- */
  (function(){
    var sl=$$('.hero-bg .slide'), nq=$$('.hero-dots .dot'); if(sl.length<2) return;
    var MUD=6500, cur=0, taymer=null;
    function yukla(n){
      var i=sl[(n+sl.length)%sl.length];
      if(!i.getAttribute('src')){ i.sizes=sl[0].sizes; i.srcset=i.getAttribute('data-srcset'); i.src=i.getAttribute('data-src'); }
      return i.decode?i.decode():Promise.resolve();
    }
    function ochiq(n){
      n=(n+sl.length)%sl.length; if(n===cur) return;
      yukla(n).then(function(){
        if(n===cur) return; var eski=sl[cur];
        nq[cur].classList.remove('is-active'); eski.classList.remove('is-active'); setTimeout(function(){ if(!eski.classList.contains('is-active')) eski.classList.remove('yaqin'); },1300);
        cur=n; sl[n].classList.add('is-active','yaqin'); nq[n].classList.add('is-active');
        setTimeout(function(){ yukla(cur+1).catch(function(){}); },2500);
      }).catch(function(){});
    }
    function yurgiz(){ clearInterval(taymer); if(!tinch) taymer=setInterval(function(){ if(!hero.classList.contains('jim')) ochiq(cur+1); },MUD); }
    nq.forEach(function(b,i){ b.addEventListener('click',function(){ ochiq(i); yurgiz(); }); });
    d.addEventListener('visibilitychange',function(){ d.hidden?clearInterval(taymer):yurgiz(); });
    if(tinch) $('.hero-dots').classList.add('paused'); else sl[0].classList.add('yaqin');
    function keyin(){ setTimeout(function(){ yukla(1).catch(function(){}); },1500); }
    d.readyState==='complete'?keyin():addEventListener('load',keyin);
    yurgiz();
  })();

  /* ---------- Ko'rinmayotgan bo'limda harakat to'xtaydi ---------- */
  if(!tinch) $$('.hero,.water').forEach(function(b){ new IntersectionObserver(function(es){ b.classList.toggle('jim',!es[0].isIntersecting); }).observe(b); });

  /* ---------- Quduq ---------- */
  (function(){
    var quduq=$('.well'), el=$('#wellDepth'), lab=$('#wellLabel'); if(!quduq||!el) return; var m=ru?' м':' m';
    if(tinch){ quduq.classList.add('toldi'); return; }
    var bor=new IntersectionObserver(function(es){
      if(!es[0].isIntersecting) return; bor.disconnect();
      lab.textContent=ru?'вода поднимается':"suv ko'tarilmoqda"; quduq.classList.add('kotarilmoqda');
      sana(3600,function(p){ var e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2; el.textContent=Math.round(1550*(1-e))+m; },function(){
        quduq.classList.add('toldi'); quduq.classList.remove('kotarilmoqda');
        setTimeout(function(){ el.textContent='1550'+m; lab.textContent=ru?'глубина скважины':'chuqurlikdan chiqadi'; },700);
      });
    },{threshold:.35}); bor.observe(quduq);
  })();

  /* ---------- Galereya ---------- */
  (function(){
    var g=$('#galScroll'); if(!g) return;
    function sur(y){ var c=$('.gal-card',g); g.scrollBy({left:y*(c.offsetWidth*.8),behavior:tinch?'auto':'smooth'}); }
    $('#galPrev').addEventListener('click',function(){ sur(-1); });
    $('#galNext').addEventListener('click',function(){ sur(1); });
    g.addEventListener('keydown',function(e){ var y=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(y){ e.preventDefault(); sur(y); } });
    g.addEventListener('dragstart',function(e){ e.preventDefault(); });
    g.addEventListener('pointerdown',function(e){
      if(e.pointerType!=='mouse'||e.button) return;
      var x0=e.clientX, s0=g.scrollLeft; g.classList.add('ushlandi');
      function mv(v){ g.scrollLeft=s0-(v.clientX-x0); }
      function up(){ removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up); g.classList.remove('ushlandi'); }
      addEventListener('pointermove',mv); addEventListener('pointerup',up); addEventListener('pointercancel',up);
    });
  })();

  /* ---------- Telefonda savollarning bir qismi yig'iq turadi ---------- */
  (function(){
    var f=$('.faq-list'); if(!f) return;
    var b=d.createElement('button'); b.type='button'; b.className='yana'; b.textContent=ru?'Показать все вопросы':"Barcha savollarni ko'rsatish";
    f.classList.add('qisqa'); f.after(b); b.addEventListener('click',function(){ f.classList.remove('qisqa'); });
  })();

  /* ---------- Telefon menyusi ---------- */
  (function(){
    var b=$('#menuBtn'); if(!b||!header) return;
    function qil(o){ header.classList.toggle('menu-open',o); b.setAttribute('aria-expanded',String(o)); }
    b.addEventListener('click',function(){ qil(!header.classList.contains('menu-open')); });
    $$('#siteNav a').forEach(function(a){ a.addEventListener('click',function(){ qil(false); }); });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape') qil(false); });
  })();
})();
