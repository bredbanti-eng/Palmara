// Approximate palm-line paths from MediaPipe hand landmarks (normalised
// 0-1 coords). These are placed where the four main lines usually sit on a
// hand of this shape — not detected creases — and the UI says so.
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

export function palmLinePaths(lm, w, h) {
  if (!lm || lm.length < 21) return null;
  const P = (i) => ({ x: lm[i].x * w, y: lm[i].y * h });
  const W = P(0), T1 = P(1), T2 = P(2), I = P(5), M = P(9), R = P(13), K = P(17);
  const q = (a, c, b) => `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${c.x.toFixed(1)},${c.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
  const heartStart = lerp(K, W, 0.2);
  const heartEnd = lerp(lerp(I, M, 0.35), W, 0.1);
  const heart = q(heartStart, lerp(R, W, 0.28), heartEnd);
  const headStart = lerp(lerp(I, T2, 0.45), W, 0.08);
  const head = q(headStart, lerp(lerp(M, R, 0.5), W, 0.42), lerp(K, W, 0.5));
  const lifeEnd = lerp(W, T1, 0.32);
  const life = q(headStart, lerp(lerp(lerp(T2, W, 0.5), M, 0.3), T1, -0.15), lifeEnd);
  const fateStart = lerp(lerp(W, T1, 0.12), M, 0.1);
  const fate = q(fateStart, lerp(lerp(fateStart, M, 0.5), R, 0.08), lerp(M, W, 0.3));
  const label = (a) => ({ x: a.x, y: a.y });
  return {
    heart: { d: heart, at: label(lerp(heartStart, heartEnd, 0.5)) },
    head: { d: head, at: label(lerp(K, W, 0.5)) },
    life: { d: life, at: label(lifeEnd) },
    fate: { d: fate, at: label(lerp(M, W, 0.3)) },
  };
}
