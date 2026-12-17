(() => {
  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js", { scope: "./" })
      .catch(() => {
        // O jogo continua funcionando normalmente mesmo sem suporte a PWA.
      });
  });
})();
