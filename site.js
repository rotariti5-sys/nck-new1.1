(function(){
  var hdr=document.getElementById('hdr'), b=document.querySelector('.burger'), n=document.getElementById('nav');
  function onScroll(){hdr.classList.toggle('is-scrolled',window.scrollY>20)}
  onScroll(); window.addEventListener('scroll',onScroll,{passive:true});
  if(b&&n){b.addEventListener('click',function(){n.classList.toggle('is-open');b.classList.toggle('is-open')});
    [].forEach.call(n.querySelectorAll('a'),function(a){a.addEventListener('click',function(){n.classList.remove('is-open');b.classList.remove('is-open')})});}
  [].forEach.call(document.querySelectorAll('.nav__dd>button'),function(x){
    x.addEventListener('click',function(){x.parentNode.classList.toggle('is-open')});
  });

  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // свечение за курсором на первом экране (плавно догоняет мышь)
  var hero=document.querySelector('.hero');
  if(hero && !reduce && window.matchMedia('(hover: hover)').matches){
    var tx=0,ty=0,cx=0,cy=0,raf=0;
    function loop(){cx+=(tx-cx)*.12;cy+=(ty-cy)*.12;
      hero.style.setProperty('--x',cx+'px');hero.style.setProperty('--y',cy+'px');
      raf=(Math.abs(tx-cx)>.5||Math.abs(ty-cy)>.5)?requestAnimationFrame(loop):0}
    hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();
      tx=e.clientX-r.left;ty=e.clientY-r.top;
      if(!hero.classList.contains('is-lit')){cx=tx;cy=ty;hero.classList.add('is-lit')}
      if(!raf)raf=requestAnimationFrame(loop)});
    hero.addEventListener('pointerleave',function(){hero.classList.remove('is-lit')});
  }


  // галереи объектов
  [].forEach.call(document.querySelectorAll('[data-gal]'),function(g){
    var track=g.querySelector('.gal__track'),prev=g.querySelector('.gal__nav--prev'),
        next=g.querySelector('.gal__nav--next'),cnt=g.querySelector('.gal__count b'),
        imgs=track.querySelectorAll('img');
    function step(){return track.clientWidth}
    function sync(){
      var i=Math.round(track.scrollLeft/step())+1;
      if(cnt) cnt.textContent=Math.min(i,imgs.length);
      prev.disabled=track.scrollLeft<4;
      next.disabled=track.scrollLeft>track.scrollWidth-track.clientWidth-4;
    }
    function slide(dir){
      var max=track.scrollWidth-track.clientWidth, from=track.scrollLeft;
      var to=Math.max(0,Math.min(max,from+dir*step()));
      if(to===from) return;
      track.scrollTo({left:to,behavior:reduce?'instant':'smooth'});
      setTimeout(function(){
        if(Math.abs(track.scrollLeft-from)<2) track.scrollTo({left:to,behavior:'instant'});
        sync();
      },80);
    }
    prev.addEventListener('click',function(){slide(-1)});
    next.addEventListener('click',function(){slide(1)});
    track.addEventListener('scroll',sync);
    sync();
  });

  // кнопка «Оставить заявку» в шапке: к форме на этой странице, если она есть
  var cta=document.querySelector('.hdr__cta');
  if(cta&&document.getElementById('zayavka')) cta.setAttribute('href','#zayavka');

  // плавное появление карточек внутренних страниц (только ниже первого экрана)
  [].forEach.call(document.querySelectorAll('.work,.steps--plain .step,.dcard,.ind,.post,.prj,.calc,.formsec .formgrid'),function(el){
    if(el.getBoundingClientRect().top>window.innerHeight) el.classList.add('rv');
  });

  // появление блоков при прокрутке
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    [].forEach.call(rv,function(el){io.observe(el)});
  } else [].forEach.call(rv,function(el){el.classList.add('is-in')});

  // счётчики в цифрах первого экрана
  if(!reduce)[].forEach.call(document.querySelectorAll('[data-count]'),function(el){
    var to=+el.dataset.count, t0=null; el.textContent='0';
    function tick(t){if(!t0)t0=t;var p=Math.min((t-t0)/1400,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(tick)}
    setTimeout(function(){requestAnimationFrame(tick)},500);
  });

  // подсветка карточки под курсором
  [].forEach.call(document.querySelectorAll('.card'),function(c){
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();
      c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });

  // форма заявки
  var f=document.querySelector('form[data-form]');
  if(!f) return;
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var note=f.querySelector('.form__note'), phone=f.querySelector('[name=phone]');
    var digits=phone.value.replace(/[^0-9]/g,'').length;
    if(!digits){note.className='form__note form__note--err';note.textContent='Оставьте телефон — иначе мы не сможем перезвонить.';phone.focus();return;}
    if(digits<10||digits>15){note.className='form__note form__note--err';note.textContent='Проверьте номер телефона — в нём должно быть 10–11 цифр.';phone.focus();return;}
    var agree=f.querySelector('[name=agree]');
    if(agree&&!agree.checked){note.className='form__note form__note--err';note.textContent='Отметьте согласие на обработку персональных данных — без него заявку принять не можем.';agree.focus();return;}
    var btn=f.querySelector('button');
    btn.disabled=true; note.className='form__note'; note.textContent='Отправляем...';
    var fail={often:'Слишком много заявок подряд. Подождите несколько минут или позвоните по телефону слева.'};
    fetch(f.getAttribute('action'),{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}})
      .then(function(r){return r.json().catch(function(){return {ok:false}})})
      .then(function(r){
        btn.disabled=false;
        if(r.ok){f.reset();note.className='form__note form__note--ok';note.textContent='Заявка отправлена. Перезвоним в рабочее время.';}
        else{note.className='form__note form__note--err';note.textContent=fail[r.error]||'Не отправилось. Позвоните по телефону слева.';}
      })
      .catch(function(){btn.disabled=false;note.className='form__note form__note--err';note.textContent='Не отправилось. Позвоните по телефону слева.';});
  });
})();
