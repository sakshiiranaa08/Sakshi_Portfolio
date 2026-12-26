(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app'), inClaude=!!window.claude;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let timers=[], cleanup=[];
const later=(f,ms)=>timers.push(setTimeout(f,still?0:ms));
const byId=id=>PROJECTS.find(p=>p.id===id);
const ENV='<svg viewBox="0 0 24 18" fill="none" stroke="#fff" stroke-width="2"><rect x="1" y="1" width="22" height="16" rx="2"/><path d="M2 3l10 8 10-8"/></svg>';
const ext=(u,inner,cls='',label='')=>`<a class="${cls}" href="${u}" target="_blank" rel="noopener"${label?` aria-label="${label}" title="${label}"`:''}>${inner}</a>`;
const social=()=>`<div class="social">${ext(PROFILE.github,'Git','ico','GitHub')}${ext(PROFILE.linkedin,'in','ico','LinkedIn')}${ext(PROFILE.tableau,'<img src="assets/logo_tab.png" alt="">','ico','Tableau Public')}<a class="ico" href="#contact" aria-label="Email">${ENV}</a></div>`;
const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3200)};

/* ---------- sound (off until the visitor turns it on) ---------- */
let ac=null,soundOn=true,musicOn=false,padTimer;
function audio(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=ac||new C();if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}
function note(f,d,g,at){const t=ac.currentTime+at,o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+Math.min(.05,d/4));v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d)}
function tone(f,d=.8,g=.06,at=0){if(soundOn&&ac)note(f,d,g,at)}
function chime(kind){if(!soundOn||!audio())return;
 const k={explore:[[523,659,784,1047],.09,1.4,.11],door:[[392,587,784],.12,1.5,.12],visual:[[784,1175],.07,.9,.11]}[kind];
 k[0].forEach((f,i)=>note(f,k[2],k[3],i*k[1]))}
function pad(){const c=[[110,164.8,220,277.2],[87.3,130.8,174.6,220],[130.8,196,261.6,329.6],[98,146.8,196,246.9]];let k=0;const play=()=>c[k++%4].forEach(f=>{const t=ac.currentTime,o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.018,t+3);v.gain.linearRampToValueAtTime(0,t+8.5);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+9);o.musicNode=1;live.push(o)});play();padTimer=setInterval(play,7000)}
let live=[];
$('#sound').onclick=e=>{const b=e.currentTarget;soundOn=!soundOn;b.textContent=soundOn?'🔊':'🔇';b.setAttribute('aria-pressed',soundOn);b.title=soundOn?'Mute click sounds':'Turn click sounds on';if(soundOn)chime('visual')};
$('#music').onclick=e=>{const b=e.currentTarget;if(!audio())return;musicOn=!musicOn;b.setAttribute('aria-pressed',musicOn);b.title=musicOn?'Stop background music':'Play background music';if(musicOn)pad();else{clearInterval(padTimer);live.forEach(o=>{try{o.stop()}catch{}});live=[]}};
/* a chime for Explore, the doors and every visual */
document.addEventListener('click',e=>{const t=e.target;
 if(t.closest('a.pill[href="#projects"]'))chime('explore');
 else if(t.closest('a.door,#pad,a.orb'))chime('door');
 else if(t.closest('.slide,[data-view],.shot,.arrow,.dot,#boxbody img,#doc .out img'))chime('visual');
},true);

/* ---------- resume ---------- */
const dl=window.claude?.use?window.claude.use('downloads'):null;
let pdfBlob=null;
if(inClaude)fetch(PROFILE.resume).then(r=>r.ok?r.blob():null).then(b=>pdfBlob=b).catch(()=>{});
async function resume(){
 if(!inClaude){const a=document.createElement('a');a.href=PROFILE.resume;a.download='Sakshi_Rana_Resume.pdf';document.body.append(a);a.click();a.remove();return toast('Resume download started')}
 try{const d=await dl;if(!d){viewResume();return toast('Downloads are not available in this view, so the resume is shown here')}
  const blob=pdfBlob||await (await fetch(PROFILE.resume)).blob();
  await d.save({filename:'Sakshi_Rana_Resume.pdf',data:blob});toast('Resume saved')}
 catch(e){if(e&&e.code==='declined')return;viewResume();toast('Could not save the file here, so the resume is shown instead')}
}
function viewResume(){openBox('Resume of Sakshi Rana','<img src="assets/resume-1.png" alt="Resume of Sakshi Rana">','<button class="pill small main" data-resume>Download PDF</button>')}

