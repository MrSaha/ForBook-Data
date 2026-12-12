(function(){
 'use strict';
 var nav=document.getElementById('glossyNav');
 var rail=document.getElementById('appRail');
 var peek=document.getElementById('railPeek');
 var body=document.body;
 if(!nav||!rail)return;
 var brand=rail.querySelector('.rail-brand');
 var header=document.querySelector('header');

 /* পাশের ছোট বাটনটা (railPeek) সাইডবার খোলা থাকলেও থাকবে,
    যাতে নিচের এরো পর্যন্ত না গিয়েই সহজে হাইড করা যায়। */
 var peekChevron=null,peekHomeTop=null,peekHomeLeft=null,peekOnRight=false;
 function ensurePeek(){
  if(!peek){
   peek=document.createElement('button');
   peek.id='railPeek';peek.type='button';
   document.body.appendChild(peek);
  }
  if(peekHomeTop===null){
   var r=peek.getBoundingClientRect();
   peekHomeTop=r.height?Math.round(r.top):Math.round(window.innerHeight*0.45);
   peekHomeLeft=r.width?Math.round(r.left):0;
   peekOnRight=peekHomeLeft>window.innerWidth/2;
  }
  peekChevron=peek.querySelector('.peek-chevron');
  if(!peekChevron){
   peekChevron=document.createElement('span');
   peekChevron.className='peek-chevron';
   peekChevron.setAttribute('aria-hidden','true');
   peek.appendChild(peekChevron);
  }
  if(!document.getElementById('railPeekToggleStyle')){
   var st=document.createElement('style');
   st.id='railPeekToggleStyle';
   st.textContent=
    '#railPeek{position:fixed!important;display:flex!important;align-items:center;justify-content:center;'+
    'width:42px!important;height:52px!important;min-width:42px;min-height:52px;padding:0!important;margin:0!important;'+
    'z-index:2147483000!important;cursor:pointer;background:Canvas!important;color:CanvasText!important;'+
    'border:1px solid rgba(120,120,120,.4)!important;'+(peekOnRight?'border-right:0!important;border-radius:14px 0 0 14px!important;':'border-left:0!important;border-radius:0 14px 14px 0!important;')+
    'box-shadow:0 4px 16px rgba(0,0,0,.22);transition:left .25s ease,transform .15s ease;'+
    'touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
    '#railPeek:active{transform:scale(.96)}'+
    '#railPeek .peek-bar{display:none!important}'+
    '#railPeek .peek-chevron{display:block;font-size:30px;line-height:1;font-weight:700;pointer-events:none}';
   document.head.appendChild(st);
  }
 }
 function syncPeek(){
  ensurePeek();
  var open=body.classList.contains('rail-on')||body.classList.contains('menu');
  peek.classList.toggle('is-open',open);
  peek.setAttribute('aria-expanded',open?'true':'false');
  peek.setAttribute('aria-label',open?'সাইডবার লুকান':'সাইডবার দেখান');
  peek.title=open?'সাইডবার লুকান':'সাইডবার দেখান';
  if(peekChevron)peekChevron.textContent=peekOnRight?(open?'›':'‹'):(open?'‹':'›');
  var left=peekHomeLeft;
  if(open){
   var target=(body.classList.contains('menu')&&header)?header:rail;
   var r=target.getBoundingClientRect();
   if(r.width>0)left=peekOnRight?Math.max(0,Math.round(r.left-21)):Math.max(0,Math.round(r.right-21));
  }
  peek.style.setProperty('left',left+'px','important');
  peek.style.setProperty('top',peekHomeTop+'px','important');
 }
 function syncPeekSoon(){
  syncPeek();
  if(window.requestAnimationFrame)window.requestAnimationFrame(syncPeek);
  setTimeout(syncPeek,80);
  setTimeout(syncPeek,320);
 }
 window.addEventListener('resize',syncPeek);
 ensurePeek();
 syncPeek();

 function setRail(on){
  on=!!on;
  body.classList.toggle('rail-on',on);
  if(on){rail.removeAttribute('hidden');rail.setAttribute('aria-hidden','false')}
  else{rail.setAttribute('hidden','');rail.setAttribute('aria-hidden','true')}
  syncPeekSoon();
 }
 function setDrawer(open){
  open=!!open;
  body.classList.toggle('menu',open);
  if(brand){
   brand.textContent=open?'×':'T';
   brand.setAttribute('aria-label',open?'সাইডবার লুকান':'সাইডবার দেখান');
   brand.title=open?'সাইডবার লুকান':'সাইডবার দেখান';
  }
  syncPeekSoon();
 }
 function closeDrawer(){setDrawer(false)}
 function openDrawer(){setDrawer(true)}
 function click(id){var e=document.getElementById(id);if(e)e.click();return e}
 function scrollToTarget(target){
  if(!target)return;
  try{target.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){try{target.scrollIntoView()}catch(e2){}}
 }
 function callSetPart(p){try{if(typeof window.setPart==='function')window.setPart(p)}catch(e){}}

 function isMcqMode(){
  var p=document.getElementById('mcqPanel');
  return !!(p && !p.hidden);
 }

 /* Next Read (wrong): শুধু MCQ মোডে সক্রিয়; অন্য সময় ফ্রিজ + ক্লিকে টোস্ট */
 var wrongToast=null,wrongToastT=null;
 function toastMsg(m){
  try{
   if(!wrongToast){wrongToast=document.createElement('div');wrongToast.setAttribute('role','status');
    wrongToast.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(20,20,25,.92);color:#fff;padding:10px 16px;border-radius:999px;font-size:14px;z-index:2147483000;max-width:88vw;text-align:center;pointer-events:none;transition:opacity .25s';
    document.body.appendChild(wrongToast)}
   wrongToast.textContent=m;wrongToast.style.opacity='1';clearTimeout(wrongToastT);
   wrongToastT=setTimeout(function(){wrongToast.style.opacity='0'},2400);
  }catch(e){}
 }
 function syncWrongState(){
  var on=isMcqMode();
  document.querySelectorAll('[data-go="wrong"]').forEach(function(b){
   b.classList.toggle('is-frozen',!on);
   b.setAttribute('aria-disabled',on?'false':'true');
  });
 }
 (function(){
  var st=document.createElement('style');
  st.textContent='[data-go="wrong"].is-frozen{opacity:.4;filter:grayscale(.8);cursor:not-allowed}';
  document.head.appendChild(st);
  var p=document.getElementById('mcqPanel');
  if(p&&window.MutationObserver)new MutationObserver(syncWrongState).observe(p,{attributes:true,attributeFilter:['hidden','class','style']});
  document.addEventListener('click',function(){setTimeout(syncWrongState,60)},true);
  syncWrongState();
  window.addEventListener('load',syncWrongState);
 })();

 /* Show only Written OR MCQ filter/progress buckets */
 function syncModeBuckets(){
  var mcq=isMcqMode();
  var fw=document.getElementById('sideFiltersWritten');
  var fm=document.getElementById('sideFiltersMcq');
  var pw=document.getElementById('sideProgressWritten');
  var pm=document.getElementById('sideProgressMcq');
  if(fw){fw.hidden=!mcq?false:true; fw.style.display=mcq?'none':'flex'}
  if(fm){fm.hidden=mcq?false:true; fm.style.display=mcq?'flex':'none'}
  if(pw){pw.hidden=!mcq?false:true; pw.style.display=mcq?'none':'flex'}
  if(pm){pm.hidden=mcq?false:true; pm.style.display=mcq?'flex':'none'}
  var hint=document.getElementById('sideFilterHint');
  if(hint)hint.textContent=mcq?'এখন MCQ ফিল্টার দেখানো হচ্ছে':'এখন Written ফিল্টার দেখানো হচ্ছে';
 }

 function showPanel(name){
  var panels=header?header.querySelectorAll('.sp'):[];
  panels.forEach(function(p){
   var on=p.getAttribute('data-sp')===name;
   p.classList.toggle('on',on);
   if(on)p.removeAttribute('hidden'); else p.setAttribute('hidden','');
  });
  rail.querySelectorAll('[data-go]').forEach(function(x){
   x.classList.toggle('active', x.getAttribute('data-go')===name);
  });
  if(name==='search'||name==='filters'||name==='progress'||name==='wrong')syncModeBuckets();
  if(header)header.scrollTop=0;
 }

 function markNavActive(key,btn){
  nav.querySelectorAll('.gn-item,.gn-child').forEach(function(x){
   x.classList.toggle('active',btn?x===btn:x.getAttribute('data-go')===key);
  });
 }

 function go(key,btn){
  markNavActive(key,btn);
  if(key==='home'){
   closeDrawer();setRail(false);window.scrollTo({top:0,behavior:'smooth'});return;
  }
  if(key==='written'||key==='written-py'||key==='written-cm'){
   closeDrawer();setRail(false);
   click('swBook');
   if(key==='written-py')setTimeout(function(){callSetPart('py')},30);
   else if(key==='written-cm')setTimeout(function(){callSetPart('cm')},30);
   setTimeout(function(){scrollToTarget(document.getElementById('list')||document.getElementById('modeSw'))},50);
   return;
  }
  if(key==='mcq'||key==='mcq-py'||key==='mcq-cm'||key==='mcq-website'){
   closeDrawer();setRail(false);
   click('swMcq');
   if(key!=='mcq'){
    var part=key==='mcq-py'?'py':key==='mcq-cm'?'cm':'website';
    setTimeout(function(){callSetPart(part)},80);
   }
   setTimeout(function(){scrollToTarget(document.getElementById('mcqPanel')||document.getElementById('mcqList')||document.getElementById('modeSw'))},50);
   return;
  }
  if(key==='help'){
   closeDrawer();setRail(false);click('helpBtn');
   scrollToTarget(document.getElementById('helpPanel'));
   return;
  }
  if(key==='self'){
   closeDrawer();setRail(false);
   try{
    if(window.SelfAssessment&&typeof window.SelfAssessment.open==='function')window.SelfAssessment.open();
    else click('saBtn');
   }catch(e){click('saBtn')}
   return;
  }
  if(key==='syllabus'){
   closeDrawer();setRail(false);
   try{
    if(window.SylAPI&&typeof window.SylAPI.open==='function')window.SylAPI.open();
    else click('sylBtn');
   }catch(e){click('sylBtn')}
   return;
  }
  if(key==='search'){
   setRail(true);openDrawer();showPanel('search');
   var s=document.getElementById('s');
   if(s){try{s.focus({preventScroll:true})}catch(e){try{s.focus()}catch(e2){}}}
   return;
  }
  if(key==='filters'||key==='progress'){
   markNavActive('search',null);setRail(true);openDrawer();showPanel('search');return;
  }
  if(key==='skim'){
   closeDrawer();setRail(false);
   try{if(window.SkimThrough&&typeof window.SkimThrough.open==='function')window.SkimThrough.open()}catch(e){}
   return;
  }
  if(key==='visual'){
   closeDrawer();setRail(false);
   try{if(window.VisualizationLab&&typeof window.VisualizationLab.open==='function')window.VisualizationLab.open()}catch(e){}
   return;
  }
  if(key==='flashcards'){
   closeDrawer();setRail(false);
   try{
    if(window.Flashcards&&typeof window.Flashcards.open==='function')window.Flashcards.open();
    else click('fcBtn');
   }catch(e){click('fcBtn')}
   return;
  }
  if(key==='wrong'){
   if(!isMcqMode()){
    syncWrongState();
    toastMsg(LANG==='en'?'Next Read works only in MCQ mode. Switch to MCQ on the homepage.':'Next Read শুধু MCQ মোডে কাজ করে। হোমপেজে MCQ চালু করুন।');
    return;
   }
   setRail(true);openDrawer();showPanel('wrong');
   setTimeout(function(){scrollToTarget(document.getElementById('nrBar')||document.getElementById('sideWrong'))},80);
   return;
  }
  if(key==='reminisce'){setRail(true);openDrawer();showPanel('reminisce');return}
  if(key==='daily'){setRail(true);openDrawer();showPanel('daily');return}
  if(key==='settings'){setRail(true);openDrawer();showPanel('settings');return}
  if(key==='admin'){
   if(!(window.ITQA_ADMIN_OK&&window.ITQA_ADMIN_OK())){closeDrawer();return}
   setRail(true);openDrawer();showPanel('admin');
   var lg=document.getElementById('lg');if(lg&&!(typeof admin!=='undefined'&&admin))lg.hidden=false;
   return;
  }
  if(key==='account'){
   setRail(true);openDrawer();showPanel('account');
   var ar=document.getElementById('acctRow');if(ar)ar.hidden=false;
   return;
  }
  setRail(true);openDrawer();showPanel('nav');
 }

 if(peek)peek.addEventListener('click',function(e){
  e.preventDefault();e.stopPropagation();
  if(body.classList.contains('menu')||body.classList.contains('rail-on')){
   closeDrawer();setRail(false);
  }else{
   setRail(true);
  }
 });
 var hideBtn=document.getElementById('railHide');
 if(hideBtn)hideBtn.addEventListener('click',function(e){
  e.preventDefault();e.stopPropagation();closeDrawer();setRail(false);
 });

 rail.addEventListener('click',function(e){
  var b=e.target.closest('[data-open-menu]');
  if(b){
   if(body.classList.contains('menu')){closeDrawer();return}
   openDrawer();showPanel('nav');return;
  }
  b=e.target.closest('[data-go]');
  if(b)go(b.getAttribute('data-go'),null);
 });
 nav.addEventListener('click',function(e){
  var b=e.target.closest('[data-go]');
  if(!b)return;e.preventDefault();go(b.getAttribute('data-go'),b);
 });

 var compact=document.getElementById('gnCompact');
 if(compact)compact.addEventListener('click',function(){
  nav.classList.toggle('compact');
  compact.textContent=nav.classList.contains('compact')?'⇥':'⇤';
 });
 var scrim=document.getElementById('scrim');
 if(scrim)scrim.addEventListener('click',function(){closeDrawer()});
 var close=document.getElementById('closeMenu');
 if(close)close.addEventListener('click',function(){closeDrawer()});
 var oldTab=document.getElementById('tab');
 if(oldTab)oldTab.onclick=function(){setRail(true);openDrawer();showPanel('nav')};
 document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
   if(body.classList.contains('menu'))closeDrawer();
   else if(body.classList.contains('rail-on'))setRail(false);
  }
 });

 /* When user switches Written/MCQ in main UI, refresh open panel if needed */
 document.addEventListener('click',function(e){
  if(!e.target.closest('#swBook,#swMcq,#subPy,#subCm,#subWebsite'))return;
  setTimeout(function(){
   if(!body.classList.contains('menu'))return;
   var open=header&&header.querySelector('.sp.on');
   if(open&&(open.getAttribute('data-sp')==='search'||open.getAttribute('data-sp')==='filters'||open.getAttribute('data-sp')==='progress'))
     syncModeBuckets();
  },100);
 },true);

 function ensureTitle(id, label){
  var p=document.getElementById(id);if(!p||p.querySelector('.sp-title'))return;
  var h=document.createElement('div');h.className='sp-title';h.textContent=label;
  p.insertBefore(h,p.firstChild);
 }
 ensureTitle('sp-search','🔍 সার্চ ও ট্যাগ');
 ensureTitle('sp-settings','⚙️ থিম, ভাষা ও ফন্ট');
 ensureTitle('sp-account','👤 Account / Sync');
 ensureTitle('sp-reminisce','⏳ Reminisce');
 ensureTitle('sp-daily','📅 Day to day');
 ensureTitle('sp-admin','👑 অ্যাডমিন');

 /* হেডারের 'অ্যাডমিন লগইন' বাটনই এখন একমাত্র অ্যাডমিন প্রবেশপথ */
 var admBtn=document.getElementById('adminBtn');
 if(admBtn)admBtn.addEventListener('click',function(){
  setTimeout(function(){
   var lg=document.getElementById('lg');
   var on=(lg&&!lg.hidden)||(typeof admin!=='undefined'&&admin);
   showPanel(on?'admin':'nav');markNavActive(on?'admin':'',null);
   if(on&&lg&&!lg.hidden){var lp=document.getElementById('lgp');if(lp)try{lp.focus({preventScroll:true})}catch(e){}}
  },0);
 });

 showPanel('nav');
 setDrawer(false);
 setRail(false);
})();
