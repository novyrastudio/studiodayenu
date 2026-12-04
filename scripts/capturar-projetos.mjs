// Gera capturas reais da primeira dobra dos projetos do portfólio.
// Uso:  npm i -D playwright && npx playwright install chromium
//       node scripts/capturar-projetos.mjs
// Depois, em assets/config.js, troque  "capturas": false  por  "capturas": true
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const projetos = [
  ["fornalha-147", "https://novyrastudio.github.io/deliveryhamburgueria/"],
  ["automotive-luxe", "https://novyrastudio.github.io/oficinamec-nica/"],
  ["essencia-estetica", "https://novyrastudio.github.io/clinicadeest-tica/"],
  ["energia-solar", "https://energiasolar-kopk.vercel.app/"],
  ["vertice-advocacia", "https://novyrastudio.github.io/verticeadvocacia/"],
];
mkdirSync("assets/projetos", { recursive: true });
const browser = await chromium.launch();
for (const [slug, url] of projetos) {
  for (const [kind, vp, mobile] of [["desktop", { width: 1440, height: 900 }, false], ["phone", { width: 390, height: 844 }, true]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `assets/projetos/${slug}-${kind}.jpg`, type: "jpeg", quality: 88 });
    console.log("ok", slug, kind);
    await ctx.close();
  }
}
await browser.close();