/* ---------- lightbox ---------- */
let lastFocus;
function openBox(title,body,actions=''){const b=$('#box');if(b.hidden)lastFocus=document.activeElement;b.innerHTML=`<div class="top"><strong>${title}</strong>${actions}<button class="pill small" data-close>Close ✕</button></div><div id="boxbody">${body}</div>`;b.hidden=false;document.body.style.overflow='hidden';$('[data-close]',b).focus()}
function closeBox(){$('#box').hidden=true;$('#box').innerHTML='';document.body.style.overflow='';lastFocus?.focus?.()}
function view(id,live=false){const p=byId(id),tab=p.door==='tableau';
 const actions=(tab&&!inClaude?`<button class="pill small" data-view="${id}" ${live?'':'data-live="1"'}>${live?'Show screenshot':'Interactive view'}</button>`:'')+ext(p.link,p.linkLabel+' ↗','pill small main');
 openBox(p.title,live?`<iframe title="${p.title} on Tableau Public" src="${p.link.replace('/app/profile/s.r2929/viz/','/views/')}?:showVizHome=no&:embed=true" allowfullscreen></iframe>`:`<img src="${p.image}" alt="${p.title} dashboard. Select to zoom.">`,actions)}

document.addEventListener('click',e=>{
 const t=e.target;
 if(t.closest('[data-resume]'))return resume();
 if(t.closest('[data-viewresume]'))return viewResume();
 if(t.closest('[data-close]'))return closeBox();
 const v=t.closest('[data-view]');if(v)return view(v.dataset.view,!!v.dataset.live);
 if(t.matches('#doc .out img'))return openBox('Notebook chart',`<img src="${t.src}" alt="Chart from the notebook" style="width:min(1100px,100%)">`);
 if(t.matches('#boxbody img'))return t.classList.toggle('big');
 if(t.closest('#menu')){const o=$('#nav').classList.toggle('show');return $('#menu').setAttribute('aria-expanded',o)}
 if(t.closest('[data-copy]')){const done=()=>toast('Email address copied');return navigator.clipboard?.writeText(PROFILE.email).then(done,select)??select()}
 const a=t.closest('a[href^="#"]');if(a){$('#nav').classList.remove('show');if(a.getAttribute('href')===location.hash){e.preventDefault();route()}}
});
function select(){const r=document.createRange();r.selectNodeContents($('#mail'));getSelection().removeAllRanges();getSelection().addRange(r);toast('Address selected. Copy it from the menu.')}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#box').hidden)closeBox()});

/* ---------- views ---------- */
const skillTo={Excel:'#excel',SQL:'#skills',Python:'#python','Power BI':'#skills',Tableau:'#tableau'};
const V={};
V.home=()=>{
 app.innerHTML=`<section class="view home"><div>
 <div class="eyebrow">The Data Universe</div>
 <h1><span class="l">Hello, I'm</span><span class="grad">Sakshi Rana</span></h1>
 <div class="role">Data Analyst | Turning Data Into Meaningful Insights.</div>
 <p>My work involves exploring datasets, identifying patterns, creating dashboards and communicating meaningful business insights.</p>
 <div class="row"><a class="pill main" href="#projects">Explore My Projects →</a><a class="pill" href="#about">About Me</a><button class="pill" data-resume>Download Resume ↓</button></div>
 ${social()}</div>
 <div class="hero"><div class="r r1"></div><div class="r r2"></div><div class="photo"><img src="assets/sakshi.jpg" alt="Sakshi Rana"></div>
 ${Object.keys(skillTo).map(n=>`<a class="orb" href="${skillTo[n]}">${n}</a>`).join('')}</div></section>
 <svg class="waves" viewBox="0 0 1200 220" preserveAspectRatio="none">${[0,1,2,3,4].map(i=>`<path fill="none" stroke="${i%2?'#a675ff':'#6f7dff'}" stroke-opacity="${.5-i*.07}"/>`).join('')}</svg>`;
 const orbs=$$('.orb'),waves=$$('.waves path');let id,hold=false;
 $('.hero').onpointerover=e=>hold=!!e.target.closest('.orb');$('.hero').onpointerout=()=>hold=false;
 let a=0,last=performance.now();
 const step=now=>{const dt=(now-last)/1000;last=now;if(!hold&&!still)a+=dt*.28;
  orbs.forEach((o,i)=>{const n=a-1.9+i*Math.PI*2/orbs.length;o.style.left=50+Math.cos(n)*40+'%';o.style.top=50+Math.sin(n)*42+'%'});
  waves.forEach((w,i)=>{let d='';for(let x=0;x<=1200;x+=40)d+=(x?'L':'M')+x+' '+(130+i*14+Math.sin(x/170+(still?0:now/1100)+i*.5)*(32-i*3)-x*.04);w.setAttribute('d',d)});
  id=requestAnimationFrame(step)};
 step(last);cleanup.push(()=>cancelAnimationFrame(id));
};
const doorArt={
 excel:['linear-gradient(#e89a3c,#7a3fa0,#35e59a)','radial-gradient(circle,#1f6b4d,#0a1c1a 75%)','<div class="glassd" style="left:16px"></div><div class="glassd" style="right:16px"></div><div class="seam"></div><div class="padi"></div>'],
 tableau:['linear-gradient(#b9a8ff,#5a46e0,#1a6cff)','radial-gradient(circle,#8fd0ff,#4b3bd0 30%,#160f4a 70%)',[230,175,120,70].map((s,i)=>`<div class="ringm" style="width:${s}px;height:${s}px;animation-duration:${6+i*3}s;${i%2?'border-style:dashed;animation-direction:reverse':''}"></div>`).join('')],
 python:['linear-gradient(#4f7bff,#24348a,#6c3ad0)','linear-gradient(#101a46,#070b22)','<div class="wheel"><i></i><i></i><i></i></div>']};
