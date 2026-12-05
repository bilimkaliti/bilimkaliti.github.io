// Sayt nazoratchisi: har kuni jonli saytni kompyuter va telefonda ochib tekshiradi.
// Xato topilsa — dastur xato bilan tugaydi va GitHub'da «issue» ochiladi (sizga xat keladi).
// Ishga tushirish: node .github/nazorat/tekshir.mjs  (natija: nazorat-hisobot.md)
import { chromium, devices } from 'playwright';
import { writeFileSync } from 'node:fs';

const SITE = process.env.SITE_URL || 'https://bilimkaliti.github.io/';
const API = process.env.API_URL || 'https://bilim-kaliti.onrender.com';
const PAGES = ['', '#/oyinlar', '#/ai', '#/kutubxona', '#/vositalar', '#/uy',
  '#/vosita/taymer', '#/vosita/tanlash', '#/vosita/doska', '#/vosita/pifagor', '#/vosita/labirint'];
const GAMES = ['toplam.html?g=minora', 'toplam.html?g=xazina', 'toplam.html?g=raketa', 'toplam.html?g=mozaika',
  'toplam.html?g=bomba', 'toplam.html?g=tez', 'toplam.html?g=nishon', 'toplam.html?g=mental', 'toplam.html?g=juft',
  'toplam.html?g=zanjir', 'bilim.html?g=togri', 'bilim.html?g=jlash', 'bilim.html?g=tartib', 'bilim.html?g=guruh',
  'bilim.html?g=timsoh', 'bilim.html?g=million', 'bilim.html?g=harf', 'sirli-xonalar.html', 'eshik-kodi.html', 'shakllar.html',
  // boshqa fan toʻplami bilan (kanal postlaridagi havola turi)
  'toplam.html?g=xazina&set=k-ona5-turkum', 'toplam.html?g=minora&sinf=5&t=45'];
const DATA = ['games/sets.json', 'games/grades.json', 'games/baza/matematika.json', 'games/baza/ona-tili.json',
  'games/baza/ingliz.json', 'games/baza/rus-tili.json', 'manifest.webmanifest'];

const problems = [];
const ok = [];
const bad = (where, what) => problems.push(`**${where}** — ${what}`);
// Tashqi xizmatlar (shriftlar, statistika, Telegram) xatolari saytning xatosi emas
const noise = t => /fonts\.g|onrender\.com|telegram\.org|googletagmanager|ERR_(FAILED|ABORTED|CONNECTION|NAME_NOT_RESOLVED)/.test(t);

async function openPage(browser, url, opts) {
  const ctx = await browser.newContext(opts);
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('JS xato: ' + e.message.slice(0, 160)));
  // «Failed to load resource» konsol xabarlari pastdagi response/requestfailed orqali manzili bilan tekshiriladi
  p.on('console', m => { if (m.type() === 'error' && !noise(m.text()) && !/^Failed to load resource/.test(m.text())) errs.push('konsol: ' + m.text().slice(0, 160)); });
  p.on('requestfailed', r => { if (r.url().startsWith(SITE)) errs.push('yuklanmadi: ' + r.url()); });
  p.on('response', r => { if (r.status() >= 400 && !noise(r.url())) errs.push(`${r.status()} ${r.url()}`); });
  try { await p.goto(url, { waitUntil: 'load', timeout: 45000 }); } catch (e) { errs.push('ochilmadi: ' + e.message.split('\n')[0]); }
  await p.waitForTimeout(2000);
  return { ctx, p, errs };
}

async function checkData() {
  for (const f of DATA) {
    try {
      const r = await fetch(SITE + f + '?n=' + Date.now());
      if (!r.ok) { bad(f, `HTTP ${r.status}`); continue; }
      JSON.parse(await r.text());
      ok.push(f);
    } catch (e) { bad(f, 'JSON buzilgan: ' + e.message.slice(0, 120)); }
  }
}

