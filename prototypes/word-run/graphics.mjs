import { BIOMES } from "./engine.mjs";
import { createLandscape } from "./scenery.mjs";
import { createRenderer2D } from "./renderer.mjs";
import { createRenderer3D } from "./renderer3d.mjs";

export function createRenderer(canvas, overlay) {
  const drawLandscape = createLandscape(document.getElementById("landscape-canvas"), BIOMES);
  const flat = createRenderer2D(canvas);
  const stage = canvas.parentElement;
  const glCanvas = canvas.cloneNode(false);
  let active = flat;
  let lastFrame = null;
  let headroom = 0;
  let context = null;

  function showFlat() {
    if (glCanvas.isConnected) glCanvas.replaceWith(canvas);
    stage.dataset.renderer = "2d";
    overlay.hidden = true;
    const previous = active;
    active = flat;
    previous.dispose?.();
    if (lastFrame && canvas.getClientRects().length) flat.draw(lastFrame, headroom);
  }

  function loseGraphics() {
    showFlat();
    if (context && !context.isContextLost()) context.getExtension("WEBGL_lose_context")?.loseContext();
  }

  async function prepare3D() {
    if (!window.WebGL2RenderingContext) return;
    try {
      context = glCanvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
      if (!context) return;
      glCanvas.addEventListener("webglcontextlost", showFlat, { once: true });
      const next = await createRenderer3D(glCanvas, overlay, context);
      if (context.isContextLost()) {
        next.dispose();
        return;
      }
      canvas.replaceWith(glCanvas);
      active = next;
      stage.dataset.renderer = "webgl";
      overlay.hidden = false;
      if (lastFrame && glCanvas.getClientRects().length) next.draw(lastFrame, headroom);
    } catch {
      loseGraphics();
    }
  }

  canvas.setAttribute("aria-label", "Piste de Word Run");
  glCanvas.setAttribute("aria-label", "Piste de Word Run");
  showFlat();
  void prepare3D();
  return {
    draw(state, minimumHeroTop = 0) {
      lastFrame = state;
      headroom = minimumHeroTop;
      drawLandscape(state);
      if (active === flat) return flat.draw(state, headroom);
      try {
        return active.draw(state, headroom);
      } catch {
        loseGraphics();
        return flat.draw(state, headroom);
      }
    },
  };
}
