export type Ctx = CanvasRenderingContext2D;

/** Rettangolo arrotondato riempito (con ripiego per browser senza roundRect). */
export function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, c: string) {
  ctx.fillStyle = c;
  ctx.beginPath();
  r = Math.min(r, w / 2, h / 2);
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else {
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  ctx.fill();
}
export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, c: string) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
export function circle(ctx: Ctx, x: number, y: number, r: number, c: string) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
export function glow(ctx: Ctx, x: number, y: number, r: number, c: string) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
export function text(ctx: Ctx, s: string, x: number, y: number, c: string, size: number, align: CanvasTextAlign = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px Fredoka, "SF Pro Rounded", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(s, x + size * 0.08, y + size * 0.1);
  ctx.fillStyle = c; ctx.fillText(s, x, y);
}
