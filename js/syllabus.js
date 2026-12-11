(function(){
'use strict';
var KS='itqa_syl',KD='itqa_syl_done',BRAND='Turing',BRAND2='IT JOB SOLUTION';
var SECS=[],root=document.getElementById('sylRoot'),syl=null,done={},q='',shut={},isOpen=false;
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function nb(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
function jget(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function toast(m){var t=document.createElement('div');t.className='syl-toast';t.textContent=m;root.appendChild(t);setTimeout(function(){t.remove()},3200)}

/* ---------- data ---------- */
function get(){var l=jget(KS,null);if(l){if(l.empty)return null;return l}return window.EXT_SYL||null}
function set(o){syl=o;try{localStorage.setItem(KS,JSON.stringify(o));return true}catch(e){toast('জায়গা শেষ! ছোট ফাইল দিন বা কিছু ফাইল মুছুন।');return false}}
function saveDone(){try{localStorage.setItem(KD,JSON.stringify(done))}catch(e){}}

/* ---------- parser ---------- */
var HKW=/^(অধ্যায়|পর্ব|ইউনিট|বিভাগ|পত্র|chapter|unit|part|section|paper|module)(?=[\s\d০-৯:.\-–—])/i;
var BUL=/^\s*(?:[-*•▪●◦·➤✔✓►–—]+|\(?[0-9০-৯]+[.)]|\(?[A-Za-zক-হ][.)])\s+/;
function parse(t){
 var lines=String(t||'').replace(/\r/g,'').split('\n'),secs=[],cur=null,ex=false,hb=false,hn=false;
 lines.forEach(function(r){var l=r.trim();if(!l)return;
  if(/^#{1,6}\s*/.test(l)||HKW.test(l)||/^\*\*[^*]+\*\*:?$/.test(l)||(/[:：]$/.test(l)&&l.length<90))ex=true;
  if(/^\s*[-*•▪●◦·➤✔✓►–—]+\s+/.test(r))hb=true;
  if(/^[0-9০-৯]+[.)]\s+/.test(r))hn=true});
 var numHead=!ex&&hb&&hn;
 lines.forEach(function(r){var l=r.trim();if(!l)return;var h=null;
  if(/^#{1,6}\s*/.test(l))h=l.replace(/^#{1,6}\s*/,'');
  else if(/^\*\*[^*]+\*\*:?$/.test(l))h=l.replace(/\*/g,'');
  else if(HKW.test(l))h=l;
  else if(/[:：]$/.test(l)&&l.length<90)h=l;
  else if(numHead&&/^[0-9০-৯]+[.)]\s+/.test(r))h=l.replace(BUL,'');
  if(h!==null){h=h.replace(/\s*[:：]+\s*$/,'').trim();cur={h:h||'বিষয়',items:[]};secs.push(cur);return}
  if(!cur){cur={h:'সাধারণ',items:[]};secs.push(cur)}
  var s=l.replace(BUL,'').replace(/\*\*/g,'').trim();if(!s)return;
  var parts=splitTop(s),it={t:s,c:[]},pm=parts.length>=3&&/^(.{1,40}?)\s*[–:]\s+(.+)$/.exec(parts[0]);
  if(pm){it.p=pm[1];parts[0]=pm[2]}
  if(parts.length>=3&&parts.every(function(p){return p.length<=50}))it.c=parts;else delete it.p;
  cur.items.push(it)});
 return secs.filter(function(s){return s.items.length||secs.length===1})}
function key(s,it){return s.h+'|'+it.t}
function splitTop(t){var o=[],d=0,c='',i,ch;for(i=0;i<t.length;i++){ch=t[i];if('([{'.indexOf(ch)>=0)d++;else if(')]}'.indexOf(ch)>=0)d=Math.max(0,d-1);if(d===0&&',;،|।'.indexOf(ch)>=0){o.push(c);c=''}else c+=ch}o.push(c);return o.map(function(x){return x.trim()}).filter(Boolean)}

/* ---------- file readers ---------- */
function readURL(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=rej;r.readAsDataURL(f)})}
function readBuf(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=rej;r.readAsArrayBuffer(f)})}
function readTxt(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result))};r.onerror=rej;r.readAsText(f,'utf-8')})}
function imgComp(f){return new Promise(function(res,rej){var u=URL.createObjectURL(f),im=new Image();
 im.onload=function(){var s=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.8))};
 im.onerror=function(){URL.revokeObjectURL(u);rej()};im.src=u})}
