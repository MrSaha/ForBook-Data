(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function en(){try{return typeof LANG!=='undefined'&&LANG==='en'}catch(e){return false}}
function T(b,e){return en()?e:b}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

/* ---------- ১. অ্যাডমিন লগইন কোন প্যানেলে দেখাবে ---------- */
var hdr=document.querySelector('header');
function syncSp(){if(!hdr)return;var on=hdr.querySelector('.sp.on');hdr.setAttribute('data-sp',on?on.getAttribute('data-sp'):'')}
if(hdr){syncSp();new MutationObserver(syncSp).observe(hdr,{subtree:true,attributes:true,attributeFilter:['class','hidden']})}

/* ---------- ২. আলাদা গাইড ভিউ ---------- */
var gr=$('guideRoot'),isOpen=false;
function railOn(){return document.body.classList.contains('rail-on')}
function markRail(on){var r=$('appRail');if(!r)return;r.querySelectorAll('[data-go]').forEach(function(x){x.classList.toggle('active',on&&x.getAttribute('data-go')==='help')})}
function sections(html){var out=[],p=String(html).split(/<h3[^>]*>/i);for(var i=1;i<p.length;i++){var k=p[i].indexOf('</h3>');if(k<0)continue;out.push({t:p[i].slice(0,k),b:p[i].slice(k+5)})}return out}
function build(){
 var h=null;try{h=HELP[en()?'en':'bn']||HELP.bn}catch(e){}
 if(!h)return false;
 var ex='';try{(window.GUIDE_FEATURES||[]).forEach(function(f){ex+=en()?(f.en||f.bn):f.bn})}catch(e){}
 var secs=sections(h.html+ex);
 gr.innerHTML='<div class="gd-top"><div class="in"><button type="button" class="gd-b o" data-g="rail" title="'+esc(T('সাইডবার দেখান / লুকান','Show / hide sidebar'))+'" aria-label="'+esc(T('সাইডবার দেখান / লুকান','Show / hide sidebar'))+'">☰</button><h2>'+esc(h.title)+'</h2><button type="button" class="gd-b" data-g="x" aria-label="'+esc(T('গাইড বন্ধ করুন','Close guide'))+'">✕</button></div></div>'+
 '<div class="gd-wrap"><div class="gd-tool"><input type="search" id="gdQ" placeholder="'+esc(T('গাইডে খুঁজুন…','Search the guide…'))+'"><button type="button" class="gd-b o" data-g="tog">'+esc(T('সব খুলুন','Expand all'))+'</button></div><div id="gdList">'+
 secs.map(function(s,i){return '<details class="gd-sec"'+(i===0?' open':'')+'><summary>'+s.t+'</summary><div class="gd-bd">'+s.b+'</div></details>'}).join('')+
 '</div><div class="gd-none" id="gdNone" hidden>'+esc(T('কিছু পাওয়া যায়নি','Nothing found'))+'</div></div>';
 return true}
function openGuide(){
 if(!build())return false;
 var b=document.body;
 if(b.classList.contains('menu')){var c=$('closeMenu');if(c)c.click()}
 if(!railOn()){var p=$('railPeek');if(p)p.click()}
 gr.hidden=false;isOpen=true;b.style.overflow='hidden';gr.scrollTop=0;markRail(true);return true}
function closeGuide(){gr.hidden=true;isOpen=false;document.body.style.overflow='';markRail(false)}
gr.addEventListener('click',function(e){
 var t=e.target.closest('[data-g]');if(!t)return;var k=t.getAttribute('data-g');
 if(k==='x')closeGuide();
 else if(k==='rail'){var b=railOn()?$('railHide'):$('railPeek');if(b)b.click()}
 else if(k==='tog'){var ds=gr.querySelectorAll('.gd-sec'),any=false;ds.forEach(function(d){if(!d.open&&!d.hidden)any=true});ds.forEach(function(d){if(!d.hidden)d.open=any});t.textContent=any?T('সব বন্ধ করুন','Collapse all'):T('সব খুলুন','Expand all')}
});
gr.addEventListener('input',function(e){
 if(e.target.id!=='gdQ')return;var q=e.target.value.trim().toLowerCase(),n=0;
 gr.querySelectorAll('.gd-sec').forEach(function(d){var ok=!q||d.textContent.toLowerCase().indexOf(q)>-1;d.hidden=!ok;if(ok){n++;if(q)d.open=true}});
 var no=$('gdNone');if(no)no.hidden=n>0});
var CLOSERS=['home','written','written-py','written-cm','mcq','mcq-py','mcq-cm','mcq-website','self','syllabus','flashcards','wrong'];
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('[data-go],#helpBtn');if(!t)return;
 var k=t.id==='helpBtn'?'help':t.getAttribute('data-go');
 if(k==='help'){if(openGuide()){e.preventDefault();e.stopImmediatePropagation()}return}
 if(isOpen&&CLOSERS.indexOf(k)>-1)closeGuide()},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen&&!document.body.classList.contains('menu'))closeGuide()});

