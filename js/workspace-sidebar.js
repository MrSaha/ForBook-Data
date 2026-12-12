(function(){
 'use strict';
 var nav=document.getElementById('glossyNav');
 var rail=document.getElementById('appRail');
 var peek=document.getElementById('railPeek');
 var body=document.body;
 if(!nav||!rail)return;
 var brand=rail.querySelector('.rail-brand');
 var header=document.querySelector('header');

 var RAIL_KEY='itqa_rail_on';
 function placePeek(on){
  if(!peek)return;
  if(on){
   /* রেল খোলা থাকলেও পিক বাটন দেখা যাবে, রেলের ঠিক পাশে */
   var rr=rail.getBoundingClientRect();
   var w=(rr&&rr.right)?rr.right:70;
   peek.style.setProperty('display','flex','important');
   peek.style.setProperty('visibility','visible','important');
   peek.style.setProperty('opacity','1','important');
   peek.style.setProperty('pointer-events','auto','important');
   peek.style.setProperty('left',(w+2)+'px','important');
   peek.style.setProperty('right','auto','important');
   peek.style.setProperty('z-index','2147482000','important');
  }else{
   ['display','visibility','opacity','pointer-events','left','right','z-index'].forEach(function(p){peek.style.removeProperty(p)});
  }
 }
 function setRail(on,remember){
  on=!!on;
  body.classList.toggle('rail-on',on);
  if(peek){
   peek.setAttribute('aria-expanded',on?'true':'false');
   peek.setAttribute('aria-label',on?'মেনু আইকন লুকান':'মেনু আইকন দেখান');
   peek.title=on?'মেনু লুকান':'মেনু';
  }
  if(on){rail.removeAttribute('hidden');rail.setAttribute('aria-hidden','false')}
  else{rail.setAttribute('hidden','');rail.setAttribute('aria-hidden','true')}
  placePeek(on);
  if(remember){try{localStorage.setItem(RAIL_KEY,on?'1':'0')}catch(e){}}
 }
 function setDrawer(open){
  open=!!open;
  body.classList.toggle('menu',open);
  if(brand){
   brand.textContent=open?'×':'T';
   brand.setAttribute('aria-label',open?'সাইডবার লুকান':'সাইডবার দেখান');
   brand.title=open?'সাইডবার লুকান':'সাইডবার দেখান';
  }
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
   closeDrawer();window.scrollTo({top:0,behavior:'smooth'});return;
  }
  if(key==='written'||key==='written-py'||key==='written-cm'){
   closeDrawer();
   click('swBook');
   if(key==='written-py')setTimeout(function(){callSetPart('py')},30);
   else if(key==='written-cm')setTimeout(function(){callSetPart('cm')},30);
   setTimeout(function(){scrollToTarget(document.getElementById('list')||document.getElementById('modeSw'))},50);
   return;
  }
  if(key==='mcq'||key==='mcq-py'||key==='mcq-cm'||key==='mcq-website'){
   closeDrawer();
   click('swMcq');
   if(key!=='mcq'){
    var part=key==='mcq-py'?'py':key==='mcq-cm'?'cm':'website';
    setTimeout(function(){callSetPart(part)},80);
   }
   setTimeout(function(){scrollToTarget(document.getElementById('mcqPanel')||document.getElementById('mcqList')||document.getElementById('modeSw'))},50);
   return;
  }
  if(key==='help'){
   closeDrawer();click('helpBtn');
   scrollToTarget(document.getElementById('helpPanel'));
   return;
  }
  if(key==='self'){
   closeDrawer();
   try{
    if(window.SelfAssessment&&typeof window.SelfAssessment.open==='function')window.SelfAssessment.open();
    else click('saBtn');
   }catch(e){click('saBtn')}
   return;
  }
  if(key==='syllabus'){
   closeDrawer();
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
   closeDrawer();
   try{if(window.SkimThrough&&typeof window.SkimThrough.open==='function')window.SkimThrough.open()}catch(e){}
   return;
  }
  if(key==='visual'){
   closeDrawer();
   try{if(window.VisualizationLab&&typeof window.VisualizationLab.open==='function')window.VisualizationLab.open()}catch(e){}
   return;
  }
  if(key==='logic'){
    closeDrawer();
    try{if(window.LogicPuzzle&&typeof window.LogicPuzzle.open==='function')window.LogicPuzzle.open()}catch(e){}
    return;
   }
   if(key==='flashcards'){
   closeDrawer();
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
  if(body.classList.contains('rail-on')){closeDrawer();setRail(false,true)}
  else setRail(true,true);
 });
 var hideBtn=document.getElementById('railHide');
 if(hideBtn)hideBtn.addEventListener('click',function(e){
  e.preventDefault();e.stopPropagation();closeDrawer();setRail(false,true);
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
 var saved=null;try{saved=localStorage.getItem(RAIL_KEY)}catch(e){}
 setRail(saved==='1');
 window.addEventListener('resize',function(){if(body.classList.contains('rail-on'))placePeek(true)});
})();

/* Desktop: hide / show the pinned sidebar, remembered across visits */
(function(){
 var B=document.body,KEY='itqa_side_off',mq=window.matchMedia('(min-width:1100px)');
 function set(off,gone){
  B.classList.toggle('side-off',off);B.classList.toggle('rail-gone',off&&gone);
  B.classList.remove('menu');
  try{localStorage.setItem(KEY,off?(gone?'2':'1'):'0')}catch(e){}
 }
 try{var v=localStorage.getItem(KEY);if(v==='1'||v==='2'){B.classList.add('side-off');if(v==='2')B.classList.add('rail-gone')}}catch(e){}
 var h=document.createElement('button');h.type='button';h.id='sideHandle';
 h.title='সাইডবার লুকান / দেখান';h.setAttribute('aria-label',h.title);
 h.innerHTML='<span></span><span></span><span></span>';B.appendChild(h);
 h.onclick=function(){var show=B.classList.contains('side-off');set(!show,!show)};
 window.addEventListener('click',function(e){
  if(!mq.matches||!e.target.closest)return;
  var t=e.target,off=B.classList.contains('side-off'),stop=true;
  if(t.closest('#closeMenu'))set(true,false);
  else if(t.closest('#appRail .rail-brand'))set(!off,false);
  else if(t.closest('#railHide'))set(true,true);
  else if(off&&t.closest('#railPeek'))set(false,false);
  else{stop=false;if(off&&t.closest('#appRail [data-go],#appRail [data-open-menu]'))set(false,false)}
  if(stop){e.preventDefault();e.stopImmediatePropagation()}
 },true);
})();
