(function(){
  // Register the service worker only. The homepage already has a single
  // in-page Install App control; do not create a second fixed button that
  // can cover the ₹5 Razorpay checkout on small screens.
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
