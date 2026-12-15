// Render pre-built pages. No framework, runtime package, API key, or network is needed.
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {projects, categories, shelf} from '../projects.mjs';
const root=fileURLToPath(new URL('../docs/', import.meta.url));
const home='https://fofarup.github.io/engineering-portfolio/';
const user='https://github.com/fofarup';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=i=>String(i).padStart(2,'0');
const time=t=>pad(Math.floor(t/60))+':'+pad(t%60);
const url=p=>user+'/'+p.repo;
const img=(a,base='')=>base+'media/'+a+'.webp';
const icons={
  github:'<path fill="currentColor" stroke="none" d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.59.11.8-.25.8-.57v-2.2c-3.3.71-4-1.4-4-1.4-.53-1.37-1.3-1.73-1.3-1.73-1.07-.74.09-.72.09-.72 1.18.08 1.8 1.2 1.8 1.2 1.05 1.82 2.76 1.3 3.44.99.1-.78.41-1.3.76-1.6-2.62-.3-5.39-1.32-5.39-5.8 0-1.29.47-2.34 1.21-3.16-.12-.3-.52-1.5.12-3.1 0 0 .99-.31 3.24 1.2a11.35 11.35 0 0 1 5.9 0c2.25-1.51 3.23-1.2 3.23-1.2.65 1.6.25 2.8.12 3.1.76.82 1.22 1.87 1.22 3.16 0 4.49-2.77 5.49-5.4 5.78.42.37.8 1.08.8 2.19v3.29c0 .32.21.69.81.57A11.7 11.7 0 0 0 12 .6Z"/>',
  external:'<path d="M5.5 18.5l13-13M6 5.5h12.5V18"/>',
  moon:'<path d="M20.5 14.5A9 9 0 0 1 9.4 3.3a9 9 0 1 0 11.1 11.2Z"/><path d="m16 3 .5 2.6L19 6l-2.5.5L16 9l-.5-2.5L13 6l2.5-.4L16 3Z" fill="currentColor" stroke-width=".7"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  menu:'<path d="M3 7h18M3 16h18"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
  down:'<path d="M12 2.5v18M5 14l7 7 7-7"/>',up:'<path d="M12 21.5V3M5 10l7-7 7 7"/>',
  previous:'<path d="M21 12H3m7-7-7 7 7 7"/>',next:'<path d="M3 12h18m-7-7 7 7-7 7"/>',play:'<path d="M7 4.9a.65.65 0 0 1 1-.55l12 7.1a.65.65 0 0 1 0 1.1L8 19.65a.65.65 0 0 1-1-.55z" stroke="none" fill="currentColor"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',zoom:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M4 15v5h5"/>',
  grid:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
  prize:'<path d="M8 3h8l4 5-1 7-7 4-7-4-1-7zM8 17l-2 5 5-1m5-4 2 5-5-1"/><circle cx="12" cy="10.4" r="3.5"/>',
  bookmark:'<path d="M6 3.5h12V21l-6-4-6 4z"/>'
};
const icon=(id,size=20)=>`<svg class="icon ico-${id}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;
const ext=(link,text,cls='text-link')=>`<a class="${cls}" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(text)}${icon('external',15)}</a>`;
const github=(href,label='GitHub')=>`<a class="git" href="${href}" aria-label="${esc(label)}（新窗口）" rel="noopener noreferrer" target="_blank">${icon('github',20)}<span>${esc(label)}</span>${icon('external',14)}</a>`;
const topNav=[['home','首页'],['works','作品集'],['notes','调试手记'],['about','关于我']];
const movies=projects.filter(p=>p.movie);
const desc='钟新彪的工程作品集。从电路设计与嵌入式开发，到机器人运动控制、机器视觉和语音交互，收录实机视频、个人分工、源码和调试手记。';
function head(p) {
 const base=p?'../':'', title=p?p.title+' · 钟新彪':'钟新彪 · 嵌入式与机器人工程作品集';
 const link=p?home+'projects/'+p.slug+'.html':home;
 const intro=p?p.lead:desc;
 return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f8f6ee">
<title>${esc(title)}</title>
<meta name="description" content="${esc(intro)}">
<link rel="canonical" href="${link}">
<meta property="og:type" content="${p?'article':'website'}">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(intro)}">
<meta property="og:url" content="${link}">
<meta property="og:image" content="${p?home+'media/'+p.id+'-cover.webp':home+'art/share.jpg'}">
<link rel="icon" type="image/png" href="${base}art/favicon.png">
<link rel="preload" href="${base}fonts/brush.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}fonts/song.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js');try{if(localStorage.getItem('folio-theme')==='night')document.documentElement.dataset.theme='night'}catch{}</script>
<link rel="stylesheet" href="${base}style.css">
<script defer src="${base}site.js"></script>
</head>
<body class="${p?'inside':'index'}" id="home">
<a href="#content" class="skip">跳到正文</a>
<header class="site-header" id="header">
  <div class="wrap header-row">
    <a class="brand" href="${p?'../index.html':'#home'}" aria-label="钟新彪 · 工程作品集首页"><img src="${base}art/seal.png" alt="" width="40" height="40">工程作品集</a>
    <nav id="nav" class="nav" aria-label="主导航">${topNav.map(([id,t])=>`<a href="${p?'../index.html':''}#${id}" data-section="${id}"${id===(p?'works':'home')?' aria-current="location"':''}>${t}</a>`).join('')}</nav>
    <div class="tools">
      ${github(user)}
      <button class="icon-button theme js-only" aria-label="切换夜景" title="切换夜景" type="button">${icon('moon',21)}${icon('sun',22)}</button>
      <button class="icon-button menu js-only" aria-label="展开导航" aria-controls="nav" aria-expanded="false" type="button">${icon('menu',23)}${icon('close',23)}</button>
    </div>
  </div>
</header>`;
}
function foot(p) {
 const base=p?'../':'';
 return `<footer class="foot"><div class="wrap foot-in">
   <div><img loading="lazy" width="30" height="30" alt="" src="${base}art/seal.png"><span>钟新彪</span><i></i><span class="foot-en">ZHONG XINBIAO</span></div>
   <div><a href="https://github.com/fofarup/engineering-portfolio" target="_blank" rel="noopener noreferrer">网站源码 ${icon('external',14)}</a><a href="#home">回到顶部 ${icon('up',15)}</a></div>
 </div></footer>
 ${(!p||p.movie)?filmDialog(p):''}
 ${p?photoDialog():''}
</body>
</html>`;
}
function filmDialog(p){
 const base=p?'../':'', clips=p?[p]:movies;
 return `<dialog id="films" class="modal film-modal" aria-labelledby="film-heading">
  <div class="film-bar"><h2 id="film-heading">实机演示</h2>
    <button class="icon-button dismiss" type="button" aria-label="关闭视频" autofocus>${icon('close',25)}</button></div>
  ${clips.length>1?`<div class="choices" aria-label="选择实机演示">${clips.map((v,i)=>`<button type="button" aria-pressed="${i===0}" data-movie="${v.id}">${esc(v.movie.title)}<small>${v.movie.length}</small></button>`).join('')}</div>`:''}
  ${clips.map(c=>{
     const m=c.movie;
     return `<div id="film-${c.id}" class="clip" hidden>
      <video playsinline controls preload="none" aria-label="${esc(m.title)}实机视频" data-poster="${img(m.poster,base)}" data-src="${base}media/${m.file}-demo.mp4"></video>
      <div class="film-info"><p>${esc(m.label)} · ${m.length}</p><span>${m.original?ext(m.original,'原片下载'):''}${p?'':`<a class="text-link" href="projects/${c.slug}.html">项目详情 ${icon('next',16)}</a>`}</span></div>
      <div class="chapters" aria-label="跳转至演示片段">${m.chapters.map(([s,txt])=>`<button type="button" data-seek="${s}"><b>${time(s)}</b> ${esc(txt)}</button>`).join('')}</div>
      <p class="play-error" hidden>当前浏览器未能播放。<a href="${base}media/${m.file}-demo.mp4" download>下载网页播放版</a></p>
     </div>`}).join('')}
 </dialog>`;
}
function photoDialog(){
 return `<dialog id="photos" class="modal photo-modal" aria-label="项目图片浏览">
 <div class="photo-controls">
   <span class="photo-number"></span>
   <button class="icon-button dismiss" aria-label="关闭图片" autofocus>${icon('close',26)}</button>
 </div>
 <div class="photo-stage">
   <button class="icon-button prev" type="button" aria-label="上一张">${icon('previous',24)}</button>
   <img class="photo-large" alt="">
   <button class="icon-button next" type="button" aria-label="下一张">${icon('next',24)}</button>
 </div>
 <p class="photo-caption" aria-live="polite"></p></dialog>`;
}
function movieButton(p,base=''){
 const fallback=p||movies[0];
 return `<a class="watch" data-play="${fallback.id}" href="${base}media/${fallback.movie.file}-demo.mp4" aria-haspopup="dialog"><span>${icon('play',16)}</span>实机演示</a>`;
}
const heading=(label,en)=>`<div class="sectitle"><h2>${label}</h2><span lang="en">${en}</span></div>`;
function card(p,i){
 return `<article data-groups="${p.groups.join(' ')}" class="project" id="p-${p.id}">
    <a href="projects/${p.slug}.html" aria-labelledby="card-${p.id}" class="project-link">
      <div class="cover"><img src="${img(p.id+'-cover')}" width="1200" height="744" alt="" ${i>1?'loading="lazy"':''} decoding="async">
        <span class="cover-num">${pad(i+1)}</span>
      </div>
      <div class="card-info">
        <p class="kicker">${esc(p.kicker)}${p.award?`<span class="honor">${icon('prize',16)}${p.award}</span>`:''}</p>
        <h3 id="card-${p.id}">${esc(p.title)} ${icon('external',22)}</h3>
        <p class="summary">${esc(p.summary)}</p>
        <p class="tech">${p.stack.slice(0,3).map(t=>`<span>${esc(t)}</span>`).join('')}</p>
      </div>
    </a>
    ${p.movie?`<a class="watch-tile" data-play="${p.id}" href="media/${p.movie.file}-demo.mp4" aria-haspopup="dialog" aria-label="播放${esc(p.title)}演示，${p.movie.length}">${icon('play',13)}${p.movie.length}</a>`:''}
  </article>`;
}
function homePage(){
 return `${head()}
<main id="content">
<section class="hero" aria-labelledby="name">
 <div class="land" aria-hidden="true"></div>
 <div class="wrap hero-inner">
   <div class="identity">
     <p class="roman" lang="en">ZHONG XINBIAO</p>
     <h1 id="name">钟新彪<img src="art/name.png" width="31" height="58" alt=""></h1>
     <p class="specialties">嵌入式开发<i></i>机器人控制<i></i>智能交互</p>
     <p class="intro">从手焊<span class="optional">一排 </span>LED，到让六轴机械臂听懂<span class="keep">「握个手」。</span><br>我喜欢把写下的代码变成看得见的动作。</p>
     <div class="actions"><a href="#works" class="primary">浏览作品${icon('down',18)}</a>${movieButton()}</div>
   </div>
 </div>
</section>
<section class="works wrap" id="works" aria-label="作品集">
  <div class="sectionbar">${heading('作品集','Selected works')}
    <div class="filters js-only" role="group" aria-label="按领域筛选">${['全部',...categories].map((t,i)=>`<button type="button" data-filter="${i?t:'all'}" aria-pressed="${!i}">${t}${i?'':`<sup>${pad(projects.length)}</sup>`}</button>`).join('')}</div>
  </div>
  <div class="sr" id="filter-result" aria-live="polite"></div>
  <div class="project-grid">${projects.map(card).join('\n')}</div>
</section>
${notes()}
<section id="about" class="about wrap" aria-label="关于我">
  ${heading('关于我','About me')}
  <div class="about-body">
    <div class="self">
      <p class="about-focus">我是钟新彪，<br>来自沈阳航空航天大学测控技术与仪器专业。</p>
      <p>大一做智能窗时，我第一次把平板上的开关和实物连起来。后来，手里的任务从开一扇窗变成了调四个轮子、六个关节，再到让机器人听懂日常对话。</p>
      <p>我习惯从实物的反应往回查。机械臂没停准，就从末端坐标查到关节角，再查到电机反馈。手机没有显示结果，就对着串口和蓝牙记录，找到数据在哪一步没对上。</p>
      <div class="honors">${projects.filter(p=>p.award).map(p=>`<a href="projects/${p.slug}.html">${icon('prize',19)}<span>${esc(p.event)}</span><strong>${p.award}</strong></a>`).join('')}</div>
      ${github(user,'fofarup')}
    </div>
    <div class="shelf"><h3>实验与笔记</h3>
      ${shelf.map(([t,s,u])=>`<a href="${user}/${u}" target="_blank" rel="noopener noreferrer"><span>${esc(t)}<small>${esc(s)}</small></span>${icon('external',18)}</a>`).join('')}
    </div>
  </div>
</section>
</main>${foot()}`;
}

