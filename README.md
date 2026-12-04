# Bilim Kaliti — sinf uchun taʼlimiy oʻyinlar

Oʻqituvchilar uchun bepul sayt: elektron doskada guruhlar bellashadigan oʻyinlar, AI yordamchi, kutubxona, sinf vositalari va chop etiladigan ish varaqlari (Materiallar).
Sayt: https://bilimkaliti.github.io

## Fayllar
- `index.html` — bosh sahifa (barcha boʻlimlar shu faylda)
- `games/` — oʻyinlar: `toplam.html`, `bilim.html`, `sirli-xonalar.html`, `eshik-kodi.html`
- `games/shakllar.html` — «Shakllar»: jismlar yoyilmasi (buklanish animatsiyasi) va kublardan qurish; 3D uchun `vendor/three.min.js` (three.js r149, MIT)
- `games/baza/` — fanlar boʻyicha tayyor savollar
- `materiallar2.js`, `materiallar3.js`, `materiallar4.js` — «Materiallar» boʻlimidagi qoʻshimcha varaqlar (mantiq, sudoku, shifr, oʻqish matnlari, diplom, til soʻzlari va boshqalar)
- `mcheck.py` — AI tuzgan matematik savollarni dastur bilan tekshirish
- `fonts/` — husnixat uchun yozma shrift (Playwrite CZ, OFL)
- `fx.css`, `fx.js` — animatsiya va Robo-doʻst
- `sw.js`, `manifest.webmanifest` — ilova (PWA) rejimi
- `app.py` — Telegram bot va sayt API (Render’da ishlaydi)
- `src_baza/` — savollar bazasini yaratuvchi skriptlar

## Render’da ishga tushirish
- Build Command: `pip install -r requirements.txt`
- Start Command: `python app.py`
- Environment Variables: `BOT_TOKEN` (majburiy), `ADMIN_ID`, `GEMINI_API_KEY`, `LIBRARY_CHAT_ID`

Tokenni hech qachon fayllarga yoki GitHub’ga yozmang.
