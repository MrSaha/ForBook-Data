(function(){
var KEY='itqa_skim',done={},type='w';
try{done=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
function cut(t){t=t.replace(/\s+/g,' ').trim();return t.length>170?t.slice(0,170).replace(/\s\S*$/,'')+'…':t}
function points(x){
 if(x.key)return [].concat(x.key);
 var d=new DOMParser().parseFromString(clean(x.a||''),'text/html').body;
 d.querySelectorAll('svg').forEach(function(e){e.remove()});
 var out=[],head=null;
 d.querySelectorAll('tr').forEach(function(tr){
  var c=[].map.call(tr.children,function(e){return e.textContent.trim()});
  if(tr.querySelector('th')&&!tr.querySelector('td')){head=c;return}
  out.push(cut(c[0]+': '+c.slice(1).map(function(v,i){return (head&&c.length>2?head[i+1]+' → ':'')+v}).join(' | ')));
 });
 d.querySelectorAll('table,pre').forEach(function(e){e.remove()});
 d.querySelectorAll('br').forEach(function(e){e.replaceWith('\n')});
 d.querySelectorAll('p,div,li,h3,h4').forEach(function(e){e.append('\n')});
 var bold=[].map.call(d.querySelectorAll('b,strong'),function(e){return e.textContent.trim()});
 var lines=d.textContent.split('\n').map(function(l){return l.trim()}).filter(function(l){return l.length>12});
 var key=lines.filter(function(l,i){return i===0||bold.some(function(b){return b&&l.indexOf(b)>-1})});
 if(key.length<3)key=lines;
 return key.slice(0,5).map(cut).concat(out.slice(0,5));
}
function open(){
 var en=LANG==='en',w=document.createElement('div');w.className='skim-md';
 w.innerHTML='<div class="skim-in"><div class="skim-top"><div class="r"><b style="flex:1">⚡ Skim through</b><button type="button" class="o" data-x>✕</button></div>'+
 '<div class="r"><select data-t><option value="w">'+(en?'Written':'লিখিত')+'</option><option value="m">MCQ</option></select><select data-c></select></div><div class="meta" data-n></div></div><div data-l></div></div>';
 document.body.appendChild(w);document.body.style.overflow='hidden';
 var $q=function(s){return w.querySelector(s)},T=$q('[data-t]'),C=$q('[data-c]'),list=[];
 T.value=type=(typeof mcqMode!=='undefined'&&mcqMode)?'m':'w';
 function src(){return type==='m'?MCQ_DB:DB}
 function fill(){var m=new Map();src().forEach(function(x){m.set(+x.ch,x.chapter)});
  var old=C.value;C.innerHTML=[...m].sort(function(a,b){return a[0]-b[0]}).map(function(c){return '<option value="'+c[0]+'">'+c[0]+'. '+esc(c[1])+'</option>'}).join('');
  if(m.has(+old))C.value=old;draw()}
 function count(){var n=list.filter(function(x){return done[type+x.id]}).length;$q('[data-n]').textContent=(en?'Skimmed: ':'শেষ হয়েছে: ')+n+' / '+list.length}
 function draw(){list=src().filter(function(x){return +x.ch===+C.value});
  $q('[data-l]').innerHTML=list.map(function(x,i){
   var p,more='';
   if(type==='m'){p=['✅ '+x.opts[x.ans]].concat(x.exp?[x.exp]:[])}
   else{p=points(x);if(x.a)more='<details><summary>'+(en?'Full answer':'পুরো উত্তর')+'</summary>'+clean(x.a)+'</details>'}
   return '<div class="skim-q'+(done[type+x.id]?' ok':'')+'"><b>'+(i+1)+'. '+esc(x.q)+'</b>'+
   (p.length?'<ul>'+p.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>':'<p class="meta">'+(en?'No key points available yet.':'এই প্রশ্নের key point এখনো নেই।')+'</p>')+more+
   '<label style="display:block;margin-top:8px"><input type="checkbox" data-id="'+esc(x.id)+'"'+(done[type+x.id]?' checked':'')+'> '+(en?'Got it':'বুঝেছি')+'</label></div>'}).join('');
  count();w.scrollTop=0}
 T.onchange=function(){type=T.value;fill()};C.onchange=draw;
 w.addEventListener('change',function(e){var id=e.target.getAttribute('data-id');if(id===null)return;
  if(e.target.checked)done[type+id]=1;else delete done[type+id];
  try{localStorage.setItem(KEY,JSON.stringify(done))}catch(x){}
  e.target.closest('.skim-q').classList.toggle('ok',e.target.checked);count()});
 w.close=function(){w.remove();document.body.style.overflow=''};
 $q('[data-x]').onclick=w.close;
 fill();
 var cur=$(type==='m'?'mcqCh':'ch');if(cur&&+cur.value>0){C.value=cur.value;if(!C.value)C.selectedIndex=0;draw()}
}
window.SkimThrough={open:open};
})();