async function checkBot() {
  const hourTash = (new Date().getUTCHours() + 5) % 24;
  for (const [path, name] of [['/api/daily', 'Kun jumbogʻi'], ['/api/dars', 'Ertangi dars posti']]) {
    let j = null;
    for (let i = 0; i < 3 && !j; i++) {   // Render uxlab qolgan boʻlsa, uygʻonishiga vaqt beramiz
      try { const r = await fetch(API + path, { signal: AbortSignal.timeout(150000) }); if (r.ok) j = await r.json(); }
      catch (e) { await new Promise(s => setTimeout(s, 20000)); }
    }
    if (!j || !j.ok) { bad('Bot ' + path, 'javob bermadi (Render ishlamayapti yoki uxlab qolgan)'); continue; }
    if (path === '/api/daily' && hourTash >= 10 && j.today && !j.posted) bad(name, 'bugun kanalga chiqmadi: ' + (j.err || 'sababi nomaʼlum'));
    else if (j.err) bad(name, 'oxirgi urinishda xato: ' + j.err);
    else ok.push(name);
  }
}

async function main() {
  await checkData();
  await checkBot();
  const browser = await chromium.launch();
  for (const [label, opts] of [['Kompyuter', { viewport: { width: 1366, height: 768 } }], ['Telefon', devices['iPhone 13']]]) {
    for (const pg of PAGES) {
      const { ctx, errs } = await openPage(browser, SITE + pg, opts);
      if (errs.length) bad(`${label}: sahifa «${pg || 'bosh sahifa'}»`, errs.slice(0, 3).join('; '));
      else ok.push(`${label}: ${pg || 'bosh sahifa'}`);
      await ctx.close();
    }
    for (const g of GAMES) {
      const { ctx, p, errs } = await openPage(browser, SITE + 'games/' + g, opts);
      const r = await p.evaluate(() => {
        const s = document.getElementById('startBtn') || document.getElementById('playBtn');   // «Shakllar» — oʻyin emas, vosita: tugmasi «Yigʻish»
        if (!s || !s.offsetParent) return { start: false };
        s.scrollIntoView({ block: 'center' });
        const q = s.getBoundingClientRect();
        const covered = [[q.left + 8, q.top + q.height / 2], [q.left + q.width / 2, q.top + q.height / 2], [q.right - 8, q.top + q.height / 2]]
          .map(([x, y]) => document.elementFromPoint(x, y)).filter(e => e && !s.contains(e)).map(e => e.id || e.className || e.tagName);
        return { start: true, covered: [...new Set(covered)] };
      }).catch(() => ({ start: false }));
      if (!r.start) errs.push('«Oʻyinni boshlash» tugmasi topilmadi');
      else {
        if (r.covered.length) errs.push('«Oʻyinni boshlash» tugmasini boshqa element yopib qoʻygan: ' + r.covered.join(', '));
        try { await p.click('#startBtn, #playBtn', { timeout: 5000, force: true }); await p.waitForTimeout(2000); }
        catch (e) { errs.push('oʻyin boshlanmadi: ' + e.message.split('\n')[0]); }
      }
      if (errs.length) bad(`${label}: oʻyin ${g}`, errs.slice(0, 3).join('; '));
      else ok.push(`${label}: ${g}`);
      await ctx.close();
    }
  }
  await browser.close();

  const date = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
  const md = problems.length
    ? `## ❌ Saytda ${problems.length} ta muammo topildi (${date}, Toshkent)\n\n` + problems.map(x => '- ' + x).join('\n') +
      `\n\n✅ ${ok.length} ta tekshiruv muvaffaqiyatli oʻtdi.\n\n` +
      `Tuzatish uchun: Claude'ga shu issue havolasini yuboring va «tuzat» deb yozing.`
    : `## ✅ Hammasi joyida (${date}, Toshkent)\n\n${ok.length} ta tekshiruv oʻtdi: sahifalar, ${GAMES.length} ta oʻyin (kompyuter va telefon), maʼlumot fayllari va bot.`;
  writeFileSync('nazorat-hisobot.md', md);
  console.log(md);
  process.exit(problems.length ? 1 : 0);
}

main().catch(e => { console.error(e); writeFileSync('nazorat-hisobot.md', '## ❌ Nazorat skripti ishlamadi\n\n```\n' + e.stack + '\n```'); process.exit(1); });