/* ---------- ৩. কাস্টম থিম বিল্ডার ---------- */
var KT='itqa_custom_theme',de=document.documentElement;
var DEF={on:false,bg:'#eef6ff',card:'#ffffff',fg:'#0f2238',acc:'#2563eb',g1:'#2563eb',g2:'#38bdf8',g3:'#8b5cf6',g3on:false,ang:135};
var SCH=[
 ['Sky',{bg:'#eef6ff',card:'#ffffff',fg:'#0f2238',acc:'#2563eb',g1:'#2563eb',g2:'#38bdf8',g3on:false}],
 ['Midnight',{bg:'#0b1020',card:'#141a2e',fg:'#e6ebff',acc:'#818cf8',g1:'#6366f1',g2:'#a855f7',g3on:false}],
 ['Sakura',{bg:'#fff1f5',card:'#ffffff',fg:'#3b1220',acc:'#db2777',g1:'#ec4899',g2:'#fb923c',g3on:false}],
 ['Emerald',{bg:'#ecfdf5',card:'#ffffff',fg:'#052e22',acc:'#059669',g1:'#10b981',g2:'#84cc16',g3on:false}],
 ['Amber',{bg:'#fffbeb',card:'#ffffff',fg:'#3a2403',acc:'#d97706',g1:'#f59e0b',g2:'#ef4444',g3on:false}],
 ['Graphite',{bg:'#111214',card:'#1b1d21',fg:'#ececec',acc:'#22d3ee',g1:'#22d3ee',g2:'#3b82f6',g3on:false}],
 ['Violet',{bg:'#140b24',card:'#1e1236',fg:'#f3e8ff',acc:'#c084fc',g1:'#a855f7',g2:'#ec4899',g3on:false}],
 ['Paper',{bg:'#faf7f0',card:'#fffdf8',fg:'#2b2417',acc:'#8b5e34',g1:'#8b5e34',g2:'#c08a4b',g3on:false}]];
var GRD=[
 ['Ocean','#0ea5e9','#6366f1',0],['Sunset','#f97316','#ec4899',0],['Aurora','#22c55e','#06b6d4','#8b5cf6'],
 ['Berry','#be185d','#7c3aed',0],['Mint','#0d9488','#34d399',0],['Fire','#ef4444','#f59e0b',0],
 ['Candy','#f472b6','#60a5fa',0],['Royal','#1d4ed8','#7c3aed','#db2777'],['Forest','#166534','#65a30d',0],['Steel','#475569','#0ea5e9',0]];
