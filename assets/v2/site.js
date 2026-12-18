'use strict';
(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const $id=id=>document.getElementById(id),root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const holidays=new Set(('2026-01-01 2026-01-12 2026-02-11 2026-02-23 2026-03-20 2026-04-29 2026-05-03 2026-05-04 2026-05-05 2026-05-06 2026-07-20 2026-08-11 2026-09-21 2026-09-22 2026-09-23 2026-10-12 2026-11-03 2026-11-23 2027-01-01 2027-01-11 2027-02-11 2027-02-23 2027-03-21 2027-03-22 2027-04-29 2027-05-03 2027-05-04 2027-05-05 2027-07-19 2027-08-11 2027-09-20 2027-09-23 2027-10-11 2027-11-03 2027-11-23').split(' '));
// Source: https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv. Special opening hours take priority.
// Example setting for a temporary change: "YYYY-MM-DD": ["12:00","17:00","16:00"]. Use null for a closure.
const specialHours={};
const en=()=>root.lang==='en';
const text=(j,e)=>en()?e:j;
function today(){
 const dt=new Date(Date.now()+9*3600e3);
 const day=dt.toISOString().slice(0,10),week=dt.getUTCDay();
 const holiday=holidays.has(day);
 const override=Object.hasOwn(specialHours,day);
 const date=day.slice(5).replace('-','.')+'  '+['SUN','MON','TUE','WED','THU','FRI','SAT'][week];
 $('#date').textContent=date+(holiday?text('  祝','  HOL'):'');
 const hours=override?specialHours[day]:(holiday||week===0?['11:00','19:00','17:00']:week===6?['11:00','20:00','18:00']:['12:00','20:00','18:00']);
 const now=dt.toISOString().slice(11,16);
 const known=override||(day>='2026-01-01'&&day<'2028-01-01');
 const open=known&&hours&&now>=hours[0]&&now<hours[1];
 const state=$('#state');
 state.textContent=!known?text('営業時間一覧','See hours'):open?text('営業中','Open now'):hours&&now<hours[0]?text('開店前','Opens later'):hours?text('営業時間外','Closed'):text('休業日','Closed today');
 state.classList.toggle('open',!!open);
 for(const [id,n] of [['hours',1],['counter',2]]){
  $id(id).classList.toggle('alt',!known||!hours);
  $id(id).textContent=!known?text('曜日別で確認','See hours'):hours?hours[0]+' – '+hours[n]:'—';
 }
}
function setSlide(delta){
 const slides=all('.slide'),active=slides.findIndex(s=>!s.hidden);
 const next=(active+delta+slides.length)%slides.length;
 $('.slides').classList.add('changed');
 slides.forEach((s,i)=>s.hidden=i!==next);
 $('#slideNo').textContent='0'+(next+1);
 $('.count').style.setProperty('--progress',(next+1)/slides.length)
}
function toggleMenu(show){
 $('.hamb').setAttribute('aria-expanded',String(show));
 $('#menu').classList.toggle('expanded',show)
}
function tab(mail){
 $('#storebuy').hidden=mail;
 $('#buy').hidden=!mail;
 for(const [name,on] of [['inTab',!mail],['byTab',mail]]){
  if(on)$id(name).setAttribute('aria-current','true');else $id(name).removeAttribute('aria-current')
 }
}
function anchor(instant=false){
 const id=location.hash.slice(1);
 if(!id)return;
 const dest=$id(id);
 if(!dest)return;
 if(['storebuy','buy','guide'].includes(id))tab(id==='buy');
 let target=id==='duel'?$('#events'):dest;
 if(['storebuy','buy'].includes(id))target=matchMedia('(max-width:960px)').matches?$('.tabs'):$('#guide');
 target.scrollIntoView({behavior:instant||reduced.matches?'instant':'smooth'});
}
let ticking=false;
function highlight(){
 ticking=false;
 const ids=['home','titles','guide','events','access'];
 const id=ids.filter(k=>$id(k).getBoundingClientRect().top<Math.min(190,innerHeight*.35)).pop()||'home';
 for(const item of all('.navlink')){
  if(item.hash==='#'+id)item.setAttribute('aria-current','location');else item.removeAttribute('aria-current')
 }
}
function init(){
 document.title=text('カードショップCLIMAX｜秋葉原のトレカ販売・買取・対戦','Card Shop CLIMAX | Akihabara, Tokyo');
 tab(location.hash==='#buy');
 today();
 $('#next').onclick=()=>setSlide(1);$('#prev').onclick=()=>setSlide(-1);
 $('.hamb').onclick=()=>toggleMenu(!$('#menu').classList.contains('expanded'));
 $('#filter').onchange=e=>{
  const type=e.target.value,el=$('#find');
  el.name=type;
  el.placeholder=({name:text('カード名を入力','Japanese card name'),code:text('型番を入力','Card number'),pack:text('収録弾を入力','Set name')})[type];
  el.focus()
 };
 $('.lookup').onsubmit=e=>{
  const field=$('#find');field.value=field.value.trim();
  if(!field.value){e.preventDefault();field.focus()}
 };
 let start;
 const hero=$('#home');
 hero.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
 hero.ontouchend=e=>{
  if(!start||!e.changedTouches[0])return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>62&&Math.abs(dx)>1.8*Math.abs(dy))setSlide(dx>0?-1:1);
  start=null
 };
 hero.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setSlide(e.key==='ArrowLeft'?-1:1)}
 };
 if(!$('#second'))all('.lang').forEach(a=>a.href=a.getAttribute('href')+location.hash);
 highlight();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!e.target.closest('.hamb'))toggleMenu(false);
 if(!a||e.button!==0||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 if(a.matches('.lang')&&$('#second')){
  e.preventDefault();
  const content=$('#second').content,site=$('#site'),old=document.createDocumentFragment();
  old.append(...site.childNodes);site.append(content);content.append(old);
  root.lang=en()?'ja':'en';
  init();if(location.hash)anchor(true);else window.scrollTo({top:0,behavior:'instant'});
  return
 }
 if(a.matches('.lang')){a.hash=location.hash;return}
 const id=a.getAttribute('href');
 if(id.startsWith('#')&&$id(id.slice(1))){
  e.preventDefault();
  const sameTabs=a.closest('.tabs');
  if(id!==location.hash)history.pushState(null,'',id);
  if(sameTabs)tab(id==='#buy');else anchor();
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#menu').classList.contains('expanded')){toggleMenu(false);$('.hamb').focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.top'))toggleMenu(false)});
window.addEventListener('hashchange',()=>{if(location.hash)anchor(true);else window.scrollTo(0,0)});
window.addEventListener('scroll',()=>{if(!ticking)requestAnimationFrame(highlight);ticking=true},{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>960)toggleMenu(false);highlight()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)today()});
init();
window.addEventListener('load',()=>{if(location.hash)anchor(true)});
setInterval(today,30000);
})();