function notes(){
 return `<section class="notes" id="notes" aria-label="调试手记"><div class="wrap">
   <div class="sectionbar">${heading('调试手记','Lab notes')}</div>
   <div class="lab">
     <div class="lab-list js-only" role="group" aria-label="翻阅调试手记">
       ${['跨过 180°，该往哪边转？','识别对了，为什么还报错？','两路温度，何时交叉？'].map((q,i)=>`<button type="button" aria-pressed="${!i}" data-note="${i}"><span>${pad(i+1)}</span>${q}${icon('next',18)}</button>`).join('')}
     </div>
     <div class="examples">
       <article class="example" data-example="0">
         <div class="ex-intro"><b>搬运机器人 · 航向控制</b><a href="projects/logistics-robot.html">看项目 ${icon('next',16)}</a></div>
         <p>车头在 +179°，目标是 −179°。直接相减得到 −358°，实际只需转 +2°。把误差折回一圈内的最短方向，底盘就不会绕远。</p>
         <div class="yaw">
           <svg viewBox="0 0 210 186" class="dial" aria-label="固定起点为正 179 度，目标角度由滑块选择" role="img">
            <g transform="translate(105 91)" fill="none" stroke="currentColor">
             <circle r="69" opacity=".2"/><circle r="57" opacity=".22" stroke-dasharray="1 4"/>
             ${Array.from({length:36},(_,i)=>`<path transform="rotate(${i*10})" d="M0 -69v${i%9===0?10:4}" opacity=".54"/>`).join('')}
             <path d="M0 -11V11M-11 0H11" opacity=".35"/>
             <path id="yaw-arc" d="M.82 46.99A47 47 0 0 1 -.82 46.99" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/>
             <g transform="rotate(179)"><path d="M0 0V-56" stroke-width="2" stroke-dasharray="3 3"/><circle cy="-63" r="3" fill="currentColor"/></g>
             <path id="yaw-hand" d="M0 0V-55m-4 7 4-9 4 9" stroke="var(--red)" stroke-width="2.5" transform="rotate(-179)"/>
             <circle r="4.5" fill="var(--paper)"/>
            </g>
            <g font-size="11" fill="currentColor" text-anchor="middle"><text x="105" y="13">0°</text><text x="105" y="177">±180°</text><text x="17" y="95">−90°</text><text x="191" y="95">+90°</text></g>
           </svg>
           <div class="ex-values">
             <label for="angle">目标航向 <output id="target" for="angle">−179°</output></label>
             <input class="js-only" id="angle" type="range" min="-180" max="180" value="-179">
             <p>直接相减 <span id="raw">−358°</span></p><p>最短转角 <strong id="wrapped">+2°</strong></p>
           </div>
         </div>
       </article>
       <article class="example" data-example="1">
         <div class="ex-intro"><b>FoodCam · 标签解析</b><a href="projects/foodcam.html">看项目 ${icon('next',16)}</a></div>
         <p>串口里返回了正确答案，手机却只显示错误。把同一种食物的几种写法统一成一个标签，就能让固件和手机读懂同一条回复。</p>
         <div class="sample-buttons js-only" role="group" aria-label="选择示例回复">
           ${['rice (大米饭)','饼','unknown','rice (饼)'].map((v,i)=>`<button data-food="${i}" aria-pressed="${!i}" type="button">${v}</button>`).join('')}
         </div>
         <div class="parse" aria-live="polite"><p>模型回复<strong id="reply">rice (大米饭)</strong></p>${icon('next',16)}<p>固件校验<strong id="label">OK:rice</strong></p>${icon('next',16)}<p>手机显示<strong id="screen">大米饭</strong></p></div>
         <small>基于固件解析规则的示例，不调用在线模型。</small>
       </article>
       <article class="example" data-example="2">
         <div class="ex-intro"><b>双路温度 · 串口数据</b><a href="projects/temperature.html">看项目 ${icon('next',16)}</a></div>
         <p>把两列数据叠在一起，能看见第一路持续升温，第二路趋缓后回落。到第 16 组，第一路刚好比第二路高 0.1 °C。</p>
         ${temperatures()}
       </article>
     </div>
   </div>
 </div></section>`;
}
function temperatures(){
 const series=[[26.1,26.1,26.1,26.2,26.4,26.6,26.8,26.9,27.1,27.2,27.4,27.6,27.7,28,28.5,29,29.3,29.4,29.5,29.5],[26.5,26.6,26.9,27.1,27.4,27.6,27.8,27.9,28.1,28.2,28.3,28.5,28.6,28.8,28.9,28.9,28.8,28.7,28.6,28.5]];
 return `<div class="chart" data-values="${JSON.stringify(series)}">
 <svg viewBox="0 0 514 124" role="img" aria-label="二十组历史串口记录，第一路在第十六个样本超过第二路">
  ${[0,1,2,3,4].map(i=>`<text x="0" y="${14+i*25}" fill="currentColor" font-size="12">${30-i}°</text><path d="M33 ${10+i*25}h465" stroke="currentColor" opacity=".18"/>`).join('')}
  <path id="mark" d="M0 10v100" transform="translate(393 0)" stroke="currentColor" opacity=".7" stroke-dasharray="3 2"/>
  ${series.map((row,j)=>`<polyline points="${row.map((v,i)=>[33+24*i,10+(30-v)*25].join(',')).join(' ')}" stroke="${j===0?'var(--red)':'var(--jade)'}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle id="dot-${j}" cx="393" cy="${10+(30-row[15])*25}" r="4" fill="${j===0?'var(--red)':'var(--jade)'}" stroke="var(--paper)"/>`).join('')}
 </svg><input id="sample" class="js-only" type="range" min="1" max="20" value="16" aria-label="选择历史采样序号">
 <div class="legend"><label for="sample">第 <output id="sample-number">16</output> 组</label><span>第一路 <b id="temp-0">29.0</b> °C</span><span>第二路 <b id="temp-1">28.9</b> °C</span></div>
 </div>`;
}
function arena(){
 const tests=[
  ['开始执行任务','出发区 → 交互区','本地解析为启动任务，由 ROS 2 调度导航程序前往交互区。','start','i1'],
  ['现在几点了','交互区 · 报时','把口语归为报时任务，交给基础交互模块读取并播报时间。','i1'],
  ['灰右手跟大家打个招呼','交互区 · 挥右手','本地先把「灰右手」还原为「挥右手」，再将动作名称发给基础交互模块。','i2'],
  ['我有点口渴了，想喝点水','作业区 · 一次性纸杯','从语句中提取「口渴」需求，先回复队员，再分发获取纸杯的任务。','work','cup']
 ];
 const nodes=[['start',-1.5,-1.5,'出发区'],['i1',0,1.7,'交互区 I'],['i2',0,1.0,'交互区 II'],['work',1,-1.5,'作业区'],['cup',1.5,-1.4,'纸杯']];
 return `<section class="arena" aria-label="比赛任务示例">
  <div class="small-label">交互示意</div><h2>从一句话到一个赛场任务</h2>
  <p>选一句当时用来测试的指令，看看它对应哪项任务。</p>
  <div class="arena-grid">
    <svg viewBox="0 0 486 422" role="img" aria-label="根据比赛场景配置重绘的仿真点位示意">
      <defs><pattern id="lines" width="21" height="21" patternUnits="userSpaceOnUse"><path d="M21 0H0V21" stroke="currentColor" opacity=".18" fill="none"/></pattern></defs>
      <rect x="21" y="21" width="444" height="377" fill="url(#lines)" stroke="currentColor" stroke-opacity=".33"/>
      <rect x="65" y="293" width="84" height="84" fill="currentColor" opacity=".065"/>
      <rect x="188" y="37" width="107" height="145" rx="46" fill="none" stroke="currentColor" stroke-opacity=".42" stroke-dasharray="5,6"/>
      <rect x="305" y="288" width="143" height="88" fill="currentColor" opacity=".07"/>
      ${nodes.map(([id,x,y,label],i)=>`<g data-point="${id}" transform="translate(${242+x*90},${200-y*90})" class="${i<2?'lit':''}"><circle r="19" fill="currentColor" opacity=".13"/><circle r="6" fill="currentColor"/><text x="${i===1||i===2?'30':'0'}" y="${i===1||i===2?'6':i===4?'-25':'32'}" text-anchor="${i===1||i===2?'start':'middle'}" fill="currentColor" font-size="16">${label}</text></g>`).join('')}
      <text x="36" y="49" fill="currentColor" font-size="12" letter-spacing="2">X2 / MuJoCo</text>
    </svg>
    <div class="tasks">
      ${tests.map(([q,title,answer,...zones],i)=>`<button type="button" data-zones="${zones.join(' ')}" aria-pressed="${i===0}">“${q}”<span>${title} · ${answer}</span></button>`).join('')}
    </div>
  </div>
  <p class="aside">依据 ${ext('https://github.com/fofarup/Raicon_code/blob/244f3328a6a83ad0592eb36e1e209ecdf6feebd6/src/x2_competition_bringup/config/competition_waypoints.yaml','Raicon_code 的仿真坐标')} 重绘。这里演示任务分发逻辑，未连接机器人，不代表真机轨迹。</p>
 </section>`;
}
function detail(p,i){
 const next=projects[(i+1)%projects.length], base='../', origin=url(p);
 const cover=img(p.id+'-cover',base);
 return `${head(p)}
 <main id="content" class="wrap detail">
  <div class="path"><a href="../index.html#p-${p.id}">${icon('previous',18)}返回作品集</a><span>${pad(i+1)} / ${pad(projects.length)}</span></div>
  <section class="case-hero" aria-labelledby="case-title">
    <div>
      <div class="small-label">${esc(p.kicker)}</div>
      <h1 id="case-title">${esc(p.title)}</h1>
      <p class="role">${p.id==='lock'?'我':'我负责'}${esc(p.role)}</p>
      <p class="lead">${esc(p.lead)}</p>
      <p class="tech">${p.stack.map(s=>`<span>${esc(s)}</span>`).join('')}</p>
      <div class="actions">${ext(p.id==='raicom'?'https://github.com/fofarup/Raicon_code':origin,p.id==='raicom'?'比赛项目原页':'项目仓库','primary')}${p.movie?movieButton(p,base):''}</div>
    </div>
    <img class="case-cover" src="${cover}" width="1200" height="744" alt="${esc(p.title)}封面">
  </section>
  ${p.award?`<p class="team-result">${icon('prize',22)} <span>${p.event}</span><strong>团队获${p.award}</strong></p>`:''}
  <div class="flow" aria-label="系统流程">${p.flow.map((it,i)=>`${i?icon('next',22):''}<span>${esc(it)}</span>`).join('')}</div>
  <div class="case-story">
    <div class="story">
      <h2>我的工作</h2>
      ${p.blocks.map(([t,d],n)=>`<div class="contribution"><h3><span>${pad(n+1)}</span>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}
    </div>
    <aside class="margin-note"><div class="small-label">${icon('bookmark',16)}项目手记</div><p>${esc(p.field)}</p></aside>
  </div>
  ${p.id==='raicom'?arena():''}
  <section class="archive">
   ${heading('项目留影','Gallery')}
   <div class="gallery ${p.gallery.length===1?'single':''}">${p.gallery.map(([src,alt],n)=>`<figure>
    <a data-photo="${n}" href="${img(src,base)}" aria-label="放大查看${esc(alt)}"><img src="${img(src,base)}" loading="lazy" alt="${esc(alt)}">${icon('zoom',18)}</a>
    <figcaption>${esc(alt)}</figcaption></figure>`).join('')}</div>
  </section>
  <section class="proof"><h2>项目资料</h2><p>${esc(p.evidence)}</p>
    <div class="link-list">${ext(origin,p.id==='raicom'?'早期资料归档':'GitHub 仓库')}${p.links.map(([t,link])=>ext(link.startsWith('https://')?link:origin+'/'+link,t)).join('')}</div>
  </section>
  <div class="case-bottom"><a href="../index.html#works">${icon('grid',16)}全部作品</a><a href="${next.slug}.html"><small>下一件作品</small>${esc(next.title)} ${icon('next',23)}</a></div>
 </main>${foot(p)}`;
}
const pageText=html=>html.replace(/[ \t]+$/gm,'').trimEnd()+'\n';
const used=new Set();
function assert(ok,msg){if(!ok)throw new Error(msg)}
mkdirSync(resolve(root,'projects'),{recursive:true});
for(const [i,p] of projects.entries()){
 for(const id of [p.id,p.slug]){
  assert(/^[a-z0-9-]+$/.test(id)&&!used.has(id), 'Invalid or duplicate project id '+id);
 }
 used.add(p.id);used.add(p.slug);
 assert(p.groups.every(g=>categories.includes(g)),p.title+' category unknown');
 for(const src of [p.id+'-cover',...p.gallery.map(g=>g[0]),...(p.movie?[p.movie.poster]:[])]){
  assert(existsSync(resolve(root,img(src))),'Missing image '+src);
 }
 if(p.movie) assert(existsSync(resolve(root,'media/'+p.movie.file+'-demo.mp4')),'Missing video '+p.title);
 writeFileSync(resolve(root,'projects',p.slug+'.html'),pageText(detail(p,i)));
}
writeFileSync(resolve(root,'index.html'),pageText(homePage()));
writeFileSync(resolve(root,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['',...projects.map(p=>'projects/'+p.slug+'.html')].map(path=>`\n  <url><loc>${home}${path}</loc></url>`).join('')}\n</urlset>\n`);
writeFileSync(resolve(root,'.nojekyll'),'');
console.log('Built home, '+projects.length+' case studies, '+movies.length+' video players and sitemap.');