function u16(v,o){return v[o]|(v[o+1]<<8)}
function u32(v,o){return (v[o]|(v[o+1]<<8)|(v[o+2]<<16)|(v[o+3]<<24))>>>0}
async function docx(buf){
 var v=new Uint8Array(buf),e=-1,i;
 for(i=v.length-22;i>=Math.max(0,v.length-66000);i--){if(v[i]===0x50&&v[i+1]===0x4b&&v[i+2]===5&&v[i+3]===6){e=i;break}}
 if(e<0)throw new Error('zip');
 var n=u16(v,e+10),p=u32(v,e+16),xml=null,td=new TextDecoder();
 for(var k=0;k<n;k++){
  if(u32(v,p)!==0x02014b50)break;
  var meth=u16(v,p+10),csz=u32(v,p+20),nl=u16(v,p+28),el=u16(v,p+30),cl=u16(v,p+32),lo=u32(v,p+42),name=td.decode(v.subarray(p+46,p+46+nl));
  if(name==='word/document.xml'){
   var st=lo+30+u16(v,lo+26)+u16(v,lo+28),data=v.subarray(st,st+csz);
   if(meth===0)xml=td.decode(data);
   else{var ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(data);w.close();xml=td.decode(await new Response(ds.readable).arrayBuffer())}
   break}
  p+=46+nl+el+cl}
 if(!xml)throw new Error('xml');
 var d=new DOMParser().parseFromString(xml,'application/xml'),ps=d.getElementsByTagName('w:p'),out=[];
 for(i=0;i<ps.length;i++){var P=ps[i],ts=P.getElementsByTagName('w:t'),t='',j;
  for(j=0;j<ts.length;j++)t+=ts[j].textContent;t=t.trim();if(!t)continue;
  var sty=P.getElementsByTagName('w:pStyle')[0],sv=sty?(sty.getAttribute('w:val')||''):'';
  if(/^(Heading|Title|শিরোনাম)/i.test(sv))t='# '+t;else if(P.getElementsByTagName('w:numPr').length)t='- '+t;
  out.push(t)}
 return out.join('\n')}

