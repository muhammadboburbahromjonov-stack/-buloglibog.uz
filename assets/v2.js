/* Sahifa harakati. Hammasi transform/opacity bilan ishlaydi; "harakatni kamaytirish" yoqilgan bo'lsa, o'chadi. */
(function(){
  var d=document, ru=d.documentElement.lang==='ru';
  var $=function(s,k){ return (k||d).querySelector(s); }, $$=function(s,k){ return [].slice.call((k||d).querySelectorAll(s)); };
  var tinch=(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !('IntersectionObserver' in window) || !Element.prototype.animate;
  var header=$('header.site');

  /* ---------- Ekranga kirganda ochilish ---------- */
  function sozlar(h){ // sarlavha so'zlari niqob ostidan ko'tariladi
    var n=0;
    $$('*',h).length || (h.innerHTML=h.textContent.trim().split(/ +/).map(function(w){
      var x=d.createElement('i'); x.textContent=w; return '<span class="soz" style="--d:'+(n++*60)+'ms">'+x.outerHTML+'</span>';
    }).join(' '));
  }
  var ROYXAT='.timeline,.water-facts,.faq-list,.action-list,.trust-row,.contact-rows';
  function tayyorla(el){
    var n=0;
    function kel(x){ x.classList.add('kel'); x.style.setProperty('--d',(n++*90)+'ms'); }
    (function yur(k){
      [].slice.call(k.children).forEach(function(c){
        if(c.tagName==='H2') sozlar(c);
        else if($('h2',c) || c.matches(ROYXAT) || $(ROYXAT,c) || $('.doc-row,.contact-row',c)) yur(c);
        else kel(c);
      });
    })(el);
    el.classList.add('bolak');
  }
  var jami=$$('.reveal,.reveal-stagger');
  if(tinch) jami.forEach(function(e){ e.classList.add('is-visible'); });
  else {
    jami.forEach(function(e){ if(!e.matches('.img-reveal,.well,.gal-scroll,.reveal-stagger')) tayyorla(e); });
    $$('.gal-scroll .gal-card').forEach(function(c,i){ c.classList.add('kel','yon'); c.style.setProperty('--d',Math.min(i,4)*110+'ms'); });
    $$('.gal-scroll').forEach(function(e){ e.classList.add('bolak'); });
    $$('table.rooms tbody tr').forEach(function(r,i){ r.classList.add('kel'); r.style.setProperty('--d',i*110+'ms'); });
    $$('.rooms-wrap').forEach(function(e){ e.classList.add('bolak'); jami.push(e); });
    $$('.masonry button').forEach(function(b,i){ b.classList.add('kel'); b.style.setProperty('--d',i%3*90+'ms'); });
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(!en.isIntersecting) return;
        var t=en.target; io.unobserve(t); t=t.rasm||t; t.classList.add('is-visible');
        // tugagach sinflar olinadi: aks holda kechikish sichqoncha ostidagi harakatga ham o'tadi
        if(t.matches('.reveal-stagger')) setTimeout(function(){ t.classList.remove('reveal-stagger'); },2200);
        else if(!t.matches('.well,.img-reveal')) setTimeout(function(){
          (t.matches('.kel')?[t]:$$('.kel',t)).forEach(function(k){ k.classList.remove('kel','yon'); });
        },2600);
      });
    },{threshold:.08,rootMargin:'0px 0px -9% 0px'});
    jami.concat($$('.masonry button')).forEach(function(e){
      if(e.matches('.img-reveal')){ e.parentNode.rasm=e; e=e.parentNode; } // kesilgan rasmni kuzatib bo'lmaydi, idishi kuzatiladi
      io.observe(e);
    });
    var h1=$('.hero h1'); if(h1) sozlar(h1);
  }
  d.documentElement.classList.add('tayyor');

  /* ---------- Aylantirishga ergashadigan harakat (yumshatilgan) ---------- */
  var heroBg=$('.hero-bg'), heroMain=$('.hero-main'), hero=$('.hero'), ramka=$$('.intro-pics figure').map(function(f){ return {f:f,i:$('img',f)}; });
  var joy=window.pageYOffset, yur=false, balandlik=1, vh=innerHeight, keng=innerWidth>760;
  function olcha(){
    vh=innerHeight; keng=innerWidth>760; balandlik=Math.max(1,d.documentElement.scrollHeight-vh);
    ramka.forEach(function(r){ var b=r.f.getBoundingClientRect(); r.t=b.top+window.pageYOffset; r.h=b.height; });
  }
  function chiz(y){
    if(header) header.style.setProperty('--yol',Math.min(1,y/balandlik).toFixed(4));
    if(tinch) return;
    if(hero && y<vh*1.3){
      heroBg.style.transform='translate3d(0,'+(y*.26).toFixed(1)+'px,0)';
      heroMain.style.translate='0 '+(y*(keng?.12:.06)).toFixed(1)+'px';
      heroMain.style.opacity=Math.max(0,1-y/(vh*.75)).toFixed(3);
    }
    ramka.forEach(function(r,k){
      if(y+vh<r.t || y>r.t+r.h) return;
      var p=(r.t+r.h/2-y-vh/2)/(vh/2+r.h/2);
      r.i.style.translate='0 '+(p*(k?-5:-7)).toFixed(2)+'%';
    });
  }
  function qadam(){
    var y=window.pageYOffset, f=y-joy;
    joy=tinch||Math.abs(f)<.4 ? y : joy+f*.14;
    chiz(joy);
    if(joy!==y) requestAnimationFrame(qadam); else yur=false;
  }
  function boshla(){ if(header) header.classList.toggle('scrolled',window.pageYOffset>40); if(!yur){ yur=true; requestAnimationFrame(qadam); } }
  addEventListener('scroll',boshla,{passive:true});
  addEventListener('resize',function(){ olcha(); boshla(); });
  if('ResizeObserver' in window) new ResizeObserver(olcha).observe(d.body);
  olcha(); boshla();

  /* ---------- Raqamlar sanalishi ---------- */
  function sana(dur,f,tugadi){
    var t0=null; requestAnimationFrame(function k(t){ if(t0===null) t0=t; var p=Math.min(1,(t-t0)/dur); f(p); p<1?requestAnimationFrame(k):tugadi&&tugadi(); });
  }
  if(!tinch) $$('[data-count]').forEach(function(el,i){
    var to=+el.getAttribute('data-count'), from=+(el.getAttribute('data-from')||0), s=el.getAttribute('data-suffix')||'';
    el.textContent=from+s;
    setTimeout(function(){ sana(2200,function(p){ el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-p,4)))+s; }); },900+i*120);
  });

  /* ---------- Birinchi ekran suratlari ---------- */
  (function(){
    var sl=$$('.hero-bg .slide'), nq=$$('.hero-dots .dot'); if(sl.length<2) return;
    var MUD=6500, cur=0, taymer=null, an=[];
    function zum(n){ if(tinch) return; if(an[n]) an[n].cancel();
      an[n]=sl[n].animate([{transform:n%2?'scale(1.12) translate3d(-1%,0,0)':'scale(1.01)'},{transform:n%2?'scale(1.01)':'scale(1.12) translate3d(1%,0,0)'}],{duration:MUD+2600,easing:'linear',fill:'both'}); }
    function ochiq(n){
      n=(n+sl.length)%sl.length; if(n===cur) return;
      if(!sl[n].getAttribute('src')) return; // surat hali yuklanmagan
      nq[cur].classList.remove('is-active'); sl[cur].classList.remove('is-active');
      cur=n; zum(n); sl[n].classList.add('is-active'); nq[n].classList.add('is-active');
    }
    function tayyorlab(n){ // surat to'liq ochilgach almashadi, kadr tutilib qolmaydi
      var i=sl[(n+sl.length)%sl.length]; if(!i.getAttribute('src')) return;
      i.decode?i.decode().then(function(){ ochiq(n); },function(){ ochiq(n); }):ochiq(n);
    }
    function yurgiz(){ clearInterval(taymer); if(!tinch) taymer=setInterval(function(){ if(!hero.classList.contains('jim')) tayyorlab(cur+1); },MUD); }
    nq.forEach(function(b,i){ b.addEventListener('click',function(){ tayyorlab(i); yurgiz(); }); });
    d.addEventListener('visibilitychange',function(){ d.hidden?clearInterval(taymer):yurgiz(); });
    if(tinch) $('.hero-dots').classList.add('paused');
    zum(0); yurgiz();
    function yukla(){ $$('img[data-srcset]').forEach(function(i){ i.srcset=i.getAttribute('data-srcset'); i.src=i.getAttribute('data-src'); }); }
    d.readyState==='complete'?yukla():addEventListener('load',yukla);
  })();

  /* ---------- Quduq: ustun va hisoblagich bitta harakatda ---------- */
  (function(){
    var quduq=$('.well'), el=$('#wellDepth'), lab=$('#wellLabel'), ust=$('.w-fill'), sath=$('.sath'), bolim=$('.water');
    if(!quduq||!el) return; var m=ru?' м':' m';
    if(tinch){ quduq.classList.add('toldi'); return; }
    ust.style.transform='scaleY(0)'; sath.style.transform='translateY(452px)';
    var bor=new IntersectionObserver(function(es){
      if(!es[0].isIntersecting) return; bor.disconnect();
      lab.textContent=ru?'вода поднимается':"suv ko'tarilmoqda"; quduq.classList.add('kotarilmoqda');
      sana(4200,function(p){
        var e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
        ust.style.transform='scaleY('+e.toFixed(4)+')'; sath.style.transform='translateY('+(452*(1-e)).toFixed(1)+'px)';
        el.textContent=Math.round(1550*(1-e))+m;
      },function(){
        quduq.classList.add('toldi'); quduq.classList.remove('kotarilmoqda');
        setTimeout(function(){ el.textContent='1550'+m; lab.textContent=ru?'глубина скважины':'chuqurlikdan chiqadi'; },900);
      });
    },{threshold:.4}); bor.observe(quduq);
    new IntersectionObserver(function(es){ bolim.classList.toggle('jim',!es[0].isIntersecting); }).observe(bolim);
  })();
  if(hero && !tinch) new IntersectionObserver(function(es){ hero.classList.toggle('jim',!es[0].isIntersecting); }).observe(hero);

  /* ---------- Galereya: tugma, klaviatura, sichqoncha bilan surish ---------- */
  (function(){
    var g=$('#galScroll'); if(!g) return;
    var r=0, yangi=0;
    function sur(x){ // yumshoq surilish
      x=Math.max(0,Math.min(g.scrollWidth-g.clientWidth,x)); if(tinch){ g.scrollLeft=x; return; }
      var a=g.scrollLeft, id=++r; g.classList.add('surilyapti');
      sana(900,function(p){ if(id===r) g.scrollLeft=a+(x-a)*(1-Math.pow(1-p,4)); },function(){ if(id===r) g.classList.remove('surilyapti'); });
    }
    function nishon(x,yon){ var k=$$('.gal-card',g).map(function(c){ return c.offsetLeft-g.firstElementChild.offsetLeft; });
      if(yon>0) return k.filter(function(v){ return v>x+8; })[0] ?? k[k.length-1];
      if(yon<0) return k.filter(function(v){ return v<x-8; }).pop() ?? 0;
      return k.reduce(function(b,v){ return Math.abs(v-x)<Math.abs(b-x)?v:b; },0); }
    $('#galPrev').addEventListener('click',function(){ sur(nishon(g.scrollLeft,-1)); });
    $('#galNext').addEventListener('click',function(){ sur(nishon(g.scrollLeft,1)); });
    g.addEventListener('keydown',function(e){ var y=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(y){ e.preventDefault(); sur(nishon(g.scrollLeft,y)); } });
    g.addEventListener('dragstart',function(e){ e.preventDefault(); });
    g.addEventListener('wheel',function(){ r++; g.classList.remove('surilyapti'); },{passive:true});
    g.addEventListener('touchstart',function(){ r++; g.classList.remove('surilyapti'); },{passive:true});
    g.addEventListener('pointerdown',function(e){
      if(e.pointerType!=='mouse'||e.button) return; r++;
      var x0=e.clientX, s0=g.scrollLeft, ox=x0, ot=e.timeStamp; yangi=0; g.classList.add('surilyapti','ushlandi');
      function mv(v){ g.scrollLeft=s0-(v.clientX-x0); var dt=v.timeStamp-ot; if(dt>0){ yangi=.7*yangi+.3*(ox-v.clientX)/dt; ox=v.clientX; ot=v.timeStamp; } }
      function up(){ removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up); g.classList.remove('ushlandi'); sur(nishon(g.scrollLeft+yangi*320,0)); }
      addEventListener('pointermove',mv); addEventListener('pointerup',up); addEventListener('pointercancel',up);
    });
  })();

  /* ---------- Savollar yumshoq ochiladi va yopiladi ---------- */
  if(!tinch) $$('.faq-item').forEach(function(q){
    var s=$('summary',q), a=null, ochilmoqda=q.open;
    s.addEventListener('click',function(e){
      e.preventDefault(); var h0=q.offsetHeight; if(a) a.cancel();
      ochilmoqda=!(q.open&&ochilmoqda); q.open=true; q.classList.toggle('ochiq',ochilmoqda);
      var h1=ochilmoqda?q.scrollHeight+1:s.offsetHeight+1; q.style.overflow='hidden';
      a=q.animate([{height:h0+'px'},{height:h1+'px'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'});
      a.onfinish=function(){ q.open=ochilmoqda; q.style.overflow=''; a=null; };
    });
  }); else $$('.faq-item').forEach(function(q){ q.addEventListener('toggle',function(){ q.classList.toggle('ochiq',q.open); }); });

  /* ---------- Telefon menyusi ---------- */
  (function(){
    var b=$('#menuBtn'); if(!b||!header) return;
    function qil(o){ header.classList.toggle('menu-open',o); b.setAttribute('aria-expanded',String(o)); }
    b.addEventListener('click',function(){ qil(!header.classList.contains('menu-open')); });
    $$('#siteNav a').forEach(function(a,i){ a.style.setProperty('--n',i); a.addEventListener('click',function(){ qil(false); }); });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape') qil(false); });
  })();
})();
