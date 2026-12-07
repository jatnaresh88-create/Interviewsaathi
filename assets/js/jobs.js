(function () {
  const list = document.getElementById("governmentJobsList");
  const updated = document.getElementById("jobsLastUpdated");
  const notifyButton = document.getElementById("enableJobNotifications");
  if (!list) return;
  const esc = value => String(value || "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const fmt = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? "Date not available" : d.toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}); };
  async function loadJobs() {
    try {
      const response = await fetch("./jobs.json?v=" + Date.now(), {cache:"no-store"});
      if (!response.ok) throw new Error("Feed not available");
      const data = await response.json();
      const jobs = Array.isArray(data.jobs) ? data.jobs : [];
      updated.textContent = data.generated_at ? "Feed refreshed: " + fmt(data.generated_at) : "Feed is waiting for its first scheduled run";
      if (!jobs.length) {
        list.innerHTML = '<p>अभी नई भर्ती की feed उपलब्ध नहीं है। ऊपर दिए गए official portals पर ताज़ा सूचना देखें।</p>';
        return;
      }
      list.innerHTML = jobs.slice(0,18).map(job => '<article class="job-item"><span class="job-tag">VERIFY ON OFFICIAL SITE</span><h4>'+esc(job.title)+'</h4><p>'+esc(job.summary || job.notice || "Official notification देखें।")+'</p><div class="job-date">Published: '+esc(fmt(job.published_at))+'</div><p><a href="'+esc(job.source_url)+'" target="_blank" rel="noopener noreferrer">Open source listing ↗</a></p><p class="job-date">Source: '+esc(job.source_name || "RSS")+' · Official verification required</p></article>').join("");
      const current = jobs.map(job => job.id).filter(Boolean);
      const previous = JSON.parse(localStorage.getItem("isa_seen_job_ids") || "[]");
      const fresh = current.filter(id => !previous.includes(id));
      if (previous.length && fresh.length && "Notification" in window && Notification.permission === "granted") {
        new Notification("InterviewSaathi: New job headlines", {body:fresh.length+" new recruitment listing(s). Verify on the official website before applying."});
      }
      localStorage.setItem("isa_seen_job_ids", JSON.stringify(current));
    } catch (error) {
      updated.textContent = "Job feed could not be loaded";
      list.innerHTML = '<p>अभी feed लोड नहीं हो सकी। कृपया थोड़ी देर बाद refresh करें या official portals खोलें।</p>';
    }
  }
  const refreshButton = document.getElementById("refreshGovernmentJobs");
  refreshButton?.addEventListener("click", async () => {
    refreshButton.disabled = true;
    refreshButton.textContent = "अपडेट लोड हो रहे हैं…";
    await loadJobs();
    refreshButton.disabled = false;
    refreshButton.textContent = "↻ अपडेट रीफ्रेश करें";
  });

  notifyButton?.addEventListener("click", async () => {
    if (!("Notification" in window)) { alert("इस browser में notifications supported नहीं हैं।"); return; }
    const permission = await Notification.requestPermission();
    alert(permission === "granted" ? "Website alerts enabled. नए updates देखने के लिए वेबसाइट खोलें।" : "Notification permission नहीं मिली।");
  });

  const subscribeForm = document.getElementById("jobAlertSubscribeForm");
  subscribeForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const status = document.getElementById("jobAlertSubscribeStatus");
    const email = document.getElementById("jobAlertEmail")?.value.trim();
    const apiBase = window.INTERVIEWSAATHI_API_BASE || "https://interviewsaathi-web.vercel.app";
    if (!apiBase) {
      status.textContent = "Email alerts are not active yet. The secure API needs to be connected to the website hosting.";
      return;
    }
    status.textContent = "Subscribing…";
    try {
      const response = await fetch(apiBase.replace(/\/$/, "") + "/api/subscribe-job-alerts", {
        method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({email})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Subscription failed");
      status.textContent = result.message || "Subscribed successfully.";
      subscribeForm.reset();
    } catch (error) {
      status.textContent = error.message || "Could not subscribe. Please try again later.";
    }
  });

  // Interview readiness planner: persist checklist progress on this device.
  const taskBoxes = [...document.querySelectorAll("#readiness-tasks input[data-task]")];
  const progressKey = "interviewsaathi_readiness_v1";
  const updateReadiness = () => {
    const done = taskBoxes.filter(box => box.checked).length;
    const total = taskBoxes.length;
    const percent = total ? Math.round(done / total * 100) : 0;
    const count = document.getElementById("readiness-count");
    const pct = document.getElementById("readiness-percent");
    const bar = document.getElementById("readiness-bar");
    if (count) count.textContent = done + " / " + total + " पूरे";
    if (pct) pct.textContent = percent + "%";
    if (bar) bar.style.width = percent + "%";
    localStorage.setItem(progressKey, JSON.stringify(taskBoxes.filter(box => box.checked).map(box => box.dataset.task)));
  };
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || "[]");
    taskBoxes.forEach(box => { box.checked = saved.includes(box.dataset.task); });
  } catch (_) {}
  taskBoxes.forEach(box => box.addEventListener("change", updateReadiness));
  document.getElementById("readiness-reset")?.addEventListener("click", () => {
    if (!confirm("क्या आप अपनी पूरी Interview तैयारी की progress reset करना चाहते हैं?")) return;
    taskBoxes.forEach(box => { box.checked = false; });
    updateReadiness();
  });
  updateReadiness();


  // Live performance dashboard: locally records practice scores and active study time.
  const performanceKey = "interviewsaathi_performance_v1";
  const todayKey = () => new Date().toLocaleDateString("en-CA");
  const readPerformance = () => {
    try { return JSON.parse(localStorage.getItem(performanceKey)) || {attempts:[],days:{}}; }
    catch (_) { return {attempts:[],days:{}}; }
  };
  let performance = readPerformance();
  const savePerformance = () => localStorage.setItem(performanceKey, JSON.stringify(performance));
  const ensureDay = key => performance.days[key] || (performance.days[key] = {seconds:0,attempts:0});
  window.recordInterviewPractice = (score, question) => {
    const key=todayKey(), day=ensureDay(key);
    performance.attempts.unshift({date:key,score:Number(score)||0,question:String(question||"Practice")});
    performance.attempts=performance.attempts.slice(0,50);
    day.attempts=(day.attempts||0)+1;
    savePerformance(); renderPerformance();
  };
  const renderPerformance = () => {
    const attempts=performance.attempts||[];
    const avg=attempts.length?attempts.reduce((sum,item)=>sum+(Number(item.score)||0),0)/attempts.length:0;
    const today=ensureDay(todayKey());
    const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value;};
    set("perf-attempts",attempts.length);
    set("perf-average",avg.toFixed(1)+"/10");
    set("perf-time",Math.floor((today.seconds||0)/60)+" min");
    let streak=0, cursor=new Date();
    while(streak<365){
      const key=cursor.toLocaleDateString("en-CA");
      const d=performance.days[key];
      if(!d || (!(d.attempts>0) && !(d.seconds>=60))) break;
      streak++; cursor.setDate(cursor.getDate()-1);
    }
    set("perf-streak",streak+" दिन");
    const days=document.getElementById("performance-days");
    if(days){
      days.innerHTML="";
      for(let i=6;i>=0;i--){
        const date=new Date();date.setDate(date.getDate()-i);
        const key=date.toLocaleDateString("en-CA"),d=performance.days[key]||{attempts:0,seconds:0};
        const value=(d.attempts||0)*12+Math.min(60,(d.seconds||0)/60);
        const bar=document.createElement("div");bar.className="performance-day";
        const label=document.createElement("span");label.textContent=["रवि","सोम","मंगल","बुध","गुरु","शुक्र","शनि"][date.getDay()];
        const col=document.createElement("i");col.style.height=Math.max(4,Math.min(72,value))+"px";col.title=(d.attempts||0)+" mock interviews";
        bar.append(col,label);days.append(bar);
      }
    }
    const history=document.getElementById("performance-history");
    if(history){
      history.innerHTML=attempts.length?attempts.slice(0,5).map(item=>"<li>"+item.date+" — "+String(item.question).replace(/[&<>"]/g,"")+" — "+item.score+"/10</li>").join(""):"<li>अभी कोई अभ्यास रिकॉर्ड नहीं है।</li>";
    }
    set("performance-message",attempts.length?"बहुत अच्छा! आपका औसत स्कोर "+avg.toFixed(1)+"/10 है। नियमित अभ्यास से इसे बेहतर बनाते रहें।":"अपना पहला Mock Interview पूरा करें—आपका performance यहाँ दिखना शुरू होगा।");
  };
  let lastTick=Date.now();
  setInterval(()=>{
    const now=Date.now(),elapsed=Math.min(30,Math.max(0,(now-lastTick)/1000));lastTick=now;
    if(!document.hidden && elapsed>0){
      const day=ensureDay(todayKey());day.seconds=(day.seconds||0)+elapsed;savePerformance();renderPerformance();
    }
  },15000);
  document.addEventListener("visibilitychange",()=>{lastTick=Date.now();});
  document.getElementById("performance-reset")?.addEventListener("click",()=>{
    if(!confirm("क्या आप performance history और practice data reset करना चाहते हैं?"))return;
    performance={attempts:[],days:{}};savePerformance();renderPerformance();
  });
  renderPerformance();


  // India exam results: searchable directory of official result portals.
  const resultList = document.getElementById("examResultsList");
  if (resultList) {
    const resultPortals = [
      {name:"UPSC",detail:"Civil Services, NDA, CDS और अन्य परीक्षाएँ",url:"https://upsc.gov.in/whats-new",tags:"upsc civil services nda cds"},
      {name:"SSC",detail:"CGL, CHSL, MTS, GD और अन्य भर्ती परीक्षाएँ",url:"https://ssc.gov.in/",tags:"ssc cgl chsl mts gd"},
      {name:"Railway Recruitment Boards (RRB)",detail:"NTPC, Group D, ALP और Railway भर्ती परिणाम",url:"https://www.rrbcdg.gov.in/",tags:"railway rrb ntpc group d alp"},
      {name:"IBPS",detail:"Bank PO, Clerk, SO और RRB परीक्षा परिणाम",url:"https://www.ibps.in/",tags:"ibps bank po clerk so"},
      {name:"SBI Careers",detail:"SBI PO, Clerk और अन्य भर्ती परिणाम",url:"https://sbi.co.in/web/careers",tags:"sbi bank po clerk"},
      {name:"NTA Exam Results",detail:"JEE Main, NEET, CUET और अन्य NTA परीक्षाएँ",url:"https://exams.nta.ac.in/",tags:"nta jee neet cuet entrance"},
      {name:"CBSE Results",detail:"Class 10 और Class 12 बोर्ड परिणाम",url:"https://results.cbse.nic.in/",tags:"cbse class 10 12 board"},
      {name:"CISCE",detail:"ICSE और ISC बोर्ड परिणाम",url:"https://cisce.org/",tags:"cisce icse isc board"},
      {name:"Haryana Board (BSEH)",detail:"HBSE Class 10 और 12 परिणाम",url:"https://bseh.org.in/",tags:"haryana hbse bseh class 10 12"},
      {name:"HSSC",detail:"Haryana Staff Selection Commission भर्ती परिणाम",url:"https://hssc.gov.in/",tags:"hssc haryana recruitment"},
      {name:"HPSC",detail:"Haryana Public Service Commission परीक्षा परिणाम",url:"https://hpsc.gov.in/",tags:"hpsc haryana civil service"},
      {name:"India.gov.in",detail:"केंद्र और राज्य सरकार की आधिकारिक सेवाएँ",url:"https://www.india.gov.in/",tags:"state board government india"}
    ];
    const searchBox = document.getElementById("examResultSearch");
    const count = document.getElementById("examResultCount");
    const renderResults = () => {
      const q = (searchBox?.value || "").trim().toLowerCase();
      const matches = resultPortals.filter(item => (item.name+" "+item.detail+" "+item.tags).toLowerCase().includes(q));
      resultList.innerHTML = matches.length ? matches.map(item => '<article class="job-item"><span class="job-tag">OFFICIAL PORTAL</span><h4>'+item.name+'</h4><p>'+item.detail+'</p><p><a href="'+item.url+'" target="_blank" rel="noopener noreferrer">Open official website ↗</a></p></article>').join("") : '<p>इस नाम से कोई पोर्टल नहीं मिला। परीक्षा का नाम बदलकर खोजें।</p>';
      if (count) count.textContent = matches.length+" पोर्टल मिले";
    };
    searchBox?.addEventListener("input", renderResults);
    renderResults();
  }

  loadJobs();
})();
