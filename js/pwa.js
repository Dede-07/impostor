(() => {
  const status = document.querySelector("#offlineStatus");
  const report = text => { if (status) status.textContent = text; };
  if (!("serviceWorker" in navigator)) return report("Modo offline indisponível");

  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./service-worker.js", { scope: "./" });
      const worker = registration.installing;
      if (worker) worker.addEventListener("statechange", () => {
        if (worker.state === "redundant" && !registration.active) report("Falha ao preparar modo offline");
      });
      await navigator.serviceWorker.ready;
      report("Pronto para jogar offline");
    } catch {
      report("Modo offline indisponível");
    }
  });
})();
