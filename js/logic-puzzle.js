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


/* ---------- নতুন জেনারেটর ---------- */
function mk(c,cands,fill){var seen={},o=[c];seen[c]=1;cands.forEach(function(x){if(x!=null&&!seen[x]){seen[x]=1;o.push(x)}});
 for(var k=1;o.length<4&&fill&&k<20;k++){var x=fill(k);if(x!=null&&!seen[x]){seen[x]=1;o.push(x)}}
 if(o.length<4)return null;o=[o[0]].concat(shuf(o.slice(1)).slice(0,3));o=shuf(o);return{opts:o,ans:o.indexOf(c)}}
function schedRun(P,algo){var t=0,left=P.map(function(p,i){return i}),ord=[],wait=0;
 while(left.length){var rd=left.filter(function(i){return P[i].at<=t});
  if(!rd.length){t=Math.min.apply(null,left.map(function(i){return P[i].at}));continue}
  rd.sort(function(a,b){return algo==='SJF'?(P[a].bt-P[b].bt)||(P[a].at-P[b].at)||(a-b):(P[a].at-P[b].at)||(a-b)});
  var i=rd[0];wait+=t-P[i].at;t+=P[i].bt;ord.push(i);left.splice(left.indexOf(i),1)}
 return{ord:ord,avg:wait/P.length}}
function ordStr(o){return o.map(function(i){return 'P'+i}).join(' → ')}
function gSched(){for(;;){
 var P=[],i;for(i=0;i<4;i++)P.push({at:R(5),bt:1+R(8)});
 var f=schedRun(P,'FCFS'),j=schedRun(P,'SJF'),mode=pick(['wait','order']),algo=pick(['FCFS','SJF']),me=algo==='FCFS'?f:j,other=algo==='FCFS'?j:f,r;
 if(f.ord.join()===j.ord.join()||Math.abs(f.avg-j.avg)<0.01)continue;
 if(mode==='order'){var perms=[];for(i=0;i<6;i++)perms.push(shuf([0,1,2,3]));r=mk(ordStr(me.ord),[ordStr(other.ord)].concat(perms.map(ordStr)))}
 else r=mk(num(me.avg),[num(other.avg)],function(k){var x=me.avg+(k%2?1:-1)*Math.ceil(k/2)*0.25;return x>=0?num(x):null});
 if(!r)continue;
 var tb='<table class="lp-t"><tr><th></th><th>Arrival</th><th>Burst</th></tr>'+P.map(function(p,k){return '<tr><td>P'+k+'</td><td>'+p.at+'</td><td>'+p.bt+'</td></tr>'}).join('')+'</table>';
 return{tag:'🎯 CPU Scheduling · '+algo,title:mode==='order'?'Non-preemptive '+algo+'-এ প্রসেসগুলো কোন ক্রমে চলবে?':'Non-preemptive '+algo+'-এ গড় waiting time কত?',
  body:tb+(algo==='SJF'?'<div class="meta">সমান burst হলে আগে আসা প্রসেস আগে চলে</div>':''),opts:r.opts,ans:r.ans,
  exp:algo+' ক্রম: '+ordStr(me.ord)+'। গড় waiting time = '+num(me.avg)+' (Waiting = শুরুর সময় − Arrival)।'}}}
