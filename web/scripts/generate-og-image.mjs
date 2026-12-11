// Renders public/og-image.jpg (1200x630) from the real portrait and your name/title.
// Usage: node scripts/generate-og-image.mjs   (needs Playwright: npm i -D playwright)
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const photo = readFileSync('public/images/profile.webp').toString('base64');
const html = `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;font-family:Inter,Segoe UI,Arial,sans-serif;color:#eef0ff;
background:radial-gradient(circle at 15% 10%,#2b2f77 0,transparent 55%),radial-gradient(circle at 90% 90%,#0e5c6e 0,transparent 50%),#07080d;
display:flex;align-items:center;padding:0 80px;gap:56px}
.t{flex:1}.k{font:500 22px monospace;color:#67e8f9;letter-spacing:.14em;text-transform:uppercase}
h1{font-size:76px;line-height:1.05;margin:18px 0 14px;letter-spacing:-.03em}
h2{font-size:34px;font-weight:600;color:#c7caf5}
.s{margin-top:34px;font-size:24px;color:#9aa0d0;line-height:1.5}
.p{width:380px;height:475px;border-radius:36px;overflow:hidden;border:2px solid rgba(255,255,255,.18);box-shadow:0 40px 90px -30px rgba(99,102,241,.7)}
.p img{width:100%;height:100%;object-fit:cover}</style>
<div class="t"><div class="k">// portfolio</div><h1>Mohammed<br>Abdelaleem</h1><h2>Junior Full-Stack Developer</h2>
<div class="s">ASP.NET Core · Entity Framework Core · SQL Server<br>React · TypeScript</div></div>
<div class="p"><img src="data:image/webp;base64,${photo}"></div>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
writeFileSync('public/og-image.jpg', await page.screenshot({ type: 'jpeg', quality: 86 }));
await browser.close();
