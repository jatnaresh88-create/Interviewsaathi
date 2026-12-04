(function(){
 const list=document.getElementById("dailyNewsList");
 const updated=document.getElementById("dailyNewsUpdated");
 const search=document.getElementById("dailyNewsSearch");
 const category=document.getElementById("dailyNewsCategory");
 if(!list)return;
 const esc=v=>String(v||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?"Date not available":d.toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"});};
 let all=[];
 function render(){
  const q=(search?.value||"").toLowerCase().trim(), cat=category?.value||"all";
  const rows=all.filter(n=>(cat==="all"||n.category===cat)&&((n.title+" "+n.summary+" "+n.source_name).toLowerCase().includes(q)));
  list.innerHTML=rows.length?rows.slice(0,40).map(n=>'<article class="job-item news-item"><span class="job-tag">'+esc(n.category||"News")+'</span><h4>'+esc(n.title)+'</h4><p>'+esc(n.summary||"पूरी खबर पढ़ने के लिए स्रोत खोलें।")+'</p><div class="job-date">'+esc(fmt(n.published_at))+'</div><p><a href="'+esc(n.source_url)+'" target="_blank" rel="noopener noreferrer">पूरी खबर पढ़ें ↗</a></p><p class="job-date">Source: '+esc(n.source_name)+'</p></article>').join(""):'<p>इस खोज में कोई खबर नहीं मिली।</p>';
 }
 async function load(){
  try{
   const res=await fetch("./news.json?v="+Date.now(),{cache:"no-store"});if(!res.ok)throw Error("Feed unavailable");
   const data=await res.json();all=Array.isArray(data.news)?data.news:[];
   updated.textContent="Last refreshed: "+fmt(data.generated_at)+" · "+all.length+" headlines";
   render();
  }catch(e){updated.textContent="News feed फिलहाल उपलब्ध नहीं है";list.innerHTML='<p>आज की खबरें लोड नहीं हो सकीं। थोड़ी देर बाद Refresh करें।</p>';}
 }
 search?.addEventListener("input",render);category?.addEventListener("change",render);load();
})();