function gSem(){for(;;){
 var v=2+R(3),val=v,bl=0,ops=[],tr=[],i,n=6+R(2);
 for(i=0;i<n;i++){var w=R(5)<3;ops.push(w?'wait':'signal');
  if(w){if(val>0)val--;else bl++}else{if(bl>0)bl--;else val++}tr.push('S='+val+',blocked='+bl)}
 var f=function(a,b){return a<0||b<0?null:'S = '+a+', blocked = '+b},c=f(val,bl),r=mk(c,[f(val+1,bl),f(val-1,bl),f(val,bl+1),f(val,bl-1),f(bl,val)]);if(!r)continue;
 return{tag:'🎯 Semaphore',title:'Counting semaphore S-এর শুরুর মান '+v+'। নিচের অপারেশনগুলো (বিভিন্ন প্রসেস থেকে) ক্রমে ঘটলে শেষে অবস্থা কী?',
  body:'<div>'+ops.map(function(o,k){return '<span class="lp-chip">'+(k+1)+'. '+o+'(S)</span>'}).join('')+'</div><div class="meta">wait: মান > 0 হলে কমে, নইলে প্রসেস block হয়। signal: block-করা প্রসেস থাকলে একটিকে জাগায়, নইলে মান বাড়ে।</div>',
  opts:r.opts,ans:r.ans,exp:'ধাপে ধাপে: '+ops.map(function(o,k){return o+' → ('+tr[k]+')'}).join('; ')+'।'}}}
function diskRun(h,req,algo){var ord=[],pos=h,left=req.slice(),tie=false;
 if(algo==='FCFS')ord=req.slice();
 else if(algo==='SSTF'){while(left.length){left.sort(function(a,b){return Math.abs(a-pos)-Math.abs(b-pos)});if(left.length>1&&Math.abs(left[0]-pos)===Math.abs(left[1]-pos))tie=true;pos=left.shift();ord.push(pos)}}
 else{var up=req.filter(function(x){return x>h}).sort(function(a,b){return a-b}),dn=req.filter(function(x){return x<h}).sort(function(a,b){return b-a});ord=up.concat(dn)}
 var tot=0;pos=h;ord.forEach(function(x){tot+=Math.abs(x-pos);pos=x});return{ord:ord,tot:tot,tie:tie}}
function gDisk(){for(;;){
 var h=20+R(160),req=[];while(req.length<6){var x=R(200);if(req.indexOf(x)<0&&x!==h)req.push(x)}
 var A=['FCFS','SSTF','LOOK'],a=pick(A),rs={};A.forEach(function(k){rs[k]=diskRun(h,req,k)});if(rs.SSTF.tie)continue;
 var c=rs[a].tot,r=mk(String(c),A.filter(function(k){return k!==a}).map(function(k){return String(rs[k].tot)}),function(k){return String(c+(k%2?1:-1)*Math.ceil(k/2)*8)});if(!r)continue;
 return{tag:'🎯 Disk Scheduling · '+a,title:a+'-এ হেড মোট কত সিলিন্ডার সরবে?',
  body:'<div>হেড এখন: <b>'+h+'</b></div><div>রিকোয়েস্ট কিউ: '+req.map(function(x){return '<span class="lp-chip">'+x+'</span>'}).join('')+'</div>'+(a==='LOOK'?'<div class="meta">LOOK: হেড আগে বড় সিলিন্ডারের দিকে যায়, শেষ রিকোয়েস্টে পৌঁছে উল্টো ঘোরে</div>':''),
  opts:r.opts,ans:r.ans,exp:a+' ক্রম: '+h+' → '+rs[a].ord.join(' → ')+' ⇒ মোট '+c+' সিলিন্ডার।'}}}
/* ---------- DSA: Tree traversal, Sorting ট্রেস, Postfix ---------- */
function chips(a){return a.map(function(x){return '<span class="lp-chip">'+x+'</span>'}).join('')}
function bst(keys){var root=null;keys.forEach(function(k){var n={k:k,l:null,r:null};if(!root){root=n;return}
  var c=root;for(;;){var s=k<c.k?'l':'r';if(!c[s]){c[s]=n;return}c=c[s]}});return root}