/* ---------- upload ---------- */
function ensure(){if(!syl)syl={title:'',sub:'',text:'',files:[],u:Date.now()};if(!syl.files)syl.files=[];return syl}
async function handle(f){
 var n=f.name||'file',ext=(n.split('.').pop()||'').toLowerCase();
 if(/^image\//.test(f.type)||/^(jpe?g|png|webp|gif|bmp)$/.test(ext)){
  var d=await imgComp(f);ensure();syl.files.push({n:n,t:'image',d:d});syl.u=Date.now();if(!set(syl)){syl.files.pop()}else toast('ছবি যোগ হয়েছে ✓');return}
 if(ext==='pdf'){
  if(f.size>2.6*1048576){toast('PDF বড় (২.৬ MB এর বেশি)। ছোট করে দিন।');return}
  var u=await readURL(f);ensure();syl.files.push({n:n,t:'pdf',d:u});syl.u=Date.now();if(!set(syl)){syl.files.pop()}else toast('PDF যোগ হয়েছে ✓');return}
 var txt;
 if(ext==='docx'){try{txt=await docx(await readBuf(f))}catch(e){toast('Word ফাইল পড়া যায়নি। টেক্সট কপি করে "লিখুন" এ পেস্ট করুন।');return}}
 else if(/^(txt|md|text)$/.test(ext)||/^text\//.test(f.type)){txt=await readTxt(f)}
 else{toast('এই ধরনের ফাইল সাপোর্ট করে না (txt, md, docx, pdf, ছবি দিন)');return}
 if(!txt.trim()){toast('ফাইলে কোনো লেখা পাওয়া যায়নি');return}
 editor(txt,n.replace(/\.[^.]+$/,''))}
function onFiles(list){var fs=[].slice.call(list||[]);(function next(){var f=fs.shift();if(!f){render();return}
 handle(f).then(next,function(){toast('ফাইল পড়া যায়নি');next()})})()}

/* ---------- modals ---------- */
function modal(html,cls){var m=document.createElement('div');m.className='syl-md '+(cls||'');m.innerHTML='<div>'+html+'</div>';root.appendChild(m);return m}
function ask(msg,yes,cb){var m=modal('<p style="margin:0 0 14px;line-height:1.55">'+esc(msg)+'</p><div class="acts"><button class="syl-b o" data-m="0">বাতিল</button><button class="syl-b" data-m="1">'+esc(yes)+'</button></div>');
 m.onclick=function(e){var b=e.target.closest('[data-m]');if(!b&&e.target!==m)return;m.remove();if(b&&b.dataset.m==='1')cb()}}
function editor(text,fname){
 var cur=syl||{},m=modal('<h3>✎ সিলেবাস এডিট করুন</h3>'+
  '<label>সিলেবাসের নাম</label><input type="text" id="sylT" placeholder="যেমন: NTRCA ICT সিলেবাস" value="'+esc(cur.title||fname||'')+'">'+
  '<label>ছোট বর্ণনা (ঐচ্ছিক)</label><input type="text" id="sylS" placeholder="যেমন: ২০২৬ সালের পরীক্ষার জন্য" value="'+esc(cur.sub||'')+'">'+
  '<label>সিলেবাস</label><textarea id="sylX" placeholder="# অধ্যায় ১: Computer Fundamentals\n- Number System, Binary, Octal, Hexadecimal\n- Generation of Computer\n\n# অধ্যায় ২: Networking\n- OSI Model\n- IP Addressing">'+esc(text!=null?text:(cur.text||''))+'</textarea>'+
  '<div class="hint">নিয়ম: অধ্যায়ের নাম আলাদা লাইনে লিখুন (শুরুতে # দিলে ভালো, বা "অধ্যায় ১: …" / "Chapter 1: …")। তার নিচে প্রতি লাইনে একটি টপিক। কমা (,) দিয়ে লিখলে টপিকগুলো ছোট ট্যাগ আকারে সুন্দরভাবে সাজানো হবে।</div>'+
  '<div class="acts"><button class="syl-b o" data-m="0">বাতিল</button><button class="syl-b" data-m="1">💾 সেভ করুন</button></div>');
 m.onclick=function(e){var b=e.target.closest('[data-m]');if(!b)return;
  if(b.dataset.m==='1'){var t=$('sylX').value;if(!t.trim()&&!(syl&&syl.files&&syl.files.length)){toast('কিছু লিখুন');return}
   ensure();var old=[syl.title,syl.sub,syl.text];syl.title=$('sylT').value.trim();syl.sub=$('sylS').value.trim();syl.text=t;syl.u=Date.now();
   if(!set(syl)){syl.title=old[0];syl.sub=old[1];syl.text=old[2];return}toast('সিলেবাস সেভ হয়েছে ✓')}
  m.remove();render()}}
function lightbox(d){var m=modal('<div style="text-align:right;margin-bottom:6px"><button class="syl-b sm" data-m="0">✕ বন্ধ</button></div><img src="'+d+'" alt="">','syl-lb');m.onclick=function(e){if(e.target===m||e.target.closest('[data-m]'))m.remove()}}
function openPdf(d,n,dl){fetch(d).then(function(r){return r.blob()}).then(function(b){var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;if(dl)a.download=n;else a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},20000)}).catch(function(){toast('PDF খোলা যায়নি')})}

/* ---------- render ---------- */
var MARK='<svg class="syl-mark" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="sylG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--acc)"/><stop offset="1" style="stop-color:#7c3aed"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="#fff"/><path d="M17 21h30M32 21v25" stroke="url(#sylG)" stroke-width="7.5" stroke-linecap="round" fill="none"/><circle cx="47" cy="46" r="4.6" fill="url(#sylG)"/><circle cx="17" cy="46" r="3.2" fill="url(#sylG)" opacity=".55"/><path d="M17 46h8M39 46h4" stroke="url(#sylG)" stroke-width="2.4" stroke-linecap="round" opacity=".6"/></svg>';
function logo(){return '<div class="syl-logo">'+MARK+'<div class="syl-wm"><b>'+BRAND+'</b><span>'+BRAND2+'</span></div></div>'}
function stats(secs){var tot=0,dn=0;secs.forEach(function(s){s.items.forEach(function(it){tot++;if(done[key(s,it)])dn++})});return{tot:tot,dn:dn,pct:tot?Math.round(dn*100/tot):0}}
function topbar(){return '<div class="syl-top"><div class="in"><h2>📚 সিলেবাস</h2>'+
 '<button class="syl-b sm" data-a="ed">✎ এডিট</button>'+
 '<button class="syl-b o sm" data-a="x">✕ বন্ধ</button></div></div>'}