V.projects=()=>{app.innerHTML=`<section class="view center"><h2>“Every dataset has a story.<br><span class="grad">Which one would you like to explore?</span>”</h2>
 <div class="doors">${DOORS.map(d=>{const a=doorArt[d.id];return `<a class="door" href="#${d.id}" style="--fr:${a[0]};--bgd:${a[1]}"><span class="tile"><img src="${d.logo}" alt=""></span><div class="frame"><div class="in">${a[2]}</div></div><h3>${d.name}</h3><small>${d.label}</small></a>`}).join('')}</div></section>`};

const side=(logo,name)=>`<div class="side"><div class="tile"><img src="${logo}" alt=""></div><div>${name}</div></div>`;
V.excel=()=>{
 app.innerHTML=`<section class="view"><div class="scene">${side('assets/logo_xl.png','Microsoft Excel')}
 <div class="xdoor"><div class="cells">${[[45,'#1e6e46'],[70,'#ff8c28'],[55,'#1e6e46'],[90,'#ff8c28'],[65,'#1e6e46'],[80,'#ff8c28']].map(c=>`<span style="--h:${c[0]}%;--c:${c[1]}"></span>`).join('')}</div>
 <div class="pane l"></div><div class="pane r"></div><button id="pad" aria-label="Touch to open the door"></button><div class="status">TOUCH TO ENTER</div></div>
 <button class="pill small skip">Skip ›</button></div></section>`;
 let opened=false;
 const open=()=>{if(opened)return;opened=true;[988,1480].forEach((f,i)=>tone(f,.8,.08,i*.15));$('.status').textContent='ACCESS GRANTED';
  later(()=>{$('.xdoor').classList.add('open');$('.cells').classList.add('on');[523,659,784,1047].forEach((f,i)=>tone(f,.9,.05,.8+i*.12))},450);
  later(()=>$('.cells').classList.add('grow'),1600);later(()=>stage('excel'),3300)};
 $('#pad').onclick=open;$('.skip').onclick=()=>stage('excel');later(open,2600);
};
V.tableau=()=>{
 app.innerHTML=`<section class="view"><div class="scene">${side('assets/logo_tab.png','Tableau')}<div class="portal"><b style="inset:0"></b><b></b><b style="inset:18%"></b><div class="core"></div></div><button class="pill small skip">Skip ›</button></div></section>`;
 [440,554,659,880].forEach((f,i)=>tone(f,1,.05,.4+i*.22));$('.skip').onclick=()=>stage('tableau');later(()=>stage('tableau'),2900);
};
V.python=()=>{
 app.innerHTML=`<section class="view"><div class="scene">${side('assets/logo_py.png','Python')}<div class="vault"><div class="wheel"><i></i><i></i><i></i></div><div class="led"></div></div><div class="lock">UNLOCKING…</div><button class="pill small skip">Skip ›</button></div></section>`;
 for(let i=0;i<12;i++)tone(900+i*40,.12,.025,i*.12);
 later(()=>{$('.vault').classList.add('ok');$('.lock').textContent='ACCESS GRANTED';tone(880,.6,.08);tone(1320,1.2,.08,.15)},1900);
 $('.skip').onclick=notebook;later(notebook,2900);
};