function walk(n,type,out){if(!n)return out;if(type==='Preorder')out.push(n.k);walk(n.l,type,out);if(type==='Inorder')out.push(n.k);walk(n.r,type,out);if(type==='Postorder')out.push(n.k);return out}
function levels(root){var q=[root],o=[];while(q.length){var n=q.shift();o.push(n.k);if(n.l)q.push(n.l);if(n.r)q.push(n.r)}return o}
function gTree(){for(;;){
  var keys=shuf([10,20,30,40,50,60,70,80,90]).slice(0,7),t=bst(keys),type=pick(['Preorder','Postorder','Level order']);
  var all={'Preorder':walk(t,'Preorder',[]),'Inorder':walk(t,'Inorder',[]),'Postorder':walk(t,'Postorder',[]),'Level order':levels(t)};
  var str=function(a){return a.join(', ')},r=mk(str(all[type]),Object.keys(all).map(function(k){return str(all[k])}).concat([str(keys)]));if(!r)continue;
  return{tag:'🎯 BST · '+type,title:'নিচের সংখ্যাগুলো ক্রমানুসারে ফাঁকা BST-তে insert করলে '+type+' traversal কী হবে?',
   body:'<div>Insert ক্রম: '+chips(keys)+'</div>',opts:r.opts,ans:r.ans,
   exp:type+': '+str(all[type])+'। তুলনার জন্য Inorder (সবসময় sorted): '+str(all.Inorder)+'।'}}}
function sortPass(a,algo,passes){a=a.slice();var n=a.length,i,j,t,m;
  for(i=0;i<passes;i++){
   if(algo==='Bubble Sort'){for(j=0;j<n-1-i;j++)if(a[j]>a[j+1]){t=a[j];a[j]=a[j+1];a[j+1]=t}}
   else if(algo==='Selection Sort'){m=i;for(j=i+1;j<n;j++)if(a[j]<a[m])m=j;t=a[i];a[i]=a[m];a[m]=t}
   else{t=a[i+1];for(j=i;j>=0&&a[j]>t;j--)a[j+1]=a[j];a[j+1]=t}}
  return a}
function gSort(){for(;;){
  var names=['Bubble Sort','Selection Sort','Insertion Sort'],algo=pick(names),a=shuf([11,14,19,23,27,35,42,58,64]).slice(0,6);
  var str=function(x){return x.join(', ')},c=str(sortPass(a,algo,2));
  var r=mk(c,names.map(function(n){return str(sortPass(a,n,2))}).concat([str(sortPass(a,algo,1)),str(sortPass(a,algo,3))]));if(!r)continue;
  return{tag:'🎯 Sorting ট্রেস · '+algo,title:algo+' (ছোট থেকে বড়) — ২টি pass শেষে array কেমন হবে?',
   body:'<div>শুরুর array: '+chips(a)+'</div>'+(algo==='Insertion Sort'?'<div class="meta">প্রতি pass-এ পরের একটি element সঠিক জায়গায় বসে (২য় element থেকে শুরু)।</div>':''),
   opts:r.opts,ans:r.ans,exp:'Pass 1: '+str(sortPass(a,algo,1))+' → Pass 2: '+c}}}
function gPost(){for(;;){
  var v=[2+R(8),2+R(8),2+R(8),2+R(8)],o=[pick(['+','-','*']),pick(['+','-','*']),pick(['+','-','*'])];
  var shape=pick([['n','n','o','n','n','o','o'],['n','n','n','o','o','n','o'],['n','n','o','n','o','n','o']]);
  var vi=0,oi=0,tok=shape.map(function(s){return s==='n'?v[vi++]:o[oi++]});
  var run=function(swap){var s=[],steps=[];tok.forEach(function(x){if(typeof x==='number'){s.push(x);return}
    var b=s.pop(),a=s.pop(),l=swap?b:a,m=swap?a:b,z=x==='+'?l+m:x==='-'?l-m:l*m;s.push(z);steps.push(l+' '+x+' '+m+' = '+z)});return{v:s[0],steps:steps}};
  var res=run(false),r=mk(String(res.v),[String(run(true).v),String(-res.v)],function(k){return String(res.v+(k%2?1:-1)*(Math.ceil(k/2)+1))});if(!r)continue;
  return{tag:'🎯 Stack · Postfix',title:'এই postfix expression-এর মান কত?',body:'<div>'+chips(tok)+'</div>',opts:r.opts,ans:r.ans,
   exp:'Operator পেলে stack থেকে দুটি pop হয় (আগে pop হওয়াটি ডান পাশে): '+res.steps.join('; ')+' ⇒ '+res.v}}}

