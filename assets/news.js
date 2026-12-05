(function(){
 const cssHref="./assets/professional-mobile.css";
 function loadProfessionalStyles(){
  if(document.querySelector('link[data-interviewsaathi-professional]'))return;
  const link=document.createElement("link");
  link.rel="stylesheet";
  link.href=cssHref;
  link.setAttribute("data-interviewsaathi-professional","true");
  document.head.appendChild(link);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",loadProfessionalStyles,{once:true});
 else loadProfessionalStyles();
})();
(function(){
 const list=document.getElementById("dailyNewsList");
 const updated=document.getElementById("dailyNewsUpdated");
 const search=document.getElementById("dailyNewsSearch");
 const category=document.getElementById("dailyNewsCategory");
 if(!list)return;
 const esc=v=>String(v||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?"Date not available":d.toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"});};
 const safeUrl=v=>{try{const u=new URL(v,location.href);return /^https?:$/.test(u.protocol)?u.href:"#";}catch(_){return "#";}};
 let all=[];
 let loading=false;
 let refreshButton=null;
 function render(){
  const q=(search?.value||"").toLowerCase().trim(),cat=category?.value||"all";
  const rows=all.filter(n=>(cat==="all"||n.category===cat)&&((n.title+" "+n.summary+" "+n.source_name).toLowerCase().includes(q)));
  list.innerHTML=rows.length?rows.slice(0,40).map(n=>'<article class="job-item news-item"><span class="job-tag">'+esc(n.category||"News")+'</span><h4>'+esc(n.title)+'</h4><p>'+esc(n.summary||"पूरी खबर पढ़ने के लिए स्रोत खोलें।")+'</p><div class="job-date">'+esc(fmt(n.published_at))+'</div><p><a href="'+esc(safeUrl(n.source_url))+'" target="_blank" rel="noopener noreferrer">पूरी खबर पढ़ें ↗</a></p><p class="job-date">Source: '+esc(n.source_name)+'</p></article>').join(""):'<p>इस खोज में कोई खबर नहीं मिली।</p>';
 }
 async function load(){
  if(loading)return;
  loading=true;
  if(refreshButton){refreshButton.disabled=true;refreshButton.textContent="लोड हो रहा है…";}
  if(updated)updated.textContent="आज की खबरें लोड हो रही हैं…";
  try{
   const res=await fetch("./news.json?v="+Date.now(),{cache:"no-store"});
   if(!res.ok)throw Error("Feed unavailable ("+res.status+")");
   const data=await res.json();
   if(!Array.isArray(data.news))throw Error("Invalid news feed");
   all=data.news;
   if(updated)updated.textContent="Last refreshed: "+fmt(data.generated_at)+" · "+all.length+" headlines";
   render();
  }catch(e){
   if(updated)updated.textContent="News feed फिलहाल उपलब्ध नहीं है";
   if(!all.length)list.innerHTML='<p>आज की खबरें लोड नहीं हो सकीं। इंटरनेट कनेक्शन जाँचें और Refresh दबाएँ।</p>';
  }finally{
   loading=false;
   if(refreshButton){refreshButton.disabled=false;refreshButton.textContent="↻ Refresh News";}
  }
 }
 if(updated){
  refreshButton=document.createElement("button");
  refreshButton.type="button";refreshButton.className="jobs-btn";
  refreshButton.textContent="↻ Refresh News";
  refreshButton.style.margin="8px 0 12px";
  refreshButton.setAttribute("aria-label","Refresh daily news");
  refreshButton.addEventListener("click",load);
  updated.insertAdjacentElement("afterend",refreshButton);
 }
 search?.addEventListener("input",render);
 category?.addEventListener("change",render);
 load();
 window.setInterval(load,30*60*1000);
})();