function stage(door){
 timers.forEach(clearTimeout);timers=[];tone(784,1.6,.06);
 const d=DOORS.find(x=>x.id===door),list=PROJECTS.filter(p=>p.door===door),n=list.length;
 app.innerHTML=`<section class="view center stageview"><h2>${d.name}</h2>
 <div class="stage">${['#38d5ff44','#c9a8ff33','#ff9a3c33'].map((c,i)=>`<div class="beam" style="--b:${c};left:${i*35}%;animation-delay:${-i*2}s"></div>`).join('')}
 ${list.map((p,i)=>`<div class="slide" data-i="${i}"><img src="${p.image}" alt="${p.title} dashboard"></div>`).join('')}</div>
 <div class="cap" aria-live="polite"></div>
 <div class="row mid controls">${n>1?`<div class="row mid"><button class="arrow" id="prev" aria-label="Previous dashboard">‹</button>${list.map((p,i)=>`<button class="dot" data-i="${i}" aria-label="Show ${p.title}"></button>`).join('')}<button class="arrow" id="next" aria-label="Next dashboard">›</button></div>`:''}<div class="row mid" id="acts"></div></div>
 <p class="sp"><a class="muted" href="#projects">‹ Back to all entrances</a></p></section>`;
 let cur=0,paused=false;const slides=$$('.slide'),st=$('.stage');
 function show(i){cur=(i+n)%n;const w=st.clientWidth;
  slides.forEach((s,k)=>{let o=(k-cur+n)%n;if(o>n/2)o-=n;const front=o===0;
   s.style.transform=`translateX(-50%) translateX(${o*w*.43}px) scale(${front?1:.52}) rotateY(${-o*34}deg)`;s.style.opacity=front?1:.55;s.style.filter=front?'none':'brightness(.55)';s.style.zIndex=front?3:1});
  const p=list[cur];$('.cap').textContent=`${p.title} · ${p.tool}`;$$('.dot').forEach((x,k)=>x.classList.toggle('on',k===cur));
  $('#acts').innerHTML=`<button class="pill main" data-view="${p.id}">${door==='tableau'?'Tableau view':'View full dashboard'}</button><a class="pill" href="#case-${p.id}">Read case study</a>${ext(p.link,p.linkLabel+' ↗','pill')}`}
 slides.forEach((s,k)=>s.onclick=()=>k===cur?view(list[k].id):show(k));
 $$('.dot').forEach(b=>b.onclick=()=>{paused=true;show(+b.dataset.i)});
 if(n>1){$('#prev').onclick=()=>{paused=true;show(cur-1)};$('#next').onclick=()=>{paused=true;show(cur+1)};
  const iv=setInterval(()=>{if(!paused&&!still&&$('#box').hidden&&!st.matches(':hover')&&!$('#acts').matches(':hover,:focus-within'))show(cur+1)},4200);cleanup.push(()=>clearInterval(iv));
  let x0=null;st.onpointerdown=e=>x0=e.clientX;st.onpointerup=e=>{if(x0!==null&&Math.abs(e.clientX-x0)>50){paused=true;show(cur+(e.clientX<x0?1:-1))}x0=null}}
 const rs=()=>show(cur);addEventListener('resize',rs);cleanup.push(()=>removeEventListener('resize',rs));show(0);
}
function notebook(){
 timers.forEach(clearTimeout);timers=[];
 const secs=[['Import and explore','Importing'],['Data cleaning','Data Cleaning'],['Transform and filter','Transform'],['Analyze','Analyze'],['Visualize','Data Visual'],['Linear regression','Linear Reg']];
 app.innerHTML=`<section class="view"><div class="center"><h2>The Data Vault</h2><p class="muted">Python · pandas · Jupyter</p></div>
 <div class="nbgrid"><div class="side-nb">${secs.map((s,i)=>`<button data-s="${i}">${s[0]}</button>`).join('')}</div>
 <div class="win"><div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i>panda.ipynb<button class="pill small" id="auto">▶ Auto-scroll</button></div><div id="doc" tabindex="0">${NB}</div></div></div>
 <div class="row mid sp"><a class="pill main" href="#case-pandas">Read case study</a><a class="pill" href="#projects">‹ All entrances</a></div></section>`;
 const doc=$('#doc'),btns=$$('.side-nb button'),hs=secs.map(s=>$$('h3',doc).find(h=>h.textContent.startsWith(s[1])));
 let raf=0,pos=0;const stop=()=>{cancelAnimationFrame(raf);raf=0;$('#auto').textContent='▶ Auto-scroll'};
 $('#auto').onclick=()=>{if(raf)return stop();$('#auto').textContent='❚❚ Pause';if(doc.scrollTop+doc.clientHeight>=doc.scrollHeight-4)doc.scrollTop=0;pos=doc.scrollTop;let last=performance.now();
  const go=now=>{pos+=(now-last)*.42;last=now;doc.scrollTop=pos;if(pos+doc.clientHeight>=doc.scrollHeight)return stop();raf=requestAnimationFrame(go)};raf=requestAnimationFrame(go)};
 ['wheel','touchstart','pointerdown'].forEach(ev=>doc.addEventListener(ev,stop,{passive:true}));
 const mark=()=>{let k=0;hs.forEach((h,i)=>{if(h&&h.offsetTop<=doc.scrollTop+80)k=i});btns.forEach((b,i)=>b.classList.toggle('on',i===k))};
 doc.onscroll=mark;btns.forEach((b,i)=>b.onclick=()=>{stop();doc.scrollTo({top:hs[i].offsetTop-20,behavior:still?'auto':'smooth'})});mark();cleanup.push(stop);
}

