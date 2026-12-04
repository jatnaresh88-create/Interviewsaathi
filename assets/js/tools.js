
(function(){
 const $=id=>document.getElementById(id);
 const safe=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const mockQs={
  'Sales Executive':['ग्राहक को उत्पाद खरीदने के लिए कैसे समझाएँगे?','अगर ग्राहक कीमत ज्यादा बताए तो क्या करेंगे?','Sales target पूरा करने की आपकी योजना क्या होगी?'],
  'Store Manager':['स्टोर की daily operations कैसे संभालेंगे?','कम बिक्री होने पर क्या कदम उठाएँगे?','टीम के प्रदर्शन को कैसे बेहतर करेंगे?'],
  'Business Development Manager':['नए ग्राहक और business leads कैसे खोजेंगे?','Distributor relationship कैसे मजबूत करेंगे?','Monthly business target कैसे हासिल करेंगे?'],
  'Banking Relationship Manager':['ग्राहक की financial जरूरत कैसे समझेंगे?','आप cross-selling कैसे करेंगे?','ग्राहक की शिकायत कैसे संभालेंगे?'],
  'Customer Support':['गुस्से में ग्राहक को कैसे शांत करेंगे?','एक साथ कई शिकायतें आएँ तो प्राथमिकता कैसे तय करेंगे?','आप अच्छी customer service को कैसे परिभाषित करेंगे?'],
  'Warehouse Supervisor':['Stock accuracy कैसे बनाए रखेंगे?','Inventory mismatch मिलने पर क्या करेंगे?','Warehouse safety कैसे सुनिश्चित करेंगे?'],
  'Fresher':['अपने बारे में बताइए।','आप इस नौकरी के लिए क्यों उपयुक्त हैं?','आपकी सबसे बड़ी ताकत क्या है?']
 };
 let mq=[],mi=0;
 function loadMock(){mq=mockQs[$('mock-role').value]||mockQs.Fresher;mi=0;$('mock-question').textContent='सवाल 1: '+mq[0];$('mock-answer').value='';$('mock-feedback').style.display='none'}
 $('mock-role').addEventListener('change',loadMock);loadMock();
 $('mock-next').addEventListener('click',()=>{
  const a=$('mock-answer').value.trim(),out=$('mock-feedback');
  if(!a){out.textContent='पहले अपना जवाब लिखें।';out.style.display='block';return}
  const score=a.length>180?8:a.length>90?7:a.length>35?5:3;
  out.textContent='Practice score: '+score+'/10\nअच्छी शुरुआत! जवाब को बेहतर बनाने के लिए वास्तविक उदाहरण, आपने क्या कदम उठाए और क्या परिणाम मिला—ये तीन बातें जोड़ें। यह length-based practice feedback है, AI assessment नहीं।';
  out.style.display='block';
  if(mi<mq.length-1){mi++;$('mock-question').textContent='सवाल '+(mi+1)+': '+mq[mi];$('mock-answer').value=''}else{$('mock-question').textContent='इस role के सवाल पूरे हुए। Role बदलकर फिर अभ्यास करें।'}
 });
 $('cv-generate').addEventListener('click',()=>{
  const name=$('cv-name').value.trim(),role=$('cv-role').value.trim();
  if(!name||!role){alert('कृपया नाम और Job Role भरें।');return}
  const fields=[['Professional Summary',$('cv-summary').value],['Education',$('cv-education').value],['Work Experience',$('cv-experience').value],['Skills',$('cv-skills').value]];
  const body=fields.filter(x=>x[1].trim()).map(x=>'<h2>'+safe(x[0])+'</h2><p>'+safe(x[1]).replace(/\n/g,'<br>')+'</p>').join('');
  const doc='<!doctype html><html><head><meta charset="utf-8"><title>Resume - '+safe(name)+'</title><style>body{font:14px Arial,sans-serif;color:#17233d;max-width:800px;margin:35px auto;padding:20px;line-height:1.6}h1{color:#26346f}h2{font-size:17px;border-bottom:1px solid #ccd5e2;padding-bottom:5px;color:#26346f}@media print{body{margin:12mm}}
/* Folder-wise content navigation: all folders stay closed until selected */
.content-folder{margin:18px 0 22px;border:1px solid #dedff4;border-radius:18px;background:#fff;overflow:hidden;box-shadow:0 8px 24px #35427b0d}
.content-folder>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:13px;padding:19px 21px;background:linear-gradient(110deg,#f4f1ff,#eef7ff);color:#30377f;font-size:18px;font-weight:800}
.content-folder>summary::-webkit-details-marker{display:none}
.content-folder>summary:before{content:"📁";font-size:25px}
.content-folder[open]>summary:before{content:"📂"}
.content-folder>summary:after{content:"＋";margin-left:auto;font-size:23px;color:#5545b5}
.content-folder[open]>summary:after{content:"−"}
.content-folder>.folder-content{padding:8px 20px 20px}
.content-folder .folder-heading{display:none}
.content-folder .section-title{margin:8px 0 14px}
.content-folder .interview-category:first-child{margin-top:10px}
@media(max-width:600px){.content-folder>summary{padding:16px;font-size:16px}.content-folder>.folder-content{padding:6px 12px 14px}}


/* InterviewSaathi refreshed desktop-first visual identity — Dec 2026 */
:root{--navy:#20234f;--blue:#6256d9;--orange:#f06b55;--ink:#202544;--muted:#68708a;--line:#e6e7f2;--bg:#f7f7fc}
body{background:#f7f7fc;color:#202544}
.site-header{background:#fff;border-bottom:1px solid #e8e8f2;padding:16px 4%;box-shadow:0 4px 18px #25245408}
.brand-mark{background:linear-gradient(145deg,#29265f,#7165e8);border-radius:15px}
.brand-name{color:#24234f}
.brand-name>span{color:#f06b55}
.site-nav{position:sticky;top:0;z-index:50;background:#fff;border-bottom:1px solid #e9e8f2;box-shadow:0 5px 18px #2624540a}
.site-nav a{color:#34336c}
.site-nav a:hover{background:#f1efff;color:#5b50c9}
.hero{background:radial-gradient(circle at 82% 15%,#5149a6 0,#302e70 38%,#20234f 78%);padding:58px 4% 46px}
.hero-kicker{background:#ffffff18;border-color:#ffffff38;color:#ffd8cc}
.hero h2 em{color:#ff9a7d}
.hero p{color:#e0e2f4}
.hero-ctas button{background:linear-gradient(100deg,#f0785e,#e95b63);box-shadow:0 9px 22px #e95b6338}
.hero-ctas .outline-cta{background:#ffffff12;border-color:#ffffff70}
.dashboard-preview{border-color:#dcdaf7;box-shadow:0 25px 60px #10102d66}
.dash-side{background:#29265f}
.section-title{color:#29265f}
.card,.interview-category{border-color:#e7e6f2;box-shadow:0 8px 26px #28265c0a;border-radius:17px}
.card h3,.interview-category h3{color:#35316f}
.interview-category{border-left-color:#7165e8}
.interview-category details{background:#fbfaff;border-color:#e9e7f4}
.interview-category details[open]{background:#f3f1ff;border-color:#d8d3ff}
.category-jump a{background:#f0efff;color:#4e45a8;border-color:#e1defd}
button,.jobs-btn{background:linear-gradient(100deg,#5b50c9,#796de8);box-shadow:0 5px 14px #5b50c91c}
.trial{background:linear-gradient(100deg,#f5a04b,#ed6b57)}
.ai{background:linear-gradient(100deg,#302e70,#6256d9)}
.auth-entry{background:#f06b55;border-color:#f06b55;color:white}
.performance-wrap{background:linear-gradient(135deg,#f1efff,#f1f8ff);border-color:#e2defa}
.performance-stat strong{color:#5148ae}
.readiness-progress>span{background:linear-gradient(90deg,#6256d9,#f0785e)}
footer{background:linear-gradient(110deg,#20234f,#353178);color:#fff}
.content-folder{border:1px solid #e6e5f1;background:#fff;border-radius:16px;padding:0 18px;margin:14px 0;box-shadow:0 5px 18px #29265f08}
.content-folder>summary{list-style:none;cursor:pointer;padding:17px 38px 17px 4px;font-weight:800;color:#302d69;position:relative}
.content-folder>summary::-webkit-details-marker{display:none}
.content-folder>summary:after{content:"＋";position:absolute;right:5px;top:13px;color:#665bd0;font-size:23px}
.content-folder[open]>summary:after{content:"−"}
.content-folder[open]>summary{border-bottom:1px solid #eeedf5;margin-bottom:16px}
.content-folder .folder-content{margin-bottom:18px}
@media(min-width:1000px){.hero{padding-top:68px;padding-bottom:58px}.container{max-width:1440px;padding:30px 4%}.job-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}.interview-category .qa-layout{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){.hero{padding:38px 18px 30px}.content-folder{padding:0 13px}.site-nav{position:static}}

</style></head><body><h1>'+safe(name)+'</h1><p>'+safe($('cv-phone').value)+' | '+safe($('cv-email').value)+' | '+safe($('cv-city').value)+'</p><h2>Applying For</h2><p>'+safe(role)+'</p>'+body+'<script>window.onload=()=>window.print()<\/script>
<script type="module">
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
/* Add your Supabase Project URL and anon/public key here after project setup.
   Do NOT put a service_role or secret key in this public website file. */
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_PUBLIC_KEY";
const authBackdrop = document.getElementById("authBackdrop");
const authMessage = document.getElementById("authMessage");
const authIdentity = document.getElementById("authIdentity");
const authOtp = document.getElementById("authOtp");
const authSendOtp = document.getElementById("authSendOtp");
const authVerifyOtp = document.getElementById("authVerifyOtp");
const authInputLabel = document.getElementById("authInputLabel");
let authMethod = "phone";
let supabase = null;
let otpSent = false;
if (SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_")) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
document.getElementById("authOpen")?.addEventListener("click",()=>{authBackdrop.classList.add("show");});
document.getElementById("authClose")?.addEventListener("click",()=>authBackdrop.classList.remove("show"));
authBackdrop?.addEventListener("click",e=>{if(e.target===authBackdrop)authBackdrop.classList.remove("show")});
document.querySelectorAll("[data-auth-method]").forEach(btn=>btn.addEventListener("click",()=>{
 authMethod=btn.dataset.authMethod;otpSent=false;
 document.querySelectorAll("[data-auth-method]").forEach(b=>b.classList.toggle("active",b===btn));
 authInputLabel.textContent=authMethod==="phone"?"Mobile number with country code":"Gmail address";
 authIdentity.type=authMethod==="phone"?"tel":"email";
 authIdentity.autocomplete=authMethod==="phone"?"tel":"email";
 authIdentity.placeholder=authMethod==="phone"?"+91 9876543210":"you@gmail.com";
 authIdentity.value="";authOtp.value="";authOtp.hidden=true;
 document.getElementById("authOtpLabel").hidden=true;authVerifyOtp.hidden=true;authSendOtp.hidden=false;
 authMessage.textContent=authMethod==="phone"?"Enter your mobile number with +91.":"Enter your Gmail address.";
}));
authSendOtp.addEventListener("click",async()=>{
 const identity=authIdentity.value.trim();
 if(!identity){authMessage.textContent="Please enter your "+(authMethod==="phone"?"mobile number.":"email address.");return;}
 if(!supabase){authMessage.textContent="OTP setup pending: Supabase project URL and public anon key are not configured yet.";return;}
 try{
  authSendOtp.disabled=true;authMessage.textContent="Sending OTP...";
  const result=authMethod==="phone"
   ? await supabase.auth.signInWithOtp({phone:identity})
   : await supabase.auth.signInWithOtp({email:identity,options:{shouldCreateUser:true}});
  if(result.error)throw result.error;
  otpSent=true;authOtp.hidden=false;document.getElementById("authOtpLabel").hidden=false;
  authVerifyOtp.hidden=false;authSendOtp.hidden=true;authMessage.textContent="OTP sent. Please check your "+(authMethod==="phone"?"SMS inbox.":"email inbox.");
 }catch(err){authMessage.textContent=err.message||"OTP send nahi ho paya. Details check karein.";}
 finally{authSendOtp.disabled=false;}
});
authVerifyOtp.addEventListener("click",async()=>{
 const token=authOtp.value.trim(),identity=authIdentity.value.trim();
 if(!otpSent||token.length!==6){authMessage.textContent="Please enter the 6-digit OTP.";return;}
 try{
  authVerifyOtp.disabled=true;authMessage.textContent="Verifying OTP...";
  const result=authMethod==="phone"
   ? await supabase.auth.verifyOtp({phone:identity,token,type:"sms"})
   : await supabase.auth.verifyOtp({email:identity,token,type:"email"});
  if(result.error)throw result.error;
  authMessage.textContent="Login successful! Welcome to InterviewSaathi.";
  document.getElementById("authTitle").textContent="You’re signed in!";
  authVerifyOtp.hidden=true;authOtp.hidden=true;document.getElementById("authOtpLabel").hidden=true;
  authSendOtp.hidden=true;
 }catch(err){authMessage.textContent=err.message||"OTP verify nahi hua. Dobara try karein.";}
 finally{authVerifyOtp.disabled=false;}
});
if(supabase){
 supabase.auth.getSession().then(({data})=>{
  const user=data.session?.user;
  if(user){const btn=document.getElementById("authOpen");if(btn)btn.textContent="✓ My Account";}
 });
 supabase.auth.onAuthStateChange((_event,session)=>{
  const btn=document.getElementById("authOpen");
  if(btn)btn.textContent=session?.user?"✓ My Account":"Sign Up / Login";
 });
}
<\/script>

</body></html>';
  const w=window.open('','_blank');if(!w){alert('Resume खोलने के लिए browser में pop-ups allow करें।');return}w.document.open();w.document.write(doc);w.document.close();
  $('cv-output').textContent='Resume preview खुल गया है। Print window में Save as PDF चुनें।';$('cv-output').style.display='block';
 });
 const phrases=[['I am interested in this position.','मैं इस पद में रुचि रखता/रखती हूँ।'],['Could you please explain the job role?','क्या आप कृपया नौकरी की भूमिका समझा सकते हैं?'],['I can work well with a team.','मैं टीम के साथ अच्छी तरह काम कर सकता/सकती हूँ।'],['I am willing to learn new skills.','मैं नए कौशल सीखने के लिए तैयार हूँ।'],['Thank you for giving me this opportunity.','मुझे यह अवसर देने के लिए धन्यवाद।'],['My strength is problem-solving.','मेरी ताकत समस्या का समाधान करना है।'],['I can join as per the company requirement.','मैं कंपनी की आवश्यकता के अनुसार जॉइन कर सकता/सकती हूँ।']];
 let pi=0;function showPhrase(){$('english-line').textContent=phrases[pi][0];$('english-meaning').textContent=phrases[pi][1]}
 $('english-next').addEventListener('click',()=>{pi=(pi+1)%phrases.length;showPhrase()});$('english-speak').addEventListener('click',()=>{if(!('speechSynthesis'in window)){alert('इस browser में बोलकर सुनाने की सुविधा उपलब्ध नहीं है।');return}const u=new SpeechSynthesisUtterance(phrases[pi][0]);u.lang='en-IN';speechSynthesis.speak(u)});showPhrase();
 const tests=[{q:'Choose the correct sentence:',o:['He go to work.','He goes to work.','He going work.'],a:1,e:'He goes to work — singular subject के साथ goes आता है।'},{q:'25% of 200 कितना है?',o:['25','40','50'],a:2,e:'200 का 25% = 50।'},{q:'यदि सभी managers employees हैं, तो क्या सभी employees managers हैं?',o:['हाँ','नहीं, जरूरी नहीं','हमेशा'],a:1,e:'यह निष्कर्ष नहीं निकलता कि सभी employees managers हैं।'},{q:'ग्राहक की शिकायत पर पहला कदम क्या होना चाहिए?',o:['बहस करना','ध्यान से सुनना','अनदेखा करना'],a:1,e:'पहले ध्यान से सुनें और समस्या समझें।'},{q:'Stock mismatch मिलने पर क्या करेंगे?',o:['रिकॉर्ड जाँचेंगे','छिपाएँगे','बिना जाँच बदलाव करेंगे'],a:0,e:'Physical stock और system record की जाँच करें।'}];
 let ti=0,selected=-1;function showTest(){$('test-question').textContent='Q'+(ti+1)+'. '+tests[ti].q;$('test-options').innerHTML=tests[ti].o.map((v,i)=>'<label class="tool-check"><input type="radio" name="test-option" value="'+i+'"> '+safe(v)+'</label>').join('');$('test-result').style.display='none';selected=-1}
 $('test-options').addEventListener('change',e=>{if(e.target.name==='test-option')selected=Number(e.target.value)});
 $('test-submit').addEventListener('click',()=>{const r=$('test-result');if(selected<0){r.textContent='एक विकल्प चुनें।'}else{r.textContent=(selected===tests[ti].a?'सही जवाब! ':'अभी सही नहीं। ')+tests[ti].e}r.style.display='block'});
 $('test-next').addEventListener('click',()=>{ti=(ti+1)%tests.length;showTest()});showTest();
 $('salary-calc').addEventListener('click',()=>{const c=Number($('salary-ctc').value),d=Number($('salary-deduction').value||0),r=$('salary-result');if(!c||c<0||d<0){r.textContent='कृपया सही Annual CTC और कटौती भरें।'}else{const gross=c/12;r.textContent='अनुमानित मासिक CTC: ₹'+gross.toLocaleString('en-IN',{maximumFractionDigits:0})+'\nअनुमानित मासिक इन-हैंड: ₹'+Math.max(0,gross-d).toLocaleString('en-IN',{maximumFractionDigits:0})}r.style.display='block'});
 const training={store:'मुख्य काम: daily sales और store operations, staff scheduling, stock और visual merchandising, customer complaints, cash closing और KPI tracking। स्किल: team leadership, inventory, Excel और customer service।',sales:'मुख्य काम: product knowledge, customer need समझना, product demo, follow-up, sales conversion और after-sales support। स्किल: communication, negotiation और target planning।',bdm:'मुख्य काम: market research, lead generation, client meetings, proposals, negotiation, pipeline और business growth। स्किल: CRM, presentation और relationship management।',warehouse:'मुख्य काम: inward/outward, stock reconciliation, picking/packing, dispatch, safety और team coordination। स्किल: inventory systems, Excel और accuracy।',banking:'मुख्य काम: customer relationship, account/service support, product suitability, documentation और compliant cross-selling। स्किल: communication, product knowledge और KYC awareness।'};
 $('training-show').addEventListener('click',()=>{const r=$('training-result');r.textContent=training[$('training-role').value];r.style.display='block'});
 const career={people:'Sales Executive, Customer Relationship Executive, Business Development Trainee, Retail Associate',computer:'IT Support Trainee, Data Entry Operator, Junior Web / Technical Support (योग्यता के अनुसार)',organize:'Operations Assistant, Store Operations Executive, Warehouse Coordinator',numbers:'Accounts Assistant, Billing Executive, Finance Operations Trainee',service:'Customer Support Executive, Helpdesk Associate, Front Office Executive'};
 $('career-suggest').addEventListener('click',()=>{const r=$('career-result');r.textContent='आपकी चुनी शिक्षा: '+$('career-education').value+'\nसंभावित शुरुआती विकल्प:\n• '+career[$('career-interest').value]+'\nहर पद की eligibility, जरूरी skills और अनुभव अलग-अलग जाँचें।';r.style.display='block'});
 const daily=[['अपने बारे में बताइए।','शिक्षा, प्रासंगिक कौशल और इस नौकरी में रुचि को 60–90 सेकंड में बताएँ।'],['हम आपको नौकरी पर क्यों रखें?','Job description से जुड़ी 2–3 खूबियाँ और एक उदाहरण दें।'],['आपकी सबसे बड़ी ताकत क्या है?','एक वास्तविक उदाहरण के साथ अपनी ताकत समझाएँ।'],['आप दबाव में कैसे काम करते हैं?','Priorities, planning और communication का उदाहरण दें।'],['आपकी salary expectation क्या है?','Role, market range और अपने कौशल के आधार पर विनम्र जवाब दें।']];
 function dailyShow(){const d=daily[Math.floor(Date.now()/86400000)%daily.length];$('daily-q').textContent=d[0];$('daily-hint').textContent='Hint: '+d[1]}$('daily-new').addEventListener('click',dailyShow);dailyShow();
 $('exp-save').addEventListener('click',()=>{const role=$('exp-role').value.trim(),questions=$('exp-questions').value.trim(),r=$('exp-result');if(!role||!questions){r.textContent='Job Role और पूछे गए सवाल भरें।'}else{const data={company:$('exp-company').value,role,questions,tips:$('exp-tips').value,created:new Date().toLocaleDateString()};try{const old=JSON.parse(localStorage.getItem('careerSaathiExperiences')||'[]');old.push(data);localStorage.setItem('careerSaathiExperiences',JSON.stringify(old));r.textContent='आपका अनुभव इस डिवाइस के browser में सेव हो गया। सार्वजनिक रूप से प्रकाशित नहीं हुआ।'}catch(e){r.textContent='इस browser में सेव नहीं हो पाया।'} }r.style.display='block'});
})();
