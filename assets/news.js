(function(){
 const cssHref="./assets/professional-mobile.css";
 function loadProfessionalStyles(){
  if(document.querySelector('link[data-interviewsaathi-professional]'))return;
  const link=document.createElement("link");link.rel="stylesheet";link.href=cssHref;link.setAttribute("data-interviewsaathi-professional","true");document.head.appendChild(link);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",loadProfessionalStyles,{once:true});else loadProfessionalStyles();
})();
(function(){
 const list=document.getElementById("dailyNewsList"),updated=document.getElementById("dailyNewsUpdated"),search=document.getElementById("dailyNewsSearch"),category=document.getElementById("dailyNewsCategory");
 if(!list)return;
 const esc=v=>String(v||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?"Date not available":d.toLocaleString("hi-IN",{dateStyle:"medium",timeStyle:"short"});};
 const safeUrl=v=>{try{const u=new URL(v,location.href);return /^https?:$/.test(u.protocol)?u.href:"#";}catch(_){return "#";}};
 let all=[],loading=false,refreshButton=null;
  function render(){
    const q=(search?.value||"").toLocaleLowerCase("hi").trim(),cat=category?.value||"all";
    const rows=all.filter(n=>(cat==="all"||n.category===cat)&&((n.title+" "+n.summary+" "+n.source_name).toLocaleLowerCase("hi").includes(q))).slice(0,24);
    list.replaceChildren();
    if(!rows.length){const empty=document.createElement("p");empty.className="news-empty";empty.textContent="इस खोज में कोई हिंदी खबर नहीं मिली।";list.appendChild(empty);return;}
    rows.forEach(n=>{
      const card=document.createElement("article");card.className="hindi-news-card";
      const meta=document.createElement("div");meta.className="hindi-news-meta";
      [n.category||"समाचार",n.source_name||"समाचार स्रोत",fmt(n.published_at)].forEach((value,i)=>{const span=document.createElement("span");span.textContent=value;if(i===0)span.className="hindi-news-category";meta.appendChild(span);});
      const title=document.createElement("h3");title.textContent=n.title||"समाचार";
      const link=document.createElement("a");link.className="hindi-news-link";link.href=safeUrl(n.source_url);link.target="_blank";link.rel="noopener noreferrer";link.textContent="पूरी खबर पढ़ें ↗";
      card.append(meta,title,link);list.appendChild(card);
    });
  }
 async function load(){if(loading)return;loading=true;if(refreshButton){refreshButton.disabled=true;refreshButton.textContent="लोड हो रहा है…";}if(updated)updated.textContent="आज की खबरें लोड हो रही हैं…";try{const res=await fetch("./news.json?v="+Date.now(),{cache:"no-store"});if(!res.ok)throw Error("Feed unavailable ("+res.status+")");const data=await res.json();if(!Array.isArray(data.news))throw Error("Invalid news feed");all=data.news.filter(n=>/[\u0900-\u097F]/.test(n.title||"")&&!/[A-Za-z]/.test(n.title||""));if(updated)updated.textContent="अंतिम अपडेट: "+fmt(data.generated_at)+" · "+all.length+" हिंदी खबरें";render();}catch(e){if(updated)updated.textContent="समाचार फ़ीड अभी उपलब्ध नहीं है";if(!all.length)list.innerHTML='<p>आज की खबरें लोड नहीं हो सकीं। इंटरनेट कनेक्शन जाँचें और फिर प्रयास करें।</p>';}finally{loading=false;if(refreshButton){refreshButton.disabled=false;refreshButton.textContent="↻ समाचार रीफ्रेश करें";}}}
 if(updated){refreshButton=document.createElement("button");refreshButton.type="button";refreshButton.className="jobs-btn";refreshButton.textContent="↻ समाचार रीफ्रेश करें";refreshButton.style.margin="8px 0 12px";refreshButton.setAttribute("aria-label","हिंदी समाचार रीफ्रेश करें");refreshButton.addEventListener("click",load);updated.insertAdjacentElement("afterend",refreshButton);}
 search?.addEventListener("input",render);category?.addEventListener("change",render);load();window.setInterval(load,30*60*1000);
})();
(function(){
 function init(){
  if(document.getElementById("is-practice-hub"))return;
  const anchor=document.getElementById("pdFeatureRow")||document.getElementById("jobCategoryGrid")||document.querySelector(".container");
  if(!anchor)return;
  const hub=document.createElement("section");hub.id="is-practice-hub";hub.className="container";
  hub.innerHTML=`
  <style>
  #is-practice-hub .practice-panel{background:#fff;border:1px solid #e2e9f3;border-radius:18px;padding:20px;margin:14px 0;box-shadow:0 7px 22px #1025440b}
  #is-practice-hub .practice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  #is-practice-hub h2,#is-practice-hub h3{color:#102d57}
  #is-practice-hub .practice-muted{color:#64748b;font-size:13px}
  #is-practice-hub .practice-option{display:block;width:100%;text-align:left;margin:8px 0;background:#f3f6ff;color:#19345e;border:1px solid #dce5f4;box-shadow:none}
  #is-practice-hub .practice-option:hover{background:#e8efff}
  #is-practice-hub .practice-result{padding:12px;border-radius:10px;background:#eef8f3;margin-top:10px;color:#175c3a}
  #is-practice-hub .practice-task{display:flex;gap:9px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #edf0f5;font-size:14px}
  #is-practice-hub .practice-task input{width:18px;margin:2px 0;flex:none}
  #is-practice-hub .practice-progress{height:9px;background:#e9edf5;border-radius:20px;overflow:hidden;margin:10px 0}
  #is-practice-hub .practice-progress span{display:block;height:100%;background:#1769df;width:0}
  #is-practice-hub .practice-answer{background:#f5f7ff;border-left:4px solid #5267cb;padding:12px;border-radius:8px;margin-top:10px}
  @media(max-width:680px){#is-practice-hub .practice-grid{grid-template-columns:1fr}#is-practice-hub .practice-panel{padding:15px}}
  </style>
  <h2 class="section-title">🎯 Daily Learning & Interview Practice</h2>
  <p class="practice-muted">रोज थोड़ा अभ्यास करें, अपनी तैयारी ट्रैक करें और इंटरव्यू के लिए आत्मविश्वास बढ़ाएँ।</p>
  <div class="practice-grid">
   <article class="practice-panel" id="is-daily-quiz"><h3>🏆 Daily Career Quiz</h3><p class="practice-muted">आज के 5 सवाल हल करें। हर सही जवाब पर 1 अंक।</p><div id="is-quiz-question" aria-live="polite"></div><div id="is-quiz-feedback" aria-live="polite"></div><p class="practice-muted" id="is-quiz-score">स्कोर: 0/5</p><button type="button" id="is-quiz-next">अगला सवाल</button></article>
   <article class="practice-panel" id="is-mock-interview"><h3>🎤 Mock Interview Practice</h3><p class="practice-muted">एक सवाल चुनें, अपना जवाब बोलकर अभ्यास करें और नमूना उत्तर देखें।</p><label for="is-interview-role">Job role चुनें</label><select id="is-interview-role"><option value="retail">Retail / Store Manager</option><option value="sales">Sales / BDM</option><option value="freshers">Fresher</option></select><div id="is-interview-question" style="font-weight:700;margin:12px 0"></div><button type="button" id="is-show-answer">नमूना उत्तर देखें</button><div id="is-interview-answer"></div><button type="button" id="is-next-interview" style="margin-top:10px">दूसरा सवाल</button></article>
   <article class="practice-panel" id="is-readiness"><h3>📅 7-Day Interview Readiness Plan</h3><p class="practice-muted">काम पूरा होने पर टिक करें। आपकी प्रगति इसी डिवाइस पर सेव होगी।</p><div id="is-readiness-tasks"></div><div class="practice-progress"><span id="is-readiness-bar"></span></div><p class="practice-muted" id="is-readiness-count"></p><button type="button" id="is-reset-plan" class="readiness-reset">प्रोग्रेस रीसेट करें</button></article>
   <article class="practice-panel"><h3>📚 Interview Answer Tips</h3><details><summary>अपने बारे में कैसे बताएं?</summary><p>नाम, अनुभव, मुख्य कौशल और जिस भूमिका के लिए आवेदन कर रहे हैं उससे जुड़ी उपलब्धि 45–60 सेकंड में बताएं।</p></details><details><summary>आपको नौकरी क्यों दें?</summary><p>कंपनी की जरूरत समझें और अपने अनुभव, समस्या हल करने की क्षमता तथा परिणामों का एक वास्तविक उदाहरण दें।</p></details><details><summary>आपकी कमजोरी क्या है?</summary><p>ऐसी वास्तविक सुधार योग्य बात बताएं जिस पर आप काम कर रहे हैं, और सुधार का उदाहरण दें।</p></details><details><summary>Salary expectation कैसे बताएं?</summary><p>भूमिका, जिम्मेदारी और बाजार के अनुसार उचित रेंज बताएं। बातचीत के लिए लचीलापन रखें।</p></details></article>
  </div>`;
  anchor.insertAdjacentElement("afterend",hub);
  const quiz=[
   {q:"एक Store Manager के लिए सबसे जरूरी जिम्मेदारी क्या है?",o:["केवल बिल बनाना","टीम, ग्राहक सेवा और स्टोर प्रदर्शन संभालना","केवल छुट्टी लेना","केवल स्टॉक छिपाना"],a:1,e:"Store Manager टीम, ग्राहक अनुभव, बिक्री, स्टॉक और संचालन संभालता है।"},
   {q:"Sales conversion का अर्थ क्या है?",o:["आने वाले सभी लोग","खरीद करने वाले संभावित ग्राहकों का अनुपात","कुल कर्मचारियों की संख्या","दुकान का क्षेत्रफल"],a:1,e:"Conversion rate बताता है कि संभावित ग्राहकों में से कितने खरीदते हैं।"},
   {q:"FIFO inventory method में कौन-सा स्टॉक पहले निकलता है?",o:["नया स्टॉक","सबसे महंगा स्टॉक","पहले आया स्टॉक","कोई भी स्टॉक"],a:2,e:"FIFO का अर्थ First In, First Out है।"},
   {q:"ग्राहक की शिकायत मिलने पर पहला कदम क्या होना चाहिए?",o:["बहस करना","ध्यान से सुनना और समस्या समझना","ग्राहक को अनदेखा करना","तुरंत मना करना"],a:1,e:"धैर्य से सुनें, समस्या स्पष्ट करें और समाधान बताएं।"},
   {q:"एक अच्छे sales target review में क्या देखना चाहिए?",o:["केवल उपस्थिति","Sales, conversion, average bill और team performance","केवल दुकान का रंग","केवल फोन कॉल"],a:1,e:"कई KPI मिलकर बिक्री की वास्तविक स्थिति दिखाते हैं।"}
  ];
  let qi=0,score=0,answered=false;
  function showQuiz(){const q=quiz[qi];document.getElementById("is-quiz-question").innerHTML="<b>"+(qi+1)+". "+q.q+"</b>"+q.o.map((v,i)=>'<button type="button" class="practice-option" data-answer="'+i+'">'+String.fromCharCode(65+i)+". "+v+"</button>").join("");document.getElementById("is-quiz-feedback").innerHTML="";document.getElementById("is-quiz-score").textContent="स्कोर: "+score+"/5";answered=false;hub.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{if(answered)return;answered=true;const ok=Number(b.dataset.answer)===q.a;if(ok)score++;document.getElementById("is-quiz-feedback").innerHTML='<div class="practice-result">'+(ok?"सही जवाब!":"सही जवाब: "+q.o[q.a])+" "+q.e+"</div>";document.getElementById("is-quiz-score").textContent="स्कोर: "+score+"/5";}));}
  document.getElementById("is-quiz-next").addEventListener("click",()=>{if(qi===4){qi=0;score=0;}else qi++;showQuiz();});showQuiz();
  const interview={
   retail:[["आप स्टोर की बिक्री कैसे बढ़ाएंगे?","मैं पहले category-wise sales और customer footfall देखूंगा। फिर product display, team briefing, cross-selling और daily targets पर काम करूंगा। परिणामों को रोज KPI से मापूंगा।"],["आप टीम को कैसे संभालेंगे?","मैं स्पष्ट लक्ष्य, नियमित briefing, जिम्मेदारियों का बंटवारा और व्यक्तिगत coaching रखूंगा। अच्छे प्रदर्शन की सराहना और समस्या पर समय से feedback दूंगा।"],["स्टॉक में कमी मिले तो क्या करेंगे?","मैं physical stock और system stock मिलाऊंगा, inward-outward records जांचूंगा, variance दर्ज करूंगा और SOP के अनुसार सुधार करूंगा।"]],
   sales:[["आप नए distributor या dealer कैसे जोड़ेंगे?","मैं territory mapping, सही partner selection, market potential और competitor study करूंगा। फिर product presentation, commercial terms और follow-up के जरिए relationship बनाऊंगा।"],["Sales target पूरा न हो तो क्या करेंगे?","मैं funnel और territory data देखकर gap पहचानूंगा, priority customers तय करूंगा, field visits बढ़ाऊंगा और weekly action plan बनाऊंगा।"],["ग्राहक को product कैसे समझाएंगे?","पहले जरूरत समझूंगा, फिर उसी के अनुसार product benefits, value और उपयुक्त विकल्प बताऊंगा।"]],
   freshers:[["अपने बारे में बताइए।","मैं सीखने के लिए उत्सुक उम्मीदवार हूं। मेरी ताकत communication, जिम्मेदारी और teamwork है। मैं इस भूमिका में सीखकर अच्छा योगदान देना चाहता हूं।"],["आप हमारी कंपनी में क्यों काम करना चाहते हैं?","मैं इस भूमिका में अपने कौशल विकसित करना चाहता हूं और कंपनी के लक्ष्य में योगदान देना चाहता हूं। मैंने कंपनी और job role के बारे में जानकारी ली है।"],["आप दबाव में कैसे काम करते हैं?","मैं काम को प्राथमिकता के अनुसार बांटता हूं, जरूरी समयसीमा तय करता हूं और जरूरत पड़ने पर टीम से समन्वय करता हूं।"]]
  };
  let interviewIndex=0,currentRole="retail";
  function showInterview(){const item=interview[currentRole][interviewIndex%interview[currentRole].length];document.getElementById("is-interview-question").textContent=item[0];document.getElementById("is-interview-answer").innerHTML="";document.getElementById("is-show-answer").dataset.answer=item[1];}
  document.getElementById("is-interview-role").addEventListener("change",e=>{currentRole=e.target.value;interviewIndex=0;showInterview();});
  document.getElementById("is-show-answer").addEventListener("click",e=>{document.getElementById("is-interview-answer").innerHTML='<div class="practice-answer"><b>नमूना उत्तर:</b><p>'+e.currentTarget.dataset.answer+'</p><p class="practice-muted">इसे अपने वास्तविक अनुभव और उपलब्धियों के अनुसार बदलें।</p></div>';});
  document.getElementById("is-next-interview").addEventListener("click",()=>{interviewIndex++;showInterview();});showInterview();
  const tasks=["दिन 1: अपने अनुभव और उपलब्धियों की सूची बनाएं","दिन 2: Resume अपडेट करें और spelling जांचें","दिन 3: कंपनी और job role के बारे में रिसर्च करें","दिन 4: 10 सामान्य इंटरव्यू सवालों के जवाब बोलकर अभ्यास करें","दिन 5: भूमिका से जुड़े technical / sales सवाल दोहराएं","दिन 6: Mock interview दें और कमजोर जवाब सुधारें","दिन 7: Documents, कपड़े और interview timing तैयार करें"];
  const key="isReadinessPlanV1";
  function getDone(){try{return JSON.parse(localStorage.getItem(key)||"[]");}catch(_){return [];}}
  function renderTasks(){const done=getDone();document.getElementById("is-readiness-tasks").innerHTML=tasks.map((t,i)=>'<label class="practice-task"><input type="checkbox" data-task="'+i+'" '+(done.includes(i)?"checked":"")+'><span>'+t+'</span></label>').join("");const pct=Math.round(done.length/tasks.length*100);document.getElementById("is-readiness-bar").style.width=pct+"%";document.getElementById("is-readiness-count").textContent=done.length+" / 7 दिन पूरे · "+pct+"%";}
  document.getElementById("is-readiness-tasks").addEventListener("change",e=>{if(!e.target.matches("[data-task]"))return;let done=getDone();const n=Number(e.target.dataset.task);done=e.target.checked?[...new Set([...done,n])]:done.filter(x=>x!==n);localStorage.setItem(key,JSON.stringify(done));renderTasks();});
  document.getElementById("is-reset-plan").addEventListener("click",()=>{localStorage.removeItem(key);renderTasks();});renderTasks();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();