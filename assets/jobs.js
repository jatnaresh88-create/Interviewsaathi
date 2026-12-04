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
    const apiBase = window.INTERVIEWSAATHI_API_BASE || "";
    if (!apiBase) {
      status.textContent = "Email alerts are not active yet. The secure API needs to be connected to the website hosting.";
      return;
    }
    status.textContent = "Subscribing…";
    try {
      const response = await fetch(apiBase.replace(/\\/$/, "") + "/api/subscribe-job-alerts", {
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

  loadJobs();
})();
