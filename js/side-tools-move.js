(function(){
  function move(id, parentId){
    var el=document.getElementById(id);
    var p=document.getElementById(parentId);
    if(el&&p)p.appendChild(el);
  }
  function moveSel(root, sel, parentId){
    var p=document.getElementById(parentId); if(!p)return;
    var el=root?root.querySelector(sel):document.querySelector(sel);
    if(el)p.appendChild(el);
  }
  /* Written filters + progress */
  move('bookToolbar','sideFiltersWritten');
  move('info','sideFiltersWritten');
  move('progressWrap','sideProgressWritten');
  /* MCQ filters + progress + wrong */
  var mcq=document.getElementById('mcqPanel');
  if(mcq){
    moveSel(mcq,'.mcq-toolbar','sideFiltersMcq');
    moveSel(mcq,'#mcqInfo','sideFiltersMcq');
    moveSel(mcq,'#mcqProgress','sideProgressMcq');
    moveSel(mcq,'#nrBar','sideWrong');
  }
  /* keep empty sideStudyTools for any legacy refs */
  var legacy=document.getElementById('sideStudyTools');
  if(legacy) legacy.setAttribute('hidden','');
})();
