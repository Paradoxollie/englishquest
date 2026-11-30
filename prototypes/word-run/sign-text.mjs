// Measure with the same typeface on the canvas and the WebGL sign texture.
export function layoutSignText(ctx, label, width, size) {
  const font = px => `800 ${px}px system-ui, sans-serif`;
  ctx.font = font(size);
  const words = label.split(/\s+/);
  let widest = ctx.measureText(label).width;
  let lines = [label];
  if (widest > width) {
    for (let split = 1; split < words.length; split++) {
      const parts = [words.slice(0, split).join(" "), words.slice(split).join(" ")];
      const measured = Math.max(...parts.map(part => ctx.measureText(part).width));
      if (measured < widest) {
        widest = measured;
        lines = parts;
      }
    }
  }
  const px = Math.min(size, Math.floor(size * width / Math.max(1, widest)));
  return { lines, font: font(px), lineHeight: px * 1.08, width };
}

export function drawSignText(ctx, layout, x, y) {
  ctx.font = layout.font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const top = y - (layout.lines.length - 1) * layout.lineHeight / 2;
  layout.lines.forEach((line, i) => ctx.fillText(line, x, top + i * layout.lineHeight, layout.width));
}
