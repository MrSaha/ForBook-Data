(function(){
 'use strict';
 var SP=window.Storage&&window.Storage.prototype;
 if(!SP||!SP.setItem)return;
 var orig=SP.setItem,last=0,box=null,hideT=null;
 function en(){try{return window.localStorage.getItem('itqa_lang')==='en'}catch(e){return false}}
 function build(){
  if(box)return box;
  box=document.createElement('div');
  box.id='lsFailBanner';box.setAttribute('role','alert');
  box.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top,0px));max-width:min(92vw,520px);background:#b45309;color:#fff;padding:10px 38px 10px 14px;border-radius:12px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);z-index:2147483000;display:none';
  var msg=document.createElement('span');msg.id='lsFailMsg';box.appendChild(msg);
  var x=document.createElement('button');x.type='button';x.setAttribute('aria-label','close');x.textContent='×';
  x.style.cssText='position:absolute;right:6px;top:4px;background:none;border:0;color:#fff;font-size:22px;line-height:1;padding:4px 8px;cursor:pointer';
  x.onclick=function(){box.style.display='none'};
  box.appendChild(x);document.body.appendChild(box);return box;
 }
 function paint(){
  var b=build();
  b.firstChild.textContent=en()
   ?'⚠️ Couldn’t save to browser storage (full or disabled). Your progress may not be saved — free up space or turn off private mode.'
   :'⚠️ ব্রাউজার স্টোরেজে সেভ করা যায়নি (জায়গা শেষ বা স্টোরেজ বন্ধ)। আপনার অগ্রগতি সংরক্ষিত নাও হতে পারে — জায়গা খালি করুন বা প্রাইভেট মোড বন্ধ করে দেখুন।';
  b.style.display='block';
  if(!document.getElementById('lsBk')){var k=document.createElement('button');k.id='lsBk';k.type='button';k.textContent=en()?'Download backup':'ব্যাকআপ ডাউনলোড';k.style.cssText='display:block;margin-top:8px;padding:8px 12px';k.onclick=function(){window.itqaUserBackup&&window.itqaUserBackup()};b.appendChild(k)}
 }
 function warn(){
  var n=Date.now();if(n-last<15000)return;last=n;
  if(document.body)paint();else document.addEventListener('DOMContentLoaded',paint,{once:true});
 }
 SP.setItem=function(k,v){
  try{return orig.call(this,k,v)}
  catch(e){
   var ls=false;try{ls=(this===window.localStorage)}catch(e2){}
   if(ls)warn();
   throw e;
  }
 };
 /* শুরুতেই একবার পরীক্ষা: স্টোরেজ বন্ধ/ভরা থাকলে আগেই জানিয়ে দেয় */
 try{var p='__itqa_probe';orig.call(window.localStorage,p,'1');window.localStorage.removeItem(p)}catch(e){warn()}
 window.__itqaStorageWarn=warn;
})();
