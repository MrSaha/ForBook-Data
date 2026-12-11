const APP_VER='2026.12.10';
const UKEYS=['itqa','itqa_reminisce','itqa_mcqdone','itqa_mcqstar','itqa_nr'];
document.getElementById('appVer')&&(document.getElementById('appVer').textContent='সংস্করণ '+APP_VER+' · ক্যাশ '+JC_NAME);
function itqaUserBackup(){
 const d={};UKEYS.forEach(k=>{try{const v=localStorage.getItem(k);if(v!==null)d[k]=v}catch(e){}});
 /* সেভ না হওয়া সাম্প্রতিক পরিবর্তন মেমরি থেকে */
 try{d.itqa=JSON.stringify({read:S.read,star:S.star,rev:S.rev,dis:S.dis,rtag:S.rtag,v2:S.v2,time:S.time,lastRead:S.lastRead})}catch(e){}
 try{d.itqa_reminisce=JSON.stringify(REM)}catch(e){}
 try{d.itqa_mcqdone=JSON.stringify(mcqDone);d.itqa_mcqstar=JSON.stringify(mcqStar)}catch(e){}
 dlJson({type:'itqa-userdata',ver:APP_VER,data:d},'itqa-mydata-'+localDayKey()+'.json');
}
function itqaUserRestore(inp){
 const f=inp.files[0];inp.value='';if(!f)return;
 const r=new FileReader();
 r.onload=()=>{let d;try{const j=JSON.parse(r.result);if(j.type!=='itqa-userdata')throw 0;d=j.data;UKEYS.forEach(k=>{if(k in d)JSON.parse(d[k])})}catch(e){alert('এটি বৈধ ব্যক্তিগত ব্যাকআপ ফাইল নয়');return}
  appConfirm('এই ডিভাইসের অগ্রগতি, Reminisce, MCQ চিহ্ন ও Next Read ব্যাকআপের মান দিয়ে বদলে যাবে।','ফিরিয়ে আনুন',()=>{
   const old={};try{stopAllTimers();UKEYS.forEach(k=>{if(k in d){old[k]=localStorage.getItem(k);localStorage.setItem(k,d[k])}});location.reload()}
   catch(e){Object.keys(old).forEach(k=>{try{old[k]===null?localStorage.removeItem(k):localStorage.setItem(k,old[k])}catch(x){}});alert('ফিরিয়ে আনা যায়নি; জায়গা খালি করুন')}})};
 r.readAsText(f);
}
function itqaClearCache(){
 if(!navigator.onLine){alert('অফলাইনে ক্যাশ মুছলে প্রশ্ন দেখা যাবে না। ইন্টারনেট চালু করে চেষ্টা করুন।');return}
 appConfirm('শুধু সেভ করা প্রশ্নের ক্যাশ মুছে নতুন করে আনা হবে। আপনার অগ্রগতি মুছবে না।','মুছুন',async()=>{await jcClear();location.reload()});
}
