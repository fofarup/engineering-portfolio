(() => {
  "use strict";
  const $ = (s, el=document) => el.querySelector(s);
  const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
  const root = document.documentElement;
  const pressed = (buttons, selected) => buttons.forEach(b => b.setAttribute('aria-pressed', String(b === selected)));
  const current = (links, selected) => links.forEach(a => {
    if(a===selected) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });

  const theme = $('.theme');
  function describeTheme() {
    const night = root.dataset.theme==='night';
    theme.title = night?'切换日景':'切换夜景';
    theme.setAttribute('aria-label',theme.title);
    $('meta[name="theme-color"]').content=night?'#112527':'#f8f6ee';
  }
  describeTheme();
  theme.addEventListener('click',()=>{
    root.dataset.theme=root.dataset.theme==='night'?'day':'night';
    try{localStorage.setItem('folio-theme',root.dataset.theme)}catch{}
    describeTheme();
  });

  const menu = $('.menu'), header = $('#header'), isIndex = document.body.classList.contains('index');
  const links = $$('[data-section]');
  function setMenu(open){
    root.classList.toggle('menu-open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'收起导航':'展开导航');
  }
  menu.onclick=()=>setMenu(!root.classList.contains('menu-open'));
  document.addEventListener('click',e=>{
    if(!header.contains(e.target)||e.target.closest('a'))setMenu(false);
  });
  document.addEventListener('focusin',e=>{if(!header.contains(e.target))setMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && root.classList.contains('menu-open')){setMenu(false);menu.focus()}
  });
  let active='', pending=false;
  function sync(){
    pending=false;
    header.classList.toggle('solid',window.scrollY>20);
    if(!isIndex)return;
    const cut=header.offsetHeight+Math.min(185,window.innerHeight*.2);
    const next = (Math.ceil(window.scrollY+window.innerHeight)>=root.scrollHeight-3)?links.at(-1)
     :links.filter(a=>document.getElementById(a.dataset.section).getBoundingClientRect().top<=cut).at(-1)||links[0];
    if(next !== active){current(links,next);active=next}
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(sync)}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('resize',()=>{
    if(window.innerWidth>760)setMenu(false);
    schedule();
  });
  sync();

  const filters=$$('[data-filter]'), projects=$$('.project');
  function filterBy(b,store=true){
    if(!b)return;
    const group=b.dataset.filter;
    pressed(filters,b);
    let total=0;
    projects.forEach(card=>{
      const visible=group==='all'||card.dataset.groups.split(' ').includes(group);
      card.hidden=!visible;
      if(visible)total++;
    });
    const grid=$('.project-grid');
    grid.classList.toggle('filtered',group!=='all');
    grid.classList.toggle('pair',total===2||total===4);
    $('#filter-result').textContent='当前显示'+total+'个项目';
    if(store) {
      try{history.replaceState({...history.state,group},'')}catch{}
    }
    schedule();
  }
  if(isIndex){
    filters.forEach(b=>b.onclick=()=>filterBy(b));
    const restore=()=>filterBy(filters.find(b=>b.dataset.filter===history.state?.group)||filters[0],false);
    if(!location.hash.startsWith('#p-'))restore();
    addEventListener('popstate',restore);
    addEventListener('hashchange',()=>{
      if(!location.hash.startsWith('#p-'))return;
      const target=document.getElementById(location.hash.slice(1));
      if(target?.hidden){filterBy(filters[0]);target.scrollIntoView()}
    });
    const notes=$$('[data-note]'),examples=$$('[data-example]');
    const selectNote=b=>{
      pressed(notes,b);
      examples.forEach(el=>el.hidden=el.dataset.example!==b.dataset.note);
    };
    notes.forEach(b=>b.onclick=()=>selectNote(b));
    selectNote(notes[0]);
    const angle=$('#angle');
    function yaw(){
      const target=Number(angle.value);
      const raw=target-179;
      const step=((raw+540)%360)-180;
      const label=x=>(x>0?'+':x<0?'−':'')+Math.abs(x)+'°';
      $('#target').textContent=label(target);
      $('#raw').textContent=label(raw);
      $('#wrapped').textContent=label(step);
      const coord=deg=>[Math.sin(deg*Math.PI/180)*47,-Math.cos(deg*Math.PI/180)*47].join(' ');
      $('#yaw-hand').setAttribute('transform','rotate('+target+')');
      $('#yaw-arc').setAttribute('d',step===0?'M0 0':'M'+coord(179)+'A47 47 0 0 '+(step<0?'0':'1')+' '+coord(target));
    }
    angle.oninput=yaw;yaw();
    const foodButtons=$$('[data-food]');
    const samples=[['OK:rice','大米饭'],['OK:flatbread','饼'],['OK:unknown','无法确定'],['校验失败','响应错误']];
    foodButtons.forEach(b=>b.onclick=()=>{
      pressed(foodButtons,b);
      $('#reply').textContent=b.textContent;
      [$('#label').textContent,$('#screen').textContent]=samples[Number(b.dataset.food)];
    });
    const series=JSON.parse($('.chart').dataset.values);
    const input=$('#sample');
    function sample(){
      const index=Number(input.value)-1,x=33+24*index;
      $('#mark').setAttribute('transform','translate('+x+' 0)');
      $('#sample-number').textContent=index+1;
      series.forEach((data,i)=>{
        const v=data[index],circle=$('#dot-'+i);
        circle.setAttribute('cx',x);
        circle.setAttribute('cy',10+(30-v)*25);
        $('#temp-'+i).textContent=v.toFixed(1);
      });
    }
    input.oninput=sample;sample();
  }

  const tasks=$$('[data-zones]');
  tasks.forEach(b=>b.onclick=()=>{
    pressed(tasks,b);
    const active=b.dataset.zones.split(' ');
    $$('[data-point]').forEach(g=>g.classList.toggle('lit',active.includes(g.dataset.point)));
  });
  // Real anchors stay usable when dialog support or JavaScript is absent.
  if(!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;
  const films=$('#films');
  const redirectClick=e=>e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button>0;
  function setupModal(modal){
    $('.dismiss',modal).onclick=()=>modal.close();
    modal.addEventListener('click',e=>{
      const r=modal.getBoundingClientRect();
      if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
    });
  }
  if(films){
    setupModal(films);
    const choices=$$('[data-movie]',films);
    const clips=$$('.clip',films);
    function choose(id){
      const active=$('#film-'+id);
      pressed(choices,choices.find(b=>b.dataset.movie===id));
      clips.forEach(c=>{
        const stop=c!==active;
        if(stop)$('video',c).pause();
        c.hidden=stop;
      });
      if(!films.open)films.showModal();
      const video=$('video',active);
      if(!video.hasAttribute('src')){
        video.poster=video.dataset.poster;
        video.src=video.dataset.src;
      }
      video.play().catch(()=>{ /* native controls are always available */ });
    }
    $$('[data-play]').forEach(a=>a.onclick=e=>{
      if(redirectClick(e))return;
      e.preventDefault();choose(a.dataset.play);
    });
    choices.forEach(b=>b.onclick=()=>choose(b.dataset.movie));
    clips.forEach(clip=>{
      const player=$('video',clip);
      const chapters=$$('[data-seek]',clip);
      chapters.forEach(b=>b.onclick=()=>{
        player.currentTime=Number(b.dataset.seek);
        player.play().catch(()=>{});
      });
      player.addEventListener('error',()=>$('.play-error',clip).hidden=false);
      player.ontimeupdate=()=>{
        const cur=chapters.filter(b=>Number(b.dataset.seek)<=player.currentTime).at(-1);
        current(chapters,cur);
      };
    });
    films.onclose=()=>clips.forEach(c=>{
      const v=$('video',c);v.pause();
      if(v.readyState)v.currentTime=0;
    });
  }
  const photos=$('#photos');
  if(photos){
    setupModal(photos);
    const thumbs=$$('[data-photo]');
    const large=$('.photo-large',photos);
    const prev=$('.prev',photos),next=$('.next',photos);
    let index=0;
    function show(n){
      index=(n+thumbs.length)%thumbs.length;
      const a=thumbs[index];
      large.alt=$('img',a).alt;
      large.src=a.getAttribute('href');
      $('.photo-caption',photos).textContent=large.alt;
      $('.photo-number',photos).textContent=String(index+1).padStart(2,'0')+' / '+String(thumbs.length).padStart(2,'0');
      if(!photos.open)photos.showModal();
    }
    if(thumbs.length<=1){prev.disabled=true;next.disabled=true}
    thumbs.forEach((a,i)=>a.onclick=e=>{
      if(redirectClick(e))return;
      e.preventDefault();show(i);
    });
    prev.onclick=()=>show(index-1);
    next.onclick=()=>show(index+1);
    photos.onkeydown=e=>{
      if(e.key==='ArrowLeft')show(index-1);
      if(e.key==='ArrowRight')show(index+1);
    };
    let point;
    large.addEventListener('touchstart',e=>point=e.touches.length===1?e.touches[0]:null,{passive:true});
    large.addEventListener('touchend',e=>{
      if(!point||e.touches.length)return;
      const t=e.changedTouches[0], dx=t.clientX-point.clientX,dy=t.clientY-point.clientY;
      if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)show(index+(dx>0?-1:1));
      point=null;
    },{passive:true});
  }
})();
