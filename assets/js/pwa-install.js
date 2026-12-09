(function(){
  if ("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
  let installPrompt=null;
  const makeButton=()=>{if(document.getElementById("adda225-install-app"))return;const b=document.createElement("button");b.id="adda225-install-app";b.type="button";b.textContent="📲 ADDA225 ऐप इंस्टॉल करें";b.style.cssText="position:fixed;right:14px;bottom:18px;z-index:99999;background:#f28a18;color:#fff;border:0;border-radius:28px;padding:13px 18px;font-weight:800;box-shadow:0 5px 18px #142b5555;";b.addEventListener("click",async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;b.remove();}else{alert("ब्राउज़र मेन्यू (⋮) खोलें और ‘Add to Home screen’ या ‘Install app’ चुनें।");}});document.body.appendChild(b);};
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;makeButton();});
  window.addEventListener("appinstalled",()=>{const b=document.getElementById("adda225-install-app");if(b)b.remove();});
  if(/Android|iPhone|iPad/i.test(navigator.userAgent))setTimeout(makeButton,2500);
})();