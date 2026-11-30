import { layoutSignText, drawSignText } from "./sign-text.mjs";
import { WORLD_H, GROUND_Y, HIGH_Y, BIOMES } from "./engine.mjs";

import { PAPER_HERO_SIDE, paperPose, getPaperHero, paperFrame, drawPaperFrame, hitVisibility, runnerShadowHeight } from "./paper-hero.mjs";
import { getGroundTile, visibleTrackFloor, jumpCameraOffset } from "./scenery.mjs";

export function createRenderer2D(canvas) {
  const ctx = canvas.getContext("2d");
  const INK = "#1b2e38";
  const groundPatterns = new Map();
  const signLayouts = new WeakMap();

  function roundRect(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawStar(cx, cy, outerR, innerR, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawWater(state, biome, camX, viewW, viewH, topSkyPad) {
    const waterY = GROUND_Y + 34;
    ctx.fillStyle = biome.water;
    ctx.fillRect(-12, waterY, viewW + 24, viewH - topSkyPad - waterY + 12);
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = -20; x <= viewW + 20; x += 28) {
      const y = waterY + 5 + Math.sin(x * 0.05 + state.t * 4.5 + camX * 0.02) * 3.5;
      if (x === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawPlatforms(state, biome, camX, viewW, bottomY) {
    const floor = visibleTrackFloor(state.trackGaps, camX - 32, camX + viewW + 32);
    for (const pl of floor) {
      const sx = pl.x - camX;
      const h = Math.max(120, bottomY - GROUND_Y + 40);
      if (!groundPatterns.has(biome.id)) {
        groundPatterns.set(biome.id, ctx.createPattern(getGroundTile(biome), "repeat"));
      }
      ctx.save();
      roundRect(sx, GROUND_Y, pl.w, h, 8);
      ctx.clip();
      ctx.translate(-camX, GROUND_Y + 17);
      ctx.fillStyle = groundPatterns.get(biome.id);
      ctx.fillRect(camX, -17, viewW, h);
      ctx.restore();

      // A continuous, light edge identifies the landing surface.
      ctx.fillStyle = biome.grass;
      roundRect(sx - 3, GROUND_Y - 3, pl.w + 6, 22, 9);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.26)";
      if (pl.w > 4) {
        roundRect(sx + 2, GROUND_Y, pl.w - 4, 7, 4);
        ctx.fill();
      }

      // Crisp dark ink outline
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      roundRect(sx, GROUND_Y, pl.w, h, 8);
      ctx.stroke();
      roundRect(sx - 3, GROUND_Y - 3, pl.w + 6, 22, 9);
      ctx.stroke();

    }

    for (const pl of state.platforms) {
      if (pl.kind === "ground" || pl.fallen) continue;
      const sx = pl.x - camX;
      if (sx + pl.w < -40 || sx > viewW + 40) continue;

      {
        // One-way platform ledge (regular or choice-arena golden-trimmed tier!)
        const isChoice = pl.kind === "choice-high" || pl.kind === "choice-mid";
        // Soft drop shadow
        ctx.fillStyle = "rgba(27,46,56,0.2)";
        roundRect(sx + 3, pl.y + 5, pl.w, pl.h, 8);
        ctx.fill();

        // Plank body
        ctx.fillStyle = isChoice ? "#f6c95e" : "#d98d4a";
        roundRect(sx, pl.y, pl.w, pl.h, 8);
        ctx.fill();

        // Top cap
        ctx.fillStyle = isChoice ? "#fff2b3" : pl.kind === "bouncy" ? "#d68bba" : biome.grass;
        roundRect(sx, pl.y, pl.w, 10, 6);
        ctx.fill();

        // Outline
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        roundRect(sx, pl.y, pl.w, pl.h, 8);
        ctx.stroke();

        if (pl.kind === "crumble") {
          ctx.strokeStyle = pl.crumbling ? "#fff5d5" : "#604133";
          ctx.beginPath();
          ctx.moveTo(sx + pl.w * 0.45, pl.y);
          ctx.lineTo(sx + pl.w * 0.51, pl.y + pl.h * 0.45);
          ctx.lineTo(sx + pl.w * 0.47, pl.y + pl.h * 0.58);
          ctx.lineTo(sx + pl.w * 0.56, pl.y + pl.h);
          ctx.stroke();
        }
        // Rivets / nails
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(sx + 12, pl.y + 16, 2.4, 0, Math.PI * 2);
        ctx.arc(sx + pl.w - 12, pl.y + 16, 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Subtle tier badge on choice ledges
        if (isChoice) {
          ctx.fillStyle = INK;
          ctx.font = "800 12px system-ui, -apple-system, sans-serif";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(pl.kind === "choice-high" ? "▲ HAUT" : "◆ MILIEU", sx + 22, pl.y + 16);
        }
      }
    }
  }

  function drawProps(state, camX, viewW) {
    for (const pr of state.props) {
      const sx = pr.x - camX;
      if (sx + pr.w < -60 || sx - pr.w > viewW + 60) continue;

      if (pr.type === "boostpad") {
        ctx.fillStyle = pr.used ? "#627b79" : "#5bd6bd";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        roundRect(sx - pr.w / 2, pr.y - pr.h, pr.w, pr.h, 4);
        ctx.fill(); ctx.stroke();
        for (let x = -18; x <= 18; x += 18) {
          ctx.beginPath();
          ctx.moveTo(sx + x - 3, pr.y - pr.h + 2);
          ctx.lineTo(sx + x + 3, pr.y - pr.h / 2);
          ctx.lineTo(sx + x - 3, pr.y - 2);
          ctx.stroke();
        }
      } else if (pr.type === "spring") {
        const stretch = pr.bounceAge < 1 ? Math.sin(pr.bounceAge * Math.PI) * 16 : 0;
        const h = pr.h + stretch;
        const topY = pr.y - h;
        // Base
        ctx.fillStyle = "#3a5060";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        roundRect(sx - 18, pr.y - 7, 36, 7, 3);
        ctx.fill();
        ctx.stroke();
        // Zigzag coil
        ctx.strokeStyle = "#d9e3eb";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx - 10, pr.y - 7);
        ctx.lineTo(sx + 10, pr.y - 7 - (h - 14) * 0.35);
        ctx.lineTo(sx - 10, pr.y - 7 - (h - 14) * 0.7);
        ctx.lineTo(sx + 10, topY + 8);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Red spring pad
        ctx.fillStyle = "#ef5548";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        roundRect(sx - 21, topY, 42, 11, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(sx - 12, topY + 3, 24, 4);
      } else if (pr.type === "qblock") {
        const bump = pr.bumpAge < 1 ? -Math.sin(pr.bumpAge * Math.PI) * 12 : 0;
        const bx = sx - pr.w / 2;
        const by = pr.y - pr.h / 2 + bump;
        // Shadow
        ctx.fillStyle = "rgba(27,46,56,0.22)";
        roundRect(bx + 3, by + 4, pr.w, pr.h, 8);
        ctx.fill();
        // Block body
        ctx.fillStyle = pr.used ? "#8a6d56" : "#ffcb42";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        roundRect(bx, by, pr.w, pr.h, 8);
        ctx.fill();
        ctx.stroke();
        // Inner shine
        if (!pr.used) {
          ctx.fillStyle = "rgba(255,255,255,0.42)";
          roundRect(bx + 4, by + 4, pr.w - 8, 9, 4);
          ctx.fill();
        }
        // Corner rivets
        ctx.fillStyle = INK;
        for (const [rx, ry] of [[bx + 6, by + 6], [bx + pr.w - 6, by + 6], [bx + 6, by + pr.h - 6], [bx + pr.w - 6, by + pr.h - 6]]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        // '?' symbol
        ctx.font = "900 26px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (!pr.used) {
          ctx.fillStyle = INK;
          ctx.fillText("?", sx + 1.5, by + pr.h / 2 + 2.5);
          ctx.fillStyle = "#fffdf2";
          ctx.fillText("?", sx, by + pr.h / 2 + 1);
        } else {
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.fillText("✓", sx, by + pr.h / 2 + 1);
        }
      } else if (pr.type === "arch") {
        // Support posts down to ground behind the beam
        ctx.fillStyle = "#8a5a3a";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.fillRect(sx - pr.w / 2 + 2, pr.y + 8, 8, GROUND_Y - (pr.y + 8));
        ctx.strokeRect(sx - pr.w / 2 + 2, pr.y + 8, 8, GROUND_Y - (pr.y + 8));
        ctx.fillRect(sx + pr.w / 2 - 10, pr.y + 8, 8, GROUND_Y - (pr.y + 8));
        ctx.strokeRect(sx + pr.w / 2 - 10, pr.y + 8, 8, GROUND_Y - (pr.y + 8));
        // Striped hazard beam
        ctx.save();
        roundRect(sx - pr.w / 2 - 4, pr.y, pr.w + 8, pr.h, 7);
        ctx.fillStyle = "#e85947";
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = "#fff1cf";
        for (let i = -30; i < pr.w + 40; i += 20) {
          ctx.beginPath();
          ctx.moveTo(sx - pr.w / 2 + i, pr.y);
          ctx.lineTo(sx - pr.w / 2 + i + 9, pr.y);
          ctx.lineTo(sx - pr.w / 2 + i - 3, pr.y + pr.h);
          ctx.lineTo(sx - pr.w / 2 + i - 12, pr.y + pr.h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.8;
        roundRect(sx - pr.w / 2 - 4, pr.y, pr.w + 8, pr.h, 7);
        ctx.stroke();
        // Clear down-arrow badge ("slide under!")
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(sx, pr.y + pr.h / 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe066";
        ctx.font = "900 14px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("↓", sx, pr.y + pr.h / 2 + 0.5);
      } else if (pr.type === "gate" && !pr.shattered) {
        // Golden Banjo-style Riddle Portal Gate!
        const pulse = 0.7 + 0.3 * Math.sin(state.t * 6);
        // Shimmering barrier energy
        const grad = ctx.createLinearGradient(sx, pr.y, sx + pr.w, pr.y);
        grad.addColorStop(0, `rgba(255, 217, 94, ${0.22 * pulse})`);
        grad.addColorStop(0.5, `rgba(255, 244, 178, ${0.72 * pulse})`);
        grad.addColorStop(1, `rgba(255, 217, 94, ${0.22 * pulse})`);
        ctx.fillStyle = grad;
        ctx.fillRect(sx + 4, pr.y + 18, pr.w - 8, pr.h - 18);

        // Pillars
        ctx.fillStyle = "#f2b838";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        roundRect(sx, pr.y, 11, pr.h, 4);
        ctx.fill();
        ctx.stroke();
        roundRect(sx + pr.w - 11, pr.y, 11, pr.h, 4);
        ctx.fill();
        ctx.stroke();
        // Crown arch
        roundRect(sx - 8, pr.y - 10, pr.w + 16, 24, 8);
        ctx.fill();
        ctx.stroke();
        // Golden Star Lock emblem
        ctx.fillStyle = "#fff6c4";
        drawStar(sx + pr.w / 2, pr.y + 2, 12, 5.5, 5);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  function drawEnemies(state, camX, viewW) {
    for (const en of state.enemies) {
      const sx = en.x - camX;
      if (sx < -60 || sx > viewW + 60) continue;

      ctx.save();
      ctx.translate(sx, en.y);
      if (!en.alive) {
        ctx.scale(1.35, 0.32);
        ctx.globalAlpha = Math.max(0, 1 - en.squashAge * 1.7);
      } else {
        const hop = Math.abs(Math.sin(state.t * 8 + en.id)) * 3;
        ctx.translate(0, -hop);
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;

      if (en.kind === "crab" || en.kind === "spiker") {
        // Turquoise spiky coastal crab
        ctx.fillStyle = "#2bb5b2";
        // Claws
        const snap = Math.sin(state.t * 10 + en.id) * 0.18;
        ctx.save();
        ctx.translate(-16, -24);
        ctx.rotate(-0.35 + snap);
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0.3, Math.PI * 1.85);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.translate(16, -24);
        ctx.rotate(0.35 - snap);
        ctx.beginPath();
        ctx.arc(0, 0, 8, -Math.PI * 0.85, Math.PI * 0.7);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Legs
        ctx.beginPath();
        ctx.moveTo(-14, -6); ctx.lineTo(-20, 0);
        ctx.moveTo(-6, -4); ctx.lineTo(-9, 0);
        ctx.moveTo(6, -4); ctx.lineTo(9, 0);
        ctx.moveTo(14, -6); ctx.lineTo(20, 0);
        ctx.stroke();
        // Shell body
        ctx.beginPath();
        ctx.ellipse(0, -14, 19, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (en.kind === "hopper") {
        // Purple mushroom-slime
        ctx.fillStyle = "#8a5bd9";
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.quadraticCurveTo(-20, -30, 0, -31);
        ctx.quadraticCurveTo(20, -30, 18, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe58a";
        ctx.beginPath();
        ctx.arc(-8, -22, 4, 0, Math.PI * 2);
        ctx.arc(9, -20, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (en.kind === "roller") {
        // Clockwork brass beetle
        ctx.fillStyle = "#d9923b";
        ctx.beginPath();
        ctx.arc(0, -12, 18, Math.PI, 0);
        ctx.lineTo(18, -3);
        ctx.lineTo(-18, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Wind-up key on top
        ctx.strokeStyle = "#ffe066";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -30); ctx.lineTo(0, -38);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.strokeRect(-7, -42, 14, 6);
      } else {
        // Starlight storm imp
        ctx.fillStyle = "#6c7be0";
        ctx.beginPath();
        ctx.arc(0, -16, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Little ears
        ctx.beginPath();
        ctx.moveTo(-12, -26); ctx.lineTo(-17, -36); ctx.lineTo(-4, -30);
        ctx.moveTo(12, -26); ctx.lineTo(17, -36); ctx.lineTo(4, -30);
        ctx.fill();
        ctx.stroke();
      }

      if (en.spiky) {
        ctx.fillStyle = "#ffcb62";
        for (const x of [-10, 0, 10]) {
          ctx.beginPath();
          ctx.moveTo(x - 5, -26); ctx.lineTo(x, -38); ctx.lineTo(x + 5, -26);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      // Expressive comic eyes (grumpy eyebrows!)
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-6, -15, 5, 0, Math.PI * 2);
      ctx.arc(6, -15, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const look = en.vx >= 0 ? 1.5 : -1.5;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-6 + look, -15, 2.2, 0, Math.PI * 2);
      ctx.arc(6 + look, -15, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Angry brows
      ctx.beginPath();
      ctx.moveTo(-11, -21); ctx.lineTo(-2, -18);
      ctx.moveTo(11, -21); ctx.lineTo(2, -18);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawItems(state, camX, viewW) {
    for (const item of state.items) {
      if (item.taken) continue;
      const sx = item.x - camX;
      if (sx < -140 || sx > viewW + 140) continue;

      if (item.type === "coin") {
        const bob = Math.sin(state.t * 5 + item.id) * 3.5;
        const spin = Math.max(0.28, Math.abs(Math.cos(state.t * 4.5 + item.id)));
        ctx.save();
        ctx.translate(sx, item.y + bob);
        ctx.scale(spin, 1);
        ctx.fillStyle = "#ffd33d";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff4ad";
        ctx.fillRect(-2.5, -7, 5, 14);
        ctx.restore();
      } else if (item.type === "letter") {
        const bob = Math.sin(state.t * 4.6 + item.id * 0.7) * 4.5;
        const y = item.y + bob;
        ctx.save();
        ctx.translate(sx, y);
        ctx.scale(1.12, 1.12);

        // Helpful sparkle halo ONLY if player missed this letter 2+ times
        if (item.glow) {
          const halo = 32 + Math.sin(state.t * 8) * 4;
          const g = ctx.createRadialGradient(0, 0, 14, 0, 0, halo + 8);
          g.addColorStop(0, "rgba(255, 232, 110, 0.8)");
          g.addColorStop(1, "rgba(255, 232, 110, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, halo + 8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Drop shadow
        ctx.fillStyle = "rgba(27,46,56,0.22)";
        ctx.beginPath();
        ctx.arc(2, 4, item.r, 0, Math.PI * 2);
        ctx.fill();

        // Outer golden rim
        ctx.fillStyle = "#f7b529";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner cream-gold medallion face
        ctx.fillStyle = "#fff4bd";
        ctx.beginPath();
        ctx.arc(0, 0, item.r - 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(217, 138, 25, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Bold crisp uppercase letter
        ctx.fillStyle = INK;
        ctx.font = "900 26px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.char, 0, 1.5);
        ctx.restore();
      } else if (item.type === "crest") {
        const y = item.y;
        const pw = item.w;
        if (!signLayouts.has(item)) signLayouts.set(item, layoutSignText(ctx, item.label, pw - 43, 17));
        const ph = item.h;
        const px = sx + 3;
        const py = y - ph / 2;

        ctx.save();
        ctx.fillStyle = "#684836";
        ctx.fillRect(sx - 2, item.y - 24, 5, 56);
        // Drop shadow
        ctx.fillStyle = "rgba(27,46,56,0.26)";
        roundRect(px + 3, py + 5, pw, ph, 14);
        ctx.fill();

        if (item.eliminated) ctx.globalAlpha = 0.58;
        const selected = state.inFocus && state.hoverChoiceIndex === item.choiceIndex && !item.eliminated;
        ctx.fillStyle = selected ? "#58d8bd" : item.isRiddle ? "#f5bc38" : "#ffdb6e";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        roundRect(px, py, pw, ph, 14);
        ctx.fill();
        ctx.stroke();

        // Inner cream card
        ctx.fillStyle = "#fffdf4";
        roundRect(px + 4, py + 4, pw - 8, ph - 8, 10);
        ctx.fill();

        if (selected) {
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.moveTo(px - 13, y - 7); ctx.lineTo(px - 3, y); ctx.lineTo(px - 13, y + 7);
          ctx.closePath(); ctx.fill();
        }
        // Match the lane symbol in the field note.
        ctx.fillStyle = item.isRiddle ? "#f2a922" : "#2fa89d";
        ctx.beginPath();
        ctx.arc(px + 21, y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = "900 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(["▲","◆","▼"][item.choiceIndex], px + 21, y + 0.5);

        // Crisp English answer text
        ctx.fillStyle = INK;
        drawSignText(ctx, signLayouts.get(item), px + 33 + (pw - 43) / 2, y + 1);
        if (item.eliminated) {
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(px + 30, y); ctx.lineTo(px + pw - 8, y); ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawRunner(state, camX) {
    const p = state.player;
    const sx = p.x - camX;
    const sy = p.y;

    // Ground contact shadow
    const shadowHeight = runnerShadowHeight(state);
    if (shadowHeight < 180) {
      const k = 1 - shadowHeight / 180;
      ctx.fillStyle = `rgba(27,46,56,${0.26 * k})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy + shadowHeight + 2, 18 * k, 5 * k, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const frames = getPaperHero(state.character);
    const pose = paperPose(p);
    const frame = paperFrame(frames, pose, p.strideCycle);
    const length = PAPER_HERO_SIDE;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(pose === "jump" ? Math.max(-0.1, Math.min(0.1, -p.vy * 0.00016)) : 0);
    if (state.shield || state.starTimer > 0) {
      ctx.fillStyle = state.shield ? "rgba(85,215,220,.16)" : "rgba(254,208,68,.14)";
      ctx.strokeStyle = state.shield ? "#44d1d5" : "#ffd454";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -frame.height * length / 2, length * 0.56, length * (frame.height / 2 + 0.08), 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    if (state.cosmetics.has("wings")) {
      ctx.fillStyle = "#ffe38d"; ctx.strokeStyle = "#654e38"; ctx.lineWidth = 1.8;
      const wingY = -frame.height * length * 0.52;
      ctx.beginPath();
      ctx.moveTo(0, wingY); ctx.lineTo(-31, wingY - 20); ctx.lineTo(-28, wingY - 8);
      ctx.lineTo(-37, wingY - 11); ctx.quadraticCurveTo(-27, wingY + 7, 0, wingY + 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = hitVisibility(p, state.t);
    drawPaperFrame(ctx, frame, -length / 2, -frame.foot * length, length, length);
    if (state.cosmetics.has("crown")) {
      const x = frame.headX * length, y = -frame.height * length;
      ctx.fillStyle = "#ffd35e"; ctx.strokeStyle = "#60462c"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 8, y + 2); ctx.lineTo(x - 12, y - 7); ctx.lineTo(x - 4, y - 4);
      ctx.lineTo(x, y - 11); ctx.lineTo(x + 4, y - 4); ctx.lineTo(x + 11, y - 8); ctx.lineTo(x + 8, y + 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticlesAndPopups(state, camX) {
    for (const pt of state.particles) {
      const a = Math.max(0, 1 - pt.age / pt.life);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      const px = pt.x - camX;
      if (pt.shape === "star") {
        drawStar(px, pt.y, pt.size, pt.size * 0.45, 5);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(px, pt.y, pt.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const po of state.popups) {
      const a = Math.max(0, 1 - Math.max(0, po.age - po.life * 0.5) / (po.life * 0.5));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = po.big ? "900 22px system-ui, -apple-system, sans-serif" : "800 16px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const px = po.x - camX;
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.strokeText(po.text, px, po.y);
      ctx.fillStyle = po.color;
      ctx.fillText(po.text, px, po.y);
      ctx.restore();
    }
  }

  function drawWorldBanner(state, viewW) {
    if (!state.worldBanner) return;
    const rem = state.worldBanner.until - state.t;
    const alpha = Math.min(1, rem * 2.2);
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(viewW / 2, 128);
    ctx.rotate(-0.02);
    ctx.font = "900 18px system-ui, -apple-system, sans-serif";
    const w = Math.min(viewW - 36, ctx.measureText(state.worldBanner.text).width + 44);
    ctx.fillStyle = "rgba(27,46,56,0.28)";
    roundRect(-w / 2 + 3, -18, w, 40, 14);
    ctx.fill();
    ctx.fillStyle = "#ffe066";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(-w / 2, -21, w, 40, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.worldBanner.text, 0, 0);
    ctx.restore();
  }

  return {
    draw(state, minimumHeroTop = 0) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(1, Math.round(rect.width));
      const cssH = Math.max(1, Math.round(rect.height));
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      // Guarantee at least 560 virtual units horizontally so portrait phones have generous lookahead!
      const scale = Math.min(cssH / WORLD_H, cssW / 560);
      const viewW = cssW / scale;
      const viewH = cssH / scale;
      const extraH = Math.max(0, viewH - WORLD_H);
      const sky = Math.min(extraH * 0.56, 210);
      const playerScreenX = viewW * (cssW >= 860 ? 0.37 : 0.23);
      const camX = state.player.x - playerScreenX;

      const shakeX = state.shake > 0 ? (Math.sin(state.t * 95) * 6 * (state.shake / 0.28)) : 0;
      const shakeY = state.shake > 0 ? (Math.cos(state.t * 82) * 4 * (state.shake / 0.28)) : 0;
      const head = (state.player.y - PAPER_HERO_SIDE + sky + shakeY) * scale;
      const topSkyPad = sky + jumpCameraOffset(head, minimumHeroTop) / scale;
      const bottomY = viewH - topSkyPad;

      ctx.save();
      ctx.scale(scale, scale);
      ctx.translate(shakeX, topSkyPad + shakeY);

      const biome = BIOMES[state.biomeIndex % BIOMES.length];
      drawWater(state, biome, camX, viewW, viewH, topSkyPad);
      drawPlatforms(state, biome, camX, viewW, bottomY);
      drawProps(state, camX, viewW);
      drawEnemies(state, camX, viewW);
      drawItems(state, camX, viewW);
      drawRunner(state, camX);
      drawParticlesAndPopups(state, camX);
      drawWorldBanner(state, viewW);

      ctx.restore();
      return { heroX: (playerScreenX + shakeX) * scale, heroY: (state.player.y - 48 + topSkyPad + shakeY) * scale,
        heroLeft: (playerScreenX + shakeX - PAPER_HERO_SIDE / 2) * scale,
        heroTop: (state.player.y + topSkyPad + shakeY - PAPER_HERO_SIDE) * scale,
        upperLaneY: (HIGH_Y - 65 + topSkyPad) * scale, width: cssW, height: cssH };
    },
  };
}
