import { CaricatureMood, ManagerAppearance } from '../types/game';

/**
 * Renders a playful, exaggerated cartoon manager caricature onto a 2D canvas.
 * Used both in React setup previews and directly inside the Phaser dartboard texture.
 * Strictly slapstick cartoon styling (no realistic injury or violence).
 */
export function drawManagerCaricature(
  ctx: CanvasRenderingContext2D,
  size: number,
  appearance: ManagerAppearance,
  mood: CaricatureMood = 'smug',
  options?: { transparentBg?: boolean }
): void {
  const cx = size / 2;
  const cy = size / 2;
  const scale = size / 240;

  ctx.save();
  ctx.clearRect(0, 0, size, size);

  if (!options?.transparentBg) {
    const bgGrad = ctx.createRadialGradient(cx, cy * 0.85, size * 0.08, cx, cy, size * 0.65);
    bgGrad.addColorStop(0, '#2A2F3D');
    bgGrad.addColorStop(1, '#141720');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);
  }

  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const ink = '#101218';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Back hair layer for long/bob/ponytail styles
  if (appearance.gender === 'female' || appearance.hairStyle === 'bob' || appearance.hairStyle === 'ponytail') {
    ctx.fillStyle = appearance.hairColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;

    if (appearance.hairStyle === 'ponytail') {
      // High bouncy ponytail at the top-right
      ctx.beginPath();
      ctx.moveTo(22, -62);
      ctx.bezierCurveTo(68, -76, 86, -24, 62, 16);
      ctx.bezierCurveTo(48, 22, 34, 4, 24, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hair tie
      ctx.fillStyle = appearance.tieColor;
      ctx.beginPath();
      ctx.ellipse(26, -54, 8, 5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (appearance.hairStyle === 'bob') {
      ctx.beginPath();
      ctx.moveTo(-54, -22);
      ctx.bezierCurveTo(-66, 20, -56, 56, -34, 62);
      ctx.lineTo(34, 62);
      ctx.bezierCurveTo(56, 56, 66, 20, 54, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Shoulders & corporate blazer
  ctx.fillStyle = appearance.suitColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-74, 122);
  ctx.quadraticCurveTo(-70, 62, -26, 56);
  ctx.lineTo(26, 56);
  ctx.quadraticCurveTo(70, 62, 74, 122);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp white collar shirt V
  ctx.fillStyle = '#F5F7FA';
  ctx.beginPath();
  ctx.moveTo(-22, 56);
  ctx.lineTo(0, 114);
  ctx.lineTo(22, 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Power tie (skewed when shocked or dizzy!)
  const tieSkew = mood === 'shocked' ? 0.28 : mood === 'dizzy' ? -0.25 : 0;
  ctx.save();
  ctx.translate(0, 62);
  ctx.rotate(tieSkew);
  ctx.fillStyle = appearance.tieColor;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(7, 0);
  ctx.lineTo(11, 46);
  ctx.lineTo(0, 60);
  ctx.lineTo(-11, 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Tie knot
  ctx.beginPath();
  ctx.roundRect(-8, -3, 16, 12, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Neck
  ctx.fillStyle = appearance.skinTone;
  ctx.beginPath();
  ctx.roundRect(-16, 36, 32, 28, 8);
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = appearance.skinTone;
  [-50, 50].forEach((ex) => {
    ctx.beginPath();
    ctx.ellipse(ex, -2, 10, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Female / neutral earring accent
  if (appearance.gender === 'female') {
    ctx.fillStyle = '#FFB020';
    [-51, 51].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, 12, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Exaggerated cartoon head shape (slightly jaw-heavy for male, softer oval for female, balanced diamond-oval for neutral)
  ctx.fillStyle = appearance.skinTone;
  ctx.beginPath();
  if (appearance.gender === 'male') {
    ctx.moveTo(-48, -28);
    ctx.bezierCurveTo(-50, -74, 50, -74, 48, -28);
    ctx.bezierCurveTo(52, 22, 36, 48, 0, 50);
    ctx.bezierCurveTo(-36, 48, -52, 22, -48, -28);
  } else if (appearance.gender === 'female') {
    ctx.moveTo(-45, -24);
    ctx.bezierCurveTo(-46, -72, 46, -72, 45, -24);
    ctx.bezierCurveTo(45, 22, 28, 48, 0, 48);
    ctx.bezierCurveTo(-28, 48, -45, 22, -45, -24);
  } else {
    ctx.moveTo(-46, -26);
    ctx.bezierCurveTo(-48, -72, 48, -72, 46, -26);
    ctx.bezierCurveTo(47, 22, 31, 49, 0, 49);
    ctx.bezierCurveTo(-31, 49, -47, 22, -46, -26);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cheek blush / comedic flush
  ctx.fillStyle = mood === 'shocked' || mood === 'dizzy' ? 'rgba(255, 62, 85, 0.34)' : 'rgba(255, 118, 92, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-28, 12, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(28, 12, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (dynamic by mood!)
  const eyeY = -10;
  [-19, 19].forEach((ex, idx) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;

    if (mood === 'shocked') {
      // Huge cartoon shocked eyes
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 13, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(ex + (idx === 0 ? 1 : -1), eyeY, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === 'dizzy') {
      // Comic spiral eyes
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 12, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FF2A4B';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.5; a += 0.35) {
        const r = (a / (Math.PI * 4.5)) * 9;
        const px = ex + Math.cos(a) * r;
        const py = eyeY + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else {
      // Smug or nervous eyes
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 10, mood === 'nervous' ? 12 : 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ink;
      const pupilOffset = mood === 'nervous' ? 2 : 0;
      ctx.beginPath();
      ctx.arc(ex + pupilOffset, eyeY, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Eye shine
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + pupilOffset - 1.5, eyeY - 1.5, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Eyelashes for female caricature
      if (appearance.gender === 'female') {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ex + (idx === 0 ? -9 : 9), eyeY - 5);
        ctx.lineTo(ex + (idx === 0 ? -14 : 14), eyeY - 9);
        ctx.stroke();
      }
    }
  });

  // Eyebrows
  ctx.strokeStyle = appearance.hairColor;
  ctx.lineWidth = 4.5;
  if (mood === 'smug') {
    // One raised corporate eyebrow
    ctx.beginPath();
    ctx.moveTo(-30, -24);
    ctx.quadraticCurveTo(-19, -29, -9, -24);
    ctx.moveTo(9, -27);
    ctx.quadraticCurveTo(19, -35, 30, -27);
    ctx.stroke();
  } else if (mood === 'nervous') {
    ctx.beginPath();
    ctx.moveTo(-30, -23);
    ctx.lineTo(-9, -29);
    ctx.moveTo(9, -29);
    ctx.lineTo(30, -23);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-30, -30);
    ctx.lineTo(-9, -34);
    ctx.moveTo(9, -34);
    ctx.lineTo(30, -30);
    ctx.stroke();
  }

  // Exaggerated cartoon nose
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.fillStyle = appearance.skinTone;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.quadraticCurveTo(10, 5, -2, 10);
  ctx.stroke();

  // Optional mustache
  if (appearance.mustache) {
    ctx.fillStyle = appearance.hairColor;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-12, 10, -25, 16, -24, 24);
    ctx.bezierCurveTo(-14, 23, -6, 20, 0, 19);
    ctx.bezierCurveTo(6, 20, 14, 23, 24, 24);
    ctx.bezierCurveTo(25, 16, 12, 10, 0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Mouth expression
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  if (mood === 'smug') {
    // Classic smug boss grin
    ctx.beginPath();
    ctx.moveTo(-16, 24);
    ctx.quadraticCurveTo(2, 34, 19, 20);
    ctx.stroke();
    // Little tooth glint
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-5, 27);
    ctx.lineTo(10, 26);
    ctx.lineTo(7, 31);
    ctx.lineTo(-3, 30);
    ctx.closePath();
    ctx.fill();
  } else if (mood === 'nervous') {
    // Wavy nervous grimace
    ctx.beginPath();
    ctx.moveTo(-16, 28);
    ctx.bezierCurveTo(-8, 22, 0, 34, 8, 24);
    ctx.quadraticCurveTo(13, 22, 17, 28);
    ctx.stroke();
  } else if (mood === 'shocked') {
    // Open comic "O" gasp
    ctx.fillStyle = '#7A1C28';
    ctx.beginPath();
    ctx.ellipse(0, 29, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Dizzy squiggle mouth
    ctx.beginPath();
    ctx.moveTo(-15, 28);
    ctx.quadraticCurveTo(-5, 22, 0, 28);
    ctx.quadraticCurveTo(5, 34, 15, 26);
    ctx.stroke();
  }

  // Glasses (skewed slightly when shocked/dizzy!)
  if (appearance.glasses) {
    ctx.save();
    if (mood === 'shocked' || mood === 'dizzy') {
      ctx.rotate(0.11);
    }
    ctx.strokeStyle = '#181B24';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 3.5;

    ctx.beginPath();
    ctx.roundRect(-36, -22, 30, 22, 6);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(6, -22, 30, 22, 6);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(6, -12);
    ctx.moveTo(-48, -14);
    ctx.lineTo(-36, -14);
    ctx.moveTo(36, -14);
    ctx.lineTo(48, -14);
    ctx.stroke();
    ctx.restore();
  }

  // Front Hair Layer
  ctx.fillStyle = appearance.hairColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;

  if (appearance.hairStyle === 'pompadour') {
    ctx.beginPath();
    ctx.moveTo(-47, -26);
    ctx.bezierCurveTo(-54, -78, 12, -96, 48, -60);
    ctx.bezierCurveTo(60, -48, 52, -24, 46, -26);
    ctx.bezierCurveTo(32, -46, -18, -42, -47, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (appearance.hairStyle === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-46, -24);
    ctx.lineTo(-52, -52);
    ctx.lineTo(-30, -46);
    ctx.lineTo(-24, -76);
    ctx.lineTo(-4, -56);
    ctx.lineTo(12, -80);
    ctx.lineTo(26, -54);
    ctx.lineTo(48, -66);
    ctx.lineTo(46, -24);
    ctx.bezierCurveTo(22, -44, -22, -44, -46, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (appearance.hairStyle === 'bob') {
    ctx.beginPath();
    ctx.moveTo(-48, -22);
    ctx.bezierCurveTo(-50, -74, 50, -74, 48, -22);
    ctx.bezierCurveTo(30, -42, 4, -36, -14, -30);
    ctx.bezierCurveTo(-28, -26, -38, -24, -48, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (appearance.hairStyle === 'ponytail') {
    ctx.beginPath();
    ctx.moveTo(-46, -22);
    ctx.bezierCurveTo(-48, -74, 48, -74, 46, -22);
    ctx.bezierCurveTo(20, -42, -14, -42, -46, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (appearance.hairStyle === 'undercut') {
    ctx.beginPath();
    ctx.moveTo(-45, -24);
    ctx.bezierCurveTo(-46, -72, 24, -84, 48, -50);
    ctx.bezierCurveTo(52, -40, 48, -26, 45, -24);
    ctx.bezierCurveTo(20, -48, -10, -42, -45, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // wavy
    ctx.beginPath();
    ctx.moveTo(-48, -20);
    ctx.bezierCurveTo(-52, -72, 52, -72, 48, -20);
    ctx.bezierCurveTo(28, -44, 0, -28, -18, -40);
    ctx.bezierCurveTo(-32, -48, -42, -30, -48, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cartoon sweat drops (nervous) or slapstick stars (dizzy)
  if (mood === 'nervous') {
    ctx.fillStyle = '#5EEAD4';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(42, -46);
    ctx.quadraticCurveTo(52, -30, 42, -26);
    ctx.quadraticCurveTo(32, -30, 42, -46);
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'dizzy') {
    ctx.fillStyle = '#FFB020';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    [
      { x: -38, y: -66 },
      { x: 0, y: -78 },
      { x: 38, y: -66 },
    ].forEach(({ x, y }) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 8 : 3.5;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  ctx.restore();
}