var ACC=['#2563eb','#0ea5e9','#06b6d4','#0d9488','#16a34a','#65a30d','#eab308','#f97316','#ef4444','#e11d48','#db2777','#9333ea','#6366f1','#64748b'];
var st=(function(){try{var o=JSON.parse(localStorage.getItem(KT));if(o&&typeof o==='object')return Object.assign({},DEF,o)}catch(e){}return Object.assign({},DEF)})();
function save(){try{localStorage.setItem(KT,JSON.stringify(st))}catch(e){}}
function rgb(h){h=String(h).replace('#','');if(h.length===3)h=h.replace(/(.)/g,'$1$1');var n=parseInt(h,16)||0;return[n>>16&255,n>>8&255,n&255]}
function hex(a){return '#'+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16)}).join('')}
function mix(a,b,t){var x=rgb(a),y=rgb(b);return hex([0,1,2].map(function(i){return x[i]*t+y[i]*(1-t)}))}
function rgba(h,a){var c=rgb(h);return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'}
function lum(h){var c=rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function grad(s){return 'linear-gradient('+s.ang+'deg,'+s.g1+','+s.g2+(s.g3on?','+s.g3:'')+')'}
function vars(s){var dk=lum(s.bg)<.25;return{'--bg':s.bg,'--card':s.card,'--fg':s.fg,'--mut':mix(s.fg,s.bg,.6),'--acc':s.acc,'--acc-soft':rgba(s.acc,.14),
 '--border':rgba(s.fg,dk?.14:.13),'--header-bg':rgba(s.card,.95),'--grad':grad(s),'--card-grad':s.card,
 '--shadow':dk?'0 4px 24px rgba(0,0,0,.4)':'0 6px 24px rgba(0,0,0,.08)','--shadow-lg':dk?'0 16px 48px rgba(0,0,0,.5)':'0 14px 40px rgba(0,0,0,.14)'}}
function preview(){var pv=$('thPv');if(!pv)return;var v=vars(st);pv.style.background=v['--bg'];pv.style.color=v['--fg'];pv.style.setProperty('--bdr',v['--border']);
 pv.querySelector('.bar').style.background=v['--grad'];var cd=pv.querySelector('.cd');cd.style.background=v['--card'];
 cd.querySelector('button').style.background=v['--grad'];var c=cd.querySelector('i');c.style.background=v['--acc-soft'];c.style.color=v['--acc']}
function apply(){var v=vars(st),k;for(k in v){if(st.on)de.style.setProperty(k,v[k]);else de.style.removeProperty(k)}
 de.style.colorScheme=st.on?(lum(st.bg)<.25?'dark':'light'):'';preview()}
var box=null;
function sync(){if(!box)return;box.querySelectorAll('[data-k]').forEach(function(i){var k=i.getAttribute('data-k');if(i.type==='checkbox')i.checked=!!st[k];else i.value=st[k]});
 var a=$('thAngV');if(a)a.textContent=st.ang+'°';var g3=box.querySelector('[data-k=g3]');if(g3)g3.disabled=!st.g3on}
function sw(c){return '<b style="background:'+c+'"></b>'}
function renderTheme(){
 var sp=$('sp-settings');if(!sp)return;
 if(!box){box=document.createElement('div');box.id='thb';box.className='thb';sp.appendChild(box)}
 var L={bg:T('ব্যাকগ্রাউন্ড','Background'),card:T('কার্ড','Card'),fg:T('লেখা','Text'),acc:T('অ্যাকসেন্ট','Accent'),g1:T('রং ১','Colour 1'),g2:T('রং ২','Colour 2'),g3:T('রং ৩','Colour 3')};
 function ci(k){return '<label>'+L[k]+'<input type="color" data-k="'+k+'" value="'+st[k]+'"></label>'}
 box.innerHTML='<h3>🎨 '+T('নিজের থিম বানান','Build your own theme')+'</h3>'+
 '<label class="thb-sw"><input type="checkbox" data-k="on"><span>'+T('কাস্টম থিম চালু','Use custom theme')+'</span></label>'+
 '<div class="thb-pv" id="thPv"><div class="bar"></div><div class="cd"><b>Aa</b><small>'+T('প্রিভিউ','Preview')+'</small><button type="button">OK</button><i>tag</i></div></div>'+
 '<h4>'+T('স্কিম','SCHEME')+'</h4><div class="thb-chips">'+SCH.map(function(s,i){return '<button type="button" data-sch="'+i+'">'+sw('linear-gradient(135deg,'+s[1].bg+' 50%,'+s[1].acc+' 50%)')+s[0]+'</button>'}).join('')+'</div>'+
 '<h4>'+T('কালার প্যালেট','COLOUR PALETTE')+'</h4><div class="thb-grid">'+ci('bg')+ci('card')+ci('fg')+ci('acc')+'</div>'+
 '<div class="thb-sws">'+ACC.map(function(c){return '<button type="button" data-acc="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>'}).join('')+'</div>'+
 '<h4>'+T('গ্রেডিয়েন্ট প্যালেট','GRADIENT PALETTE')+'</h4><div class="thb-chips thb-gp">'+GRD.map(function(g,i){return '<button type="button" data-gp="'+i+'">'+sw('linear-gradient(135deg,'+g[1]+','+g[2]+')')+g[0]+'</button>'}).join('')+'</div>'+
 '<div class="thb-grid" style="margin-top:10px">'+ci('g1')+ci('g2')+ci('g3')+'<label class="thb-sw" style="align-self:end;height:44px"><input type="checkbox" data-k="g3on"><span>'+T('৩য় রং','3rd colour')+'</span></label></div>'+
 '<div class="thb-rng"><span>'+T('কোণ','Angle')+'</span><input type="range" min="0" max="360" step="5" data-k="ang"><span id="thAngV"></span></div>'+
 '<div class="thb-act"><button type="button" class="o" data-act="rst">'+T('রিসেট','Reset')+'</button></div>';
 sync();preview()}
function setSt(o){Object.assign(st,o);save();apply();sync()}
document.addEventListener('input',function(e){
 var t=e.target;if(!box||!box.contains(t)||!t.getAttribute)return;var k=t.getAttribute('data-k');if(!k)return;
 var v=t.type==='checkbox'?t.checked:(k==='ang'?+t.value:t.value);
 var o={};o[k]=v;if(k!=='on'&&!st.on&&k!=='g3on')o.on=true;
 if(k==='g3on'&&v&&!st.on)o.on=true;
 setSt(o);if(o.on&&t.type!=='checkbox'){var on=box.querySelector('[data-k=on]');if(on)on.checked=true}});
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('#thb button');if(!t)return;
 if(t.hasAttribute('data-sch')){var s=SCH[+t.getAttribute('data-sch')][1];setSt(Object.assign({on:true},s))}
 else if(t.hasAttribute('data-gp')){var g=GRD[+t.getAttribute('data-gp')];setSt({on:true,g1:g[1],g2:g[2],g3on:!!g[3],g3:g[3]||st.g3})}
 else if(t.hasAttribute('data-acc')){var c=t.getAttribute('data-acc');setSt({on:true,acc:c,g1:c})}
 else if(t.getAttribute('data-act')==='rst')setSt(Object.assign({},DEF))});