/* ---------- SQL আউটপুট ---------- */
function tbl(head,rows){return '<table class="lp-t"><tr>'+head.map(function(h){return '<th>'+h+'</th>'}).join('')+'</tr>'+rows.map(function(r){return '<tr>'+r.map(function(v){return '<td>'+(v==null?'NULL':v)+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
function gSql(){for(;;){
  var names=shuf(['Rahim','Karim','Mina','Sadia','Tuhin','Nila']),D=['IT','HR','Ops'],sal=[20,30,40,50,60];
  var E=names.map(function(n){return[n,pick(D),pick(sal)]});E[R(6)][2]=null;
  var has=E.filter(function(e){return e[2]!=null}),sum=has.reduce(function(s,e){return s+e[2]},0),avg=sum/has.length;
  var kind=pick(['count','avg','group','second','sub','left']),q,c,cands=[],why,extra='',dept=[];
  if(kind==='count'){var x=pick(sal);q='SELECT COUNT(*) FROM Emp WHERE salary <> '+x;c=has.filter(function(e){return e[2]!==x}).length;
    cands=[6-has.filter(function(e){return e[2]===x}).length,6,has.length];why='NULL-এর সাথে তুলনার ফল UNKNOWN, তাই NULL row বাদ যায়।'}
  else if(kind==='avg'){q='SELECT AVG(salary) FROM Emp';c=num(avg);cands=[num(sum/6),num(sum),num(sum/4)];why='AVG NULL বাদ দিয়ে হিসাব করে: '+sum+' / '+has.length+'।'}
  else if(kind==='group'){q='SELECT dept FROM Emp GROUP BY dept HAVING COUNT(salary) >= 2';
    var cnt=D.map(function(d){return has.filter(function(e){return e[1]===d}).length});
    c=cnt.filter(function(n){return n>=2}).length+'টি row';cands=['0টি row','1টি row','2টি row','3টি row'];why='প্রতি dept-এ non-NULL salary: '+D.map(function(d,i){return d+'='+cnt[i]}).join(', ')+'।'}
  else if(kind==='second'){q='SELECT MAX(salary) FROM Emp WHERE salary < (SELECT MAX(salary) FROM Emp)';
    var u=has.map(function(e){return e[2]}).filter(function(v,i,a){return a.indexOf(v)===i}).sort(function(a,b){return b-a});if(u.length<3)continue;
    c=u[1];cands=[u[0],u[2],'NULL'];why='এটি দ্বিতীয় সর্বোচ্চ (আলাদা) salary।'}
  else if(kind==='sub'){q='SELECT name FROM Emp WHERE salary > (SELECT AVG(salary) FROM Emp)';
    var list=function(f){return has.filter(f).map(function(e){return e[0]}).join(', ')};
    c=list(function(e){return e[2]>avg});if(!c)continue;
    cands=[list(function(e){return e[2]>=30}),list(function(e){return e[2]<avg}),list(function(e){return e[2]>sum/6}),list(function(e){return e[2]>=50}),list(function(e){return e[2]<=40})].filter(Boolean);
    why='AVG = '+num(avg)+' (NULL বাদে)।'}
  else{dept=[['IT','Dhaka'],['HR','Khulna'],['Audit','Sylhet']];
    q='SELECT * FROM Dept d LEFT JOIN Emp e ON d.dept = e.dept';
    var m=dept.map(function(d){return E.filter(function(e){return e[1]===d[0]}).length});
    c=m.reduce(function(s,n){return s+Math.max(n,1)},0);var inner=m[0]+m[1];cands=[inner,3,6,c+1];
    extra=tbl(['dept','city'],dept);why='বাম টেবিল Dept-এর প্রতিটি row থাকে; মিল না থাকলে একটি NULL row হয়। মিল: IT='+m[0]+', HR='+m[1]+', Audit=0।'}
  var r=mk(String(c),cands.map(String),/^\d+$/.test(String(c))?function(k){return String(+c+k)}:null);if(!r)continue;
  return{tag:'🎯 SQL আউটপুট',title:(kind==='group'||kind==='left')?'এই query কয়টি row ফেরত দেবে?':'এই query-র ফলাফল কী?',
   body:'<div class="meta">Emp টেবিল</div>'+tbl(['name','dept','salary (হাজার)'],E).replace('salary (হাজার)','salary')+(extra?'<div class="meta">Dept টেবিল</div>'+extra:'')+'<div><code>'+esc(q)+'</code></div>',
   opts:r.opts,ans:r.ans,exp:why+' ⇒ '+c,q:q,E:E,dept:dept}}}

/* ---------- কোড আউটপুট (C) ---------- */
function gCode(){for(;;){
  var kind=pick(['loop','ptr','rec','static','switch','incr','while']),fn='',b,c,cands=[],why,i,s;
  if(kind==='loop'){var n=6+R(5),sk=2+R(3),st2=sk+2+R(2);s=0;var all=0;
    for(i=1;i<=n;i++){all+=i;if(i===sk)continue;if(i===st2)break;s+=i}
    b='int i, s = 0;\nfor (i = 1; i <= '+n+'; i++) {\n    if (i == '+sk+') continue;\n    if (i == '+st2+') break;\n    s += i;\n}\nprintf("%d", s);';
    c=s;cands=[s+sk,s+st2,all-sk];why='continue ওই ধাপটি বাদ দেয়, break লুপ থামিয়ে দেয়।'}
  else if(kind==='ptr'){var a=shuf([2,4,6,8,11,15,17]).slice(0,4);
    b='int a[] = {'+a.join(', ')+'};\nint *p = a;\nint x = *p++;\nint y = ++*p;\nprintf("%d %d", x, y);';
    c=a[0]+' '+(a[1]+1);cands=[a[0]+' '+a[1],(a[0]+1)+' '+a[1],a[1]+' '+(a[1]+1),a[0]+' '+a[2]];
    why='*p++ আগের মান নিয়ে pointer সামনে নেয়; ++*p যে মানকে p দেখাচ্ছে সেটি ১ বাড়ায়।'}
  else if(kind==='rec'){var m=4+R(4),k=1+R(3),F=function(x){return x<=1?k:x+F(x-2)};
    fn='int f(int n) {\n    if (n <= 1) return '+k+';\n    return n + f(n - 2);\n}\n\n';b='printf("%d", f('+m+'));';
    c=F(m);cands=[c-k,c+1,c-k+1,m*(m+1)/2+k];var tr=[];for(i=m;i>1;i-=2)tr.push(i);why=tr.join(' + ')+' + base '+k+'।'}
  else if(kind==='static'){var d=2+R(5),t=3+R(2);
    fn='int f(void) {\n    static int c = 0;\n    c += '+d+';\n    return c;\n}\n\n';b='int i, s = 0;\nfor (i = 0; i < '+t+'; i++)\n    s += f();\nprintf("%d", s);';
    c=d*t*(t+1)/2;cands=[d*t,d,d*t*t];why='static variable আগের মান ধরে রাখে: প্রতিবার '+d+' করে বাড়ে।'}
  else if(kind==='switch'){var x=1+R(3),v=[1+R(4),5+R(4),10+R(5)];
    b='int x = '+x+', s = 0;\nswitch (x) {\n    case 1: s += '+v[0]+';\n    case 2: s += '+v[1]+';\n    case 3: s += '+v[2]+'; break;\n    default: s = -1;\n}\nprintf("%d", s);';
    c=v.slice(x-1).reduce(function(a,y){return a+y},0);cands=[v[x-1],v[0]+v[1]+v[2],-1,c-1];why='break না থাকলে পরের case-গুলোও চলে (fall-through)।'}
  else if(kind==='incr'){var q=3+R(7);
    b='int a = '+q+';\nint b = a++;\nint c = ++a;\nprintf("%d %d %d", a, b, c);';
    c=(q+2)+' '+q+' '+(q+2);cands=[(q+2)+' '+(q+1)+' '+(q+2),(q+1)+' '+q+' '+(q+1),(q+2)+' '+q+' '+(q+1)];why='a++ আগে মান দেয় পরে বাড়ায়; ++a আগে বাড়ায় পরে মান দেয়।'}
  else{var num0=1000+R(9000),y=num0,r=0;while(y>0){r=r*10+y%10;y=Math.floor(y/10)}
    var dg=String(num0).split('').reduce(function(a,z){return a+ +z},0);
    b='int n = '+num0+', r = 0;\nwhile (n > 0) {\n    r = r * 10 + n % 10;\n    n /= 10;\n}\nprintf("%d", r);';
    c=r;cands=[num0,dg,Math.floor(r/10),r+10];why='প্রতি ধাপে শেষ digit নিয়ে r-এ যোগ হয়, তাই সংখ্যাটি উল্টে যায়।'}
  var res=mk(String(c),cands.map(String),/^-?\d+$/.test(String(c))?function(j){return String(+c+j)}:null);if(!res)continue;
  var code='#include <stdio.h>\n\n'+fn+'int main(void) {\n'+b.replace(/^/gm,'    ')+'\n    return 0;\n}';
  return{tag:'🎯 C কোড আউটপুট',title:'এই প্রোগ্রামের আউটপুট কী?',
   body:'<pre style="overflow-x:auto;text-align:left"><code>'+esc(code)+'</code></pre>',opts:res.opts,ans:res.ans,exp:why+' ⇒ আউটপুট: '+c,code:code,kind:kind}}}

function gCidr(){var p=20+R(11),b=Math.pow(2,32-p),c=b-2,r=mk(String(c),[b,b-1,b*2-2,b/2-2].map(String),function(k){return String(c+k*2)});
 return{tag:'🔗 Subnetting',title:'একটি নেটওয়ার্কের প্রিফিক্স /'+p+'। কতটি usable host অ্যাড্রেস পাওয়া যাবে?',body:'<div class="meta">Network ও Broadcast অ্যাড্রেস host-এ ব্যবহার হয় না</div>',
  opts:r.opts,ans:r.ans,exp:'Host বিট = 32 − '+p+' = '+(32-p)+'। মোট 2^'+(32-p)+' = '+b+'; usable = '+b+' − 2 = '+c+'।'}}
function gPaging(){for(;;){
 var ps=pick([64,128,256,512]),a=300+R(1700),pg=Math.floor(a/ps),off=a%ps,f=function(x,y){return x<0?null:'Page '+x+', Offset '+y},
 r=mk(f(pg,off),[f(pg+1,off),f(pg-1,off),f(off,pg),f(pg,(off+ps/2)%ps)]);if(!r)continue;
 return{tag:'🔗 Paging · Address Translation',title:'Page size = '+ps+' বাইট। লজিক্যাল অ্যাড্রেস '+a+' কোন page ও offset-এ পড়বে?',body:'',opts:r.opts,ans:r.ans,
  exp:'Page = ⌊'+a+' ÷ '+ps+'⌋ = '+pg+'; Offset = '+a+' mod '+ps+' = '+off+'।'}}}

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
  ['ভবিষ্যতে সবচেয়ে দেরিতে লাগবে এমন page বাদ যায়','Optimal'],['ফ্রেম বাড়ালে fault বাড়তে পারে','FIFO-তে Belady\'s anomaly']]},
 {tag:'🔗 Process States',title:'প্রসেস স্টেট ট্রানজিশনের কারণ মেলান',pairs:[
  ['Ready → Running','Scheduler প্রসেসটিকে CPU দেয় (dispatch)'],['Running → Waiting','I/O বা event-এর জন্য অপেক্ষা'],
  ['Running → Ready','Time quantum শেষ / preemption'],['Waiting → Ready','I/O বা event সম্পন্ন হয়েছে']]},
 {tag:'🔗 HTTP',title:'HTTP স্ট্যাটাস কোডের অর্থ মেলান',pairs:[
  ['200','সফল (OK)'],['301','স্থায়ীভাবে অন্য URL-এ সরে গেছে (Redirect)'],['404','চাওয়া রিসোর্স পাওয়া যায়নি'],['500','সার্ভারে অভ্যন্তরীণ ত্রুটি']]},
 {tag:'🔗 ACID',title:'ACID প্রপার্টির সংজ্ঞা মেলান',pairs:[
  ['Atomicity','হয় সব অপারেশন সম্পন্ন, নয়তো কিছুই নয়'],['Consistency','ট্রানজাকশনের আগে-পরে ডাটাবেস বৈধ অবস্থায় থাকে'],
  ['Isolation','একসাথে চলা ট্রানজাকশন একে অপরকে প্রভাবিত করে না'],['Durability','কমিট হলে ক্র্যাশের পরও ডেটা থাকে']]},
 {tag:'🔗 CPU Scheduling',title:'অ্যালগরিদমের বৈশিষ্ট্য মেলান',pairs:[
  ['FCFS','আগে এলে আগে সেবা; convoy effect হতে পারে'],['SJF','সবচেয়ে ছোট burst আগে; গড় waiting time সর্বনিম্ন'],
  ['Round Robin','time quantum ধরে ঘুরে ঘুরে CPU দেওয়া'],['Priority','সর্বোচ্চ priority আগে; starvation হতে পারে']]},
 {tag:'🔗 OSI',title:'ডিভাইস/প্রোটোকল কোন লেয়ারে কাজ করে?',pairs:[
  ['Router','Network layer'],['Switch','Data Link layer'],['Hub','Physical layer'],['TCP','Transport layer']]},
 {tag:'🔗 Normalization',title:'নরমাল ফর্মের শর্ত মেলান',pairs:[
  ['1NF','প্রতিটি ঘরে atomic মান'],['2NF','Partial dependency নেই'],['3NF','Transitive dependency নেই'],['BCNF','প্রতিটি determinant একটি candidate key']]}];

/* ---------- ৩) সিকোয়েন্স ---------- */
var SEQ=[
 {tag:'🔢 TCP',title:'TCP 3-way handshake সাজান',steps:['Client → Server: SYN পাঠায়','Server → Client: SYN + ACK পাঠায়','Client → Server: ACK পাঠায়','কানেকশন তৈরি, ডেটা ট্রান্সফার শুরু']},
 {tag:'🔢 Virtual Memory',title:'Page fault হ্যান্ডলিংয়ের ধাপ সাজান',steps:['প্রসেস memory-তে নেই এমন page চায় (trap)','OS রেফারেন্সটি বৈধ কিনা যাচাই করে','ডিস্কে page খুঁজে একটি free frame ঠিক করে','page ডিস্ক থেকে frame-এ লোড হয়','page table আপডেট করা হয়','ইনস্ট্রাকশন আবার চালু হয়']},
 {tag:'🔢 DNS',title:'DNS রেজোলিউশনের ধাপ সাজান',steps:['ব্রাউজার/OS cache চেক','Recursive resolver-এ কোয়েরি','Root server TLD server-এর ঠিকানা দেয়','TLD server authoritative server-এর ঠিকানা দেয়','Authoritative server IP ফেরত দেয়']},
 {tag:'🔢 Compiler',title:'Compiler-এর ফেজ সাজান',steps:['Lexical Analysis','Syntax Analysis','Semantic Analysis','Intermediate Code Generation','Code Optimization','Code Generation']},
 {tag:'🔢 SQL',title:'SQL কুয়েরির লজিক্যাল এক্সিকিউশন ক্রম সাজান',steps:['FROM','WHERE','GROUP BY','HAVING','SELECT','ORDER BY']},
 {tag:'🔢 Boot',title:'কম্পিউটার বুটের ধাপ সাজান',steps:['পাওয়ার অন ও BIOS/UEFI POST','Bootloader লোড','Kernel মেমোরিতে লোড','Init/systemd সার্ভিস চালু','লগইন স্ক্রিন']},
 {tag:'🔢 Browser',title:'ব্রাউজারে URL দেওয়ার পর পেজ দেখানো পর্যন্ত ধাপ সাজান',steps:['URL টাইপ করা','DNS lookup-এ IP পাওয়া','TCP কানেকশন (HTTPS হলে TLS সহ)','HTTP request পাঠানো','সার্ভারের response আসা','ব্রাউজার পেজ রেন্ডার করে']},
 {tag:'🔢 Distributed DB',title:'Two-Phase Commit-এর ধাপ সাজান',steps:['Coordinator সবাইকে Prepare পাঠায়','Participant-রা Yes/No ভোট দেয়','Coordinator Commit বা Abort সিদ্ধান্ত নেয়','Participant-রা সিদ্ধান্ত কার্যকর করে','Participant-রা Ack পাঠায়']},
 {tag:'🔢 Interrupt',title:'Interrupt হ্যান্ডলিংয়ের ধাপ সাজান',steps:['ডিভাইস interrupt সিগন্যাল পাঠায়','CPU চলমান ইনস্ট্রাকশন শেষ করে','বর্তমান state ও PC সংরক্ষণ','ISR (Interrupt Service Routine) চালানো','state পুনরুদ্ধার','আগের কাজ আবার চালু']},
 {tag:'🔢 DHCP',title:'DHCP-এর DORA ধাপ সাজান',steps:['Discover','Offer','Request','Acknowledge']},
 {tag:'🔢 SDLC',title:'Waterfall মডেলের ধাপ সাজান',steps:['Requirement Analysis','Design','Implementation','Testing','Deployment','Maintenance']},
 {tag:'🔢 Dijkstra',title:'Dijkstra অ্যালগরিদমের ধাপ সাজান',steps:['সোর্সের দূরত্ব 0, বাকি সব ∞','সর্বনিম্ন দূরত্বের অচূড়ান্ত নোড বাছা','তার প্রতিবেশীদের দূরত্ব relax করা','নোডটিকে চূড়ান্ত চিহ্নিত করা','সব নোড চূড়ান্ত না হওয়া পর্যন্ত পুনরাবৃত্তি']},
 {tag:'🔢 CPU',title:'Instruction cycle সাজান',steps:['Fetch','Decode','Execute','Write Back (Store)']},
 {tag:'🔢 Encapsulation',title:'ডেটা পাঠানোর সময় Encapsulation-এর ক্রম সাজান',steps:['Application: ডেটা তৈরি','Transport: Segment','Network: Packet','Data Link: Frame','Physical: Bits']}];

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
 if(tab==='situ'){g=pick([gPage,gFault,gBank,gRoute,gSched,gSem,gDisk,gTree,gSort,gPost,gSql,gCode])();g.kind='mcq'}
 else if(tab==='cond'){if(R(5)<2){g=pick([gAmat,gCidr,gPaging])();g.kind='mcq'}else{var m=MATCH[fresh('m',MATCH.length)];g={kind:'match',tag:m.tag,title:m.title,pairs:m.pairs,outs:shuf(m.pairs.map(function(p){return p[1]}))}}}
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
window.LogicPuzzle={open:open,close:close,_t:{gCode:gCode,gSql:gSql,gTree:gTree,gSort:gSort,gPost:gPost,gSched:gSched,gSem:gSem,gDisk:gDisk,gCidr:gCidr,gPaging:gPaging,gPage:gPage,gFault:gFault,gBank:gBank,gRoute:gRoute,gAmat:gAmat,sim:sim,MATCH:MATCH,SEQ:SEQ}};
})();
