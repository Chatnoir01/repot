const root = document.querySelector("[data-campus-nox]");
if (root) {
  const toggle = root.querySelector("[data-nox-toggle]");
  const panel = root.querySelector("#nox-panel");
  const stage = root.querySelector("[data-nox-stage]");
  const status = root.querySelector("[data-nox-status]");
  const animate = root.querySelector("[data-nox-animate]");
  let model, setup, ready = false, animating = false;

  function stopMotion() {
    if (animating) model?.pause();
    animating = false;
    animate.textContent = "Lancer l’animation";
  }

  function showError() {
    ready = false;
    stopMotion();
    animate.hidden = true;
    stage.replaceChildren();
    model = undefined;
    setup = undefined;
    status.textContent = "La 3D n’est pas disponible ici. Le téléchargement du modèle reste possible.";
  }

  async function loadModel() {
    status.textContent = "Chargement de Nox…";
    try {
      await import("./vendor/model-viewer.min.js");
      const view = document.createElement("model-viewer");
      view.setAttribute("alt", "Nox, le chat robotique et mascotte de Campus");
      view.setAttribute("camera-controls", "");
      view.setAttribute("touch-action", "pan-y");
      view.setAttribute("interaction-prompt", "none");
      view.addEventListener("load", () => {
        ready = true;
        status.textContent = "";
        animate.hidden = !view.availableAnimations.includes("Repos");
      }, {once:true});
      view.addEventListener("error", showError, {once:true});
      model = view;
      stage.append(view);
      view.src = new URL("./nox-v28.glb", import.meta.url).href;
    } catch {
      showError();
    }
  }

  toggle.addEventListener("click", () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    toggle.setAttribute("aria-expanded", String(opening));
    toggle.textContent = opening ? "Fermer la 3D" : "Voir en 3D";
    if (opening && !setup) setup = loadModel();
    if (!opening) stopMotion();
  });

  animate.addEventListener("click", () => {
    if (!ready || !model) return;
    if (animating) {
      stopMotion();
    } else {
      model.animationName = "Repos";
      model.play();
      animating = true;
      animate.textContent = "Mettre en pause";
    }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopMotion(); });
}
