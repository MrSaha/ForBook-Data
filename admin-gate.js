/* অ্যাডমিন অপশন শুধু অনুমোদিত (ITQA_ADMINS) ইমেইলে লগইন করলে দেখাবে */
(function(){
 var ADM=(window.ITQA_ADMINS||[]).map(function(x){return String(x).toLowerCase()});
 function ok(){var c=window.ITQA_CLOUD;return !!(c&&c.ready&&c.email&&ADM.indexOf(String(c.email).toLowerCase())>=0)}
 window.ITQA_ADMIN_OK=ok;
 function apply(){
  var y=ok();
  document.querySelectorAll('[data-go="admin"],#adminBtn,#sp-admin,#sp-admin2').forEach(function(el){el.classList.toggle('adm-off',!y)});
  if(!y){
   var lg=document.getElementById('lg');if(lg)lg.hidden=true;
   var a=document.getElementById('admin');if(a)a.hidden=true;
   try{if(typeof admin!=='undefined'&&admin){admin=false;if(typeof render==='function')render()}}catch(e){}
  }
 }
 window.addEventListener('itqa-auth',apply);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
 setInterval(apply,3000);
})();
