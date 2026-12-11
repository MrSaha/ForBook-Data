(function(){
var URL_='algorithm-lab.html',w=null;
function open(){
 if(w)return;
 var en=(typeof LANG!=='undefined'&&LANG==='en');
 w=document.createElement('div');w.className='vis-md';w.setAttribute('role','dialog');w.setAttribute('aria-label',en?'Visualization':'ভিজুয়ালাইজেশন');
 w.innerHTML='<div class="vis-top"><b>\ud83d\udcca '+(en?'Visualization \u2013 Algorithm Lab':'ভিজুয়ালাইজেশন \u2013 অ্যালগরিদম ল্যাব')+'</b><button type="button" class="o" data-x aria-label="'+(en?'Close':'বন্ধ করুন')+'">\u2715</button></div>'+
  '<iframe class="vis-frame" title="'+(en?'Algorithm Lab':'অ্যালগরিদম ল্যাব')+'" src="'+URL_+'" loading="eager"></iframe>';
 document.body.appendChild(w);document.body.style.overflow='hidden';
 w.querySelector('[data-x]').onclick=close;
}
function close(){if(!w)return;w.remove();w=null;document.body.style.overflow=''}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&w)close()});
window.VisualizationLab={open:open,close:close};
})();
