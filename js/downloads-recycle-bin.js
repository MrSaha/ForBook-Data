/* ===== Downloads (IndexedDB) + Recycle Bin (localStorage, auto-expiring) ===== */
(function(){
var en=function(){return typeof LANG!=='undefined'&&LANG==='en'};
var t=function(bn,e){return en()?e:bn};
var nb=function(n){n=String(n);return en()?n:n.replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})};
var DBN='itqa_files',ST='files',dbp=null;
function sz(b){b=+b||0;if(b<1024)return nb(b)+' B';if(b<1048576)return nb((b/1024).toFixed(1))+' KB';return nb((b/1048576).toFixed(2))+' MB'}
function when(ts){try{return new Date(ts).toLocaleString(en()?'en-US':'bn-BD',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function openDb(){if(dbp)return dbp;
 dbp=new Promise(function(res,rej){try{if(!window.indexedDB)return rej(new Error('noidb'));var r=indexedDB.open(DBN,1);
  r.onupgradeneeded=function(){var d=r.result;if(!d.objectStoreNames.contains(ST)){var s=d.createObjectStore(ST,{keyPath:'id',autoIncrement:true});s.createIndex('name','name',{unique:false})}};
  r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}}catch(e){rej(e)}});
 dbp.catch(function(){dbp=null});return dbp}
function run(mode,fn){return openDb().then(function(d){return new Promise(function(res,rej){var tx=d.transaction(ST,mode),out=fn(tx.objectStore(ST));tx.oncomplete=function(){res(out&&out.result!==undefined?out.result:undefined)};tx.onerror=tx.onabort=function(){rej(tx.error)}})})}
var FS=window.FS={_mute:0,
 /* same file name replaces the older copy, so regenerating a report never grows storage */
 add:function(blob,name,type,ts0){if(!blob||!window.indexedDB)return Promise.resolve();name=String(name||'file');
  return openDb().then(function(d){return new Promise(function(res,rej){var tx=d.transaction(ST,'readwrite'),s=tx.objectStore(ST),rec={name:name,type:type||blob.type||'',size:blob.size||0,ts:(+ts0>0?+ts0:Date.now()),blob:blob},cr=s.index('name').openKeyCursor(IDBKeyRange.only(name));
   cr.onsuccess=function(){var c=cr.result;if(c){s.delete(c.primaryKey);c.continue()}else s.add(rec)};
   tx.oncomplete=function(){res()};tx.onerror=tx.onabort=function(){rej(tx.error)}})}).then(badge,function(){})},
 addPages:function(pages,base){try{if(!pages||!pages.length)return;if(pages.length===1)return FS.add(pages[0].png,base+'.png','image/png');pages.forEach(function(p,i){FS.add(p.png,base+'-p'+(i+1)+'.png','image/png')})}catch(e){}},
 addMany:function(blobs,base){try{if(!blobs||!blobs.length)return;if(blobs.length===1)return FS.add(blobs[0],base+'.png','image/png');blobs.forEach(function(b,i){FS.add(b,base+'-p'+(i+1)+'.png','image/png')})}catch(e){}},
 list:function(){return openDb().then(function(d){return new Promise(function(res,rej){var a=[],tx=d.transaction(ST,'readonly'),cr=tx.objectStore(ST).openCursor();cr.onsuccess=function(){var c=cr.result;if(c){a.push(c.value);c.continue()}};tx.oncomplete=function(){a.sort(function(x,y){return y.ts-x.ts});res(a)};tx.onerror=tx.onabort=function(){rej(tx.error)}})})},
 del:function(id){return run('readwrite',function(s){return s.delete(id)})},
 clear:function(){return run('readwrite',function(s){return s.clear()})},
 count:function(){return run('readonly',function(s){return s.count()})}};
function badge(){var b=document.getElementById('dlOpenBtn');if(!b)return;
 FS.count().then(function(n){b.textContent='📥 '+t('ডাউনলোডস','Downloads')+' ('+nb(n||0)+')'},function(){b.textContent='📥 '+t('ডাউনলোডস','Downloads')})}
/* route every report through the store */
if(typeof shDeliver==='function'){var _sh=shDeliver;shDeliver=function(blob,name,type){if(!FS._mute)FS.add(blob,name,type);return _sh.apply(this,arguments)};FS._sh=_sh}
if(typeof rpSave==='function'){var _rs=rpSave;rpSave=function(blob,name){if(!FS._mute)FS.add(blob,name,blob&&blob.type);return _rs.apply(this,arguments)};FS._rs=_rs}

function modal(id,title,extra){var old=document.getElementById(id);if(old)old.remove();var w=document.createElement('div');w.className='shmod';w.id=id;w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
 w.innerHTML='<div class="box"><div class="hd"><span>'+title+'</span><button type="button" class="o" data-x="1" aria-label="close">✕</button></div>'+extra+'</div>';
 function close(){w.remove();document.removeEventListener('keydown',kd)}
 function kd(e){if(e.key==='Escape'&&!document.querySelector('.shview'))close()}
 w.addEventListener('click',function(e){if(e.target===w||(e.target.getAttribute&&e.target.getAttribute('data-x')))close()});document.addEventListener('keydown',kd);document.body.appendChild(w);return w}
function icon(r){return /pdf/.test(r.type)||/\.pdf$/i.test(r.name)?'📄':/zip/.test(r.type)?'🗜':'🖼'}

/* ---------- Downloads panel ---------- */
function openDl(){
 var w=modal('dlmod','📥 '+t('ডাউনলোডস (রিপোর্ট ফাইল)','Downloads (report files)'),'<div class="meta" id="dlsum"></div><div class="fslist" id="dllist"></div><div class="bar"><button type="button" class="o dg" id="dlclr">🗑 '+t('সব ফাইল মুছুন','Delete all')+'</button></div><div class="st" id="dlst"></div>');
 var list=w.querySelector('#dllist'),sum=w.querySelector('#dlsum'),st=w.querySelector('#dlst'),cache=[];
 function note(x){st.textContent=x}
 function draw(){FS.list().then(function(a){cache=a;var tot=a.reduce(function(s,r){return s+(r.size||0)},0);
   sum.textContent=a.length?t('মোট ','Total ')+nb(a.length)+t('টি ফাইল · ',' files · ')+sz(tot):'';
   if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(function(e){if(e&&e.usage)sum.textContent+=(a.length?' · ':'')+t('অ্যাপ স্টোরেজ ≈ ','App storage ≈ ')+sz(e.usage)}).catch(function(){});
   list.innerHTML=a.length?a.map(function(r){return '<div class="fsrow" data-id="'+r.id+'"><div class="fsi">'+icon(r)+'</div><div class="fsm"><b>'+esc(r.name)+'</b><div class="meta">'+sz(r.size)+' · '+esc(when(r.ts))+'</div></div><div class="fsa"><button type="button" class="o fsb" data-a="save" title="'+t('ডাউনলোড / শেয়ার','Download / share')+'">⬇</button>'+(r.type==='application/zip'?'':'<button type="button" class="o fsb" data-a="view" title="'+t('দেখুন','View')+'">👁</button>')+'<button type="button" class="o dg fsb" data-a="del" title="'+t('স্থায়ীভাবে মুছুন','Delete permanently')+'">🗑</button></div></div>'}).join(''):'<div class="meta" style="padding:18px 4px">'+t('এখনো কোনো ফাইল নেই। প্রগ্রেস রিপোর্ট বা Self Assessment-এর PDF/ছবি সেভ বা শেয়ার করলে এখানে জমা হবে।','No files yet. PDFs/images you save or share from reports will appear here.')+'</div>';
   w.querySelector('#dlclr').disabled=!a.length},function(){list.innerHTML='<div class="meta" style="padding:18px 4px">'+t('এই ব্রাউজারে ফাইল স্টোর চালু নেই।','File storage is not available in this browser.')+'</div>'})}
 list.addEventListener('click',function(e){var b=e.target.closest('button[data-a]');if(!b)return;var row=b.closest('.fsrow'),id=+row.dataset.id,r=cache.filter(function(x){return x.id===id})[0];if(!r)return;var a=b.dataset.a;
  if(a==='del'){appConfirm(t('“'+r.name+'” স্থায়ীভাবে মুছে ফেলবেন? স্টোরেজ থেকে পুরোপুরি চলে যাবে।','Delete “'+r.name+'” permanently? It will be removed from app storage.'),t('মুছুন','Delete'),function(){FS.del(id).then(function(){draw();badge();note(t('ফাইল মুছে ফেলা হয়েছে ✓','File deleted ✓'))})});return}
  if(a==='view'){if(/image/.test(r.type)&&typeof shView==='function'){var u=URL.createObjectURL(r.blob);shView(u);setTimeout(function(){URL.revokeObjectURL(u)},120000)}else{try{var u2=URL.createObjectURL(r.blob),an=document.createElement('a');an.href=u2;an.target='_blank';an.rel='noopener';document.body.appendChild(an);an.click();an.remove();setTimeout(function(){URL.revokeObjectURL(u2)},120000)}catch(x){note(t('দেখা যায়নি; ⬇ চাপুন।','Could not open; use ⬇.'))}}return}
  if(a==='save'){FS._mute=1;try{if(FS._sh)FS._sh(r.blob,r.name,r.type,'Turing IT Job Solution',note);else{var u3=URL.createObjectURL(r.blob),a3=document.createElement('a');a3.href=u3;a3.download=r.name;document.body.appendChild(a3);a3.click();a3.remove();setTimeout(function(){URL.revokeObjectURL(u3)},8000)}}finally{FS._mute=0}}});
 w.querySelector('#dlclr').onclick=function(){appConfirm(t('সব ডাউনলোড ফাইল স্থায়ীভাবে মুছে ফেলবেন?','Delete ALL downloaded files permanently?'),t('সব মুছুন','Delete all'),function(){FS.clear().then(function(){draw();badge();note(t('সব ফাইল মুছে ফেলা হয়েছে ✓','All files deleted ✓'))})})};
 draw()}

/* ---------- Recycle bin (Reminisce logs & reading times) ---------- */
var BK='itqa_bin';
function bload(){try{var a=JSON.parse(localStorage.getItem(BK)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function bsave(a){try{if(a.length)localStorage.setItem(BK,JSON.stringify(a));else localStorage.removeItem(BK)}catch(e){}}
/* kept until 11:59 PM of the day AFTER the deletion */
function expOf(ts){var d=new Date(ts);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+1,23,59,0,0).getTime()}
function purge(){var now=Date.now(),a=bload(),k=a.filter(function(x){return x&&x.exp>now});if(k.length!==a.length)bsave(k);return k}
function push(it){var a=purge(),ts=Date.now();it.id=ts+'-'+Math.random().toString(36).slice(2,7);it.ts=ts;it.exp=expOf(ts);a.push(it);bsave(a);bbadge()}
function bbadge(){var b=document.getElementById('binOpenBtn');if(!b)return;var n=purge().length;b.textContent='♻️ '+t('রিসাইকেল বিন','Recycle Bin')+(n?' ('+nb(n)+')':'')}
var BIN=window.BIN={
 addLogs:function(){try{if(REM&&REM.entries&&REM.entries.length)push({k:'logs',date:REM.date,entries:REM.entries.slice()})}catch(e){}},
 addTime:function(){try{var tm={},lr={};Object.keys(S.time||{}).forEach(function(k){if(+S.time[k]>0)tm[k]=S.time[k]});Object.keys(S.lastRead||{}).forEach(function(k){lr[k]=S.lastRead[k]});if(Object.keys(tm).length)push({k:'time',time:tm,last:lr})}catch(e){}},
 addTime1:function(id){try{if(S.time&&+S.time[id]>0){var tm={},lr={};tm[id]=S.time[id];if(S.lastRead&&S.lastRead[id])lr[id]=S.lastRead[id];push({k:'time',time:tm,last:lr})}}catch(e){}}};
function label(x){if(x.k==='logs'){var tot=x.entries.reduce(function(s,e){return s+(+e.seconds||0)},0);return '🕰 '+t('লগ','Logs')+' · '+esc(x.date)+' · '+nb(x.entries.length)+t('টি সেশন',' sessions')+' · '+fmtTime(tot)}
 var ks=Object.keys(x.time),tt=ks.reduce(function(s,k){return s+(+x.time[k]||0)},0);return '⏱ '+t('পড়ার সময়','Reading time')+' · '+nb(ks.length)+t('টি প্রশ্ন',' questions')+' · '+fmtTime(tt)}
function restore(x){
 if(x.k==='logs'){var today=localDayKey();
  if(x.date===today){ensureRemDay();var seen={};REM.entries.forEach(function(e){seen[e.id+'|'+e.startAt]=1});x.entries.forEach(function(e){if(!seen[e.id+'|'+e.startAt])REM.entries.push(e)});saveRem();renderRem()}
  else archiveRem({date:x.date,entries:x.entries})}
 else{S.time=S.time||{};S.lastRead=S.lastRead||{};Object.keys(x.time).forEach(function(k){S.time[k]=(+S.time[k]||0)+(+x.time[k]||0)});Object.keys(x.last||{}).forEach(function(k){if(!(+S.lastRead[k]>+x.last[k]))S.lastRead[k]=x.last[k]});saveMarks();try{render()}catch(e){}try{renderRem()}catch(e){}}}
function openBin(){
 var w=modal('binmod','♻️ '+t('রিসাইকেল বিন','Recycle Bin'),'<div class="meta">'+t('মোছা লগ ও সময় এখানে থাকে পরের দিন রাত ১১:৫৯ পর্যন্ত। তারপর নিজে নিজেই স্থায়ীভাবে মুছে যায়।','Deleted logs and times stay here until 11:59 PM of the next day, then are removed permanently.')+'</div><div class="fslist" id="binlist"></div><div class="bar"><button type="button" class="o dg" id="binclr">🗑 '+t('বিন খালি করুন','Empty bin')+'</button></div><div class="st" id="binst"></div>');
 var list=w.querySelector('#binlist'),st=w.querySelector('#binst');
 function draw(){var a=purge().slice().sort(function(x,y){return y.ts-x.ts});bbadge();
  list.innerHTML=a.length?a.map(function(x){return '<div class="fsrow" data-id="'+esc(x.id)+'"><div class="fsm"><b>'+label(x)+'</b><div class="meta">'+t('মোছা: ','Deleted: ')+esc(when(x.ts))+' · '+t('মেয়াদ: ','Until: ')+esc(when(x.exp))+'</div></div><div class="fsa"><button type="button" class="o fsb" data-a="res" title="'+t('ফিরিয়ে আনুন','Restore')+'">♻</button><button type="button" class="o dg fsb" data-a="del" title="'+t('স্থায়ীভাবে মুছুন','Delete permanently')+'">✕</button></div></div>'}).join(''):'<div class="meta" style="padding:18px 4px">'+t('রিসাইকেল বিন খালি।','The recycle bin is empty.')+'</div>';
  w.querySelector('#binclr').disabled=!a.length}
 list.addEventListener('click',function(e){var b=e.target.closest('button[data-a]');if(!b)return;var id=b.closest('.fsrow').dataset.id,a=purge(),x=a.filter(function(y){return y.id===id})[0];if(!x){draw();return}
  if(b.dataset.a==='res'){restore(x);bsave(a.filter(function(y){return y.id!==id}));draw();st.textContent=t('ফিরিয়ে আনা হয়েছে ✓','Restored ✓')}
  else appConfirm(t('এটি স্থায়ীভাবে মুছে ফেলবেন? আর ফেরানো যাবে না।','Delete this permanently? It cannot be restored.'),t('মুছুন','Delete'),function(){bsave(a.filter(function(y){return y.id!==id}));draw();st.textContent=t('স্থায়ীভাবে মুছে গেছে ✓','Deleted permanently ✓')})});
 w.querySelector('#binclr').onclick=function(){appConfirm(t('রিসাইকেল বিনের সবকিছু স্থায়ীভাবে মুছে ফেলবেন? আর কোথাও থাকবে না।','Empty the recycle bin? Everything in it is deleted permanently.'),t('খালি করুন','Empty'),function(){bsave([]);draw();st.textContent=t('বিন খালি করা হয়েছে ✓','Bin emptied ✓')})};
 draw()}

/* ---------- Reminisce delete buttons now send items to the bin ---------- */
function msgBin(){return t('\n\nরিসাইকেল বিনে থাকবে (পরের দিন রাত ১১:৫৯ পর্যন্ত)।','\n\nIt will stay in the Recycle Bin until 11:59 PM tomorrow.')}
function resetAllTimes(){Object.keys(openTimers).forEach(function(k){delete openTimers[k]});openAnswers.clear();S.time={};S.lastRead={};saveMarks();render();try{renderRem()}catch(e){}bbadge()}
var rl=document.getElementById('resetRemLogs');if(rl)rl.onclick=function(){appConfirm(t('আজকের Reminisce লগ মুছে ফেলবেন?','Remove today’s Reminisce logs?')+msgBin(),t('মুছুন','Remove'),function(){BIN.addLogs();REM={date:localDayKey(),entries:[]};saveRem();renderRem();bbadge()})};
var rt=document.getElementById('resetStudyTime');if(rt)rt.onclick=function(){appConfirm(t('সব প্রশ্নের জমা পড়ার সময় রিসেট করবেন?','Reset all accumulated reading times?')+msgBin(),t('রিসেট','Reset'),function(){BIN.addTime();resetAllTimes()})};
var ct=document.getElementById('cleartimes');if(ct)ct.onclick=function(){appConfirm(t('সব প্রশ্নের পড়ার সময় মুছে ফেলবেন?','Delete all reading times?')+msgBin(),t('মুছুন','Clear'),function(){BIN.addTime();resetAllTimes()})};
var bo=document.getElementById('binOpenBtn');if(bo)bo.onclick=openBin;
var dl=document.getElementById('dlOpenBtn');if(dl)dl.onclick=openDl;
var _al=typeof applyLang==='function'?applyLang:null;if(_al)applyLang=function(){var r=_al.apply(this,arguments);try{badge();bbadge()}catch(e){}return r};
purge();bbadge();badge();setInterval(function(){purge();bbadge()},60000);
/* ask the browser not to evict the store; harmless if unsupported */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
})();