var ts=$('themeSel');if(ts)ts.addEventListener('change',function(){if(st.on)setSt({on:false})});
var ls=$('langSel');if(ls)ls.addEventListener('change',function(){setTimeout(renderTheme,0)});
renderTheme();apply();

/* ---------- ৪. গাইডে নতুন ফিচারের বিবরণ ---------- */
if(typeof window.addGuideFeature==='function'){
 window.addGuideFeature({id:'themebuilder',
  bn:'<h3>🎨 নিজের থিম বানান (নতুন)</h3><ol><li>সাইডবারের <b>থিম, ভাষা ও ফন্ট</b> খুলুন; নিচে <b>নিজের থিম বানান</b> অংশ পাবেন।</li><li><b>স্কিম</b> থেকে তৈরি কম্বিনেশন বাছুন, অথবা <b>কালার প্যালেট</b>-এ ব্যাকগ্রাউন্ড, কার্ড, লেখা ও অ্যাকসেন্ট রং নিজে ঠিক করুন।</li><li><b>গ্রেডিয়েন্ট প্যালেট</b>-এ দুই বা তিন রং ও কোণ বদলে বাটন ও হেডারের গ্রেডিয়েন্ট বানান।</li><li>বদল সঙ্গে সঙ্গে দেখা যায় ও এই ডিভাইসে সেভ থাকে। অন্য থিম বাছলে কাস্টম বন্ধ হয়; <b>রিসেট</b> দিলে ডিফল্টে ফেরে।</li></ol>',
  en:'<h3>🎨 Build your own theme (new)</h3><ol><li>Open <b>Theme, language &amp; font</b> in the sidebar; the <b>Build your own theme</b> block is at the bottom.</li><li>Pick a ready <b>scheme</b>, or set background, card, text and accent colours in the <b>colour palette</b>.</li><li>In the <b>gradient palette</b> choose two or three colours and the angle for buttons and headers.</li><li>Changes show instantly and are saved on this device. Choosing another theme turns custom off; <b>Reset</b> restores defaults.</li></ol>'});
 window.addGuideFeature({id:'guideview',
  bn:'<h3>📖 গাইড ও অ্যাডমিন লগইন (নতুন)</h3><ul><li>গাইড এখন আলাদা পূর্ণ স্ক্রিনে খোলে, উপরে অন্য ফাংশন দেখা যায় না। ☰ দিয়ে সাইডবার লুকানো/দেখানো যায়, ✕ বা ব্যাক দিলে বন্ধ হয়।</li><li>অ্যাডমিন লগইন শুধু <b>Account / Sync</b> ও <b>থিম, ভাষা ও ফন্ট</b> প্যানেলে দেখা যায়।</li></ul>',
  en:'<h3>📖 Guide &amp; admin login (new)</h3><ul><li>The guide now opens full-screen on its own, without the other functions on top. Use ☰ to hide/show the sidebar, ✕ or Back to close.</li><li>Admin login is shown only in the <b>Account / Sync</b> and <b>Theme, language &amp; font</b> panels.</li></ul>'})}
})();
