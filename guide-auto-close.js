/* অন্য অপশনে গেলে গাইড প্যানেল বন্ধ */
document.addEventListener('click',function(e){
 var t=e.target.closest('#swBook,#swMcq,#subPy,#subCm,#subWebsite,#secEx,#secCh,#mcqBtn,#bookBtn,[data-go]');
 if(!t)return;
 if(t.getAttribute('data-go')==='help')return;
 var hp=document.getElementById('helpPanel');if(hp)hp.hidden=true;
},true);
