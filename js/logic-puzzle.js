/* লজিক পাজল — সিচুয়েশনাল চয়েস · কন্ডিশন→আউটকাম ম্যাচিং · সিকোয়েন্স সাজানো
   উত্তরগুলো কোড দিয়ে সিমুলেট করে বের করা হয়, তাই প্রতিবার নতুন পাজল আসে এবং উত্তর সবসময় সঠিক। */
(function(){
if(window.LogicPuzzle)return;
var LS='itqa_lp',st={ok:0,n:0,streak:0,best:0},tab='situ',root=null,cur=null,lastKey={};
try{var s0=JSON.parse(localStorage.getItem(LS)||'null');if(s0)st.best=s0.best|0}catch(e){}
function save(){try{localStorage.setItem(LS,JSON.stringify({best:st.best}))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function R(n){return Math.floor(Math.random()*n)}
function pick(a){return a[R(a.length)]}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=R(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function num(x){return String(Math.round(x*100)/100)}

/* ---------- সিমুলেশন ---------- */
function sim(refs,F,algo){var fr=[],ld={},us={},faults=0,tr=[];
 refs.forEach(function(p,i){var hit=fr.indexOf(p)>=0,v=null;
  if(!hit){faults++;
   if(fr.length<F)fr.push(p);
   else{v=fr[0];fr.forEach(function(q){var a=algo==='LRU'?us[q]:ld[q],b=algo==='LRU'?us[v]:ld[v];if(a<b)v=q});fr[fr.indexOf(v)]=p}
   ld[p]=i}
  us[p]=i;tr.push({p:p,hit:hit,v:v,fr:fr.slice()})});
 return{faults:faults,tr:tr,ld:ld,us:us}}
function refsOf(n,k){var r=[];for(var i=0;i<n;i++)r.push(1+R(k));return r}

/* ---------- ১) সিচুয়েশনাল চয়েস ---------- */
function gPage(){for(;;){
 var algo=pick(['LRU','FIFO']),refs=refsOf(10,5),pre=sim(refs.slice(0,-1),3,algo),full=sim(refs,3,algo),last=full.tr[9];
 if(last.hit||pre.tr[8].fr.length<3)continue;
 var fr=pre.tr[8].fr,p=refs[9],other=[1,2,3,4,5].filter(function(x){return fr.indexOf(x)<0&&x!==p});
 var opts=shuf(fr.concat(other[0]!=null?[other[0]]:[])).map(String),det=fr.map(function(q){return 'Page '+q+(algo==='LRU'?' — শেষ ব্যবহার ধাপ '+(pre.us[q]+1):' — লোড হয়েছে ধাপ '+(pre.ld[q]+1))}).join('; ');
 return{tag:'🎯 Page Replacement · '+algo,title:'ফ্রেম ৩টি, অ্যালগরিদম '+algo+'। এখন কোন page বের হবে?',
  body:'<div>রেফারেন্স স্ট্রিং: '+refs.slice(0,-1).map(function(x){return '<span class="lp-chip">'+x+'</span>'}).join('')+'</div><div>ফ্রেমে এখন আছে: <b>'+shuf(fr).join(', ')+'</b></div><div>নতুন রিকোয়েস্ট: <b>Page '+p+'</b> (ফ্রেমে নেই → page fault)</div>',
  opts:opts,ans:opts.indexOf(String(last.v)),exp:(algo==='LRU'?'LRU: সবচেয়ে আগে ব্যবহৃত page বাদ যায়।':'FIFO: সবচেয়ে আগে ঢোকা page বাদ যায়।')+' '+det+' ⇒ Page '+last.v+' বের হবে।'}}}
function gFault(){for(;;){
 var algo=pick(['LRU','FIFO']),F=pick([3,4]),refs=refsOf(11,5),r=sim(refs,F,algo),c=r.faults,set={};
 set[c]=1;[c-2,c-1,c+1,c+2].forEach(function(x){if(x>=F&&x<=11)set[x]=1});
 var o=Object.keys(set).map(Number);if(o.length<4)continue;
 o=shuf(o.sort(function(a,b){return Math.abs(a-c)-Math.abs(b-c)}).slice(0,4));
 return{tag:'🎯 Page Fault গণনা · '+algo,title:algo+', ফ্রেম '+F+' — মোট কতটি page fault হবে?',
  body:'<div>রেফারেন্স স্ট্রিং: '+refs.map(function(x){return '<span class="lp-chip">'+x+'</span>'}).join('')+'</div>',
  opts:o.map(String),ans:o.indexOf(c),exp:'ধাপে ধাপে (✗ = fault, ✓ = hit): '+r.tr.map(function(t){return t.p+(t.hit?'✓':'✗')}).join(' ')+' ⇒ মোট '+c+'টি fault।'}}}
function gBank(){for(;;){
 var av=1+R(4),P=[],i;for(i=0;i<4;i++){var a=R(5),nd=1+R(6);P.push({a:a,nd:nd,m:a+nd})}
 var ok=P.map(function(p){return p.nd<=av}),k=ok.indexOf(true);if(ok.filter(Boolean).length!==1)continue;
 var tb='<table class="lp-t"><tr><th></th><th>Allocation</th><th>Max</th><th>Need</th></tr>'+P.map(function(p,j){return '<tr><td>P'+j+'</td><td>'+p.a+'</td><td>'+p.m+'</td><td>'+p.nd+'</td></tr>'}).join('')+'</table>';
 return{tag:'🎯 Deadlock Avoidance',title:'একটি রিসোর্স টাইপ নিয়ে সিস্টেম চলছে, Available = '+av+'। কোন প্রসেসকে এখন রিসোর্স দিলে সে শেষ করে সব ফেরত দিতে পারবে (সিস্টেম block হবে না)?',
  body:tb,opts:P.map(function(p,j){return 'P'+j}),ans:k,exp:'Need ≤ Available হলেই প্রসেস শেষ হতে পারে। শুধু P'+k+'-এর Need ('+P[k].nd+') ≤ '+av+'। সে শেষ করলে Available হবে '+av+' + '+P[k].a+' = '+(av+P[k].a)+'। বাকিদের Need এখন Available-এর চেয়ে বেশি, তাই তাদের দিলে wait/deadlock ঝুঁকি।'}}}
var EDG=[['A','B'],['A','C'],['B','C'],['B','D'],['C','D'],['C','E'],['D','E']];
function gRoute(){for(;;){
 var w={};EDG.forEach(function(e){w[e[0]+e[1]]=w[e[1]+e[0]]=1+R(9)});
 var paths=[];(function dfs(n,path,c){if(n==='E'){paths.push({p:path.join(' → '),c:c});return}
  EDG.forEach(function(e){var m=e[0]===n?e[1]:e[1]===n?e[0]:null;if(m&&path.indexOf(m)<0)dfs(m,path.concat(m),c+w[n+m])})})('A',['A'],0);
 paths.sort(function(a,b){return a.c-b.c});if(paths.length<4||paths[0].c===paths[1].c)continue;
 var o=shuf([paths[0]].concat(shuf(paths.slice(1)).slice(0,3)));
 return{tag:'🎯 Routing · Shortest Path',title:'A থেকে E-তে প্যাকেট পাঠাতে সবচেয়ে কম মোট খরচের রুট কোনটি?',
  body:'<div>লিংক ও খরচ: '+EDG.map(function(e){return '<span class="lp-chip">'+e[0]+'–'+e[1]+': '+w[e[0]+e[1]]+'</span>'}).join('')+'</div>',
  opts:o.map(function(x){return x.p}),ans:o.indexOf(paths[0]),exp:o.map(function(x){return x.p+' = '+x.c}).join('; ')+' ⇒ সর্বনিম্ন '+paths[0].c+', রুট: '+paths[0].p+'।'}}}

/* ---------- ২) কন্ডিশন ও আউটকাম ---------- */
function gAmat(){for(;;){
 var h=pick([1,2,3,5]),r=pick([0.8,0.9,0.95,0.98]),p=pick([20,40,50,100]),c=h+(1-r)*p,m=1-r;
 var cand=[r*h+m*p,h+r*p,m*p,h+m*p+h,h+m*(p-h)],set={},o=[c];
 cand.forEach(function(x){if(Math.abs(x-c)>0.005&&!set[num(x)]){set[num(x)]=1;o.push(x)}});
 if(o.length<4)continue;o=[o[0]].concat(shuf(o.slice(1)).slice(0,3));o=shuf(o);
 return{tag:'🎯 Cache Hit / Miss',title:'Cache hit time = '+h+' ns, hit ratio = '+Math.round(r*100)+'%, miss penalty = '+p+' ns। Effective Access Time কত?',
  body:'<div>সূত্র: EAT = Hit time + (Miss ratio × Miss penalty)</div>',opts:o.map(function(x){return num(x)+' ns'}),ans:o.indexOf(c),
  exp:'Miss ratio = '+num(m)+'। EAT = '+h+' + ('+num(m)+' × '+p+') = '+num(c)+' ns।'}}}
var MATCH=[
 {tag:'🔗 Deadlock Prevention',title:'কোন কৌশল deadlock-এর কোন শর্ত ভাঙে?',pairs:[
  ['সব রিসোর্স একসাথে রিকোয়েস্ট করতে বাধ্য করা','Hold and Wait'],['রিসোর্সে নম্বর দিয়ে ক্রমানুসারে চাওয়া','Circular Wait'],
  ['প্রয়োজনে রিসোর্স জোর করে কেড়ে নেওয়া','No Preemption'],['প্রিন্টারে Spooling ব্যবহার','Mutual Exclusion']]},
 {tag:'🔗 Cache',title:'কন্ডিশন মিলিয়ে ফলাফল বেছে নিন',pairs:[
  ['চাওয়া ব্লক cache-এ আছে','Cache Hit — দ্রুত ডেটা পাওয়া'],['চাওয়া ব্লক cache-এ নেই','Cache Miss — main memory থেকে আনতে হবে'],
  ['Write-through নীতি','প্রতি write-এ cache ও memory দুটোই আপডেট'],['Write-back নীতি','dirty ব্লক বাদ যাওয়ার সময় memory-তে লেখা']]},
 {tag:'🔗 Network',title:'নেটওয়ার্ক কন্ডিশন অনুযায়ী ফলাফল কী?',pairs:[
  ['TCP-তে প্যাকেট ড্রপ হলো','ACK না আসায় timeout-এ retransmit'],['UDP-তে প্যাকেট ড্রপ হলো','কোনো retransmit নেই, ডেটা হারায়'],
  ['Latency বেড়ে গেল','RTT বাড়ে, রেসপন্স ধীর হয়'],['TCP-তে segment ক্রমহীনভাবে এলো','Sequence number দিয়ে receiver ঠিক ক্রমে সাজায়']]},
 {tag:'🔗 Page Replacement',title:'বর্ণনা দেখে অ্যালগরিদম চিনুন',pairs:[
  ['সবচেয়ে আগে ঢোকা page বাদ যায়','FIFO'],['সবচেয়ে আগে ব্যবহার হয়েছে এমন page বাদ যায়','LRU'],
  ['ভবিষ্যতে সবচেয়ে দেরিতে লাগবে এমন page বাদ যায়','Optimal'],['ফ্রেম বাড়ালে fault বাড়তে পারে','FIFO-তে Belady\'s anomaly']]}];

/* ---------- ৩) সিকোয়েন্স ---------- */
var SEQ=[
 {tag:'🔢 TCP',title:'TCP 3-way handshake সাজান',steps:['Client → Server: SYN পাঠায়','Server → Client: SYN + ACK পাঠায়','Client → Server: ACK পাঠায়','কানেকশন তৈরি, ডেটা ট্রান্সফার শুরু']},
 {tag:'🔢 Virtual Memory',title:'Page fault হ্যান্ডলিংয়ের ধাপ সাজান',steps:['প্রসেস memory-তে নেই এমন page চায় (trap)','OS রেফারেন্সটি বৈধ কিনা যাচাই করে','ডিস্কে page খুঁজে একটি free frame ঠিক করে','page ডিস্ক থেকে frame-এ লোড হয়','page table আপডেট করা হয়','ইনস্ট্রাকশন আবার চালু হয়']},
 {tag:'🔢 DNS',title:'DNS রেজোলিউশনের ধাপ সাজান',steps:['ব্রাউজার/OS cache চেক','Recursive resolver-এ কোয়েরি','Root server TLD server-এর ঠিকানা দেয়','TLD server authoritative server-এর ঠিকানা দেয়','Authoritative server IP ফেরত দেয়']},
 {tag:'🔢 Compiler',title:'Compiler-এর ফেজ সাজান',steps:['Lexical Analysis','Syntax Analysis','Semantic Analysis','Intermediate Code Generation','Code Optimization','Code Generation']},
 {tag:'🔢 SQL',title:'SQL কুয়েরির লজিক্যাল এক্সিকিউশন ক্রম সাজান',steps:['FROM','WHERE','GROUP BY','HAVING','SELECT','ORDER BY']},
 {tag:'🔢 Boot',title:'কম্পিউটার বুটের ধাপ সাজান',steps:['পাওয়ার অন ও BIOS/UEFI POST','Bootloader লোড','Kernel মেমোরিতে লোড','Init/systemd সার্ভিস চালু','লগইন স্ক্রিন']}];

/* ---------- UI ---------- */
function css(){if(document.getElementById('lpCss'))return;var s=document.createElement('style');s.id='lpCss';
 s.textContent='#lpRoot{position:fixed;inset:0;z-index:9999;overflow:auto;padding:12px 12px 80px}#lpRoot .lp-in{max-width:760px;margin:0 auto}.lp-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}.lp-tabs{display:flex;gap:6px;overflow-x:auto;margin:8px 0}.lp-tabs button[aria-pressed=true]{font-weight:700;outline:2px solid currentColor}.lp-t{border-collapse:collapse;width:100%;margin:8px 0;font-size:14px}.lp-t td,.lp-t th{border:1px solid rgba(128,128,128,.4);padding:4px 8px;text-align:center}.lp-chip{display:inline-block;padding:2px 10px;margin:2px;border:1px solid rgba(128,128,128,.5);border-radius:999px}.lp-row{display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap}.lp-row>span{flex:2;min-width:180px}.lp-row select{flex:1;min-width:150px}.lp-ok{outline:2px solid #22c55e;border-radius:8px}.lp-bad{outline:2px solid #ef4444;border-radius:8px}.lp-exp{margin-top:10px;display:none}.lp-sel{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.lp-ord{margin:8px 0;padding-left:22px}.lp-ord li{margin:4px 0}';
 document.head.appendChild(s)}
function build(){css();if(root)return;root=document.createElement('div');root.id='lpRoot';root.setAttribute('role','dialog');root.setAttribute('aria-label','লজিক পাজল');root.hidden=true;document.body.appendChild(root);
 root.addEventListener('click',onClick);root.addEventListener('change',onChange)}
function head(){return '<div class="lp-top"><b style="font-size:20px">🧩 লজিক পাজল</b><span class="pill">✅ '+st.ok+'/'+st.n+' · 🔥 '+st.streak+' · 🏆 '+st.best+'</span><button type="button" class="o" data-a="close">✕</button></div>'+
 '<div class="lp-tabs">'+[['situ','🎯 সিচুয়েশন'],['cond','🔗 কন্ডিশন → ফলাফল'],['seq','🔢 সিকোয়েন্স']].map(function(t){return '<button type="button" class="o" data-a="tab" data-t="'+t[0]+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>'}
function nextBtn(){return '<div class="mcq-actions" style="margin-top:10px"><button type="button" data-a="next">পরের পাজল ▶</button></div>'}
function fresh(key,n){var i;do{i=R(n)}while(n>1&&lastKey[key]===i);lastKey[key]=i;return i}
function next(){var g;
 if(tab==='situ'){g=pick([gPage,gFault,gBank,gRoute])();g.kind='mcq'}
 else if(tab==='cond'){if(R(3)===0){g=gAmat();g.kind='mcq'}else{var m=MATCH[fresh('m',MATCH.length)];g={kind:'match',tag:m.tag,title:m.title,pairs:m.pairs,outs:shuf(m.pairs.map(function(p){return p[1]}))}}}
 else{var s=SEQ[fresh('s',SEQ.length)];g={kind:'seq',tag:s.tag,title:s.title,items:shuf(s.steps.map(function(t,i){return{t:t,k:i}})),picked:[],steps:s.steps}}
 g.done=false;cur=g;draw()}
function draw(){var g=cur,h='<div class="lp-in">'+head()+'<div class="mcq-card"><div class="meta">'+esc(g.tag)+'</div><div class="mcq-q">'+esc(g.title)+'</div>';
 if(g.kind==='mcq')h+=g.body+'<div class="mcq-opts">'+g.opts.map(function(o,i){return '<button type="button" class="mcq-opt" data-a="pick" data-i="'+i+'"><span class="lt">'+'ABCD'[i]+'</span><span class="t">'+esc(o)+'</span></button>'}).join('')+'</div>';
 else if(g.kind==='match')h+=g.pairs.map(function(p,i){return '<div class="lp-row" id="lpr'+i+'"><span>'+esc(p[0])+'</span><select data-i="'+i+'"><option value="">— বেছে নিন —</option>'+g.outs.map(function(o){return '<option>'+esc(o)+'</option>'}).join('')+'</select></div>'}).join('')+'<div class="mcq-actions"><button type="button" data-a="chk">চেক করুন</button></div>';
 else h+='<div class="meta">ধাপগুলোতে ট্যাপ করে সঠিক ক্রমে সাজান (বসানো ধাপে ট্যাপ করলে সরে যাবে):</div><div class="lp-sel">'+
  g.items.filter(function(x){return g.picked.indexOf(x)<0}).map(function(x){return '<button type="button" class="o" data-a="add" data-k="'+x.k+'">'+esc(x.t)+'</button>'}).join('')+'</div><ol class="lp-ord">'+
  g.picked.map(function(x){return '<li><button type="button" class="o" data-a="del" data-k="'+x.k+'">'+esc(x.t)+'</button></li>'}).join('')+'</ol><div class="mcq-actions"><button type="button" data-a="chk"'+(g.picked.length===g.items.length?'':' disabled')+'>চেক করুন</button><button type="button" class="o" data-a="reset">রিসেট</button></div>';
 root.innerHTML=h+'<div class="mcq-exp lp-exp" id="lpExp"></div><div id="lpNext"></div></div></div>'}
function finish(ok,exp){var g=cur;if(g.done)return;g.done=true;st.n++;if(ok){st.ok++;st.streak++;if(st.streak>st.best){st.best=st.streak;save()}}else st.streak=0;
 var e=document.getElementById('lpExp');e.style.display='block';e.innerHTML='<b>'+(ok?'✅ সঠিক!':'❌ ভুল')+'</b><br>'+exp;document.getElementById('lpNext').innerHTML=nextBtn();
 var p=root.querySelector('.pill');if(p)p.textContent='✅ '+st.ok+'/'+st.n+' · 🔥 '+st.streak+' · 🏆 '+st.best}
function onClick(ev){var b=ev.target.closest('button[data-a]');if(!b)return;var a=b.dataset.a,g=cur;
 if(a==='close')return close();
 if(a==='tab'){tab=b.dataset.t;return next()}
 if(a==='next')return next();
 if(a==='pick'&&g&&!g.done){var i=+b.dataset.i;root.querySelectorAll('.mcq-opt').forEach(function(o,j){o.classList.add('disabled');if(j===g.ans)o.classList.add('correct');else if(j===i)o.classList.add('wrong')});finish(i===g.ans,esc(g.exp))}
 else if(a==='add'||a==='del'||a==='reset'){if(g.done)return;var k=+b.dataset.k;
  if(a==='add')g.picked.push(g.items.filter(function(x){return x.k===k})[0]);else if(a==='del')g.picked=g.picked.filter(function(x){return x.k!==k});else g.picked=[];draw()}
 else if(a==='chk'){if(g.done)return;
  if(g.kind==='seq'){var ok=g.picked.every(function(x,i){return x.k===i});root.querySelectorAll('.lp-ord li').forEach(function(li,i){li.classList.add(g.picked[i].k===i?'lp-ok':'lp-bad')});
   finish(ok,'সঠিক ক্রম: '+g.steps.map(function(s,i){return (i+1)+'. '+esc(s)}).join(' → '))}
  else{var all=true,bad=[];g.pairs.forEach(function(p,i){var r=document.getElementById('lpr'+i),v=r.querySelector('select').value,good=v===p[1];r.classList.add(good?'lp-ok':'lp-bad');if(!good){all=false;bad.push(esc(p[0])+' → <b>'+esc(p[1])+'</b>')}});
   finish(all,all?'সবগুলো মিলেছে।':'সঠিক উত্তর: '+bad.join('; '))}}}
function onChange(ev){var s=ev.target;if(s.tagName!=='SELECT'||!cur||cur.kind!=='match'||cur.done)return;s.parentNode.classList.remove('lp-ok','lp-bad')}
function open(){build();var cs=getComputedStyle(document.body),bg=cs.backgroundColor;
 root.style.background=(!bg||bg==='rgba(0, 0, 0, 0)')?'Canvas':bg;root.style.color=cs.color;root.hidden=false;document.body.style.overflow='hidden';next()}
function close(){if(!root)return;root.hidden=true;document.body.style.overflow=''}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root&&!root.hidden)close()});
window.LogicPuzzle={open:open,close:close,_t:{gPage:gPage,gFault:gFault,gBank:gBank,gRoute:gRoute,gAmat:gAmat,sim:sim,MATCH:MATCH,SEQ:SEQ}};
})();
