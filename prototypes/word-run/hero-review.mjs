// Included only in the standalone rehearsal, alongside the game module.
// Both sides use the actual shipped files and the right side uses the game sampler.
{
  const element = id => document.getElementById(id);
  const dialog = element("hero-review");
  const roster = element("review-roster");
  const original = element("review-original");
  const canvas = element("review-runner"), ctx = canvas.getContext("2d");
  const motion = element("review-motion"), speed = element("review-speed"), slider = element("review-phase");
  const cadence = strideCyclesPerSecond(speedForTime(0));
  let hero, previous, lastTime, cycle = 0, playing = false, request = 0;
  for (const character of CHARACTERS) roster.add(new Option(character.name, character.id));
  function setPlaying(value) {
    playing = value;
    motion.textContent = playing ? "Pause" : "Animer";
    lastTime = null;
  }
  function changeHero() {
    original.src = heroArtUrl(roster.value, "run");
    original.alt = "Dessin d’origine de " + roster.selectedOptions[0].text;
    hero = getPaperHero(roster.value);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    previous = null;
    cycle = 0;
    lastTime = null;
  }
  function paint(now) {
    if (!dialog.open) return;
    if (playing && lastTime != null) cycle = (cycle + Math.min(.05, (now - lastTime) / 1000) * cadence * Number(speed.value)) % 1;
    lastTime = now;
    const frame = paperFrame(hero, "run", cycle);
    if (frame.ready && frame !== previous) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawPaperFrame(ctx, frame, 0, 0, canvas.width, canvas.height);
      previous = frame;
    }
    if (playing) slider.value = Math.floor(cycle * STRIDE_FRAMES);
    request = requestAnimationFrame(paint);
  }
  element("open-hero-review").addEventListener("click", () => {
    roster.value = element("hero-preview").dataset.character ?? CHARACTERS[0].id;
    changeHero();
    slider.max = STRIDE_FRAMES - 1;
    slider.value = 0;
    speed.value = "1";
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    dialog.showModal();
    request = requestAnimationFrame(paint);
  });
  roster.addEventListener("change", () => { changeHero(); slider.value = 0; });
  motion.addEventListener("click", () => setPlaying(!playing));
  slider.addEventListener("input", () => {
    setPlaying(false);
    cycle = (Number(slider.value) + .5) / STRIDE_FRAMES;
  });
  dialog.addEventListener("close", () => { cancelAnimationFrame(request); hero = previous = null; });
}
