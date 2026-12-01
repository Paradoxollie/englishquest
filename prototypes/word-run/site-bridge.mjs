const wordRunChannel = "englishquest-word-run-v1";

// This bridge runs only inside the site's same-origin frame. A downloaded
// copy plays locally, even if the application preview embeds that file.
export function connectWordRunSite({ configure, started, startFailed, receipt, returnToSetup }) {
  let config = null;
  let round = null;
  function post(type, detail = {}) {
    window.parent.postMessage({ channel: wordRunChannel, type, runId: round?.id, ...detail }, location.origin);
  }
  function reportLayout() {
    const screen = document.body.dataset.screen || "home";
    const content = document.getElementById("screen-" + screen);
    const height = Math.ceil(content?.getBoundingClientRect().height || 0);
    post("layout", { screen, height });
  }
  window.addEventListener("message", event => {
    const message = event.data;
    if (event.origin !== location.origin || event.source !== window.parent || message?.channel !== wordRunChannel) return;
    if (message.type === "configure") {
      if (!["account", "guest", "classroom"].includes(message.mode) || typeof message.storageScope !== "string") return;
      if (!config) { config = message; configure(config); }
      post("configured");
      reportLayout();
      return;
    }
    if (message.type === "return-to-setup" && config?.mode !== "classroom" && round?.phase === "playing") {
      post("abandon");
      round = null;
      returnToSetup();
      return;
    }
    if (!round || message.runId !== round.id) return;
    if (round.phase === "opening" && message.type === "started") {
      round.phase = "playing";
      round.rankingUrl = message.rankingUrl;
      started();
    } else if (round.phase === "opening" && message.type === "start-failed") {
      round = null;
      startFailed();
    } else if (round.phase === "finished" && message.type === "receipt") {
      receipt(message);
    }
  });
  const observer = new ResizeObserver(reportLayout);
  observer.observe(document.getElementById("screen-home"));
  observer.observe(document.getElementById("screen-end"));
  post("ready");
  return {
    get mode() { return config?.mode; },
    get rankingUrl() { return round?.rankingUrl; },
    begin(level, mode) {
      if (!config || round?.phase === "opening") return false;
      const id = crypto.randomUUID?.() || crypto.getRandomValues(new Uint32Array(4)).join("-");
      round = { id, phase: "opening" };
      post("begin", { level, mode });
      return true;
    },
    finish(state, startPlace) {
      if (round?.phase !== "playing") return;
      round.phase = "finished";
      const detail = config.mode === "account" ? {
        score: state.score, ms: Math.round(state.t * 1000), character: state.character, startPlace,
        events: state.scoreEvents,
      } : {};
      post("finish", detail);
    },
    answer(correct) {
      if (config?.mode === "classroom" && round?.phase === "playing") post("answer", { correct });
    },
    retry() { if (round?.phase === "finished") post("retry"); },
    reportLayout,
  };
}