function render(){
 syl=get();var st0=root.scrollTop;
 var h=topbar()+'<div class="syl-wrap">';
 var secs=syl&&syl.text?parse(syl.text):[];SECS=secs;var hasF=false;
 if(!syl||(!secs.length&&!hasF)){
  h+='<section class="syl-hero"><div class="syl-orb a"></div><div class="syl-orb b"></div>'+logo()+'<div class="syl-chip">📘 OFFICIAL SYLLABUS</div><h1>সিলেবাস</h1><p>তোমার পরীক্ষার পূর্ণাঙ্গ সিলেবাস এক জায়গায়, সুন্দর করে সাজানো।</p></section>'+
  '<div class="syl-empty"><div class="big">🗂️</div><h3>এখনো কোনো সিলেবাস যোগ করা হয়নি</h3><p>এডিট বাটনে চেপে সিলেবাস লিখে বা পেস্ট করে সেভ করো। লেখা থেকে অধ্যায় ও টপিক আলাদা করে সুন্দর কার্ড আকারে দেখানো হবে।</p>'+
  '<div class="syl-tool" style="justify-content:center;margin:0"><button class="syl-b" data-a="ed">✎ এডিট</button></div></div>'}
 else{
  var s=stats(secs),title=syl.title||'Syllabus';
  h+='<section class="syl-hero"><div class="syl-orb a"></div><div class="syl-orb b"></div>'+logo()+'<div class="syl-chip">📘 OFFICIAL SYLLABUS</div><h1>'+esc(title)+'</h1>'+(syl.sub?'<p>'+esc(syl.sub)+'</p>':'')+
  (secs.length?'<div class="syl-stats"><div class="syl-st"><b>'+nb(secs.length)+'</b><span>অধ্যায় / অংশ</span></div><div class="syl-st"><b>'+nb(s.tot)+'</b><span>টপিক</span></div><div class="syl-st"><b>'+nb(s.dn)+'</b><span>সম্পন্ন</span></div><div class="syl-ring" style="--p:'+s.pct+'"><span>'+nb(s.pct)+'%</span></div></div>':'')+'</section>';
  if(secs.length){
   h+='<div class="syl-tool"><input type="search" id="sylQ" placeholder="🔍 টপিক খুঁজুন…" value="'+esc(q)+'"><button class="syl-b o sm" data-a="tg">↕ সব</button></div><div class="syl-list" id="sylList"></div>'}
  if(hasF){
   h+='<div class="syl-files"><h3>📎 সিলেবাসের ফাইল</h3><div class="syl-fg">'+syl.files.map(function(f,i){
    return '<div class="syl-fi" data-f="'+i+'"><button class="syl-x" data-fd="'+i+'" aria-label="মুছুন">✕</button>'+(f.t==='image'?'<img src="'+f.d+'" alt="'+esc(f.n)+'">':'<div class="pdf">📄</div><b>PDF</b><span>'+esc(f.n)+'</span><span style="color:var(--acc)">খুলতে ট্যাপ করো</span>')+'</div>'}).join('')+'</div></div>'}
 }
 h+='</div>';
 root.innerHTML=h;
 if(secs&&secs.length)list(secs);
 root.scrollTop=st0}
function upd(){var secs=SECS,s=stats(secs),b=root.querySelectorAll('.syl-st b'),r=root.querySelector('.syl-ring');
 if(b[2])b[2].textContent=nb(s.dn);
 if(r){r.style.setProperty('--p',s.pct);var sp=r.querySelector('span');if(sp)sp.textContent=nb(s.pct)+'%'}
 root.querySelectorAll('.syl-card').forEach(function(c){var sc=secs[+c.dataset.i];if(!sc)return;var dn=0;sc.items.forEach(function(it){if(done[key(sc,it)])dn++});
  c.querySelector('small').textContent=nb(dn)+'/'+nb(sc.items.length)+' টপিক সম্পন্ন';c.querySelector('.syl-mini i').style.width=(sc.items.length?Math.round(dn*100/sc.items.length):0)+'%'})}
