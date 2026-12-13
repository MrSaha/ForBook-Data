/* study-modes.js — ক্লোজ ডিলেশন (শূন্যস্থান পূরণ) + কম্পেয়ার অ্যান্ড কনট্রাস্ট কার্ড
   - আলাদা মডিউল: window.ClozeMode.open() / window.CompareCards.open()
   - ডেটা আসে app.js-এর DB (লিখিত) ও MCQ_DB থেকে; কোনো প্রশ্নফাইল বদলাতে হয় না
   - প্রগ্রেস শুধু ছোট দুটি কী-তে: itqa_cloze, itqa_cmp (try/catch দিয়ে) */
(function(){
'use strict';
var KC='itqa_cloze',KP='itqa_cmp',COL=['#7c3aed','#0ea5e9','#f59e0b','#10b981'];
function ld(k){try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}}
function sv(k,o){try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}}
var doneC=ld(KC),doneP=ld(KP);
function isEn(){try{return LANG==='en'}catch(e){return false}}
function T(bn,en){return isEn()?en:bn}
function getDB(){try{return Array.isArray(DB)?DB:[]}catch(e){return[]}}
function getMCQ(){try{return Array.isArray(MCQ_DB)?MCQ_DB:[]}catch(e){return[]}}
function cln(h){try{return clean(h)}catch(e){return ''}}
function h(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* ---------- মিল যাচাই ---------- */
function norm(s){return String(s||'').toLowerCase().replace(/[\u200c\u200d]/g,'').replace(/[“”"'`‘’.,;:!?()\[\]{}\-–—_\/\\|]/g,' ').replace(/\s+/g,' ').trim()}
function lev(a,b){var m=a.length,n=b.length;if(!m)return n;if(!n)return m;var p=[],i,j;for(j=0;j<=n;j++)p[j]=j;
 for(i=1;i<=m;i++){var c=[i];for(j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function alts(ans){var out=[ans],m=/^(.*?)\s*\((.*?)\)\s*$/.exec(ans);if(m){if(m[1])out.push(m[1]);if(m[2])out.push(m[2])}return out}
function same(inp,ans){var b=norm(inp);if(!b)return false;
 return alts(ans).some(function(x){var a=norm(x);if(!a)return false;if(a===b)return true;
  var a2=a.replace(/ /g,''),b2=b.replace(/ /g,'');if(a2===b2)return true;
  if(a2.length>=6&&lev(a2,b2)<=1)return true;if(a2.length>=12&&lev(a2,b2)<=2)return true;return false})}

/* ---------- উত্তরের HTML → লাইন (bold = \u0001…\u0002) ও টেবিল ---------- */
var cache=new Map();
function parsed(x){
 var key=(x.a||'').length+'|'+(x.q||'').length,c=cache.get(x.id);
 if(c&&c.key===key)return c;
 var d=new DOMParser().parseFromString(cln(x.a||''),'text/html').body,tables=[];
 d.querySelectorAll('svg,pre,script,style').forEach(function(e){e.remove()});
 d.querySelectorAll('table').forEach(function(t){
  var rows=[].map.call(t.querySelectorAll('tr'),function(tr){return [].map.call(tr.children,function(c){return c.textContent.replace(/\s+/g,' ').trim()})}).filter(function(r){return r.some(Boolean)});
  var hr=t.querySelector('tr');
  if(rows.length>=2)tables.push({head:rows[0],rows:rows.slice(1),th:!!(hr&&hr.querySelector('th'))});
  t.remove()});
 d.querySelectorAll('b,strong').forEach(function(e){
  if(e.parentElement&&e.parentElement.closest('b,strong'))return;
  e.insertBefore(document.createTextNode('\u0001'),e.firstChild);e.appendChild(document.createTextNode('\u0002'))});
 d.querySelectorAll('br').forEach(function(e){e.replaceWith('\n')});
 d.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6').forEach(function(e){e.append('\n')});
 var lines=d.textContent.split('\n').map(function(l){return l.replace(/[ \t\u00a0]+/g,' ').trim()}).filter(Boolean);
 c={key:key,lines:lines,tables:tables};cache.set(x.id,c);return c;
}

/* ---------- ক্লোজ আইটেম তৈরি ---------- */
var SKIP=/^(উত্তর|answer|ans|সংজ্ঞা|definition|note|টীকা|উদাহরণ|example|examples|মনে রাখুন|conclusion|উপসংহার)$/i;
function splitBold(t){var m=/^(\s*(?:\d+[.)]|\([\w]+\))\s*)?([\s\S]*?)([\s:：।.]*)$/.exec(t);return{pre:m[1]||'',term:m[2].trim(),suf:m[3]||''}}
function okTerm(s){var w=s.split(/\s+/).length;return s.length>=2&&s.length<=45&&w<=6&&/[A-Za-z\u0980-\u09FF0-9]/.test(s)&&!SKIP.test(s)}
function lineItem(raw){
 var line=raw.replace(/^[\s\u0001]*[•·▪●*\-–]\s*/,function(m){return m.indexOf('\u0001')>-1?'\u0001':''}).trim();
 var o=(line.match(/\u0001/g)||[]).length,c=(line.match(/\u0002/g)||[]).length;
 if(o!==c)line=line.replace(/[\u0001\u0002]/g,'');
 var plain=line.replace(/[\u0001\u0002]/g,'');
 if(plain.length<28||plain.length>360)return null;
 var segs=[],re=/\u0001([^\u0002]*)\u0002/g,last=0,m;
 while((m=re.exec(line))){if(m.index>last)segs.push({t:line.slice(last,m.index),b:0});segs.push({t:m[1],b:1});last=re.lastIndex}
 if(last<line.length)segs.push({t:line.slice(last),b:0});
 var cand=[];segs.forEach(function(s,i){if(!s.b)return;var p=splitBold(s.t);if(okTerm(p.term))cand.push({i:i,p:p})});
 var pick=[];
 if(cand.length){
  var body=cand.filter(function(c){return c.i>0});
  if(body.length)pick=body.slice(0,2);
  else if(plain.length-cand[0].p.term.length>=25)pick=[cand[0]];
 }else if(plain.length>=45){
  var r=/\b[A-Z][A-Z0-9]{1,}(?:-[A-Z0-9]+)?\b|\b\d+(?:\.\d+)?\s?(?:bits?|bytes?|KB|MB|GB|TB|Hz|MHz|GHz|%|ms)\b/g,mm;
  while((mm=r.exec(plain))){if(mm.index>2){return {parts:[{t:plain.slice(0,mm.index)},{blank:mm[0]},{t:plain.slice(mm.index+mm[0].length)}]}}}
  return null;
 }
 if(!pick.length)return null;
 var idx={};pick.forEach(function(c){idx[c.i]=c.p});
 var parts=[];
 segs.forEach(function(s,i){var p=idx[i];
  if(p){if(p.pre)parts.push({t:p.pre});parts.push({blank:p.term});if(p.suf)parts.push({t:p.suf})}
  else parts.push({t:s.t})});
 return {parts:parts};
}
function wordy(s,ratio,max){s=s||'';if(s.length<2||s.length>max||/[#=≤≥{}<>;]/.test(s))return false;var L=(s.match(/[A-Za-z\u0980-\u09FF]/g)||[]).length;return L/s.length>=ratio}
function tableItems(tb){
 var cols=tb.head.length,out=[];
 tb.rows.forEach(function(r,i){
  if(r.length<2||!r[0])return;
  var j=cols>2?1+(i%(cols-1)):1;if(j>=r.length)j=1;
  var ans=r[j];if(!wordy(ans,.7,45)||!wordy(r[0],.6,60))return;
  var hd=cols>2&&tb.head[j]?' · '+tb.head[j]:'';
  out.push({parts:[{t:r[0]+hd+' → '},{blank:ans}]})});
 if(out.length>3){var step=out.length/3;out=[0,1,2].map(function(k){return out[Math.floor(k*step)]})}
 return out;
}
function writtenItems(x){
 var p=parsed(x),a=[];
 for(var i=0;i<p.lines.length&&a.length<4;i++){var it=lineItem(p.lines[i]);if(it)a.push(it)}
 var t=[];p.tables.forEach(function(tb){t=t.concat(tableItems(tb))});
 return a.concat(t.slice(0,Math.max(0,6-a.length)));
}
function mcqItems(x){
 var exp=String(x.exp||'').replace(/\s+/g,' ').trim(),ans=x.opts&&x.opts[x.ans]?String(x.opts[x.ans]).trim():'';
 if(!exp||!ans||ans.length<2||ans.length>50||/^(all|none|both)\b/i.test(ans))return[];
 var ss=exp.match(/[^.!?।]+[.!?।]*\s*/g)||[exp],low=ans.toLowerCase();
 for(var i=0;i<ss.length;i++){var k=ss[i].toLowerCase().indexOf(low);
  if(k>-1)return [{parts:[{t:ss[i].slice(0,k)},{blank:ss[i].slice(k,k+ans.length)},{t:ss[i].slice(k+ans.length)}]}]}
 return[];
}

/* ---------- থিম ও শেল ---------- */
function css(){
 if(document.getElementById('smxCss'))return;
 var s=document.createElement('style');s.id='smxCss';
 s.textContent=[
 '.smx{position:fixed;inset:0;z-index:2147482500;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--sm-bg);color:var(--sm-fg);font-family:inherit;font-size:15px;line-height:1.6}',
 '.smx *{box-sizing:border-box}',
 '.smx-in{max-width:760px;margin:0 auto;padding:0 12px 90px}',
 '.smx-top{position:sticky;top:0;z-index:3;background:var(--sm-bg);padding:calc(10px + env(safe-area-inset-top,0px)) 0 8px;border-bottom:1px solid var(--sm-bd)}',
 '.smx-r{display:flex;gap:8px;align-items:center;margin:6px 0;flex-wrap:wrap}',
 '.smx select,.smx input[type=search]{flex:1;min-width:0;padding:8px 10px;border-radius:10px;border:1px solid var(--sm-bd);background:var(--sm-card);color:inherit;font:inherit}',
 '.smx button{font:inherit;color:inherit;cursor:pointer}',
 '.smx-btn{padding:8px 12px;border-radius:10px;border:1px solid var(--sm-bd);background:var(--sm-card)}',
 '.smx-btn.on{background:var(--sm-ac);color:#fff;border-color:transparent}',
 '.smx-meta{color:var(--sm-mut);font-size:13px}',
 '.smx-card{border:1px solid var(--sm-bd);background:var(--sm-card);border-radius:14px;padding:12px;margin:12px 0}',
 '.smx-card.ok{border-color:var(--sm-ok)}',
 '.smx-q{font-weight:600;margin-bottom:6px}',
 '.smx-ln{margin:8px 0;word-break:break-word}',
 '.smx-i{border:0;border-bottom:2px solid var(--sm-ac);background:transparent;border-radius:4px 4px 0 0;color:inherit;font:inherit;text-align:center;padding:1px 4px;margin:0 2px;max-width:100%}',
 '.smx-i:focus{outline:none;background:rgba(124,58,237,.12)}',
 '.smx-i.good{border-color:var(--sm-ok);color:var(--sm-ok)}.smx-i.bad{border-color:var(--sm-bad);color:var(--sm-bad)}.smx-i.rev{border-color:var(--sm-mut);color:var(--sm-mut);font-style:italic}',
 '.smx-b{display:inline-block;min-width:54px;padding:0 8px;margin:0 2px;border:0;border-bottom:2px solid var(--sm-ac);border-radius:6px;background:rgba(124,58,237,.18);color:transparent;user-select:none}',
 '.smx-b.on{background:rgba(22,163,74,.18);border-color:var(--sm-ok);color:var(--sm-ok)}',
 '.smx-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center}',
 '.smx-sc{overflow-x:auto;-webkit-overflow-scrolling:touch}',
 '.smx-cmp{display:grid;gap:6px;margin-top:8px}',
 '.smx-cmp .hd{font-weight:700;padding:8px;border-radius:8px;color:#fff;text-align:center;font-size:14px;cursor:pointer;word-break:break-word}',
 '.smx-cmp .as{grid-column:1/-1;font-size:12px;color:var(--sm-mut);margin-top:6px}',
 '.smx-cmp .c{padding:8px;border:1px solid var(--sm-bd);border-radius:8px;background:var(--sm-bg);font-size:14px;word-break:break-word}',
 '.smx-cmp .c.hid{filter:blur(6px);cursor:pointer;user-select:none}',
 '.smx-st{font-size:18px;font-weight:600;margin:10px 0;padding:12px;border-left:4px solid var(--sm-ac);background:var(--sm-bg);border-radius:6px;word-break:break-word}',
 '.smx-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:8px}',
 '.smx-opt{padding:10px;border-radius:10px;border:2px solid var(--sm-bd);background:var(--sm-bg);font-weight:600}',
 '.smx-opt.good{border-color:var(--sm-ok);background:rgba(22,163,74,.16)}.smx-opt.bad{border-color:var(--sm-bad);background:rgba(220,38,38,.14)}',
 '.smx details{margin-top:8px}.smx summary{cursor:pointer;color:var(--sm-mut)}'
 ].join('\n');
 document.head.appendChild(s);
}
function theme(w){
 function rgb(s){var m=/rgba?\(([^)]+)\)/.exec(s||'');if(!m)return null;var p=m[1].split(',').map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
 var cs=getComputedStyle(document.body),f=rgb(cs.color)||{r:17,g:17,b:17},b=rgb(cs.backgroundColor);
 var dark=(0.299*f.r+0.587*f.g+0.114*f.b)/255>0.55;
 if(!b||b.a<.5){var hb=rgb(getComputedStyle(document.documentElement).backgroundColor);b=hb&&hb.a>=.5?hb:null}
 var v={'--sm-bg':b?'rgb('+b.r+','+b.g+','+b.b+')':(dark?'#14151c':'#ffffff'),'--sm-fg':'rgb('+f.r+','+f.g+','+f.b+')',
  '--sm-mut':dark?'#a0a6bb':'#5b6275','--sm-bd':dark?'rgba(255,255,255,.16)':'rgba(0,0,0,.15)','--sm-card':dark?'rgba(255,255,255,.05)':'rgba(0,0,0,.03)',
  '--sm-ac':'#7c3aed','--sm-ok':'#16a34a','--sm-bad':'#dc2626'};
 Object.keys(v).forEach(function(k){w.style.setProperty(k,v[k])});
}
function shell(title){
 css();
 var w=h('div','smx');theme(w);
 var inn=h('div','smx-in'),top=h('div','smx-top'),r1=h('div','smx-r'),t=h('b',null,title),x=h('button','smx-btn','✕'),list=h('div');
 t.style.flex='1';x.type='button';x.setAttribute('aria-label','close');
 r1.appendChild(t);r1.appendChild(x);top.appendChild(r1);inn.appendChild(top);inn.appendChild(list);w.appendChild(inn);document.body.appendChild(w);
 var prev=document.body.style.overflow;document.body.style.overflow='hidden';
 function close(){document.removeEventListener('keydown',esc);w.remove();document.body.style.overflow=prev}
 function esc(e){if(e.key==='Escape'){var all=document.querySelectorAll('.smx');if(all[all.length-1]===w)close()}}
 x.onclick=close;document.addEventListener('keydown',esc);
 return{w:w,list:list,close:close,row:function(){var r=h('div','smx-r');top.appendChild(r);return r}};
}
function chapters(arr){var m=new Map();arr.forEach(function(x){if(!m.has(+x.ch))m.set(+x.ch,x.chapter)});return Array.from(m).sort(function(a,b){return a[0]-b[0]})}
function fillSel(sel,arr,allLabel){var old=sel.value;sel.innerHTML='';
 if(allLabel){var o=h('option',null,allLabel);o.value='0';sel.appendChild(o)}
 chapters(arr).forEach(function(c){var o=h('option',null,c[0]+'. '+c[1]);o.value=String(c[0]);sel.appendChild(o)});
 if(old&&[].some.call(sel.options,function(o){return o.value===old}))sel.value=old}
function more(list,render,total,n0){
 var shown=0;
 function next(){var old=list.querySelector('.smx-more');if(old)old.remove();
  var end=Math.min(total,shown+n0);for(;shown<end;shown++)render(shown);
  if(shown<total){var b=h('button','smx-btn smx-more',T('আরও দেখান (','Show more (')+(total-shown)+')');b.type='button';b.style.width='100%';b.onclick=next;list.appendChild(b)}}
 next();
}

/* ================= ক্লোজ ডিলেশন ================= */
function wrongList(){
 var nr={};try{nr=(typeof NR!=='undefined'&&NR&&typeof NR==='object')?NR:JSON.parse(localStorage.getItem('itqa_nr')||'{}')||{}}catch(e){}
 return getMCQ().filter(function(x){return nr[x.id]}).sort(function(a,b){return ((nr[b.id]||{}).t||0)-((nr[a.id]||{}).t||0)});
}
function wrongItems(x){
 var it=mcqItems(x);if(it.length)return it;
 var ans=x.opts&&x.opts[x.ans]?String(x.opts[x.ans]).trim():'';
 return ans?[{parts:[{t:T('সঠিক উত্তর: ','Correct answer: ')},{blank:ans}]}]:[];
}
function openCloze(){
 var S=shell('✍️ '+T('শূন্যস্থান পূরণ','Fill in the blanks')),type='w',mode='type';
 var r1=S.row(),selT=h('select'),selC=h('select');
 [['w',T('লিখিত উত্তর','Written answers')],['m',T('MCQ ব্যাখ্যা','MCQ explanations')],['n',T('❌ ভুল MCQ রিভিশন','❌ Wrong-MCQ revision')]].forEach(function(o){var e=h('option',null,o[1]);e.value=o[0];selT.appendChild(e)});
 r1.appendChild(selT);r1.appendChild(selC);
 var r2=S.row(),bT=h('button','smx-btn on',T('⌨️ টাইপ','⌨️ Type')),bP=h('button','smx-btn',T('👆 ট্যাপ করে দেখুন','👆 Tap to reveal')),meta=h('span','smx-meta');
 bT.type=bP.type='button';r2.appendChild(bT);r2.appendChild(bP);r2.appendChild(meta);
 if(typeof mcqMode!=='undefined'&&mcqMode){type='m';selT.value='m'}
 function src(){return type==='n'?wrongList():type==='m'?getMCQ():getDB()}
 function build(){
  S.list.innerHTML='';
  selC.style.display=type==='n'?'none':'';
  var xs=type==='n'?wrongList():src().filter(function(x){return +x.ch===+selC.value}),cards=[];
  xs.forEach(function(x){var it=type==='n'?wrongItems(x):type==='m'?mcqItems(x):writtenItems(x);if(it.length)cards.push({x:x,it:it})});
  var upd=function(){var n=cards.filter(function(c){return doneC[type+c.x.id]}).length;meta.textContent=T('মনে আছে: ','Got it: ')+n+' / '+cards.length};
  upd();
  if(!cards.length){S.list.appendChild(h('p','smx-meta',type==='n'?T('এখনো কোনো ভুল MCQ সেভ হয়নি। MCQ মোডে Next Read ট্র্যাকিং চালু থাকলে ভুল উত্তর দেওয়া প্রশ্নগুলো এখানে আসবে।','No wrong MCQs saved yet. With Next Read tracking on in MCQ mode, questions you get wrong appear here.'):T('এই অধ্যায়ে শূন্যস্থান বানানোর মতো লাইন পাওয়া যায়নি।','No fill-in-the-blank lines found in this chapter.')));return}
  more(S.list,function(i){S.list.insertBefore(card(cards[i],i,upd),S.list.querySelector('.smx-more'))},cards.length,15);
 }
 function blank(ans){
  var e;
  if(mode==='type'){e=h('input','smx-i');e.type='text';e.setAttribute('autocomplete','off');e.setAttribute('autocapitalize','off');e.setAttribute('spellcheck','false');
   e.size=Math.max(4,Math.min(ans.length+1,26));e.setAttribute('aria-label',T('শূন্যস্থান','blank'))}
  else{e=h('button','smx-b','＿＿＿');e.type='button';e.onclick=function(){var on=e.classList.toggle('on');e.textContent=on?ans:'＿＿＿'}}
  e._a=ans;return e}
 function card(c,i,upd){
  var x=c.x,key=type+x.id,el=h('div','smx-card'+(doneC[key]?' ok':'')),bl=[];
  el.appendChild(h('div','smx-q',(i+1)+'. '+x.q));
  c.it.forEach(function(it){var ln=h('div','smx-ln');
   it.parts.forEach(function(p){if(p.blank!=null){var b=blank(p.blank);bl.push(b);ln.appendChild(b)}else ln.appendChild(document.createTextNode(p.t))});
   el.appendChild(ln)});
  var act=h('div','smx-act'),res=h('span','smx-meta');
  function mk(t,fn){var b=h('button','smx-btn',t);b.type='button';b.onclick=fn;act.appendChild(b);return b}
  function mark(v){if(v)doneC[key]=1;else delete doneC[key];sv(KC,doneC);el.classList.toggle('ok',!!v);upd()}
  if(mode==='type'){
   mk(T('✔ যাচাই','✔ Check'),function(){var ok=0;
    bl.forEach(function(b){if(b.classList.contains('rev'))return;var g=same(b.value,b._a);b.classList.toggle('good',g);b.classList.toggle('bad',!g&&!!b.value.trim());if(g)ok++});
    res.textContent=ok+' / '+bl.length;if(ok===bl.length)mark(true)});
   mk(T('👁 উত্তর','👁 Answers'),function(){bl.forEach(function(b){b.value=b._a;b.classList.remove('good','bad');b.classList.add('rev')});res.textContent=''});
   mk(T('↺ আবার','↺ Retry'),function(){bl.forEach(function(b){b.value='';b.classList.remove('good','bad','rev')});res.textContent='';mark(false)});
   bl.forEach(function(b,k){b.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if(bl[k+1])bl[k+1].focus();else act.firstChild.click()}})});
  }else{
   var all=false;
   mk(T('👁 সব দেখান / লুকান','👁 Show / hide all'),function(){all=!all;bl.forEach(function(b){b.classList.toggle('on',all);b.textContent=all?b._a:'＿＿＿'})});
   var lb=h('label','smx-meta');var cb=document.createElement('input');cb.type='checkbox';cb.checked=!!doneC[key];cb.onchange=function(){mark(cb.checked)};
   lb.appendChild(cb);lb.appendChild(document.createTextNode(' '+T('মনে আছে','Got it')));act.appendChild(lb);
  }
  if(type==='n'&&typeof nrDel==='function')mk(T('🗑 Next Read থেকে সরান','🗑 Remove from Next Read'),function(){
   var go=function(){try{nrDel(x.id)}catch(e){}el.remove();upd()};
   if(typeof appConfirm==='function')appConfirm(T('এই প্রশ্নটি Next Read তালিকা থেকে সরানো হবে।','This question will be removed from your Next Read list.'),T('সরান','Remove'),go);else go()});
  act.appendChild(res);el.appendChild(act);
  if(type==='n'&&x.opts){var d2=h('details'),s2=h('summary',null,T('প্রশ্ন ও অপশন','Question & options')),u=h('div');
   x.opts.forEach(function(o,k){u.appendChild(h('div',null,(k===x.ans?'✅ ':'▫️ ')+o))});d2.appendChild(s2);d2.appendChild(u);el.appendChild(d2)}
  if(type==='w'&&x.a){var d=h('details'),s=h('summary',null,T('পুরো উত্তর','Full answer')),b=h('div');b.innerHTML=cln(x.a);d.appendChild(s);d.appendChild(b);el.appendChild(d)}
  return el}
 function setMode(m){mode=m;bT.classList.toggle('on',m==='type');bP.classList.toggle('on',m==='tap');build()}
 bT.onclick=function(){setMode('type')};bP.onclick=function(){setMode('tap')};
 selT.onchange=function(){type=selT.value;if(type!=='n')fillSel(selC,src());build()};
 selC.onchange=build;
 fillSel(selC,type==='n'?[]:src());
 try{var cur=document.getElementById(type==='m'?'mcqCh':'ch');if(cur&&+cur.value>0&&[].some.call(selC.options,function(o){return o.value===cur.value}))selC.value=cur.value}catch(e){}
 build();
}

/* ================= কম্পেয়ার অ্যান্ড কনট্রাস্ট ================= */
var QRE=/differ|distinguish|compar|contrast|\bvs\.?\b|versus|পার্থক্য|তুলনা/i,HRE=/^(point|points|basis|feature|aspect|parameter|criteria|criterion|difference|বিষয়|বৈশিষ্ট্য|ভিত্তি|পার্থক্য|তুলনার ভিত্তি|মানদণ্ড|প্যারামিটার)/i;
function compareCards(){
 var out=[];
 getDB().forEach(function(x){
  parsed(x).tables.forEach(function(t,k){
   var n=t.head.length-1;
   if(!t.th||n<2||n>4||t.rows.length<2)return;
   if(!(QRE.test(x.q||'')||HRE.test(t.head[0]||'')))return;
   if(t.head.slice(1).some(function(s){return!s}))return;
   out.push({id:x.id+'#'+k,x:x,q:x.q,ch:+x.ch,chapter:x.chapter,head:t.head,rows:t.rows})})});
 return out;
}
function openCompare(){
 var S=shell('⚖️ '+T('কম্পেয়ার কার্ড','Compare cards')),all=compareCards(),view='cards',recall=false;
 var r1=S.row(),selC=h('select'),q=document.createElement('input');q.type='search';q.placeholder=T('খুঁজুন (যেমন TCP, Stack)','Search (e.g. TCP, Stack)');
 r1.appendChild(selC);r1.appendChild(q);
 var r2=S.row(),b1=h('button','smx-btn on',T('🗂 কার্ড','🗂 Cards')),b2=h('button','smx-btn',T('🎯 প্র্যাকটিস','🎯 Practice')),b3=h('button','smx-btn',T('🙈 রিকল','🙈 Recall')),meta=h('span','smx-meta');
 [b1,b2,b3].forEach(function(b){b.type='button';r2.appendChild(b)});r2.appendChild(meta);
 var m=new Map();all.forEach(function(c){m.set(c.ch,c.chapter)});
 var o0=h('option',null,T('সব অধ্যায়','All chapters'));o0.value='0';selC.appendChild(o0);
 Array.from(m).sort(function(a,b){return a[0]-b[0]}).forEach(function(c){var o=h('option',null,c[0]+'. '+c[1]);o.value=String(c[0]);selC.appendChild(o)});
 function filt(){var s=norm(q.value);return all.filter(function(c){
  if(+selC.value&&c.ch!==+selC.value)return false;
  return !s||norm(c.q+' '+c.head.join(' ')).indexOf(s)>-1})}
 function render(){
  S.list.innerHTML='';var cs=filt();
  b3.style.display=view==='cards'?'':'none';
  if(!cs.length){meta.textContent='';S.list.appendChild(h('p','smx-meta',T('কোনো তুলনা-কার্ড পাওয়া যায়নি।','No comparison cards found.')));return}
  if(view==='cards'){
   var upd=function(){meta.textContent=T('বুঝেছি: ','Got it: ')+cs.filter(function(c){return doneP[c.id]}).length+' / '+cs.length};upd();
   more(S.list,function(i){S.list.insertBefore(cardEl(cs[i],upd),S.list.querySelector('.smx-more'))},cs.length,20);
  }else quiz(cs)}
 function cardEl(c,upd){
  var n=c.head.length-1,el=h('div','smx-card'+(doneP[c.id]?' ok':'')),sc=h('div','smx-sc'),g=h('div','smx-cmp');
  el.appendChild(h('div','smx-q',c.q));
  g.style.gridTemplateColumns=n<=2?'repeat(2,minmax(0,1fr))':'repeat('+n+',minmax(130px,1fr))';
  var cols=[];for(var i=0;i<n;i++)cols.push([]);
  for(i=1;i<=n;i++){(function(i){var hd=h('div','hd',c.head[i]);hd.style.background=COL[i-1];hd.title=T('ট্যাপ করলে কলাম লুকায়/দেখায়','Tap to hide/show column');
   hd.onclick=function(){var hid=cols[i-1].some(function(e){return!e.classList.contains('hid')});cols[i-1].forEach(function(e){e.classList.toggle('hid',hid)})};g.appendChild(hd)})(i)}
  c.rows.forEach(function(r){
   g.appendChild(h('div','as',r[0]));
   for(var i=1;i<=n;i++){var ce=h('div','c'+(recall?' hid':''),r[i]||'—');ce.onclick=function(){this.classList.remove('hid')};cols[i-1].push(ce);g.appendChild(ce)}});
  sc.appendChild(g);el.appendChild(sc);
  var act=h('div','smx-act'),lb=h('label','smx-meta'),cb=document.createElement('input');cb.type='checkbox';cb.checked=!!doneP[c.id];
  cb.onchange=function(){if(cb.checked)doneP[c.id]=1;else delete doneP[c.id];sv(KP,doneP);el.classList.toggle('ok',cb.checked);upd()};
  lb.appendChild(cb);lb.appendChild(document.createTextNode(' '+T('বুঝেছি','Got it')));act.appendChild(lb);el.appendChild(act);
  return el}
 function quiz(cs){
  var pool=[],st={i:0,ok:0,tot:0,streak:0};
  cs.forEach(function(c){var n=c.head.length-1;c.rows.forEach(function(r){for(var i=1;i<=n;i++){
   var s=r[i];if(!s||s.length<4||s.length>140||/^(yes|no|true|false|হ্যাঁ|না|নেই|আছে)$/i.test(s))continue;
   var dup=false;for(var k=1;k<=n;k++)if(k!==i&&norm(r[k])===norm(s))dup=true;if(dup)continue;
   pool.push({c:c,asp:r[0],s:s,ans:i-1})}})});
  shuffle(pool);
  function show(){
   S.list.innerHTML='';meta.textContent=T('সঠিক: ','Correct: ')+st.ok+' / '+st.tot+' · 🔥 '+st.streak;
   if(st.i>=pool.length){var e=h('div','smx-card');e.appendChild(h('div','smx-q',pool.length?T('শেষ! স্কোর: ','Done! Score: ')+st.ok+' / '+st.tot:T('এই ফিল্টারে প্র্যাকটিসের মতো লাইন নেই।','Nothing to practise with this filter.')));
    var rb=h('button','smx-btn',T('↺ আবার শুরু','↺ Restart'));rb.type='button';rb.onclick=function(){shuffle(pool);st={i:0,ok:0,tot:0,streak:0};show()};if(pool.length)e.appendChild(rb);S.list.appendChild(e);return}
   var p=pool[st.i],n=p.c.head.length-1,el=h('div','smx-card');
   el.appendChild(h('div','smx-meta',p.c.q));
   el.appendChild(h('div','smx-meta','▸ '+p.asp));
   el.appendChild(h('div','smx-st',p.s));
   el.appendChild(h('div','smx-q',T('এটি কোনটির বৈশিষ্ট্য?','Which one is this about?')));
   var opts=h('div','smx-opts'),fb=h('div','smx-meta'),nx=h('button','smx-btn',T('পরেরটি →','Next →')),locked=false;nx.type='button';nx.style.display='none';
   for(var i=0;i<n;i++)(function(i){var b=h('button','smx-opt',p.c.head[i+1]);b.type='button';
    b.onclick=function(){if(locked)return;locked=true;st.tot++;
     if(i===p.ans){st.ok++;st.streak++;b.classList.add('good');fb.textContent='✅ '+T('সঠিক!','Correct!')}
     else{st.streak=0;b.classList.add('bad');opts.children[p.ans].classList.add('good');fb.textContent='❌ '+T('সঠিক উত্তর: ','Correct: ')+p.c.head[p.ans+1]}
     meta.textContent=T('সঠিক: ','Correct: ')+st.ok+' / '+st.tot+' · 🔥 '+st.streak;nx.style.display=''};
    opts.appendChild(b)})(i);
   nx.onclick=function(){st.i++;show()};
   el.appendChild(opts);el.appendChild(fb);var a=h('div','smx-act');a.appendChild(nx);el.appendChild(a);S.list.appendChild(el)}
  show()}
 function setView(v){view=v;b1.classList.toggle('on',v==='cards');b2.classList.toggle('on',v==='quiz');render()}
 b1.onclick=function(){setView('cards')};b2.onclick=function(){setView('quiz')};
 b3.onclick=function(){recall=!recall;b3.classList.toggle('on',recall);render()};
 selC.onchange=render;var tm;q.oninput=function(){clearTimeout(tm);tm=setTimeout(render,200)};
 render();
}

window.ClozeMode={open:openCloze};
window.CompareCards={open:openCompare};
})();