V.case=id=>{const p=byId(id);if(!p)return V.projects();
 const list=(t,a)=>a?`<div class="card"><h3>${t}</h3><ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'';
 const text=(t,x)=>`<div class="card"><h3>${t}</h3><p>${x}</p></div>`;
 const i=PROJECTS.indexOf(p),nx=PROJECTS[(i+1)%PROJECTS.length];
 app.innerHTML=`<section class="view"><p><a class="muted" href="#${p.door}">‹ Back to ${DOORS.find(d=>d.id===p.door).name}</a></p>
 <div class="eyebrow sp">${p.tool} case study</div><h1 style="font-size:clamp(32px,5vw,56px)">${p.title}</h1>
 <div class="row sp">${p.tools.map(t=>`<span class="chip">${t}</span>`).join('')}</div>
 ${p.kpis?`<div class="grid sp">${p.kpis.map(k=>`<div class="card kpi"><b data-n="${k[2]}" data-d="${k[4]}" data-pre="${k[1]}" data-suf="${k[3]}">${k[1]}${k[2].toLocaleString('en-IN',{minimumFractionDigits:k[4],maximumFractionDigits:k[4]})}${k[3]}</b><span class="muted">${k[0]}</span></div>`).join('')}</div>`:''}
 <div class="grid sp">${text('Project overview',p.overview)}${text('Business objective',p.objective)}${text('Dataset',p.dataset)}${list('Data cleaning',p.cleaning)}${list('Analysis method',p.method)}${list('Key observations',p.insights)}</div>
 ${p.door==='python'?'':`<h3 class="sp">Dashboard</h3><img class="shot" src="${p.image}" alt="${p.title} dashboard. Select to enlarge." data-view="${p.id}" tabindex="0">`}
 <div class="grid sp">${text('Conclusion',p.conclusion)}</div>
 <div class="row sp">${p.door==='python'?`<a class="pill main" href="#python">Open the notebook</a>`:`<button class="pill main" data-view="${p.id}">${p.door==='tableau'?'Tableau view':'View full dashboard'}</button>${ext(p.link,p.linkLabel+' ↗','pill')}`}<a class="pill" href="#case-${nx.id}">Next: ${nx.title} →</a></div></section>`;
 const img=$('.shot');if(img)img.onkeydown=e=>{if(e.key==='Enter')view(p.id)};
 if(!still){const els=$$('[data-n]');let t0=null,raf;const f=t=>{t0??=t;const q=Math.min(1,(t-t0)/900),e=1-(1-q)**3;els.forEach(el=>{const d=+el.dataset.d;el.textContent=el.dataset.pre+(el.dataset.n*e).toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d})+el.dataset.suf});if(q<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);cleanup.push(()=>cancelAnimationFrame(raf))}
};
V.about=()=>{app.innerHTML=`<section class="view about"><div><img class="me" src="assets/sakshi.jpg" alt="Sakshi Rana">
 <div class="row sp mid"><button class="pill main" data-resume>Download Resume ↓</button><button class="pill" data-viewresume>View resume</button></div>${social()}</div>
 <div><div class="eyebrow">About me</div><h2>Sakshi Rana</h2><p class="muted">M.Com graduate · Data Analyst · Haryana, India</p>
 <p class="sp">Motivated and detail-oriented aspiring Data Analyst with knowledge of Excel, SQL, Tableau and data visualization. Strong analytical and problem-solving skills with a keen interest in working with data and generating meaningful insights.</p>
 <h3 class="sp">Education</h3>${[['Master of Commerce (M.Com), Kurukshetra University','2023 – 2025 · 78%'],['Bachelor of Commerce (B.Com), Kurukshetra University','2020 – 2023 · 83%'],['12th (Commerce), CBSE','2019 – 2020 · 92%'],['10th, CBSE','2017 – 2018 · 86%']].map(e=>`<div class="edu"><span>${e[0]}</span><span class="muted">${e[1]}</span></div>`).join('')}
 <div class="card sp"><h3>Training</h3><p>Data Analysis Associate Course, Hartron Advanced Skill Centre, Kaithal (2026 – present). Learning SQL, Python, Excel and Tableau, and working on data cleaning, analysis and dashboard development.</p></div>
 <div class="card sp"><h3>Career interests</h3><p>Looking for an opportunity to start a professional career in data analytics.</p></div>
 <div class="row sp"><a class="pill" href="#skills">See my skills</a><a class="pill" href="#projects">See my projects</a></div></div></section>`};
V.skills=()=>{const S=[['Excel','Dashboards, structured workbooks and analysis.','#case-swiggy','See the Swiggy project'],['Tableau','Interactive dashboards published on Tableau Public.','#tableau','See the dashboards'],['Python (pandas)','Data cleaning, analysis and charts in Jupyter.','#python','See the notebook'],['SQL (MySQL)','Part of my current training at Hartron.','#about','See my training'],['Power BI','Data and reporting tool. Project coming soon.','#contact','Get in touch']];
 app.innerHTML=`<section class="view"><div class="center"><h2>Skills</h2><p class="muted">Select a skill to see where I have used it.</p></div><div class="grid sp">${S.map(s=>`<a class="card" href="${s[2]}"><h3>${s[0]}</h3><p>${s[1]}</p><p class="sp" style="color:#c9b0ff;font-weight:700">${s[3]} →</p></a>`).join('')}</div></section>`};
V.contact=()=>{app.innerHTML=`<section class="view center" style="display:flex;flex-direction:column;justify-content:center;align-items:center;gap:22px">
 <h1>Let's Connect!</h1><p class="muted">Let's turn data into meaningful decisions.<br>Feel free to reach out for collaboration or just to say hello.</p>${social()}
 <div class="card"><p>Email</p><h3 id="mail" style="user-select:all;overflow-wrap:anywhere">${PROFILE.email}</h3><div class="row mid sp"><button class="pill main" data-copy>Copy email</button><a class="pill" href="mailto:${PROFILE.email}">Open mail app</a></div></div>
 <div class="row mid">${ext(PROFILE.github,'GitHub ↗','pill')}${ext(PROFILE.linkedin,'LinkedIn ↗','pill')}${ext(PROFILE.tableau,'Tableau Public ↗','pill')}<button class="pill" data-resume>Resume ↓</button></div></section>`};

function route(){
 timers.forEach(clearTimeout);timers=[];cleanup.forEach(f=>f());cleanup=[];closeBox();
 const h=location.hash.slice(1)||'home';
 if(h.startsWith('case-'))V.case(h.slice(5));else (V[h]||V.home)();
 const top=['home','about','skills','contact'].includes(h)?h:'projects';
 $$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+top));
 scrollTo(0,0);
}
addEventListener('hashchange',route);

/* particles */
const c=$('#particles'),g=c.getContext('2d');let W,H;const P=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()*1.8+.5,Math.random()*6]);
const size=()=>{W=c.width=innerWidth;H=c.height=innerHeight};size();addEventListener('resize',size);
(function draw(t=0){g.clearRect(0,0,W,H);P.forEach(([x,y,r,ph])=>{const yy=(((y*H-(still?0:t/90)*r*.6)%H)+H)%H;g.fillStyle=`rgba(200,185,255,${.15+.25*Math.sin(t/900+ph)**2})`;g.beginPath();g.arc(x*W,yy,r,0,7);g.fill()});if(!still)requestAnimationFrame(draw)})();
route();
})();
