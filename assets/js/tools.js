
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
 $('mock-ai-evaluate').addEventListener('click',async()=>{
  const role=$('mock-role').value,question=$('mock-question').textContent.replace(/^सवाल\s*\d+:\s*/,'').trim(),answer=$('mock-answer').value.trim(),out=$('mock-ai-feedback'),btn=$('mock-ai-evaluate');
  if(!answer){out.textContent='पहले अपना जवाब लिखें।';out.style.display='block';return}
  if(answer.length>5000){out.textContent='जवाब 5,000 characters से छोटा रखें।';out.style.display='block';return}
  btn.disabled=true;btn.textContent='AI विश्लेषण कर रहा है…';out.style.display='block';out.textContent='आपका जवाब सुरक्षित AI सेवा को भेजा जा रहा है…';
  try{
   const endpoint=location.hostname.endsWith('github.io')?'https://interviewsaathi-web.vercel.app/api/ai-chat':'/api/ai-chat';
   const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role,question,answer,language:'hi'})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||('AI service error ('+response.status+')'));
   out.textContent=data.feedback||'AI से कोई जवाब नहीं मिला।';
  }catch(error){
   const words=answer.split(/\\s+/).filter(Boolean).length;
   const hasExample=/\\b(example|result|target|customer|sales|team|मैंने|उदाहरण|परिणाम|लक्ष्य|ग्राहक|टीम)\\b/i.test(answer);
   const score=Math.min(8,Math.max(3,Math.round(3+Math.min(words,100)/30+(hasExample?1:0))));
   out.textContent='ऑफलाइन अभ्यास फीडबैक (AI मूल्यांकन नहीं)\\n\\nअनुमानित अभ्यास स्कोर: '+score+'/10\\n\\nअच्छी बात: आपने जवाब लिखकर अभ्यास किया।\\nसुधार: जवाब को STAR तरीके से दें — Situation (स्थिति), Task (जिम्मेदारी), Action (आपने क्या किया), Result (नतीजा)।\\n\\nअगला कदम: अपने वास्तविक अनुभव से एक उदाहरण, मापने योग्य परिणाम और नौकरी से जुड़ी सीख जोड़ें।\\n\\nAI सेवा अभी उपलब्ध नहीं है: '+error.message+'. AI विश्लेषण चालू करने के लिए Vercel में OPENAI_API_KEY और सफल deployment आवश्यक है।';
  }
  finally{btn.disabled=false;btn.textContent='✦ AI से जवाब का विश्लेषण करें'}
 });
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
  const doc=`<!doctype html>
<html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Resume - ${safe(name)}</title>
<style>
*{box-sizing:border-box}body{font:14px Arial,sans-serif;color:#17233d;max-width:800px;margin:35px auto;padding:24px;line-height:1.6}
h1{color:#26346f;margin-bottom:4px}h2{font-size:17px;border-bottom:1px solid #ccd5e2;padding-bottom:5px;color:#26346f;margin-top:22px}
p{white-space:normal;overflow-wrap:anywhere}.contact{color:#52617b}.print{position:fixed;right:20px;top:20px}
@media print{body{margin:12mm;padding:0}.print{display:none}}
</style></head><body>
<button class="print" onclick="window.print()">Print / Save PDF</button>
<h1>${safe(name)}</h1>
<p class="contact">${safe($('cv-phone').value)} | ${safe($('cv-email').value)} | ${safe($('cv-city').value)}</p>
<h2>Applying For</h2><p>${safe(role)}</p>${body}
</body></html>`;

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