function list(secs){
 var L=$('sylList');if(!L)return;var qq=q.trim().toLowerCase(),out='',shown=0;
 secs.forEach(function(s,i){
  var its=s.items.filter(function(it){return !qq||it.t.toLowerCase().indexOf(qq)>=0||s.h.toLowerCase().indexOf(qq)>=0});
  if(!its.length)return;shown++;
  var dn=0;s.items.forEach(function(it){if(done[key(s,it)])dn++});var pct=s.items.length?Math.round(dn*100/s.items.length):0;
  out+='<article class="syl-card'+((shut[i]&&!qq)?' shut':'')+'" data-i="'+i+'"><div class="syl-ch" data-a="card"><span class="syl-no">'+nb(i+1)+'</span><div class="syl-ht"><b>'+esc(s.h)+'</b><small>'+nb(dn)+'/'+nb(s.items.length)+' টপিক সম্পন্ন</small></div><span class="syl-car">▾</span></div><div class="syl-mini"><i style="width:'+pct+'%"></i></div><div class="syl-bd">'+
  its.map(function(it){var k=key(s,it);return '<label class="syl-row"><input type="checkbox" data-k="'+esc(k)+'"'+(done[k]?' checked':'')+'><span class="syl-tick">✓</span><div class="syl-tx">'+(it.c.length?(it.p?'<div style="font-weight:700;margin-bottom:5px">'+esc(it.p)+'</div>':'')+'<div class="syl-chips">'+it.c.map(function(c){return '<em>'+esc(c)+'</em>'}).join('')+'</div>':esc(it.t))+'</div></label>'}).join('')+'</div></article>'});
 L.innerHTML=out||'<div class="syl-none">কিছু পাওয়া যায়নি</div>'}

/* ---------- events ---------- */
root.addEventListener('click',function(e){
 var fd=e.target.closest('[data-fd]');
 if(fd){e.stopPropagation();var i=+fd.dataset.fd;ask('এই ফাইলটি মুছে ফেলবে?','মুছুন',function(){syl.files.splice(i,1);syl.u=Date.now();set(syl);render()});return}
 var fi=e.target.closest('[data-f]');
 if(fi){var f=syl.files[+fi.dataset.f];if(f.t==='image')lightbox(f.d);else openPdf(f.d,f.n,false);return}
 var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
 if(a==='x')close();
 else if(a==='up'){var inp=$('sylFile');if(inp){inp.value='';inp.click()}}
 else if(a==='ed')editor(null,'');
 else if(a==='del')ask('পুরো সিলেবাস (লেখা ও ফাইল সহ) মুছে ফেলবে?','মুছুন',function(){try{localStorage.setItem(KS,JSON.stringify({empty:1}))}catch(x){}syl=null;render()});
 else if(a==='tg'){var secs=syl&&syl.text?parse(syl.text):[],anyOpen=secs.some(function(s,i){return !shut[i]});secs.forEach(function(s,i){shut[i]=anyOpen});list(secs)}
 else if(a==='card'){var c=b.closest('.syl-card'),i2=+c.dataset.i;shut[i2]=!shut[i2];c.classList.toggle('shut',!!shut[i2])}});
root.addEventListener('change',function(e){
 if(e.target.id==='sylFile'){onFiles(e.target.files);return}
 var k=e.target.dataset&&e.target.dataset.k;if(k===undefined)return;
 if(e.target.checked)done[k]=1;else delete done[k];saveDone();try{e.target.blur()}catch(x){}upd()});
root.addEventListener('input',function(e){if(e.target.id==='sylQ'){q=e.target.value;list(syl&&syl.text?parse(syl.text):[])}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen){var m=root.querySelector('.syl-md');if(m)m.remove();else close()}});

function open(){done=jget(KD,{})||{};syl=get();root.hidden=false;isOpen=true;document.body.style.overflow='hidden';render();root.scrollTop=0}
function close(){root.hidden=true;isOpen=false;document.body.style.overflow=''}

/* ---------- button next to Self Assessment ---------- */
function init(){
 var sa=$('saBtn'),mc=$('mcqBtn'),b=document.createElement('button');b.id='sylBtn';b.type='button';
 b.className=(sa||mc)?(sa||mc).className:'o';b.textContent='📚 সিলেবাস';b.onclick=open;
 if(sa&&sa.parentNode){var row=document.createElement('div');row.className='syl-btnrow';sa.parentNode.insertBefore(row,sa);row.appendChild(sa);row.appendChild(b)}
 else if(mc&&mc.parentNode){b.style.cssText='width:100%;margin-top:6px';mc.parentNode.insertBefore(b,mc.nextSibling)}
 else{b.style.cssText='position:fixed;right:12px;bottom:60px;z-index:40';document.body.appendChild(b)}
 window.SylAPI={open:open,close:close,get:get,set:function(o){if(o&&typeof o==='object'){set(o);if(isOpen)render()}}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
