export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export function shuffle<T>(a: T[]): T[] { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
export const todayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const daysBetween = (a: string, b: string) => Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 864e5);
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const fmtDate = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export async function downloadFile(name: string, content: string, type = 'application/json') {
  // Inside a hosted Claude artifact, plain downloads are blocked: use its downloads capability when present.
  const host = (window as unknown as { claude?: { use?: (n: string) => Promise<{ save: (f: { filename: string; data: unknown }) => Promise<unknown> } | null> } }).claude;
  if (host?.use) {
    try { const d = await host.use('downloads'); if (d) { try { await d.save({ filename: name, data: content }); } catch { await d.save({ filename: name, data: new Blob([content], { type }) }); } return; } } catch { /* fall back */ }
  }
  const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function readFileText(f: File): Promise<string> { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsText(f); }); }
export function readFileDataUrl(f: File, maxW = 900): Promise<string> {
  // Downscale images so they stay small in the database.
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, maxW / img.width); const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => res(String(r.result));
      img.src = String(r.result);
    };
    r.readAsDataURL(f);
  });
}
export function toCsv(rows: (string | number)[][]) { return rows.map(r => r.map(c => { const s = String(c ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n'); }
