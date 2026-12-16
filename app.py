"""Bilim Kaliti — sinf o'yinlari uchun Telegram bot.

Bot o'yinlarni Telegram ichida (Mini App) ochadi va o'yin boshlanganda
javob kodlarini o'qituvchiga yuboradi.
"""
import ast
import base64
import asyncio
import datetime
import hashlib
import hmac
import json
import logging
import operator
import os
import random
import re
import secrets
import time
from html import escape as h_esc
from pathlib import Path
from urllib.parse import parse_qsl

import aiohttp
from aiohttp import web

import mcheck
from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, CommandStart
from aiogram.types import (
    BotCommand,
    MenuButtonWebApp,
    BufferedInputFile,
    CallbackQuery,
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    InputMediaPhoto,
    KeyboardButton,
    Message,
    ReplyKeyboardMarkup,
    WebAppInfo,
)
from aiogram.webhook.aiohttp_server import SimpleRequestHandler, setup_application

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("bilim-kaliti")

TOKEN = os.environ["BOT_TOKEN"].strip()
# Render bu manzilni o'zi beradi. Boshqa joyda ishga tushirilsa, BASE_URL qo'yiladi.
BASE_URL = (os.environ.get("BASE_URL") or os.environ.get("RENDER_EXTERNAL_URL") or "").rstrip("/")
PORT = int(os.environ.get("PORT", "10000"))
WEBHOOK_PATH = "/webhook/" + hashlib.sha256(TOKEN.encode()).hexdigest()[:32]
GAMES_DIR = Path(__file__).parent / "games"

# (fayl, ?g= parametri, tugma nomi, qisqa tavsif)
GAMES = [
    ("sirli-xonalar", "", "🗝️ Sirli xonalar", "qulflangan xonalardan chiqish"),
    ("eshik-kodi", "", "🏰 Eshik kodi", "5 ta eshikli qasr"),
    ("toplam", "minora", "🏗️ Minora qurish", "toʻgʻri javob — yangi qavat"),
    ("toplam", "xazina", "🗺️ Xazina xaritasi", "tanga yigʻ, qaroqchilardan ehtiyot boʻl"),
    ("toplam", "raketa", "🚀 Raketa poygasi", "tez javob bersang, raketa tezlashadi"),
    ("toplam", "mozaika", "🧩 Rasm ochish", "yashirin rasmni top"),
    ("toplam", "bomba", "💣 Bomba", "toʻgʻri simni kes"),
    ("toplam", "tez", "⚡ Kim tezroq", "dars boshidagi isinish"),
    ("toplam", "nishon", "🎯 Nishon", "har guruhning oʻz nishoni"),
    ("toplam", "mental", "🧮 Mental arifmetika", "ongda hisoblash"),
    ("toplam", "juft", "🃏 Juftini top", "xotira va diqqat"),
    ("toplam", "zanjir", "🔢 Son zanjiri", "ketma-ket amallar"),
    ("bilim", "togri", "✅ Toʻgʻri yoki notoʻgʻri", "istalgan fan uchun"),
    ("bilim", "jlash", "🔗 Juftlash", "soʻz ↔ tarjima, sana ↔ voqea"),
    ("bilim", "tartib", "📅 Tartibga sol", "gap va voqealarni tartibla"),
    ("bilim", "guruh", "🗂️ Guruhlarga ajrat", "soʻzlarni savatlarga joyla"),
    ("toplam", "katak", "🎲 Kataklar va kuchlar", "katakni tanla — ball yoki bomba"),
    ("bilim", "million", "💰 Million", "savollar tobora ogʻirlashadi"),
    ("bilim", "harf", "🔤 Anagram", "aralash harflardan soʻz top"),
]

# Sinflar va mavzular (build vaqtida games/grades.json ga yoziladi)
GRADES: dict[str, list[dict]] = json.loads((GAMES_DIR / "grades.json").read_text(encoding="utf-8"))
TOPIC_NAMES = {t["i"]: t["n"] for lst in GRADES.values() for t in lst}
GRADE_GAMES = [g for g in GAMES if g[0] == "toplam"]
ADMIN_ID = int(os.environ.get("ADMIN_ID", "0") or 0)

BTN_CLASSES = "📚 Sinflar"
BTN_GAMES = "🎮 Barcha oʻyinlar"
BTN_GAMES_OLD = "🎮 Oʻyinlar"
BTN_KEY = "🔑 Javoblar"
BTN_HELP = "ℹ️ Yordam"
BTN_FEEDBACK = "💬 Savol va takliflar"
BTN_HOME = "🏠 Bosh menyu"
BTN_BACK = "⬅️ Sinflar"
BTN_OTHER = "🔜 Boshqa fanlar"
MATH = "🧮 Matematika"
BTN_AI = "✨ AI bilan savollar"
BTN_OWN = "✍️ Oʻz savollarim"
BTN_SETS = "📦 Toʻplamlarim"
BTN_LIB = "📚 Kutubxona"
BTN_MAT = "🖨 Ish varaqlari"
BTN_Q = "➕ Savollarim"
MENU_TEXTS = {BTN_CLASSES, BTN_GAMES, BTN_GAMES_OLD, BTN_KEY, BTN_HELP, BTN_FEEDBACK, BTN_HOME, BTN_BACK, BTN_OTHER,
              BTN_AI, BTN_OWN, BTN_SETS, BTN_LIB, BTN_MAT, BTN_Q}
# Saytdagi «Materiallar» boʻlimi: (guruh, [(yoʻl, tugma nomi), ...]). Yoʻl — saytdagi sahifa (?r=...)
MAT_GROUPS = [
    ("🧮 Matematika", [("material/misollar", "📝 Misollar"), ("material/tezkor", "⚡ Tezkor hisob"),
        ("material/karra", "🔢 Karra jadvali"), ("material/butun", "➖ Butun sonlar"), ("material/krossmat", "🧮 Matematik krossvord"),
        ("material/summa", "🔢 Summa qutilari"), ("material/yolak", "🧭 Misol yoʻlagi"),
        ("material/diktant", "🎧 Matematik diktant"), ("material/rang", "🎨 Rang-misol"), ("material/rangkontur", "🖍 Rang-misol (rasm)"), ("material/sanash", "🔢 Sanab koʻr"),
        ("material/soat", "🕒 Soat va vaqt"), ("vosita/labirint/chop", "🌀 Labirint"), ("material/mental", "🧮 Mental arifmetika")]),
    ("🧩 Mantiq va diqqat", [("material/qochish", "🔐 Qochish xonasi"), ("material/mantiq", "🧩 Mantiqiy jadval"),
        ("material/qator", "🔗 Mantiqiy qator"), ("material/ortiqcha", "🧩 Ortiqchasini top"), ("material/sudoku", "🔢 Sudoku"),
        ("material/shifr", "🕵️ Shifr"), ("material/farq", "🔍 Farqni top"), ("material/nuqta", "✏️ Nuqtalarni birlashtir"),
        ("material/yashirin", "🕵️ Yashirin buyumlar")]),
    ("📖 Til va fanlar", [("material/fanlar", "🌍 Fanlar boʻyicha varaq"), ("material/husnixat", "✍️ Husnixat"),
        ("material/qidiruv", "🔎 Soʻz qidirish"), ("material/sozkross", "✏️ Rasmli krossvord"), ("material/bogin", "🔤 Boʻgʻinlar"),
        ("material/matn", "📖 Oʻqish matni"), ("material/kartochka", "🎴 Topishmoq va maqol"), ("material/rasmkarta", "🃏 Rasmli kartochkalar"),
        ("material/ingliz", "🇬🇧 Ingliz tili soʻzlari"), ("material/rus", "🇷🇺 Rus tili soʻzlari")]),
    ("🏅 Oʻqituvchi uchun", [("material/boyash", "🖍️ Rasmdan boʻyash"), ("material/diplom", "🏆 Diplom va minnatdorchilik"), ("material/ragbat", "🏅 Ragʻbat vositalari"),
        ("material/hisobot", "📒 Mening hisobotim"), ("material/galereya", "📚 Tayyor varaqlar galereyasi")]),
]
SITE_URL = os.environ.get("SITE_URL", "https://bilimkaliti.github.io/").rstrip("/") + "/"
LIB_CHAT = int(os.environ.get("LIBRARY_CHAT_ID", "0") or 0)
MATH_FANS = {"matematika", "algebra", "geometriya", "boshlangʻich taʼlim", ""}

GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
AI_DAILY = int(os.environ.get("AI_DAILY", "20") or 20)   # bir o'qituvchiga kuniga nechta AI so'rov
MAX_SETS = 30
MAX_ITEMS = 60
SETS_FILE = "bilim-kaliti-toplamlar.json"

bot = Bot(TOKEN)
dp = Dispatcher()

# Har bir o'qituvchining hozirgi o'yindagi javoblari (server qayta ishga tushsa, tozalanadi).
KEYS: dict[int, tuple[str, float]] = {}
WAIT_FEEDBACK: set[int] = set()
WAIT_AI: set[int] = set()
WAIT_OWN: set[int] = set()
AI_USES: dict[tuple[int, str], tuple[str, int]] = {}
SETS_CACHE: dict[int, list[dict]] = {}
SET_LOCKS: dict[int, asyncio.Lock] = {}


def clear_wait(uid: int) -> None:
    for s in (WAIT_FEEDBACK, WAIT_AI, WAIT_OWN):
        s.discard(uid)


def kb(rows: list[list[str]]) -> ReplyKeyboardMarkup:
    return ReplyKeyboardMarkup(keyboard=[[KeyboardButton(text=t) for t in r] for r in rows], resize_keyboard=True)


def menu_kb() -> ReplyKeyboardMarkup:
    # Faqat asosiylari: qolganlari «➕ Savollarim» va «ℹ️ Yordam» ichida (eski tugmalar ham ishlayveradi)
    return kb([[BTN_CLASSES, BTN_MAT], [BTN_GAMES_OLD, BTN_KEY], [BTN_Q, BTN_HELP]])


def classes_kb() -> ReplyKeyboardMarkup:
    return kb([["7-sinf", "6-sinf"], ["5-sinf", "4-sinf"], ["3-sinf", "2-sinf"], ["1-sinf"], [BTN_HOME]])


def subjects_kb(g: str) -> ReplyKeyboardMarkup:
    return kb([[f"{MATH} {g}"], [BTN_OTHER], [BTN_BACK, BTN_HOME]])


def game_version(slug: str) -> str:
    """Fayl o'zgarganda yangi raqam beradi: Telegram eski nusxani ko'rsatmaydi."""
    try:
        return str(int((GAMES_DIR / f"{slug}.html").stat().st_mtime))
    except OSError:
        return "0"


def game_url(slug: str, g: str, extra: str = "") -> str:
    url = f"{BASE_URL}/games/{slug}.html?v={game_version(slug)}"
    return url + (f"&g={g}" if g else "") + extra


def games_kb() -> InlineKeyboardMarkup:
    buttons = [InlineKeyboardButton(text=title, web_app=WebAppInfo(url=game_url(slug, g))) for slug, g, title, _ in GAMES]
    return InlineKeyboardMarkup(inline_keyboard=[buttons[i:i + 2] for i in range(0, len(buttons), 2)])


def games_text() -> str:
    lines = ["Oʻyinni tanlang. U Telegram ichida ochiladi:\n"]
    lines += [f"{title} — {desc}" for _, _, title, desc in GAMES]
    lines.append("\nOʻyin boshlanganda javob kodlari shu chatga keladi.")
    return "\n".join(lines)


def topics_kb(g: str) -> InlineKeyboardMarkup:
    rows = [[InlineKeyboardButton(text="🎲 Barcha mavzular aralash", callback_data=f"tp:{g}:all")]]
    rows += [[InlineKeyboardButton(text=t["n"], callback_data=f"tp:{g}:{t['i']}")] for t in GRADES.get(g, [])]
    return InlineKeyboardMarkup(inline_keyboard=rows)


def topic_games_kb(g: str, t: str) -> InlineKeyboardMarkup:
    extra = f"&sinf={g}&t={t}"
    buttons = [InlineKeyboardButton(text=title, web_app=WebAppInfo(url=game_url(slug, gk, extra))) for slug, gk, title, _ in GRADE_GAMES]
    rows = [buttons[i:i + 2] for i in range(0, len(buttons), 2)]
    rows.append([InlineKeyboardButton(text="⬅️ Mavzular", callback_data=f"sb:{g}")])
    return InlineKeyboardMarkup(inline_keyboard=rows)


BILIM_GAMES = {"tf": [("togri", "✅ Toʻgʻri yoki notoʻgʻri")], "pair": [("jlash", "🔗 Juftlash")],
               "order": [("tartib", "📅 Tartibga sol")], "group": [("guruh", "🗂️ Guruhlarga ajrat")],
               "mc": [("togri", "✅ Toʻgʻri yoki notoʻgʻri"), ("jlash", "🔗 Juftlash")]}


def set_games_kb(sid: str, mc: bool = False, kind: str = "") -> InlineKeyboardMarkup:
    extra = f"&set={sid}"
    buttons = [] if kind in ("tf", "order", "group") else [
        InlineKeyboardButton(text=title, web_app=WebAppInfo(url=game_url(slug, gk, extra)))
        for slug, gk, title, _ in GRADE_GAMES if gk not in ("zanjir", "mental") and not ((mc or kind == "pair") and gk == "bomba")]
    buttons += [InlineKeyboardButton(text=title, web_app=WebAppInfo(url=game_url("bilim", gk, extra)))
                for gk, title in BILIM_GAMES.get(kind or ("mc" if mc else ""), [])]
    rows = [buttons[i:i + 2] for i in range(0, len(buttons), 2)]
    rows.append([InlineKeyboardButton(text="🗑 Oʻchirish", callback_data=f"sd:{sid}"),
                 InlineKeyboardButton(text="📦 Toʻplamlarim", callback_data="sl")])
    return InlineKeyboardMarkup(inline_keyboard=rows)


HELP_TEXT = (
    "Qanday foydalaniladi:\n\n"
    "1. Kompyuterda Telegram Desktop’da shu botni oching va elektron doskaga ulang.\n"
    "2. «📚 Sinflar» → sinf → «🧮 Matematika» → mavzu → oʻyin. Yoki «🎮 Oʻyinlar» dan istalganini oching.\n"
    "3. Sozlamalarni tanlab, oʻyinni boshlang — oyna oʻzi toʻliq ekranga oʻtadi.\n"
    "4. Javob kodlari shu chatga keladi. Oʻyin davomida «🔑 Javoblar» ni bosing.\n\n"
    "«🖨 Ish varaqlari» — chop etishga tayyor varaqlar: tanlang, sozlang, «Chop etish / PDF».\n"
    "«➕ Savollarim» — AI bilan yoki oʻzingiz savol tuzish, saqlangan toʻplamlar va kutubxona.\n"
    "Oʻyin tugagach, natija va qaysi mavzuni takrorlash kerakligi shu chatga keladi."
)


@dp.message(CommandStart())
async def start(message: Message) -> None:
    clear_wait(message.from_user.id)
    arg = (message.text or "").split(maxsplit=1)[1:] or [""]
    if arg[0].startswith("login_"):
        code = arg[0][6:]
        rec = LOGIN_CODES.get(code)
        if rec and time.time() - rec["t"] < LOGIN_TTL:
            u = message.from_user
            rec["uid"], rec["name"] = u.id, (u.full_name or u.username or "Oʻqituvchi")[:40]
            await message.answer("✅ Saytga kirdingiz! Endi brauzerga qayting — sahifa oʻzi yangilanadi.",
                                 reply_markup=menu_kb())
        else:
            await message.answer("⚠️ Kirish havolasi eskirgan. Saytda «Kirish» tugmasini qaytadan bosing.",
                                 reply_markup=menu_kb())
        return
    await message.answer(
        "Assalomu alaykum! Men «Bilim Kaliti» botiman 🔑\n"
        "Darsda guruhlar bilan oʻynaladigan oʻyinlarni ochib beraman.\n\n"
        "Boshlash uchun «📚 Sinflar» tugmasini bosing.\n\n"
        f"🌐 Sayt (kompyuter va doska uchun): {SITE_URL}\n"
        "🖨 «Ish varaqlari» — 38 xil chop etiladigan varaq: misollar, sudoku, husnixat, krossvord, diplom va boshqalar.\n"
        "📢 Yangiliklar: @bilimkaliti_uz",
        reply_markup=menu_kb(),
    )


@dp.message(F.text == BTN_HOME)
async def home(message: Message) -> None:
    clear_wait(message.from_user.id)
    await message.answer("Bosh menyu", reply_markup=menu_kb())


@dp.message(F.text.in_({BTN_CLASSES, BTN_BACK}))
async def show_classes(message: Message) -> None:
    clear_wait(message.from_user.id)
    await message.answer("Sinfni tanlang:", reply_markup=classes_kb())


@dp.message(F.text.regexp(r"^([1-7])-sinf$").as_("m"))
async def show_subjects(message: Message, m) -> None:
    g = m.group(1)
    await message.answer(f"{g}-sinf. Fanni tanlang:", reply_markup=subjects_kb(g))


@dp.message(F.text.regexp(r"^🧮 Matematika ([1-7])$").as_("m"))
async def show_topics(message: Message, m) -> None:
    g = m.group(1)
    await message.answer(f"🧮 Matematika, {g}-sinf\nMavzuni tanlang:", reply_markup=topics_kb(g))


@dp.message(F.text == BTN_OTHER)
async def other_subjects(message: Message) -> None:
    kbd = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="📖 Ona tili", url=SITE_URL + "#/fan/Ona%20tili%20va%20adabiyot"),
                                                 InlineKeyboardButton(text="🇬🇧 Ingliz tili", url=SITE_URL + "#/fan/Ingliz%20tili")],
                                                [InlineKeyboardButton(text="🇷🇺 Rus tili", url=SITE_URL + "#/fan/Rus%20tili"),
                                                 InlineKeyboardButton(text="🌐 Hamma fanlar", url=SITE_URL + "#/kutubxona")]])
    await message.answer("Botda hozircha 🧮 Matematika bor. Ona tili, 🇬🇧 Ingliz tili va 🇷🇺 Rus tili boʻyicha tayyor savollar bazasi saytda — mavzuni tanlab, oʻyinni shu yerning oʻzida boshlaysiz. Boshqa fanlar ketma-ket qoʻshilmoqda.", reply_markup=kbd)


@dp.callback_query(F.data.startswith("tp:"))
async def pick_topic(call: CallbackQuery) -> None:
    _, g, t = call.data.split(":")
    name = "🎲 Barcha mavzular aralash" if t == "all" else TOPIC_NAMES.get(int(t), "Mavzu")
    await call.message.edit_text(f"🧮 Matematika, {g}-sinf\n📘 {name}\n\nOʻyinni tanlang:", reply_markup=topic_games_kb(g, t))
    await call.answer()


@dp.callback_query(F.data.startswith("sb:"))
async def back_to_topics(call: CallbackQuery) -> None:
    g = call.data.split(":")[1]
    await call.message.edit_text(f"🧮 Matematika, {g}-sinf\nMavzuni tanlang:", reply_markup=topics_kb(g))
    await call.answer()


@dp.message(F.text.in_({BTN_GAMES, BTN_GAMES_OLD}))
@dp.message(Command("oyinlar"))
async def show_games(message: Message) -> None:
    await message.answer(games_text(), reply_markup=games_kb())


@dp.message(F.text == BTN_KEY)
@dp.message(Command("kalit"))
async def show_key(message: Message) -> None:
    item = KEYS.get(message.from_user.id)
    if not item:
        await message.answer("Hozircha javoblar yoʻq. Avval oʻyinni boshlang.")
        return
    await message.answer(item[0])


@dp.message(F.text == BTN_HELP)
@dp.message(Command("yordam"))
async def show_help(message: Message) -> None:
    clear_wait(message.from_user.id)
    kbd = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="💬 Savol yoki taklif yozish", callback_data="q:fb")],
                                                [InlineKeyboardButton(text="🌐 Sayt", url=SITE_URL),
                                                 InlineKeyboardButton(text="📢 Kanal", url="https://t.me/bilimkaliti_uz")]])
    await message.answer(HELP_TEXT, reply_markup=kbd)


@dp.message(F.text == BTN_Q)
async def show_questions(message: Message) -> None:
    clear_wait(message.from_user.id)
    kbd = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="✨ AI bilan tuzish", callback_data="q:ai"),
                                                 InlineKeyboardButton(text="✍️ Oʻzim yozaman", callback_data="q:own")],
                                                [InlineKeyboardButton(text="📦 Toʻplamlarim", callback_data="sl"),
                                                 InlineKeyboardButton(text="📚 Kutubxona", url=SITE_URL + "#/kutubxona")]])
    await message.answer("➕ Oʻz savollaringiz bilan oʻynash:\n\n"
                         "✨ AI bilan tuzish — sinf va mavzuni yozasiz, AI savollar tuzadi.\n"
                         "✍️ Oʻzim yozaman — «savol | javob» koʻrinishida yozasiz.\n"
                         "📦 Toʻplamlarim — saqlangan savollaringiz, bir bosishda oʻyin.\n"
                         "📚 Kutubxona — boshqa oʻqituvchilar ulashgan toʻplamlar.", reply_markup=kbd)


@dp.callback_query(F.data.in_({"q:ai", "q:own", "q:fb"}))
async def cb_questions(call: CallbackQuery) -> None:
    await call.answer()
    fn = {"q:ai": ask_ai, "q:own": ask_own, "q:fb": ask_feedback}[call.data]
    await fn(call.message, uid=call.from_user.id)


@dp.message(Command("id"))
async def show_id(message: Message) -> None:
    await message.answer(f"Sizning Telegram ID raqamingiz: {message.from_user.id}")


@dp.message(F.text == BTN_FEEDBACK)
async def ask_feedback(message: Message, uid: int = 0) -> None:
    uid = uid or message.from_user.id
    clear_wait(uid)
    WAIT_FEEDBACK.add(uid)
    await message.answer("Savol yoki taklifingizni yozib yuboring. Bekor qilish uchun «🏠 Bosh menyu» ni bosing.",
                         reply_markup=kb([[BTN_HOME]]))


@dp.message(F.text, lambda m: m.from_user.id in WAIT_FEEDBACK and m.text not in MENU_TEXTS)
async def got_feedback(message: Message) -> None:
    clear_wait(message.from_user.id)
    u = message.from_user
    who = f"{u.full_name}" + (f" (@{u.username})" if u.username else "") + f", id {u.id}"
    if ADMIN_ID:
        try:
            await bot.send_message(ADMIN_ID, f"💬 Yangi savol/taklif\n{who}\n\n{message.text[:3500]}")
        except Exception as e:
            log.warning("feedback send failed: %s", e)
    else:
        log.info("FEEDBACK from %s: %s", who, message.text)
    await message.answer("Rahmat! Xabaringiz qabul qilindi. 🙏", reply_markup=menu_kb())


# ===================== Toʻplamlar: saqlash =====================
# Render diski vaqtinchalik, shuning uchun toʻplamlar o'qituvchining o'z chatida
# biriktirilgan (pin) JSON faylda saqlanadi.

def lock_for(uid: int) -> asyncio.Lock:
    if uid not in SET_LOCKS:
        SET_LOCKS[uid] = asyncio.Lock()
    return SET_LOCKS[uid]


async def load_sets(uid: int) -> list[dict]:
    if uid in SETS_CACHE:
        return SETS_CACHE[uid]
    sets: list[dict] = []
    try:
        chat = await bot.get_chat(uid)
        pm = chat.pinned_message
        if pm and pm.document and pm.document.file_name == SETS_FILE:
            buf = await bot.download(pm.document.file_id)
            data = json.loads(buf.read().decode("utf-8"))
            if isinstance(data, list):
                sets = [s for s in data if isinstance(s, dict) and s.get("id") and isinstance(s.get("items"), list)]
    except Exception as e:
        log.warning("load_sets %s: %s", uid, e)
    SETS_CACHE[uid] = sets
    return sets


async def save_sets(uid: int, sets: list[dict]) -> None:
    SETS_CACHE[uid] = sets
    old = None
    try:
        old = (await bot.get_chat(uid)).pinned_message
    except Exception:
        pass
    data = json.dumps(sets, ensure_ascii=False).encode("utf-8")
    msg = await bot.send_document(
        uid, BufferedInputFile(data, filename=SETS_FILE),
        caption="📦 Toʻplamlaringiz shu faylda saqlanadi. Bu xabarni oʻchirmang va pindan olmang.",
        disable_notification=True,
    )
    try:
        await bot.pin_chat_message(uid, msg.message_id, disable_notification=True)
    except Exception as e:
        log.warning("pin failed: %s", e)
    if old and old.document and old.document.file_name == SETS_FILE:
        try:
            await bot.delete_message(uid, old.message_id)
        except Exception:
            pass


async def add_set(uid: int, name: str, items: list[dict], src: str, fan: str = "",
                  sinf: str = "", mavzu: str = "", pub: bool = True) -> tuple[dict, bool]:
    async with lock_for(uid):
        sets = list(await load_sets(uid))
        s = {"id": secrets.token_hex(3), "name": name[:60], "src": src, "t": int(time.time()), "items": items[:MAX_ITEMS]}
        if fan:
            s["fan"] = fan[:60]
        sets.append(s)
        dropped = len(sets) > MAX_SETS
        sets = sets[-MAX_SETS:]
        await save_sets(uid, sets)
    stat_inc("sets")
    if pub and AUTO_PUB:
        asyncio.create_task(lib_auto(uid, s, sinf, mavzu))
    return s, dropped


def set_preview(s: dict, limit: int = 12) -> str:
    lines = [f"📦 «{s['name']}» — {len(s['items'])} ta savol\n"]
    for i, it in enumerate(s["items"][:limit], 1):
        k = item_kind(it)
        if k == "mc":
            lines.append(f"{i}. {it['q']}  →  {it['o'][it.get('c', 0)]}")
        elif k == "num":
            lines.append(f"{i}. {it['q']}  →  {it['a']}")
        elif k == "tf":
            lines.append(f"{i}. {it['q']}  →  {'✅ toʻgʻri' if it['t'] else '❌ notoʻgʻri'}")
        elif k == "pair":
            lines.append(f"{i}. {it['a']}  ↔  {it['b']}")
        elif k == "order":
            lines.append(f"{i}. {it['q']}: " + " → ".join(it["s"]))
        else:
            lines.append(f"{i}. {it['q']}: " + "; ".join(f"{g['n']}: {', '.join(g['w'])}" for g in it["g"]))
    if len(s["items"]) > limit:
        lines.append(f"… yana {len(s['items']) - limit} ta")
    small = sum(1 for it in s["items"] if item_kind(it) == "num" and 1 <= it["a"] <= 9)
    lines.append("\nOʻyinni tanlang 👇")
    if any("o" in it for it in s["items"]):
        lines.append("(Test savollari: oʻquvchi toʻgʻri variant raqamini bosadi. 💣 Bomba son-javobli savollar uchun.)")
    elif set_kind(s["items"]) in ("tf", "pair", "order", "group"):
        lines[-1] = "\nOʻyinni tanlang 👇"
    elif small < len(s["items"]):
        lines.append("(💣 Bomba va bir xonali rejimda faqat javobi 1–9 boʻlgan savollar chiqadi.)")
    return "\n".join(lines)[:4000]


# ===================== Oʻz savollarim =====================

def parse_own(text: str) -> tuple[str, list[dict], list[int]]:
    name, items, bad = "", [], []
    for n, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        if not line:
            continue
        if "|" not in line:
            if not name and not items:
                name = line[:60]
            else:
                bad.append(n)
            continue
        parts = [x.strip() for x in line.split("|")]
        if len(parts) >= 3 and parts[0] and all(parts[1:5]):
            opts = list(dict.fromkeys(x[:120] for x in parts[1:5]))
            if len(opts) >= 2:
                items.append({"q": parts[0][:300], "o": opts, "c": 0})
                continue
        q, _, a = line.rpartition("|")
        q, a = q.strip(), a.strip().replace(" ", "")
        if q and re.fullmatch(r"\d{1,4}", a):
            items.append({"q": q[:300], "a": int(a)})
        else:
            bad.append(n)
    return name, items, bad


@dp.message(F.text == BTN_OWN)
async def ask_own(message: Message, uid: int = 0) -> None:
    uid = uid or message.from_user.id
    clear_wait(uid)
    WAIT_OWN.add(uid)
    await message.answer(
        "✍️ Savollaringizni bitta xabarda yozing. Har bir qator: savol | javob\n"
        "Birinchi qatorga (| belgisiz) toʻplam nomini yozsangiz boʻladi.\n\n"
        "Namuna:\n"
        "Kasrlar — 5-sinf\n"
        "1/2 + 1/2 = ? | 1\n"
        "36 ning 1/4 qismi | 9\n"
        "Kvadratning tomoni 7 sm. Perimetri? | 28\n\n"
        "Test savoli (istalgan fan): savol | toʻgʻri javob | xato | xato | xato\n"
        "Fransiyaning poytaxti? | Parij | Lion | Marsel | Nitstsa\n\n"
        "Son-javob — butun son (0–9999). Bekor qilish: «🏠 Bosh menyu».",
        reply_markup=kb([[BTN_HOME]]),
    )


@dp.message(F.text, lambda m: m.from_user.id in WAIT_OWN and m.text not in MENU_TEXTS)
async def got_own(message: Message) -> None:
    uid = message.from_user.id
    name, items, bad = parse_own(message.text or "")
    if not items:
        await message.answer("Birorta ham «savol | javob» qatori topilmadi. Namunadagidek qaytadan yozing.")
        return
    WAIT_OWN.discard(uid)
    name = name or f"Oʻz savollarim ({datetime.date.today():%d.%m})"
    s, dropped = await add_set(uid, name, items, "own")
    note = f"\n⚠️ {', '.join(map(str, bad[:10]))}-qatorlar tushunilmadi va tashlab ketildi." if bad else ""
    try:
        warn = mcheck.warnings(items)[:8]
    except Exception:
        warn = []
    if warn:
        note += "\n\n🧮 Hisob tekshiruvi — koʻrib chiqing:\n" + "\n".join(f"• {i + 1}-savol: {m}" for i, m in warn)
    if dropped:
        note += f"\nℹ️ Eng koʻpi {MAX_SETS} ta toʻplam saqlanadi, eng eskisi oʻchirildi."
    await message.answer("✅ Saqlandi." + note, reply_markup=menu_kb())
    await message.answer(set_preview(s), reply_markup=set_games_kb(s["id"], any("o" in it for it in s["items"]), set_kind(s["items"])))


# ===================== AI (Gemini) =====================
GEM_API = "https://generativelanguage.googleapis.com/v1beta"
_MODEL: str | None = None

_OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
        ast.FloorDiv: operator.floordiv, ast.Mod: operator.mod, ast.Pow: operator.pow}


def safe_eval(expr: str) -> float | None:
    """Faqat sonlar va + - * / // % ** dan iborat ifodani hisoblaydi."""
    def ev(n):
        if isinstance(n, ast.Expression):
            return ev(n.body)
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)) and not isinstance(n.value, bool):
            return n.value
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, (ast.USub, ast.UAdd)):
            v = ev(n.operand)
            return -v if isinstance(n.op, ast.USub) else v
        if isinstance(n, ast.BinOp) and type(n.op) in _OPS:
            a, b = ev(n.left), ev(n.right)
            if isinstance(n.op, ast.Pow) and (abs(b) > 12 or abs(a) > 1000):
                raise ValueError("katta daraja")
            return _OPS[type(n.op)](a, b)
        raise ValueError("ruxsat etilmagan")
    try:
        expr = str(expr).replace("×", "*").replace("·", "*").replace(":", "/").replace("÷", "/").replace("^", "**")
        if len(expr) > 120:
            return None
        return float(ev(ast.parse(expr, mode="eval")))
    except Exception:
        return None


def check_items(raw) -> list[dict]:
    out, seen = [], set()
    for it in raw if isinstance(raw, list) else []:
        if not isinstance(it, dict):
            continue
        q = str(it.get("q", "")).strip()
        try:
            a = int(it.get("a"))
        except (TypeError, ValueError):
            continue
        v = safe_eval(it.get("expr", ""))
        if not q or len(q) > 220 or not (0 <= a <= 9999) or v is None or abs(v - a) > 1e-9 or q in seen:
            continue
        seen.add(q)
        out.append({"q": q, "a": a})
    return out


async def gemini_model(session: aiohttp.ClientSession) -> str:
    """Mavjud modellar ichidan bepul va tez «flash-lite» ni avtomatik tanlaydi."""
    global _MODEL
    if _MODEL:
        return _MODEL
    names: list[str] = []
    try:
        async with session.get(f"{GEM_API}/models", params={"pageSize": "200"},
                               headers={"x-goog-api-key": GEMINI_KEY}) as r:
            data = await r.json()
        names = [m["name"] for m in data.get("models", [])
                 if "generateContent" in m.get("supportedGenerationMethods", []) and "gemini" in m.get("name", "")]
    except Exception as e:
        log.warning("ListModels: %s", e)

    def score(n: str):
        s = 4 if "flash-lite" in n else 2 if "flash" in n else 0
        if any(x in n for x in ("preview", "exp", "tts", "image", "live", "audio", "thinking", "embed")):
            s -= 3
        m = re.search(r"gemini-(\d+(?:\.\d+)?)", n)
        return (s, float(m.group(1)) if m else 0.0, "latest" not in n)
    _MODEL = max(names, key=score) if names else "models/gemini-2.0-flash-lite"
    log.info("Gemini model: %s", _MODEL)
    return _MODEL


AI_PROMPT = """Sen boshlangʻich sinf va 5–7-sinf matematika oʻqituvchisining yordamchisisan.
Oʻqituvchining soʻrovi: «{topic}»

Shu mavzuda {n} ta QISQA va TEZ yechiladigan savol tuz:
- oʻquvchi 10–30 soniyada, asosan ogʻzaki yechsin; uzun masala emas, 1–2 qisqa gap;
- maqsad: diqqat, mantiqiy fikrlash va fanga qiziqishni oshirish; qiziqarli, hayotiy misollar boʻlsin;
- sinf aytilgan boʻlsa, oʻsha sinf darajasiga mos boʻlsin;
- javob har doim BUTUN SON, 0 dan 999 gacha (kasr yoki manfiy javob boʻlmasin);
- savollar bir-birini takrorlamasin, qiyinligi asta-sekin oshsin;
- til: oʻzbek tili, lotin yozuvi (oʻ, gʻ harflari bilan).
Har bir savol uchun "expr" — javobni hisoblab beradigan arifmetik ifoda yoz (faqat raqamlar, + - * / // % ** va qavslar), masalan "(36/4)*2".
Faqat JSON qaytar:
{{"name": "toʻplam uchun qisqa nom", "items": [{{"q": "savol matni", "a": 18, "expr": "(36/4)*2"}}]}}"""


async def gemini_questions(topic: str, n: int = 12) -> tuple[str, list[dict]]:
    timeout = aiohttp.ClientTimeout(total=60)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        model = await gemini_model(session)
        body = {
            "contents": [{"role": "user", "parts": [{"text": AI_PROMPT.format(topic=topic, n=n)}]}],
            "generationConfig": {"temperature": 0.9, "responseMimeType": "application/json"},
        }
        async with session.post(f"{GEM_API}/{model}:generateContent", json=body,
                                headers={"x-goog-api-key": GEMINI_KEY}) as r:
            if r.status == 429:
                raise RuntimeError("limit")
            if r.status == 404:
                global _MODEL
                _MODEL = None
            data = await r.json()
            if r.status != 200:
                raise RuntimeError(f"http {r.status}: {str(data)[:300]}")
    text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
    text = text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    obj = json.loads(text)
    if isinstance(obj, list):
        obj = {"items": obj}
    return str(obj.get("name") or topic)[:60], check_items(obj.get("items"))


CHAT_DAILY = int(os.environ.get("CHAT_DAILY", "40") or 40)


def ai_left(uid: int, kind: str = "gen") -> int:
    today = datetime.date.today().isoformat()
    day, used = AI_USES.get((uid, kind), (today, 0))
    if day != today:
        used = 0
    base = CHAT_DAILY if kind == "chat" else AI_DAILY
    limit = base * 4 if uid == ADMIN_ID else base
    return limit - used


def ai_use(uid: int, kind: str = "gen") -> None:
    today = datetime.date.today().isoformat()
    day, used = AI_USES.get((uid, kind), (today, 0))
    AI_USES[(uid, kind)] = (today, (used if day == today else 0) + 1)
    stat_inc("ai" if kind == "gen" else "chat")


@dp.message(F.text == BTN_AI)
async def ask_ai(message: Message, uid: int = 0) -> None:
    uid = uid or message.from_user.id
    clear_wait(uid)
    if not GEMINI_KEY:
        await message.answer("✨ AI hali ulanmagan. Administrator Render’da GEMINI_API_KEY ni qoʻshishi kerak.")
        return
    if ai_left(uid) <= 0:
        await message.answer("Bugungi AI soʻrovlar soni tugadi. Ertaga yana urinib koʻring 🙂")
        return
    WAIT_AI.add(uid)
    await message.answer(
        "✨ Sinf va mavzuni yozing, AI 12 ta qisqa savol tuzadi.\n\n"
        "Namunalar:\n"
        "• 5-sinf, kasrlarni qoʻshish\n"
        "• 3-sinf, koʻpaytirish jadvali, mantiqiy savollar\n"
        "• 6-sinf, EKUK va EKUB\n"
        "• 2-sinf, soat va vaqt\n\n"
        "Bekor qilish: «🏠 Bosh menyu».",
        reply_markup=kb([[BTN_HOME]]),
    )


@dp.message(F.text, lambda m: m.from_user.id in WAIT_AI and m.text not in MENU_TEXTS)
async def got_ai(message: Message) -> None:
    uid = message.from_user.id
    topic = (message.text or "").strip()[:200]
    if len(topic) < 3:
        await message.answer("Mavzuni biroz batafsilroq yozing.")
        return
    WAIT_AI.discard(uid)
    if ai_left(uid) <= 0:
        await message.answer("Bugungi AI soʻrovlar soni tugadi. Ertaga yana urinib koʻring 🙂", reply_markup=menu_kb())
        return
    wait = await message.answer("⏳ AI savollarni tayyorlayapti… (10–30 soniya)", reply_markup=menu_kb())
    ai_use(uid)
    try:
        name, items = await gemini_questions(topic, 15)
        sm = re.search(r"(\d{1,2})\s*-?\s*sinf", topic, re.I)
        items, _ = await verify_math(items, sm.group(1) if sm else "")
        items = items[:12]
    except RuntimeError as e:
        log.warning("gemini: %s", e)
        txt = ("AI hozir band (bepul limit). Bir daqiqadan keyin yana urinib koʻring."
               if str(e) == "limit" else "AI javob bermadi. Birozdan keyin yana urinib koʻring.")
        await wait.edit_text("⚠️ " + txt)
        return
    except Exception as e:
        log.warning("gemini parse: %s", e)
        await wait.edit_text("⚠️ AI javobini oʻqib boʻlmadi. Yana bir bor urinib koʻring.")
        return
    if len(items) < 4:
        await wait.edit_text("⚠️ AI yetarlicha toʻgʻri savol tuza olmadi. Mavzuni boshqacharoq yozib koʻring.")
        return
    s, dropped = await add_set(uid, name, items, "ai")
    try:
        await wait.delete()
    except Exception:
        pass
    note = f"\nℹ️ Eng koʻpi {MAX_SETS} ta toʻplam saqlanadi, eng eskisi oʻchirildi." if dropped else ""
    await message.answer(
        f"✅ Tayyor! Har bir javob avtomatik tekshirildi.{note}\n"
        "Baribir oʻyindan oldin koʻz yugurtirib chiqing.")
    await message.answer(set_preview(s), reply_markup=set_games_kb(s["id"], any("o" in it for it in s["items"]), set_kind(s["items"])))


# ===================== Toʻplamlarim =====================

def sets_list_kb(sets: list[dict]) -> InlineKeyboardMarkup:
    icon = {"ai": "✨", "own": "✍️"}
    rows = [[InlineKeyboardButton(text=f"{icon.get(s.get('src'), '📦')} {s['name']} ({len(s['items'])})",
                                  callback_data=f"so:{s['id']}")] for s in reversed(sets)]
    return InlineKeyboardMarkup(inline_keyboard=rows)


async def send_sets_list(uid: int, edit: Message | None = None) -> None:
    sets = await load_sets(uid)
    if not sets:
        text = "Hozircha toʻplam yoʻq.\n«➕ Savollarim» → «✨ AI bilan tuzish» yoki «✍️ Oʻzim yozaman» orqali yarating."
        if edit:
            await edit.edit_text(text)
        else:
            await bot.send_message(uid, text)
        return
    text = "📦 Toʻplamlaringiz. Birini tanlang:"
    if edit:
        await edit.edit_text(text, reply_markup=sets_list_kb(sets))
    else:
        await bot.send_message(uid, text, reply_markup=sets_list_kb(sets))


@dp.message(Command("sayt"))
async def site_cmd(message: Message) -> None:
    kbd = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="🌐 Saytni ochish", url=SITE_URL)],
                                                [InlineKeyboardButton(text="📲 Telegram ichida ochish", web_app=WebAppInfo(url=SITE_URL))],
                                                [InlineKeyboardButton(text="📢 Yangiliklar kanali", url="https://t.me/bilimkaliti_uz")]])
    await message.answer(f"🌐 Bilim Kaliti sayti: {SITE_URL}\n\nKompyuter yoki elektron doskada shu manzilni oching — "
                         "oʻyinlar, AI yordamchi, kutubxona va sinf vositalari.", reply_markup=kbd)


def mat_url(path: str, tg: bool = True) -> str:
    return f"{SITE_URL}?{'tg=1&' if tg else ''}r={path}"


def mat_groups_kb() -> InlineKeyboardMarkup:
    rows = [[InlineKeyboardButton(text=f"{t} ({len(items)})", callback_data=f"mg:{i}")] for i, (t, items) in enumerate(MAT_GROUPS)]
    rows.append([InlineKeyboardButton(text="📅 Har kuni bitta varaq (kunlik)", callback_data="kl:menu")])
    rows.append([InlineKeyboardButton(text="🌐 Hammasi saytda (chop etish uchun)", url=SITE_URL + "#/materiallar")])
    return InlineKeyboardMarkup(inline_keyboard=rows)


MAT_TEXT = ("🖨 Ish varaqlari — chop etishga tayyor A4 varaqlar, javoblari bilan.\n\n"
            "Boʻlimni, keyin varaqni tanlang: u shu yerda ochiladi. Sinf, mavzu va sonini sozlab, "
            "«Chop etish / PDF» ni bossangiz, varaq brauzerda ochiladi — u yerdan chop etasiz yoki PDF saqlaysiz.\n\n"
            "💡 Kompyuterda va doskada saytdan ishlash qulayroq.")


@dp.message(F.text == BTN_MAT)
@dp.message(Command("varaqlar"))
async def show_materials(message: Message) -> None:
    clear_wait(message.from_user.id)
    await message.answer(MAT_TEXT, reply_markup=mat_groups_kb())


@dp.callback_query(F.data.startswith("mg:"))
async def mat_group(call: CallbackQuery) -> None:
    key = call.data.split(":")[1]
    if key == "x" or not key.isdigit() or int(key) >= len(MAT_GROUPS):
        await call.message.edit_text(MAT_TEXT, reply_markup=mat_groups_kb())
        await call.answer()
        return
    title, items = MAT_GROUPS[int(key)]
    buttons = [InlineKeyboardButton(text=name, web_app=WebAppInfo(url=mat_url(path))) for path, name in items]
    rows = [buttons[i:i + 2] for i in range(0, len(buttons), 2)]
    rows.append([InlineKeyboardButton(text="⬅️ Boʻlimlar", callback_data="mg:x")])
    await call.message.edit_text(f"{title}\nVaraqni tanlang — u shu yerda ochiladi:", reply_markup=InlineKeyboardMarkup(inline_keyboard=rows))
    await call.answer()


# ===================== KUNLIK VARAQ (har kuni ertalab bitta tayyor varaq) =====================
# Oʻqituvchi sinfini tanlaydi — har kuni ertalab (Toshkent vaqti KUNLIK_HOUR) bot shu sinfga mos,
# har kuni boshqa varaqni yuboradi. Tugmani bossa, varaq sozlangan holda ochiladi: «Chop etish / PDF».
KUNLIK_HOUR = int(os.environ.get("KUNLIK_HOUR", "7") or 7)
KUNLIK_ROT = {
    "12": [("sanash", {"daraja": "oson"}), ("misollar", {}), ("soat", {"daraja": "aralash"}),
           ("farq", {}), ("summa", {"daraja": "oson"}), ("qator", {"daraja": "oson"}),
           ("yashirin", {"daraja": "oson"}), ("ortiqcha", {"daraja": "oson"}), ("sudoku", {"olcham": "4", "daraja": "oson"}),
           ("tezkor", {"amal": "qoshayir", "oraliq": "20"}), ("qochish", {"sinf": "12"})],
    "34": [("misollar", {}), ("tezkor", {"amal": "karra", "jadval": "aralash"}), ("krossmat", {"daraja": "orta"}),
           ("yolak", {"daraja": "orta"}), ("summa", {"daraja": "orta"}), ("qochish", {"sinf": "34"}), ("mantiq", {"daraja": "oson"}),
           ("sudoku", {"olcham": "6", "daraja": "oson"}), ("shifr", {}), ("soat", {"daraja": "aralash"}),
           ("mental", {}), ("karra", {"tur": "aralash"}), ("qator", {"daraja": "orta"})],
    "57": [("misollar", {}), ("butun", {"amal": "aralash", "oraliq": "20"}), ("tezkor", {"amal": "hammasi", "oraliq": "100"}),
           ("krossmat", {"daraja": "qiyin"}), ("yolak", {"daraja": "qiyin"}), ("qochish", {"sinf": "56"}),
           ("mantiq", {"daraja": "orta"}), ("sudoku", {"olcham": "9", "daraja": "oson"}), ("qator", {"daraja": "qiyin"}),
           ("summa", {"daraja": "qiyin"}), ("shifr", {}), ("mental", {})],
}
MAT_LABEL = {path.split("/")[1]: name for _, items in MAT_GROUPS for path, name in items if path.startswith("material/")}


def kunlik_pick(sinf: int, day: str, uid: int = 0) -> tuple[str, str, dict]:
    """(id, nom, sozlamalar) — sinf va sanaga qarab; bir oʻqituvchiga ketma-ket kunlarda takrorlanmaydi."""
    grp = "12" if sinf <= 2 else "34" if sinf <= 4 else "57"
    rot = KUNLIK_ROT[grp]
    n = datetime.date.fromisoformat(day).toordinal()
    mid, extra = rot[(n + uid % 7) % len(rot)]
    o = {k: str(v) for k, v in extra.items()}
    if mid in ("misollar", "diktant"):
        o["sinf"], o["mavzu"] = str(sinf), ""
    o["seed"] = str(n % 9000 + 100)
    return mid, MAT_LABEL.get(mid, mid), o


def kunlik_url(mid: str, o: dict, tg: bool = True) -> str:
    from urllib.parse import quote
    b = base64.b64encode(json.dumps(o, ensure_ascii=False).encode()).decode()
    return f"{SITE_URL}?{'tg=1&' if tg else ''}r=material/{mid}&o={quote(b)}&s=kunlik"


def kunlik_kb() -> InlineKeyboardMarkup:
    rows = [[InlineKeyboardButton(text=f"{n}-sinf", callback_data=f"kl:s:{n}") for n in (1, 2, 3, 4)],
            [InlineKeyboardButton(text=f"{n}-sinf", callback_data=f"kl:s:{n}") for n in (5, 6, 7)],
            [InlineKeyboardButton(text="🔕 Oʻchirish", callback_data="kl:off"), InlineKeyboardButton(text="⬅️ Varaqlar", callback_data="mg:x")]]
    return InlineKeyboardMarkup(inline_keyboard=rows)


def kunlik_text(uid: int) -> str:
    sub = ((STAT or {}).get("kunlik") or {}).get(str(uid))
    st = f"✅ Yoqilgan: {sub['s']}-sinf uchun." if sub else "🔕 Hozir oʻchiq."
    return ("📅 Kunlik varaq\n\nHar kuni ertalab soat " + f"{KUNLIK_HOUR:02d}:00" + " da sinfingizga mos bitta tayyor ish varagʻi keladi — "
            "har kuni boshqasi (misollar, rang-misol, krossvord, sudoku, qochish xonasi…). Tugmani bosasiz — varaq ochiladi, "
            "«Chop etish / PDF» qilasiz.\n\n" + st + "\nSinfni tanlang:")


async def kunlik_send(uid: int, sinf: int, day: str) -> None:
    mid, name, o = kunlik_pick(sinf, day, uid)
    kbd = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="🖨 Varaqni ochish", web_app=WebAppInfo(url=kunlik_url(mid, o)))],
                                                [InlineKeyboardButton(text="💻 Kompyuterda ochish", url=kunlik_url(mid, o, False))]])
    await bot.send_message(uid, f"☀️ Xayrli tong, ustoz!\n\n📅 Bugungi varaq ({sinf}-sinf): {name}\n"
                                "Javoblar kaliti bilan. Ochib, «Chop etish / PDF» ni bosing.", reply_markup=kbd)


async def kunlik_post() -> None:
    """Har 15 daqiqada chaqiriladi: soat KUNLIK_HOUR dan keyin bugun olmaganlarga yuboradi."""
    global STAT_DIRTY
    s = await stat_load()
    subs = s.get("kunlik") or {}
    now = _tash_now()
    if not subs or now.hour < KUNLIK_HOUR:
        return
    day = _today()
    for k, v in list(subs.items()):
        if v.get("l") == day:
            continue
        try:
            await kunlik_send(int(k), int(v.get("s") or 5), day)
            v["l"] = day
        except Exception as e:
            m = str(e).lower()
            if "blocked" in m or "deactivated" in m or "not found" in m:
                subs.pop(k, None)
            else:
                v["l"] = day   # bugun qayta urinmaymiz
            log.warning("kunlik %s: %s", k, e)
        STAT_DIRTY = True
        await asyncio.sleep(0.05)


@dp.message(Command("kunlik"))
async def kunlik_cmd(message: Message) -> None:
    clear_wait(message.from_user.id)
    await stat_load()
    await message.answer(kunlik_text(message.from_user.id), reply_markup=kunlik_kb())


@dp.callback_query(F.data.startswith("kl:"))
async def kunlik_cb(call: CallbackQuery) -> None:
    global STAT_DIRTY
    s = await stat_load()
    uid, parts = call.from_user.id, call.data.split(":")
    subs = s.setdefault("kunlik", {})
    if parts[1] == "s" and len(parts) > 2 and parts[2].isdigit() and 1 <= int(parts[2]) <= 7:
        first = str(uid) not in subs
        subs[str(uid)] = {"s": int(parts[2]), "l": (subs.get(str(uid)) or {}).get("l", "")}
        STAT_DIRTY = True
        await call.answer(f"✅ {parts[2]}-sinf: har kuni ertalab varaq keladi")
        if first:   # namuna sifatida bugungisini darhol yuboramiz
            try:
                await kunlik_send(uid, int(parts[2]), _today())
                subs[str(uid)]["l"] = _today()
            except Exception as e:
                log.warning("kunlik first: %s", e)
    elif parts[1] == "off":
        subs.pop(str(uid), None)
        STAT_DIRTY = True
        await call.answer("🔕 Kunlik varaq oʻchirildi")
    else:
        await call.answer()
    try:
        await call.message.edit_text(kunlik_text(uid), reply_markup=kunlik_kb())
    except Exception:
        pass


@dp.message(F.text == BTN_LIB)
async def show_lib(message: Message) -> None:
    clear_wait(message.from_user.id)
    kbd = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="📚 Kutubxonani ochish", url=SITE_URL + "#/kutubxona")],
                                                [InlineKeyboardButton(text="🌐 Saytni ochish", url=SITE_URL)]])
    await message.answer("📚 Kutubxonada oʻqituvchilar ulashgan toʻplamlar bor: fan, sinf va mavzu boʻyicha qidiring, "
                         "bir bosishda oʻynang. Oʻz toʻplamingizni ham saytdagi «📦 Toʻplamlarim» boʻlimidan ulashing.",
                         reply_markup=kbd)


@dp.channel_post(Command("ulash"))
async def lib_connect(post: Message) -> None:
    await bot.send_message(post.chat.id, f"✅ Kanal ID: {post.chat.id}\n\nRender → Environment → LIBRARY_CHAT_ID = {post.chat.id}\n"
                                         "Shuni qoʻshgach, kutubxona shu kanalda saqlanadi.")


@dp.message(F.text == BTN_SETS)
async def show_sets(message: Message) -> None:
    clear_wait(message.from_user.id)
    await send_sets_list(message.from_user.id)


@dp.callback_query(F.data == "sl")
async def cb_sets_list(call: CallbackQuery) -> None:
    await send_sets_list(call.from_user.id, edit=call.message)
    await call.answer()


@dp.callback_query(F.data.startswith("so:"))
async def cb_set_open(call: CallbackQuery) -> None:
    sid = call.data[3:]
    s = next((x for x in await load_sets(call.from_user.id) if x["id"] == sid), None)
    if not s:
        await call.answer("Toʻplam topilmadi", show_alert=True)
        return
    await call.message.edit_text(set_preview(s), reply_markup=set_games_kb(sid, any("o" in it for it in s["items"]), set_kind(s["items"])))
    await call.answer()


@dp.callback_query(F.data.startswith("sd:"))
async def cb_set_delete(call: CallbackQuery) -> None:
    sid = call.data[3:]
    kbd = InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(text="✅ Ha, oʻchirish", callback_data=f"sx:{sid}"),
        InlineKeyboardButton(text="↩️ Yoʻq", callback_data=f"so:{sid}")]])
    await call.message.edit_reply_markup(reply_markup=kbd)
    await call.answer("Rostdan oʻchirasizmi?")


@dp.callback_query(F.data.startswith("sx:"))
async def cb_set_delete_yes(call: CallbackQuery) -> None:
    sid, uid = call.data[3:], call.from_user.id
    async with lock_for(uid):
        sets = [s for s in await load_sets(uid) if s["id"] != sid]
        await save_sets(uid, sets)
    asyncio.create_task(lib_unlink(uid, sid))
    await call.answer("Oʻchirildi")
    await send_sets_list(uid, edit=call.message)


# ===================== KUTUBXONA (Telegram kanalida saqlanadi) =====================
LIB_INDEX_FILE = "bilim-kaliti-kutubxona.json"
LIB: dict | None = None
LIB_ITEMS: dict[str, list] = {}
LIB_LOCK = asyncio.Lock()
LIB_DIRTY = False


def _s(v, n: int) -> str:
    return str(v if v is not None else "").strip()[:n]


def item_kind(it: dict) -> str:
    if "o" in it:
        return "mc"
    if "t" in it:
        return "tf"
    if "b" in it:
        return "pair"
    if "s" in it:
        return "order"
    if "g" in it:
        return "group"
    return "num"


def set_kind(items: list) -> str:
    ks = {item_kind(it) for it in items}
    return ks.pop() if len(ks) == 1 else ("mc" if "mc" in ks else "mix")


def norm_items(raw) -> list[dict]:
    out = []
    for it in raw if isinstance(raw, list) else []:
        if not isinstance(it, dict):
            continue
        if "b" in it and "o" not in it:
            a, b = _s(it.get("a"), 160), _s(it.get("b"), 160)
            if a and b:
                out.append({"a": a, "b": b})
            continue
        if isinstance(it.get("s"), list):
            s = [_s(x, 120) for x in it["s"] if _s(x, 120)][:8]
            if len(s) >= 3 and len(set(s)) == len(s):
                out.append({"q": _s(it.get("q"), 200) or "Toʻgʻri tartibga soling", "s": s})
            continue
        if isinstance(it.get("g"), list):
            g = []
            for x in it["g"][:4]:
                if isinstance(x, dict):
                    w = [_s(y, 80) for y in (x.get("w") or []) if _s(y, 80)][:10] if isinstance(x.get("w"), list) else []
                    if _s(x.get("n"), 60) and w:
                        g.append({"n": _s(x.get("n"), 60), "w": w})
            if len(g) >= 2:
                out.append({"q": _s(it.get("q"), 200) or "Guruhlarga ajrating", "g": g})
            continue
        q = str(it.get("q", "")).strip()[:600]
        if not q:
            continue
        if "t" in it and "o" not in it and "a" not in it:
            out.append({"q": q, "t": 1 if it.get("t") in (1, True, "1", "true", "toʻgʻri") else 0})
            continue
        if isinstance(it.get("o"), list):
            o = [str(x).strip()[:200] for x in it["o"] if str(x).strip()][:4]
            try:
                c = int(it.get("c", 0))
            except (TypeError, ValueError):
                continue
            if len(o) >= 2 and len(set(o)) == len(o) and 0 <= c < len(o):
                out.append({"q": q, "o": o, "c": c})
        else:
            try:
                a = int(it.get("a"))
            except (TypeError, ValueError):
                continue
            if 0 <= a <= 9999:
                out.append({"q": q, "a": a})
    return out[:MAX_ITEMS]


async def lib_load() -> dict:
    global LIB
    if LIB is not None:
        return LIB
    async with LIB_LOCK:
        if LIB is not None:
            return LIB
        data = {"sets": []}
        if LIB_CHAT:
            try:
                pm = (await bot.get_chat(LIB_CHAT)).pinned_message
                if pm and pm.document and pm.document.file_name == LIB_INDEX_FILE:
                    d = json.loads((await bot.download(pm.document.file_id)).read().decode("utf-8"))
                    if isinstance(d, dict) and isinstance(d.get("sets"), list):
                        data = d
            except Exception as e:
                log.warning("lib_load: %s", e)
        LIB = data
    return LIB


async def lib_save_index() -> None:
    """LIB_LOCK ichida chaqiriladi."""
    global LIB_DIRTY
    old = None
    try:
        old = (await bot.get_chat(LIB_CHAT)).pinned_message
    except Exception:
        pass
    msg = await bot.send_document(LIB_CHAT, BufferedInputFile(json.dumps(LIB, ensure_ascii=False).encode("utf-8"), filename=LIB_INDEX_FILE),
                                  caption="📚 Kutubxona roʻyxati. Bu xabarni oʻchirmang.", disable_notification=True)
    try:
        await bot.pin_chat_message(LIB_CHAT, msg.message_id, disable_notification=True)
        try:
            await bot.delete_message(LIB_CHAT, msg.message_id + 1)  # «pinned» xizmat xabari
        except Exception:
            pass
    except Exception as e:
        log.warning("lib pin: %s", e)
    if old and old.document and old.document.file_name == LIB_INDEX_FILE:
        try:
            await bot.delete_message(LIB_CHAT, old.message_id)
        except Exception:
            pass
    LIB_DIRTY = False


async def lib_flush_loop(app: web.Application) -> None:
    async def loop():
        while True:
            await asyncio.sleep(1800)
            if LIB_DIRTY and LIB_CHAT and LIB is not None:
                try:
                    async with LIB_LOCK:
                        await lib_save_index()
                except Exception as e:
                    log.warning("lib flush: %s", e)
    app["lib_task"] = asyncio.create_task(loop())


# ===================== STATISTIKA (faqat admin koʻradi) =====================
# Saqlanadi: kutubxona kanalidagi alohida JSON fayl, fayl manzili kutubxona roʻyxatida (LIB["stat"]).
STAT_FILE = "bilim-kaliti-statistika.json"
STAT: dict | None = None
STAT_DIRTY = False
STAT_LOCK = asyncio.Lock()
ONLINE: dict[str, tuple[float, str]] = {}   # tashrif id -> (oxirgi vaqt, sahifa)
STAT_KEEP_DAYS = 120


def _today() -> str:
    return (datetime.datetime.utcnow() + datetime.timedelta(hours=5)).date().isoformat()   # Toshkent vaqti


def _stat_blank() -> dict:
    return {"v": 1, "since": _today(), "users": {}, "days": {}, "games": {}, "tools": {}, "pages": {},
            "today": {"d": _today(), "vis": [], "act": []}}


async def stat_load() -> dict:
    global STAT
    if STAT is not None:
        return STAT
    async with STAT_LOCK:
        if STAT is not None:
            return STAT
        data = _stat_blank()
        if LIB_CHAT:
            try:
                ref = (await lib_load()).get("stat") or {}
                if ref.get("file"):
                    d = json.loads((await bot.download(ref["file"])).read().decode("utf-8"))
                    if isinstance(d, dict) and isinstance(d.get("users"), dict):
                        for k, v in _stat_blank().items():
                            d.setdefault(k, v)
                        data = d
            except Exception as e:
                log.warning("stat_load: %s", e)
        STAT = data
    return STAT


def _day(s: dict) -> dict:
    """Bugungi kun yozuvi; kun almashsa, kechagi noyob roʻyxatlar songa aylanadi."""
    t = s["today"]
    d = _today()
    if t.get("d") != d:
        old = s["days"].setdefault(t.get("d") or d, {})
        old["v"], old["au"] = len(t.get("vis") or []), len(t.get("act") or [])
        s["today"] = t = {"d": d, "vis": [], "act": []}
        for k in sorted(s["days"])[:-STAT_KEEP_DAYS]:
            s["days"].pop(k, None)
    return s["days"].setdefault(d, {})


def stat_inc(key: str, n: int = 1, sub: str | None = None, name: str | None = None) -> None:
    """Hisoblagichni oshiradi (STAT yuklangan boʻlsa)."""
    global STAT_DIRTY
    s = STAT
    if s is None:
        return
    day = _day(s)
    day[key] = day.get(key, 0) + n
    if sub and name:
        bucket = s.setdefault(sub, {})
        name = str(name)[:40]
        if name in bucket or len(bucket) < 300:
            bucket[name] = bucket.get(name, 0) + n
    STAT_DIRTY = True


def stat_user(uid: int, name: str = "", username: str = "", src: str = "bot") -> None:
    global STAT_DIRTY
    s = STAT
    if s is None or not uid:
        return
    _day(s)
    now = int(time.time())
    u = s["users"].get(str(uid))
    if u is None:
        u = s["users"][str(uid)] = {"n": "", "u": "", "f": now, "l": now, "src": [], "a": 0}
        stat_inc("new")
    if name:
        u["n"] = str(name)[:60]
    if username:
        u["u"] = str(username)[:40]
    u["l"] = now
    u["a"] = u.get("a", 0) + 1
    if src not in u["src"]:
        u["src"].append(src)
    act = s["today"]["act"]
    if uid not in act:
        act.append(uid)
    STAT_DIRTY = True


async def stat_save() -> None:
    global STAT_DIRTY
    if STAT is None or not LIB_CHAT:
        return
    async with STAT_LOCK:
        _day(STAT)
        body = json.dumps(STAT, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        STAT_DIRTY = False
        msg = await bot.send_document(LIB_CHAT, BufferedInputFile(body, filename=STAT_FILE),
                                      caption="📊 Statistika (avtomatik). Oʻchirmang.", disable_notification=True)
    async with LIB_LOCK:
        lib = LIB if LIB is not None else None
        if lib is None:
            return
        old = lib.get("stat") or {}
        lib["stat"] = {"file": msg.document.file_id, "mid": msg.message_id, "t": int(time.time())}
        await lib_save_index()
    if old.get("mid"):
        try:
            await bot.delete_message(LIB_CHAT, old["mid"])
        except Exception:
            pass


async def stat_loop(app: web.Application) -> None:
    async def loop():
        try:
            await lib_load()
            await stat_load()
        except Exception as e:
            log.warning("stat init: %s", e)
        while True:
            try:
                if DAILY_CHANNEL and STAT is not None:
                    n = await bot.get_chat_member_count(DAILY_CHANNEL)
                    day = _day(STAT)
                    if day.get("ch") != n:
                        day["ch"] = n
                        global STAT_DIRTY
                        STAT_DIRTY = True
            except Exception as e:
                log.warning("kanal obunachi: %s", e)
            await asyncio.sleep(600)
            if STAT_DIRTY:
                try:
                    await stat_save()
                except Exception as e:
                    log.warning("stat save: %s", e)
    app["stat_task"] = asyncio.create_task(loop())


async def stat_shutdown(app: web.Application) -> None:
    """Server uxlashidan oldin (Render) soʻnggi maʼlumotlarni saqlab qoʻyadi."""
    if STAT_DIRTY:
        try:
            await asyncio.wait_for(stat_save(), 20)
        except Exception as e:
            log.warning("stat shutdown: %s", e)


@dp.update.outer_middleware()
async def stat_mw(handler, event, data):
    try:
        u = data.get("event_from_user")
        if u and not u.is_bot:
            stat_user(u.id, u.full_name, u.username or "", "bot")
            if event.message is not None:
                stat_inc("bot")
    except Exception as e:
        log.warning("stat_mw: %s", e)
    return await handler(event, data)


_VID = re.compile(r"^[A-Za-z0-9_-]{6,32}$")
GUESTS_MAX = 5000


def ua_label(ua: str) -> str:
    """Qurilma va brauzer nomi (IP va boshqa shaxsiy maʼlumot saqlanmaydi)."""
    os_ = ("iPhone" if "iPhone" in ua else "iPad" if "iPad" in ua else "Android" if "Android" in ua else
           "Windows" if "Windows" in ua else "Mac" if "Mac OS" in ua else "Linux" if "Linux" in ua else "")
    br = ("Telegram" if "Telegram" in ua else "Yandex" if "YaBrowser" in ua else "Edge" if "Edg/" in ua else
          "Opera" if ("OPR/" in ua or "Opera" in ua) else "Samsung" if "SamsungBrowser" in ua else
          "Firefox" if ("Firefox" in ua or "FxiOS" in ua) else "Chrome" if ("Chrome" in ua or "CriOS" in ua) else
          "Safari" if "Safari" in ua else "")
    return " · ".join(x for x in (os_, br) if x) or "nomaʼlum"


def stat_guest(vid: str, ua: str, mobile: bool, page: str, src: str) -> None:
    """Kirmasdan (anonim) foydalanayotgan tashrifchi: qurilma belgisi boʻyicha."""
    global STAT_DIRTY
    g = STAT.setdefault("guests", {})
    now = int(time.time())
    r = g.get(vid)
    if r is None:
        if len(g) >= GUESTS_MAX:
            for k, _ in sorted(g.items(), key=lambda x: x[1].get("l", 0))[:200]:
                g.pop(k, None)
        r = g[vid] = {"f": now, "l": now, "a": 0, "m": 1 if mobile else 0, "d": ua_label(ua)[:40], "s": src}
    r["l"] = now
    r["a"] = r.get("a", 0) + 1
    r["p"] = page[:30]
    if src and not r.get("s"):
        r["s"] = src
    STAT_DIRTY = True


async def api_counts(request: web.Request) -> web.Response:
    """Ommaviy hisoblagichlar: material va oʻyin ochilishlari (shaxsiy maʼlumotsiz)."""
    await stat_load()
    s = STAT or {}
    def top(k: str) -> dict:
        d = s.get(k, {}) or {}
        return {str(a)[:40]: int(b) for a, b in list(d.items())[:400] if isinstance(b, (int, float))}
    return web.json_response({"mats": top("mats"), "prints": top("prints"), "games": top("games")},
                             headers={"Cache-Control": "public, max-age=120"})


async def api_hit(request: web.Request) -> web.Response:
    """Sayt va oʻyinlardan anonim tashrif belgisi (shaxsiy maʼlumotsiz)."""
    data = await read_json(request)
    await stat_load()
    vid, kind = str(data.get("v", "")), str(data.get("k", "view"))
    if not _VID.match(vid):
        return web.json_response({"ok": False})
    page = re.sub(r"[^\w/\-]", "", str(data.get("p", "")))[:40] or "home"
    now = time.time()
    ONLINE[vid] = (now, page)
    if len(ONLINE) > 3000:
        for k, (t, _) in list(ONLINE.items()):
            if now - t > 300:
                ONLINE.pop(k, None)
    if kind == "beat":
        return web.json_response({"ok": True})
    day = _day(STAT)
    vis = STAT["today"]["vis"]
    new_vis = False
    if vid not in vis and len(vis) < 20000:
        new_vis = True
        vis.append(vid)
        dev = "m" if data.get("m") else "d"
        stat_inc("dev_" + dev)
    src = re.sub(r"[^\w\-]", "", str(data.get("s", "")))[:12]
    if src and new_vis:
        stat_inc("sv", sub="src", name=src)
        if src == "kanal":
            stat_inc("fk")
    if kind == "game":
        stat_inc("g", sub="games", name=re.sub(r"[^\w\-]", "", str(data.get("g", "")))[:30] or "?")
    elif kind == "view":
        stat_inc("pv", sub="pages", name=page.split("/")[0] or "home")
        pp = page.split("/")
        if pp[0] == "material" and len(pp) > 1 and pp[1]:
            stat_inc("mv", sub="mats", name=pp[1])
    elif kind == "print":
        stat_inc("pr", sub="prints", name=re.sub(r"[^\w\-]", "", str(data.get("m", "")))[:30] or "?")
    u = read_token(str(data.get("token", ""))) if data.get("token") else None
    if u:
        stat_user(u["u"], u.get("n", ""), "", "site")
        STAT.setdefault("guests", {}).pop(vid, None)   # kirgan boʻlsa — mehmonlar roʻyxatida takrorlanmaydi
    else:
        try:
            stat_guest(vid, request.headers.get("User-Agent", ""), bool(data.get("m")), page, src)
        except Exception as e:
            log.warning("stat_guest: %s", e)
    return web.json_response({"ok": True})


def _series(s: dict, n: int = 30) -> list[dict]:
    base = datetime.date.fromisoformat(_today())
    out = []
    for i in range(n - 1, -1, -1):
        d = (base - datetime.timedelta(days=i)).isoformat()
        row = dict(s["days"].get(d, {}))
        if d == s["today"]["d"]:
            row["v"], row["au"] = len(s["today"]["vis"]), len(s["today"]["act"])
        out.append({"d": d, **{k: row.get(k, 0) for k in ("v", "au", "pv", "g", "new", "ai", "chat", "bot", "lib", "pub", "sets", "fk", "kanalmat", "mv", "pr")}})
    last = 0
    for r in out:   # obunachilar soni: yozilmagan kunlarda oldingi qiymat
        c = (s["days"].get(r["d"]) or {}).get("ch")
        if c:
            last = c
        r["ch"] = last
    return out


async def stat_report() -> dict:
    s = await stat_load()
    _day(s)
    now = time.time()
    ser = _series(s, 30)
    users = s["users"]
    week = now - 7 * 86400
    month = now - 30 * 86400
    online = sum(1 for t, _ in ONLINE.values() if now - t < 150)
    pages_now: dict[str, int] = {}
    for t, p in ONLINE.values():
        if now - t < 150:
            pages_now[p.split("/")[0] or "home"] = pages_now.get(p.split("/")[0] or "home", 0) + 1
    tot = lambda k: sum(r.get(k, 0) for r in s["days"].values())
    lib = await lib_load()
    ul = sorted(({"id": int(k), **v} for k, v in users.items()), key=lambda x: -x.get("l", 0))
    return {
        "since": s.get("since"), "now": int(now), "online": online, "pagesNow": pages_now,
        "users": {"total": len(users), "today": len(s["today"]["act"]),
                  "week": sum(1 for u in users.values() if u.get("l", 0) >= week),
                  "month": sum(1 for u in users.values() if u.get("l", 0) >= month),
                  "site": sum(1 for u in users.values() if "site" in u.get("src", [])),
                  "bot": sum(1 for u in users.values() if "bot" in u.get("src", []))},
        "visitors": {"today": len(s["today"]["vis"]), "week": sum(r["v"] for r in ser[-7:]), "month": sum(r["v"] for r in ser)},
        "totals": {"games": tot("g"), "ai": tot("ai"), "chat": tot("chat"), "pv": tot("pv"), "bot": tot("bot"),
                   "lib": tot("lib"), "pub": tot("pub"), "sets": tot("sets"), "pdf": tot("pdf"),
                   "mob": tot("dev_m"), "desk": tot("dev_d"), "fk": tot("fk"), "kpost": tot("kanalmat"),
                   "print": tot("pr")},
        "library": {"sets": len(lib.get("sets", [])), "plays": sum(int(m.get("plays") or 0) for m in lib.get("sets", []))},
        "series": ser,
        "channel": {"subs": ser[-1]["ch"], "week": ser[-1]["ch"] - (ser[-8]["ch"] if ser[-8]["ch"] else ser[-1]["ch"])},
        "src": sorted(s.get("src", {}).items(), key=lambda x: -x[1])[:10],
        "mats": sorted(s.get("mats", {}).items(), key=lambda x: -x[1])[:50],
        "prints": sorted(s.get("prints", {}).items(), key=lambda x: -x[1])[:50],
        "games": sorted(s.get("games", {}).items(), key=lambda x: -x[1])[:60],
        "tools": sorted(s.get("tools", {}).items(), key=lambda x: -x[1])[:20],
        "pages": sorted(s.get("pages", {}).items(), key=lambda x: -x[1])[:15],
        "list": ul[:500],
        "guests": [{"id": k[:8], **v} for k, v in sorted((s.get("guests") or {}).items(), key=lambda x: -x[1].get("l", 0))[:2000]],
        "guestsTotal": len(s.get("guests") or {}),
    }


async def api_admin_stats(request: web.Request) -> web.Response:
    u = site_user(await read_json(request))
    if not u or not ADMIN_ID or u["u"] != ADMIN_ID:
        return jerr("Bu sahifa faqat admin uchun.", 403)
    return web.json_response({"ok": True, "stat": await stat_report()})


@dp.message(Command("stat"))
async def cmd_stat(message: Message) -> None:
    if not ADMIN_ID or message.from_user.id != ADMIN_ID:
        return
    r = await stat_report()
    U, V, T = r["users"], r["visitors"], r["totals"]
    top = "\n".join(f"   {i}. {g} — {n}" for i, (g, n) in enumerate(r["games"][:5], 1)) or "   hali yoʻq"
    last = "\n".join(f"   • {x.get('n') or '—'}{' @' + x['u'] if x.get('u') else ''}" for x in r["list"][:5]) or "   —"
    text = (f"📊 Bilim Kaliti statistikasi ({r['since']} dan beri)\n\n"
            f"🟢 Hozir saytda: {r['online']}\n\n"
            f"👤 Foydalanuvchilar (bot/sayt orqali kirgan): {U['total']}\n"
            f"   bugun faol: {U['today']} · 7 kun: {U['week']} · 30 kun: {U['month']}\n"
            f"   botda: {U['bot']} · saytga kirgan: {U['site']}\n"
            f"👤 Mehmonlar (kirmasdan foydalanayotgan qurilmalar): {r.get('guestsTotal', 0)}\n\n"
            f"🌐 Sayt tashrifchilari: bugun {V['today']} · 7 kun {V['week']} · 30 kun {V['month']}\n"
            f"🎮 Oʻyinlar boshlangan: {T['games']}\n"
            f"✨ AI soʻrovlar: {T['ai']} · chat: {T['chat']}\n"
            f"📚 Kutubxona: {r['library']['sets']} toʻplam, {r['library']['plays']} marta oʻynalgan\n\n"
            f"🏆 Eng koʻp oʻynalgan:\n{top}\n\n🕒 Oxirgi faollar:\n{last}")
    await message.answer(text, reply_markup=InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(text="📊 Batafsil (saytda)", url=SITE_URL + "#/admin")]]))


LIB_REPORTS: dict[str, float] = {}


def lib_mod_on(lib: dict) -> bool:
    """Moderatsiya: yangi toʻplamlar admin tasdigʻidan keyin koʻrinadi (standart — yoqilgan)."""
    return bool(ADMIN_ID) and lib.get("mod", True) is not False


def lib_visible(m: dict) -> bool:
    return m.get("ok", True) is not False


def mod_kb(lid: str, approve: bool = True) -> InlineKeyboardMarkup:
    row = [InlineKeyboardButton(text="✅ Tasdiqlash" if approve else "✅ Qoldirish", callback_data=f"lm:ok:{lid}"),
           InlineKeyboardButton(text="🗑 Oʻchirish", callback_data=f"lm:del:{lid}")]
    return InlineKeyboardMarkup(inline_keyboard=[row, [InlineKeyboardButton(text="👁 Koʻrish", url=f"{SITE_URL}games/bilim.html?g=togri&lib={lid}")]])


async def mod_notify(m: dict, title: str, extra: str = "", approve: bool = True) -> None:
    if not ADMIN_ID:
        return
    items = []
    try:
        items = await lib_items(m)
    except Exception:
        pass
    sample = "\n".join("• " + clip(re.sub(r"<[^>]+>", "", str(it.get("q") or it.get("a") or "")), 90) for it in items[:5])
    txt = (f"{title}\n\n📚 {m.get('name')}\n{m.get('fan')}{' · ' + str(m.get('sinf')) + '-sinf' if m.get('sinf') else ''} · "
           f"{m.get('n')} ta savol\n✍️ {m.get('author')} (id {m.get('uid')})" + (f"\n\n{extra}" if extra else "") +
           (f"\n\nNamuna:\n{sample}" if sample else ""))
    try:
        await bot.send_message(ADMIN_ID, txt[:4000], reply_markup=mod_kb(m["id"], approve), disable_web_page_preview=True)
    except Exception as e:
        log.warning("mod notify: %s", e)


async def lib_remove(lid: str) -> dict | None:
    lib = await lib_load()
    m = next((x for x in lib["sets"] if x.get("id") == lid), None)
    if not m:
        return None
    async with LIB_LOCK:
        lib["sets"] = [x for x in lib["sets"] if x.get("id") != lid]
        LIB_ITEMS.pop(lid, None)
        try:
            await bot.delete_message(LIB_CHAT, m["mid"])
        except Exception:
            pass
        await lib_save_index()
    return m


@dp.callback_query(F.data.startswith("lm:"))
async def on_lib_mod(call: CallbackQuery) -> None:
    if not ADMIN_ID or call.from_user.id != ADMIN_ID:
        await call.answer("Ruxsat yoʻq", show_alert=True)
        return
    _, act, lid = (call.data.split(":", 2) + ["", ""])[:3]
    lib = await lib_load()
    m = next((x for x in lib["sets"] if x.get("id") == lid), None)
    if not m:
        await call.answer("Toʻplam allaqachon oʻchirilgan")
        return
    if act == "ok":
        async with LIB_LOCK:
            m["ok"] = True
            m.pop("rep", None)
            await lib_save_index()
        note = "✅ Tasdiqlandi — kutubxonada koʻrinadi"
    else:
        await lib_remove(lid)
        note = "🗑 Oʻchirildi"
        try:
            await bot.send_message(m["uid"], f"«{m.get('name')}» toʻplami kutubxonadan olib tashlandi (qoidalarga mos kelmadi). "
                                             "Savollarni tekshirib, qayta ulashishingiz mumkin.")
        except Exception:
            pass
    await call.answer(note)
    try:
        await call.message.edit_text((call.message.text or "")[:3800] + f"\n\n{note}")
    except Exception:
        pass


@dp.message(Command("moderatsiya"))
async def cmd_mod(message: Message) -> None:
    if not ADMIN_ID or message.from_user.id != ADMIN_ID:
        return
    lib = await lib_load()
    arg = (message.text or "").split()[1:2]
    if arg and arg[0].lower() in ("on", "off", "yoq", "ochir"):
        async with LIB_LOCK:
            lib["mod"] = arg[0].lower() in ("on", "yoq")
            await lib_save_index()
    wait = [m for m in lib["sets"] if not lib_visible(m)]
    await message.answer(f"🛡 Moderatsiya: {'YOQILGAN' if lib_mod_on(lib) else 'OʻCHIRILGAN'}\n⏳ Tekshiruv kutayotganlar: {len(wait)}\n\n"
                         "Yoqish: /moderatsiya on\nOʻchirish: /moderatsiya off")
    for m in wait[:10]:
        await mod_notify(m, "⏳ Tekshiruv kutmoqda")
    for m in [x for x in lib.get("mats", []) if not lib_visible(x)][:10]:
        await mat_notify(m, "⏳ Galereya varagʻi tekshiruv kutmoqda")


async def api_lib_report(request: web.Request) -> web.Response:
    data = await read_json(request)
    lid, why = clip(data.get("id"), 20), clip(re.sub(r"<[^>]+>", "", str(data.get("why") or "")), 300)
    ip = request.headers.get("X-Forwarded-For", request.remote or "").split(",")[0].strip()
    now = time.time()
    if now - LIB_REPORTS.get(f"{lid}:{ip}", 0) < 86400:
        return web.json_response({"ok": True, "dup": True})
    if sum(1 for k, t in LIB_REPORTS.items() if k.endswith(":" + ip) and now - t < 3600) >= 10:
        return jerr("Juda koʻp shikoyat. Keyinroq urinib koʻring.", 429)
    LIB_REPORTS[f"{lid}:{ip}"] = now
    if len(LIB_REPORTS) > 5000:
        for k in [k for k, t in LIB_REPORTS.items() if now - t > 86400]:
            LIB_REPORTS.pop(k, None)
    lib = await lib_load()
    m = next((x for x in lib["sets"] if x.get("id") == lid), None)
    if not m:
        return jerr("Toʻplam topilmadi", 404)
    u = site_user(data) if data.get("token") else None
    async with LIB_LOCK:
        m["rep"] = int(m.get("rep") or 0) + 1
        hidden = m["rep"] >= 3 and m.get("ok", True) is not False and m.get("uid") != ADMIN_ID
        if hidden:
            m["ok"] = False
        await lib_save_index()
    await mod_notify(m, f"⚠️ Shikoyat ({m['rep']}-chi)" + (" — toʻplam vaqtincha yashirildi" if hidden else ""),
                     (f"Sabab: {why}\n" if why else "") + (f"Kimdan: {u.get('n')}" if u else "Kimdan: mehmon"), approve=False)
    return web.json_response({"ok": True})


# ===================== MATERIALLAR GALEREYASI =====================
# Varaqning oʻzi emas, uning sozlamalari saqlanadi (generator + variant raqami) — sayt varaqni aynan qayta yaratadi.
MAT_GENS = {
    "husnixat": {"matn": 40, "yozuv": 8, "tur": 10, "qator": 4, "olcham": 8, "ism": 1},
    "karra": {"tur": 10, "n": 3, "kalit": 1, "seed": 6},
    "misollar": {"sinf": 2, "mavzu": 40, "soni": 4, "kalit": 1, "seed": 6},
    "rang": {"rasm": 12, "daraja": 8, "kalit": 1, "seed": 6},
    "diktant": {"sinf": 2, "mavzu": 40, "soni": 4, "nusxa": 3, "seed": 6},
    "qator": {"tur": 10, "daraja": 6, "soni": 2, "kalit": 1, "seed": 6},
    "ortiqcha": {"daraja": 6, "soni": 2, "kalit": 1, "seed": 6},
    "sudoku": {"olcham": 1, "belgi": 6, "daraja": 6, "soni": 1, "kalit": 1, "seed": 6},
    "shifr": {"matn": 60, "soni": 1, "kalit": 1, "seed": 6},
    "farq": {"soni": 2, "rang": 8, "sahna": 8, "rejim": 8, "vaqt": 2, "kalit": 1, "seed": 6},
    "xotira": {"soni": 1, "vaqt": 2, "rang": 8, "kalit": 1, "seed": 6},
    "sanash": {"daraja": 6, "rang": 8, "kalit": 1, "seed": 6},
    "nuqta": {"rasm": 12, "soni": 2, "kalit": 1},
    "soat": {"tur": 5, "daraja": 8, "soni": 1, "kalit": 1, "seed": 6},
    "rangkontur": {"rasm": 12, "daraja": 5, "kalit": 1, "seed": 6},
    "bogin": {"tur": 5, "uzun": 8, "soni": 2, "kalit": 1, "seed": 6},
    "matn": {"id": 16, "tur": 8, "kalit": 1, "seed": 6},
    "kartochka": {"tur": 10, "soni": 2, "kalit": 1, "seed": 6},
    "hisobot": {"tur": 8},
    "ragbat": {"tur": 10, "kun": 2, "ism": 40, "sabab": 70},
    "rasmkarta": {"mavzu": 10, "soz": 1, "seed": 6},
    "yashirin": {"mavzu": 10, "rang": 1, "daraja": 6, "soni": 2, "kalit": 1, "seed": 6},
    "diplom": {"tur": 8, "rang": 8, "ism": 50, "sabab": 90, "maktab": 50, "yil": 12},
    "ingliz": {"mavzu": 10, "tur": 8, "soni": 2, "kalit": 1, "seed": 6},
    "rus": {"mavzu": 10, "tur": 8, "soni": 2, "kalit": 1, "seed": 6},
    "qidiruv": {"til": 2, "mavzu": 12, "daraja": 6, "soni": 2, "kalit": 1, "seed": 6},
    "mental": {"amal": 4, "daraja": 3, "soni": 3, "kalit": 1, "seed": 6},
    "tezkor": {"amal": 10, "oraliq": 3, "jadval": 8, "soni": 3, "kalit": 1, "seed": 6},
    "butun": {"amal": 12, "oraliq": 2, "soni": 2, "oqi": 1, "qoida": 1, "kalit": 1, "seed": 6},
    "qochish": {"sinf": 2, "mavzu": 12, "kalit": 1, "seed": 6},
    "krossmat": {"daraja": 6, "bank": 1, "kalit": 1, "seed": 6},
    "summa": {"daraja": 6, "soni": 1, "kalit": 1, "seed": 6},
    "yolak": {"daraja": 6, "kalit": 1, "seed": 6},
    "mantiq": {"daraja": 6, "kalit": 1, "seed": 6},
    "sozkross": {"til": 2, "mavzu": 12, "daraja": 6, "kalit": 1, "seed": 6},
    "fanlar": {"fan": 12, "mavzu": 12, "tur": 8, "soni": 2, "kalit": 1, "seed": 6},
}
MAT_PER_TEACHER = 100


def mat_meta(m: dict) -> dict:
    return {k: m.get(k) for k in ("id", "gen", "opts", "title", "sinf", "author", "t", "prints")}


def mat_kb(mid: str, approve: bool = True) -> InlineKeyboardMarkup:
    row = [InlineKeyboardButton(text="✅ Tasdiqlash" if approve else "✅ Qoldirish", callback_data=f"mm:ok:{mid}"),
           InlineKeyboardButton(text="🗑 Oʻchirish", callback_data=f"mm:del:{mid}")]
    return InlineKeyboardMarkup(inline_keyboard=[row, [InlineKeyboardButton(text="👁 Koʻrish", url=f"{SITE_URL}#/material/galereya/{mid}")]])


async def mat_notify(m: dict, title: str, extra: str = "", approve: bool = True) -> None:
    if not ADMIN_ID:
        return
    txt = (f"{title}\n\n📄 {m.get('title')}\n{m.get('gen')}{' · ' + str(m.get('sinf')) + '-sinf' if m.get('sinf') else ''}\n"
           f"✍️ {m.get('author')} (id {m.get('uid')})" + (f"\n\n{extra}" if extra else ""))
    try:
        await bot.send_message(ADMIN_ID, txt[:4000], reply_markup=mat_kb(m["id"], approve), disable_web_page_preview=True)
    except Exception as e:
        log.warning("mat notify: %s", e)


async def api_mat_share(request: web.Request) -> web.Response:
    global LIB_DIRTY
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    if not LIB_CHAT:
        return jerr("Galereya hali ulanmagan (administrator LIBRARY_CHAT_ID ni qoʻshishi kerak).", 503)
    gen = clip(data.get("gen"), 20)
    spec = MAT_GENS.get(gen)
    raw = data.get("opts") if isinstance(data.get("opts"), dict) else {}
    if not spec or not raw:
        return jerr("Notoʻgʻri varaq")
    opts = {k: clip(re.sub(r"<[^>]*>", "", str(raw.get(k) or "")), n) for k, n in spec.items() if raw.get(k) not in (None, "")}
    title = clip(re.sub(r"<[^>]*>", "", str(data.get("title") or "")), 80)
    if len(title) < 3:
        return jerr("Varaq nomini yozing (kamida 3 harf).")
    lib = await lib_load()
    mats = lib.setdefault("mats", [])
    uid = u["u"]
    if sum(1 for m in mats if m.get("uid") == uid) >= MAT_PER_TEACHER:
        return jerr(f"Bitta oʻqituvchi koʻpi bilan {MAT_PER_TEACHER} ta varaq ulasha oladi.")
    sig = hashlib.md5(json.dumps([gen, opts], sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:12]
    if any(m.get("sig") == sig for m in mats):
        return jerr("Aynan shu varaq galereyada allaqachon bor.")
    mid = secrets.token_hex(4)
    m = {"id": mid, "gen": gen, "opts": opts, "title": title, "sinf": clip(data.get("sinf"), 4), "author": u["n"], "uid": uid,
         "t": int(time.time()), "prints": 0, "sig": sig, "ok": not lib_mod_on(lib) or uid == ADMIN_ID}
    async with LIB_LOCK:
        mats.insert(0, m)
        try:
            await lib_save_index()
        except Exception as e:
            mats.remove(m)
            log.warning("mat share: %s", e)
            return jerr("Saqlab boʻlmadi. Birozdan keyin urinib koʻring.", 502)
    stat_inc("matpub")
    if not m["ok"]:
        await mat_notify(m, "🆕 Galereyaga yangi varaq — tekshirib tasdiqlang")
    return web.json_response({"ok": True, "id": mid, "wait": not m["ok"]})


async def api_mat_list(request: web.Request) -> web.Response:
    data = await read_json(request)
    lib = await lib_load()
    u = site_user(data) if data.get("token") else None
    one = clip(data.get("id"), 20)
    res = []
    for m in lib.get("mats", []):
        own = bool(u and (u["u"] == m.get("uid") or u["u"] == ADMIN_ID))
        if not lib_visible(m) and not own and m.get("id") != one:
            continue
        x = mat_meta(m)
        x["mine"] = own
        if not lib_visible(m):
            x["wait"] = True
        res.append(x)
    return web.json_response({"ok": True, "on": bool(LIB_CHAT), "mats": res[:400]})


async def api_mat_print(request: web.Request) -> web.Response:
    global LIB_DIRTY
    mid = clip((await read_json(request)).get("id"), 20)
    lib = await lib_load()
    m = next((x for x in lib.get("mats", []) if x.get("id") == mid), None)
    if m:
        m["prints"] = int(m.get("prints") or 0) + 1
        LIB_DIRTY = True
    return web.json_response({"ok": True})


async def api_mat_delete(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    mid = clip(data.get("id"), 20)
    lib = await lib_load()
    m = next((x for x in lib.get("mats", []) if x.get("id") == mid), None)
    if not m:
        return jerr("Topilmadi", 404)
    if m.get("uid") != u["u"] and u["u"] != ADMIN_ID:
        return jerr("Faqat oʻzingiz ulashgan varaqni oʻchira olasiz.", 403)
    async with LIB_LOCK:
        lib["mats"] = [x for x in lib["mats"] if x.get("id") != mid]
        await lib_save_index()
    return web.json_response({"ok": True})


async def api_mat_report(request: web.Request) -> web.Response:
    data = await read_json(request)
    mid, why = clip(data.get("id"), 20), clip(re.sub(r"<[^>]+>", "", str(data.get("why") or "")), 300)
    ip = request.headers.get("X-Forwarded-For", request.remote or "").split(",")[0].strip()
    now = time.time()
    key = f"mat:{mid}:{ip}"
    if now - LIB_REPORTS.get(key, 0) < 86400:
        return web.json_response({"ok": True, "dup": True})
    if sum(1 for k, t in LIB_REPORTS.items() if k.endswith(":" + ip) and now - t < 3600) >= 10:
        return jerr("Juda koʻp shikoyat. Keyinroq urinib koʻring.", 429)
    LIB_REPORTS[key] = now
    lib = await lib_load()
    m = next((x for x in lib.get("mats", []) if x.get("id") == mid), None)
    if not m:
        return jerr("Topilmadi", 404)
    async with LIB_LOCK:
        m["rep"] = int(m.get("rep") or 0) + 1
        hidden = m["rep"] >= 3 and m.get("ok", True) is not False and m.get("uid") != ADMIN_ID
        if hidden:
            m["ok"] = False
        await lib_save_index()
    await mat_notify(m, f"⚠️ Shikoyat ({m['rep']}-chi)" + (" — varaq vaqtincha yashirildi" if hidden else ""),
                     f"Sabab: {why}" if why else "", approve=False)
    return web.json_response({"ok": True})


@dp.callback_query(F.data.startswith("mm:"))
async def on_mat_mod(call: CallbackQuery) -> None:
    if not ADMIN_ID or call.from_user.id != ADMIN_ID:
        await call.answer("Ruxsat yoʻq", show_alert=True)
        return
    _, act, mid = (call.data.split(":", 2) + ["", ""])[:3]
    lib = await lib_load()
    m = next((x for x in lib.get("mats", []) if x.get("id") == mid), None)
    if not m:
        await call.answer("Varaq allaqachon oʻchirilgan")
        return
    async with LIB_LOCK:
        if act == "ok":
            m["ok"] = True
            m.pop("rep", None)
            note = "✅ Tasdiqlandi — galereyada koʻrinadi"
        else:
            lib["mats"] = [x for x in lib["mats"] if x.get("id") != mid]
            note = "🗑 Oʻchirildi"
        await lib_save_index()
    await call.answer(note)
    try:
        await call.message.edit_text((call.message.text or "")[:3800] + f"\n\n{note}")
    except Exception:
        pass


def lib_meta(m: dict) -> dict:
    return {k: m.get(k) for k in ("id", "name", "fan", "sinf", "mavzu", "author", "n", "mc", "kind", "t", "plays")}


async def api_lib_list(request: web.Request) -> web.Response:
    data = await read_json(request)
    lib = await lib_load()
    fan, sinf, qq = clip(data.get("fan"), 60), clip(data.get("sinf"), 10), clip(data.get("q"), 60).lower()
    u = site_user(data) if data.get("token") else None
    res = []
    for m in lib["sets"]:
        own = bool(u and (u["u"] == m.get("uid") or u["u"] == ADMIN_ID))
        if not lib_visible(m) and not own:
            continue
        if fan and m.get("fan") != fan:
            continue
        if sinf and str(m.get("sinf")) != sinf:
            continue
        if qq and qq not in f"{m.get('name','')} {m.get('mavzu','')} {m.get('author','')}".lower():
            continue
        x = lib_meta(m)
        x["mine"] = own
        if not lib_visible(m):
            x["wait"] = True
        res.append(x)
    order = str(data.get("sort", "new"))
    if order == "top":
        res.sort(key=lambda m: -(m.get("plays") or 0))
    return web.json_response({"ok": True, "on": bool(LIB_CHAT), "sets": res[:300]})


async def lib_items(meta: dict) -> list:
    lid = meta["id"]
    if lid not in LIB_ITEMS:
        d = json.loads((await bot.download(meta["fid"])).read().decode("utf-8"))
        LIB_ITEMS[lid] = norm_items(d.get("items") if isinstance(d, dict) else d)
    return LIB_ITEMS[lid]


async def api_lib_get(request: web.Request) -> web.Response:
    lid = clip((await read_json(request)).get("id"), 20)
    lib = await lib_load()
    m = next((x for x in lib["sets"] if x.get("id") == lid), None)
    if not m:
        return jerr("Topilmadi", 404)
    try:
        items = await lib_items(m)
    except Exception as e:
        log.warning("lib_get: %s", e)
        return jerr("Yuklab boʻlmadi", 502)
    return web.json_response({"ok": True, "set": {**lib_meta(m), "items": items}})


async def api_lib_play(request: web.Request) -> web.Response:
    global LIB_DIRTY
    lid = clip((await read_json(request)).get("id"), 20)
    lib = await lib_load()
    m = next((x for x in lib["sets"] if x.get("id") == lid), None)
    if m:
        m["plays"] = int(m.get("plays") or 0) + 1
        LIB_DIRTY = True
        stat_inc("lib")
    return web.json_response({"ok": True})


async def api_lib_publish(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    if not LIB_CHAT:
        return jerr("Kutubxona hali ulanmagan (administrator LIBRARY_CHAT_ID ni qoʻshishi kerak).", 503)
    uid = u["u"]
    s = next((x for x in await load_sets(uid) if x["id"] == str(data.get("set_id"))), None)
    if not s:
        return jerr("Toʻplam topilmadi")
    items = norm_items(s["items"])
    if len(items) < (2 if set_kind(items) in ("order", "group") else 4):
        return jerr("Kutubxonaga kamida 4 ta savolli toʻplam qoʻshiladi.")
    name = clip(data.get("name") or s["name"], 60)
    fan, sinf, mavzu = clip(data.get("fan"), 60) or "Matematika", clip(data.get("sinf"), 10), clip(data.get("mavzu"), 100)
    lib = await lib_load()
    if sum(1 for m in lib["sets"] if m.get("uid") == uid) >= 60:
        return jerr("Bitta oʻqituvchi koʻpi bilan 60 ta toʻplam ulasha oladi.")
    if any(m.get("uid") == uid and m.get("src") == s["id"] for m in lib["sets"]):
        return jerr("Bu toʻplam kutubxonada allaqachon bor.")
    try:
        lid = await lib_add(uid, u["n"], s["id"], name, fan, sinf, mavzu, items)
    except Exception as e:
        log.warning("publish: %s", e)
        return jerr("Kanalga yozib boʻlmadi. Bot kanalda administrator ekanini tekshiring.", 502)
    m = next((x for x in lib["sets"] if x.get("id") == lid), {})
    return web.json_response({"ok": True, "id": lid, "wait": not lib_visible(m)})


def items_sig(items: list) -> str:
    return hashlib.md5(json.dumps(items, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:12]


async def lib_add(uid: int, author: str, src: str, name: str, fan: str, sinf: str, mavzu: str, items: list, auto: bool = False) -> str:
    """Toʻplamni kutubxona kanaliga yozadi va roʻyxatga qoʻshadi (xato boʻlsa — exception)."""
    lib = await lib_load()
    lid = secrets.token_hex(4)
    payload = {"name": name, "fan": fan, "sinf": sinf, "mavzu": mavzu, "author": author, "items": items}
    async with LIB_LOCK:
        doc = await bot.send_document(
            LIB_CHAT, BufferedInputFile(json.dumps(payload, ensure_ascii=False).encode("utf-8"), filename=f"{lid}.json"),
            caption=f"📚 {name}\n{fan}{' · ' + sinf + '-sinf' if sinf else ''} · {len(items)} ta savol\n✍️ {author}"[:1000],
            disable_notification=True)
        lib["sets"].insert(0, {"id": lid, "name": name, "fan": fan, "sinf": sinf, "mavzu": mavzu, "author": author, "uid": uid,
                               "src": src, "n": len(items), "mc": any("o" in it for it in items), "kind": set_kind(items), "t": int(time.time()),
                               "plays": 0, "fid": doc.document.file_id, "mid": doc.message_id, "sig": items_sig(items), "auto": auto,
                               "ok": not lib_mod_on(lib) or uid == ADMIN_ID})
        LIB_ITEMS[lid] = items
        await lib_save_index()
    stat_inc("pub")
    meta = next((x for x in lib["sets"] if x.get("id") == lid), None)
    if meta and not meta.get("ok"):
        await mod_notify(meta, "🆕 Kutubxonaga yangi toʻplam — tekshirib tasdiqlang")
    return lid


# Yangi yaratilgan har bir toʻplam avtomatik kutubxonaga ham tushadi (hammaga koʻrinadi).
# Oʻchirish uchun Render'da AUTO_PUBLISH=0 qoʻyiladi.
AUTO_PUB = os.environ.get("AUTO_PUBLISH", "1").strip() != "0"
AUTO_PER_TEACHER = 60


async def lib_auto(uid: int, s: dict, sinf: str = "", mavzu: str = "") -> None:
    if not LIB_CHAT:
        return
    try:
        items = norm_items(s.get("items"))
        if len(items) < (2 if set_kind(items) in ("order", "group") else 4):
            return
        lib = await lib_load()
        sig = items_sig(items)
        if any(m.get("sig") == sig or (m.get("uid") == uid and m.get("src") == s["id"]) for m in lib["sets"]):
            return   # aynan shu savollar kutubxonada allaqachon bor
        if sum(1 for m in lib["sets"] if m.get("uid") == uid) >= AUTO_PER_TEACHER:
            return
        st = (STAT or {}).get("users", {}).get(str(uid)) or {}
        author = st.get("n") or "Oʻqituvchi"
        await lib_add(uid, author, s["id"], s["name"], s.get("fan") or "Matematika", sinf, mavzu, items, auto=True)
    except Exception as e:
        log.warning("lib_auto: %s", e)


async def lib_unlink(uid: int, sid: str) -> None:
    """Oʻqituvchi toʻplamini oʻchirsa, avtomatik ulashilgan nusxasi ham kutubxonadan olinadi."""
    if not LIB_CHAT:
        return
    try:
        lib = await lib_load()
        gone = [m for m in lib["sets"] if m.get("uid") == uid and m.get("src") == sid and m.get("auto")]
        if not gone:
            return
        async with LIB_LOCK:
            lib["sets"] = [m for m in lib["sets"] if m not in gone]
            for m in gone:
                LIB_ITEMS.pop(m["id"], None)
                try:
                    await bot.delete_message(LIB_CHAT, m["mid"])
                except Exception:
                    pass
            await lib_save_index()
    except Exception as e:
        log.warning("lib_unlink: %s", e)


async def api_lib_delete(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    lib = await lib_load()
    lid = clip(data.get("id"), 20)
    m = next((x for x in lib["sets"] if x.get("id") == lid), None)
    if not m or (m.get("uid") != u["u"] and u["u"] != ADMIN_ID):
        return jerr("Ruxsat yoʻq", 403)
    async with LIB_LOCK:
        lib["sets"] = [x for x in lib["sets"] if x.get("id") != lid]
        LIB_ITEMS.pop(lid, None)
        try:
            await bot.delete_message(LIB_CHAT, m["mid"])
        except Exception:
            pass
        await lib_save_index()
    return web.json_response({"ok": True})


async def api_sets_save(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    items = norm_items(data.get("items"))
    if not items:
        return jerr("Birorta ham toʻgʻri savol topilmadi.")
    s, dropped = await add_set(u["u"], clip(data.get("name"), 60) or "Oʻz savollarim", items, "own", clip(data.get("fan"), 60),
                               sinf=clip(data.get("sinf"), 10), pub=data.get("pub", True) is not False)
    warn = []
    if is_math(clip(data.get("fan"), 60)):
        try:
            warn = [[i, m] for i, m in mcheck.warnings(items)][:20]
        except Exception as e:
            log.warning("mcheck save: %s", e)
    return web.json_response({"ok": True, "set": {"id": s["id"], "name": s["name"], "fan": s.get("fan", ""), "items": s["items"]},
                              "dropped": dropped, "warn": warn})


async def api_sets_delete(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    sid = str(data.get("id", ""))
    async with lock_for(u["u"]):
        sets = await load_sets(u["u"])
        if not any(s["id"] == sid for s in sets):
            return jerr("Topilmadi", 404)
        await save_sets(u["u"], [s for s in sets if s["id"] != sid])
    asyncio.create_task(lib_unlink(u["u"], sid))
    return web.json_response({"ok": True})


MC_PROMPT = """Sen «{fan}» fani oʻqituvchisining yordamchisisan. Sinf: {sinf}. Mavzu: «{topic}».
Shu mavzuda {n} ta QISQA test savoli tuz:
- savol bitta qisqa gap, oʻquvchi 10–20 soniyada javob beradi; diqqat, mantiq va qiziqishni oshirsin;
- har savolda 4 ta qisqa variant (1–4 soʻz), faqat bittasi toʻgʻri, qolganlari ishonarli xato;
- faktlar aniq va xatosiz boʻlsin, sinf darajasiga mos boʻlsin;
- til: {lang}.
Faqat JSON qaytar, har doim BIRINCHI variant — toʻgʻri javob:
{{"name": "toʻplam uchun qisqa nom", "items": [{{"q": "savol", "o": ["toʻgʻri", "xato", "xato", "xato"]}}]}}"""


async def gemini_mc(fan: str, sinf: str, topic: str, lang: str, n: int = 12, extra: str = "", file: dict | list | None = None) -> tuple[str, list]:
    text = MC_PROMPT.format(fan=fan, sinf=sinf or "koʻrsatilmagan", topic=topic, n=n, lang=lang)
    if extra:
        text += f"\nOʻqituvchining qoʻshimcha istagi: {extra}"
    parts = []
    if file:
        parts.extend(file if isinstance(file, list) else [{"inline_data": file}])
        text += "\nIlova qilingan manbaga (rasm, PDF yoki hujjat matni) tayanib tuz."
    parts.append({"text": text})
    obj = parse_json_text(await gemini_call([{"role": "user", "parts": parts}], temperature=0.8))
    raw = obj.get("items") if isinstance(obj, dict) else obj
    items = norm_items([{**it, "c": 0} for it in raw if isinstance(it, dict)] if isinstance(raw, list) else [])
    items = [it for it in items if "o" in it and len(it["o"]) == 4]
    return str((obj.get("name") if isinstance(obj, dict) else "") or topic)[:60], items


# ---- yangi oʻyin turlari uchun AI formatlari ----
KIND_FMT = {
    "tf": ("{n} ta QISQA gap (har biri bitta aniq fakt) tuz: taxminan yarmi toʻgʻri, yarmi notoʻgʻri. Notoʻgʻri gaplar ishonarli, "
           "lekin shubhasiz xato boʻlsin; «baʼzan», «koʻpincha» kabi noaniq soʻzlarni ishlatma.\n"
           'JSON: {{"name": "toʻplam nomi", "items": [{{"q": "gap", "t": 1}}]}}  (t: 1 — toʻgʻri, 0 — notoʻgʻri)'),
    "pair": ("{n} ta JUFT tuz: chapda atama, soʻz yoki sana; oʻngda unga mos qisqa javob (taʼrif, tarjima, voqea, belgi) — 1–6 soʻz. "
             "Har bir juft yagona boʻlsin, oʻng tomonlar bir-biriga oʻxshab adashtirmasin.\n"
             'JSON: {{"name": "toʻplam nomi", "items": [{{"a": "chap", "b": "oʻng"}}]}}'),
    "order": ("{n} ta TARTIBGA SOLISH topshirigʻi tuz: har birida 4–6 ta qisqa element (1–6 soʻz) TOʻGʻRI ketma-ketlikda "
              "(xronologiya, jarayon bosqichlari, kattalik tartibi). Tartib aniq va bahssiz boʻlsin; kerak boʻlsa sanani qavsda yoz.\n"
              'JSON: {{"name": "toʻplam nomi", "items": [{{"q": "topshiriq matni", "s": ["birinchi", "ikkinchi", "uchinchi", "toʻrtinchi"]}}]}}'),
    "group": ("{n} ta GURUHLARGA AJRATISH topshirigʻi tuz: har birida 2–3 ta guruh nomi va har guruhga 3–5 tadan qisqa soʻz yoki tushuncha. "
              "Har bir soʻz faqat bitta guruhga shubhasiz tegishli boʻlsin.\n"
              'JSON: {{"name": "toʻplam nomi", "items": [{{"q": "topshiriq", "g": [{{"n": "guruh nomi", "w": ["soʻz", "soʻz", "soʻz"]}}]}}]}}'),
}
KIND_N = {"tf": 14, "pair": 12, "order": 5, "group": 3}
KIND_ALIAS = {"togri": "tf", "juft": "pair", "jlash": "pair", "tartib": "order", "guruh": "group"}


async def gemini_kind(kind: str, fan: str, sinf: str, topic: str, lang: str, extra: str = "", file: dict | list | None = None) -> tuple[str, list]:
    text = (f"Sen «{fan}» fani oʻqituvchisining yordamchisisan. Sinf: {sinf or 'koʻrsatilmagan'}. Mavzu: «{topic}». "
            f"Sinfda guruh oʻyini uchun material tuz. Faktlar aniq va xatosiz, sinf darajasiga mos boʻlsin. Til: {lang}.\n"
            + KIND_FMT[kind].format(n=KIND_N[kind]) + "\nFaqat JSON qaytar.")
    if extra:
        text += f"\nOʻqituvchining qoʻshimcha istagi: {extra}"
    parts = []
    if file:
        parts.extend(file if isinstance(file, list) else [{"inline_data": file}])
        text += "\nIlova qilingan manbaga (rasm, PDF yoki hujjat matni) tayanib tuz."
    parts.append({"text": text})
    obj = parse_json_text(await gemini_call([{"role": "user", "parts": parts}], temperature=0.7))
    raw = obj.get("items") if isinstance(obj, dict) else obj
    items = [it for it in norm_items(raw) if item_kind(it) == kind]
    return str((obj.get("name") if isinstance(obj, dict) else "") or topic)[:60], items


# ===================== SAYT: kirish, AI vositalari, chat =====================
SITE_ORIGINS = {o.strip().rstrip("/") for o in os.environ.get(
    "SITE_ORIGINS", "https://bilimkaliti.github.io,https://bilim-kaliti.github.io,https://mashrapovbehruz805-crypto.github.io").split(",") if o.strip()}
SITE_SECRET = hashlib.sha256(b"bk-site:" + TOKEN.encode()).digest()
LOGIN_CODES: dict[str, dict] = {}
LOGIN_TTL = 600
BOT_USERNAME = os.environ.get("BOT_USERNAME", "bilimkaliti_bot")


def _b64(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


def make_token(uid: int, name: str) -> str:
    payload = _b64(json.dumps({"u": uid, "n": name, "e": int(time.time()) + 90 * 86400}).encode())
    sig = hmac.new(SITE_SECRET, payload.encode(), hashlib.sha256).hexdigest()[:40]
    return f"{payload}.{sig}"


def read_token(tok: str) -> dict | None:
    try:
        payload, sig = tok.split(".", 1)
        good = hmac.new(SITE_SECRET, payload.encode(), hashlib.sha256).hexdigest()[:40]
        if not hmac.compare_digest(sig, good):
            return None
        data = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
        return data if data.get("e", 0) > time.time() else None
    except Exception:
        return None


@web.middleware
async def cors(request: web.Request, handler):
    origin = request.headers.get("Origin", "").rstrip("/")
    is_api = request.path.startswith("/api/")
    if request.method == "OPTIONS" and is_api:
        resp = web.Response(status=204)
    else:
        resp = await handler(request)
    if is_api and origin in SITE_ORIGINS:
        resp.headers["Access-Control-Allow-Origin"] = origin
        resp.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
        resp.headers["Access-Control-Max-Age"] = "86400"
        resp.headers["Vary"] = "Origin"
    return resp


async def read_json(request: web.Request) -> dict:
    try:
        data = await request.json()
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def site_user(data: dict) -> dict | None:
    u = read_token(str(data.get("token", "")))
    if u:
        stat_user(u["u"], u.get("n", ""), "", "site")
    return u


def jerr(msg: str, status: int = 400, **kw) -> web.Response:
    return web.json_response({"ok": False, "error": msg, **kw}, status=status)


async def api_ping(request: web.Request) -> web.Response:
    return web.json_response({"ok": True})


async def api_login_start(request: web.Request) -> web.Response:
    now = time.time()
    for c in [c for c, r in LOGIN_CODES.items() if now - r["t"] > LOGIN_TTL]:
        LOGIN_CODES.pop(c, None)
    if len(LOGIN_CODES) > 5000:
        return jerr("busy", 429)
    code = secrets.token_urlsafe(12)
    LOGIN_CODES[code] = {"t": now}
    return web.json_response({"ok": True, "code": code, "url": f"https://t.me/{BOT_USERNAME}?start=login_{code}"})


async def api_login_check(request: web.Request) -> web.Response:
    code = str((await read_json(request)).get("code", ""))
    rec = LOGIN_CODES.get(code)
    if not rec or time.time() - rec["t"] > LOGIN_TTL:
        LOGIN_CODES.pop(code, None)
        return web.json_response({"ok": False, "expired": True})
    if "uid" not in rec:
        return web.json_response({"ok": False, "wait": True})
    LOGIN_CODES.pop(code, None)
    return web.json_response({"ok": True, "token": make_token(rec["uid"], rec["name"]), "name": rec["name"]})


async def api_me(request: web.Request) -> web.Response:
    u = site_user(await read_json(request))
    if not u:
        return jerr("auth", 401)
    return web.json_response({"ok": True, "name": u["n"], "gen": ai_left(u["u"]), "chat": ai_left(u["u"], "chat"),
                              "admin": bool(ADMIN_ID and u["u"] == ADMIN_ID)})


async def gemini_call(contents: list, system: str | None = None, json_out: bool = True,
                      max_tokens: int = 8192, temperature: float = 0.8, tools: list | None = None) -> str:
    timeout = aiohttp.ClientTimeout(total=150)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        model = await gemini_model(session)
        cfg = {"temperature": temperature, "maxOutputTokens": max_tokens}
        if json_out and not tools:
            cfg["responseMimeType"] = "application/json"
        body = {"contents": contents, "generationConfig": cfg}
        if tools:
            body["tools"] = tools
        if system:
            body["systemInstruction"] = {"parts": [{"text": system}]}
        async with session.post(f"{GEM_API}/{model}:generateContent", json=body,
                                headers={"x-goog-api-key": GEMINI_KEY}) as r:
            if r.status == 429:
                raise RuntimeError("limit")
            if r.status == 404:
                global _MODEL
                _MODEL = None
            data = await r.json(content_type=None)
            if r.status != 200:
                raise RuntimeError(f"http {r.status}: {str(data)[:300]}")
    cand = (data.get("candidates") or [{}])[0]
    parts = (cand.get("content") or {}).get("parts") or []
    text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
    if not text:
        raise RuntimeError("empty: " + str(cand.get("finishReason")))
    return text


def parse_json_text(text: str):
    text = text.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1] if "\n" in text else text
        text = text.rsplit("```", 1)[0]
    try:
        return json.loads(text)
    except Exception:
        a, b = text.find("{"), text.rfind("}")
        return json.loads(text[a:b + 1])


LANGS = {"uz": "oʻzbek tili, lotin yozuvi (oʻ, gʻ harflari bilan)", "ru": "rus tili", "en": "ingliz tili"}

TOOL_PROMPTS = {
    "test": ("{n} ta test savoli tuz. Qiyinligi: {qiyinlik}. Har savolda 4 ta javob varianti, faqat bittasi toʻgʻri; "
             "toʻgʻri javob oʻrni har xil boʻlsin; har biriga qisqa izoh yoz.\n"
             'JSON: {{"title": "...", "items": [{{"q": "savol", "options": ["A", "B", "C", "D"], "correct": 0, "explain": "..."}}]}}'),
    "krossvord": ("Krossvord uchun {n} ta soʻz va topishmoq (savol) tuz. Har bir soʻz — BITTA soʻz, 3–12 harf, "
                  "boʻsh joy, raqam va chiziqchasiz; asosiy atamalar boʻlsin; savollar qisqa va aniq.\n"
                  'JSON: {{"title": "...", "words": [{{"word": "SOʻZ", "clue": "savol"}}]}}'),
    "fleshkarta": ("{n} ta fleshkarta tuz: old tomonida savol yoki atama, orqa tomonida qisqa javob yoki taʼrif.\n"
                   'JSON: {{"title": "...", "cards": [{{"front": "...", "back": "..."}}]}}'),
    "glossariy": ("Mavzu boʻyicha {n} ta asosiy atamadan iborat glossariy tuz: atama, aniq taʼrif va qisqa misol.\n"
                  'JSON: {{"title": "...", "items": [{{"term": "...", "def": "...", "example": "..."}}]}}'),
    "tarqatma": ("Oʻquvchilar uchun tarqatma material tuz: qisqa kirish, 2–4 ta boʻlimda asosiy nazariya (sodda tilda), "
                 "3 ta yechilgan namuna va {n} ta mustaqil mashq (javoblari bilan).\n"
                 'JSON: {{"title": "...", "intro": "...", "sections": [{{"h": "...", "text": "..."}}], '
                 '"examples": [{{"q": "...", "a": "yechim"}}], "exercises": [{{"q": "...", "a": "javob"}}]}}'),
    "dars": ("{vaqt} daqiqalik dars ishlanma tuz (Oʻzbekiston maktablari uchun odatiy shaklda). Dars turi, metodlar, "
             "jihozlar, uch maqsad (taʼlimiy, tarbiyaviy, rivojlantiruvchi), darsning borishi bosqichlari "
             "(tashkiliy qism, uy vazifasini soʻrash, yangi mavzu bayoni, mustahkamlash, baholash, uyga vazifa) — "
             "har bosqichda vaqt, oʻqituvchi faoliyati va oʻquvchi faoliyati; kamida bitta interaktiv metod yoki oʻyin.\n"
             'JSON: {{"title": "...", "meta": {{"turi": "...", "metodlar": "...", "jihozlar": "..."}}, '
             '"goals": {{"talimiy": "...", "tarbiyaviy": "...", "rivojlantiruvchi": "..."}}, '
             '"stages": [{{"name": "...", "time": "5 daqiqa", "teacher": "...", "students": "..."}}], '
             '"homework": "...", "assessment": "..."}}'),
    "ishreja": ("Kalendar-tematik ish reja tuz: {davr}, haftasiga {soat} soat. Oʻzbekiston davlat taʼlim standarti va "
                "oʻquv dasturiga imkon qadar mos boʻlsin; mavzular mantiqiy ketma-ketlikda, takrorlash va nazorat "
                "ishlari bilan.\n"
                'JSON: {{"title": "...", "rows": [{{"n": 1, "topic": "...", "hours": 1, "type": "yangi mavzu / mustahkamlash / nazorat"}}], '
                '"notes": "..."}}'),
    "metodik": ("Oʻqituvchilar uchun metodik qoʻllanma tuz: mavzuni oʻqitishning maqsadi, asosiy tushunchalar, "
                "oʻqitish usullari va bosqichlari, oʻquvchilar koʻp qiladigan xatolar, interaktiv metodlar va oʻyinlar, "
                "baholash. 5–8 ta boʻlim.\n"
                'JSON: {{"title": "...", "sections": [{{"h": "...", "paras": ["..."], "bullets": ["..."]}}]}}'),
    "taqdimot": ("{n} ta slayddan iborat dars taqdimoti tuz. Har slaydda qisqa sarlavha, 3–5 ta qisqa band "
                 "(har biri 12 soʻzdan oshmasin), mos bitta emoji va oʻqituvchi uchun izoh. Birinchi slayd — kirish, "
                 "oxirgisi — xulosa yoki savollar.\n"
                 'JSON: {{"title": "...", "subtitle": "...", "slides": [{{"title": "...", "bullets": ["..."], "emoji": "📐", "note": "..."}}]}}'),
}
TOOL_LIMITS = {"test": (5, 30, 10), "krossvord": (6, 20, 12), "fleshkarta": (6, 30, 12), "glossariy": (6, 40, 15),
               "tarqatma": (3, 15, 6), "taqdimot": (5, 20, 10)}


def clip(v, n: int = 300) -> str:
    return str(v or "").strip()[:n]


# ===================== MATEMATIK TEKSHIRUV (mcheck.py + Gemini kod bilan hisoblash) =====================
CODE_PROMPT = """Quyidagi matematik savollarni yech. Har birini Python kod yozib, KOD BILAN hisobla — taxmin qilma.
- variantli savolda toʻgʻri variantning tartib raqamini (0 dan) "c" ga yoz;
- son javobli savolda javobni "v" ga yoz (masalan "18", "3/4", "2.5");
- savol notoʻgʻri tuzilgan, maʼnosi noaniq, javobi bir nechta yoki variantlarda yoʻq boʻlsa "x": true yoz.
Oxirida FAQAT shu JSONni yoz: {{"r": [{{"i": 1, "v": "18"}}, {{"i": 2, "c": 0}}]}}

{qs}"""


_CODE_OK: bool | None = None   # model «kod bilan hisoblash»ni qoʻllaydimi (birinchi soʻrovda aniqlanadi)


def _last_json(text: str):
    for m in reversed(list(re.finditer(r"\{\s*\"r\"\s*:", text))):
        depth = 0
        for k in range(m.start(), len(text)):
            depth += {"{": 1, "}": -1}.get(text[k], 0)
            if depth == 0:
                try:
                    return json.loads(text[m.start():k + 1])
                except Exception:
                    break
    return parse_json_text(text)


async def code_solve(items: list[dict]) -> dict[int, dict]:
    """3-qavat: matnli masalalarni Gemini kod yozib hisoblaydi. {tartib (1 dan): javob}."""
    if not items or not GEMINI_KEY:
        return {}
    qs = "\n\n".join(f"{k}. {it['q']}" + ("".join(f"\n  {v}) {o}" for v, o in enumerate(it["o"])) if "o" in it else "\n  (son javob)")
                      for k, it in enumerate(items[:40], 1))
    contents = [{"role": "user", "parts": [{"text": CODE_PROMPT.format(qs=qs)}]}]
    global _CODE_OK
    text = ""
    if _CODE_OK is not False:
        try:
            text = await gemini_call(contents, json_out=False, temperature=0, tools=[{"code_execution": {}}])
            _CODE_OK = True
        except RuntimeError as e:
            if "http 400" not in str(e):
                raise
            _CODE_OK = False
            log.info("code_execution yoʻq, oddiy yechish: %s", str(e)[:160])
    if not text:
        text = await gemini_call(contents, temperature=0)
    obj = _last_json(text)
    out = {}
    for r in (obj.get("r") if isinstance(obj, dict) else obj) or []:
        if isinstance(r, dict):
            try:
                out[int(r.get("i"))] = r
            except (TypeError, ValueError):
                pass
    return out


def is_math(fan: str) -> bool:
    return str(fan or "").strip().lower() in MATH_FANS


async def verify_math(items: list[dict], sinf: str = "", fast: bool = True) -> tuple[list[dict], dict]:
    """AI tuzgan matematik savollar: 1–2-qavat dastur bilan, matnli masalalar 3-qavatda. Xatolar tuzatiladi yoki olib tashlanadi."""
    try:
        items, rep = mcheck.fix_ai(items, sinf, fast)
    except Exception as e:
        log.warning("mcheck: %s", e)
        return [{k: v for k, v in it.items() if k != "_t"} for it in items if isinstance(it, dict)], {}
    txt = [i for i, it in enumerate(items) if isinstance(it, dict) and it.get("_t")]
    rep["code"] = 0
    if txt:
        try:
            res = await code_solve([items[i] for i in txt])
        except Exception as e:
            log.warning("code_solve: %s", e)
            res = {}
        drop = set()
        for k, i in enumerate(txt, 1):
            r, it = res.get(k), items[i]
            if not r:
                continue
            ok = None
            if r.get("x") in (True, 1, "true"):
                ok = False
            elif "o" in it and "c" in r:
                try:
                    ok = int(r["c"]) == int(it.get("c", 0))
                except (TypeError, ValueError):
                    ok = None
            elif "a" in it and "v" in r:
                v = mcheck.parse_val(r.get("v"))
                ok = None if v is None else v == mcheck.F(it["a"])
            if ok is False:
                drop.add(i)
                rep.setdefault("sabab", []).append(f"«{it['q'][:60]}»: kod bilan hisob boshqa javob berdi")
            elif ok:
                rep["code"] += 1
        rep["drop"] = rep.get("drop", 0) + len(drop)
        rep["text"] = max(0, rep.get("text", 0) - len(drop) - rep["code"])
        items = [it for i, it in enumerate(items) if i not in drop]
    for it in items:
        if isinstance(it, dict):
            it.pop("_t", None)
    if rep.get("sabab"):
        log.info("mcheck: %s", "; ".join(rep["sabab"][:8]))
    return items, rep


def check_summary(rep: dict) -> dict:
    return {k: int(rep.get(k, 0)) for k in ("ok", "fixed", "drop", "grade", "code", "text")} if rep else {}


async def warn_math(items: list[dict], ai_check: bool = True) -> dict[int, str]:
    """Tayyor test / oʻqituvchi toʻplami: hech narsa oʻzgartirilmaydi, faqat {savol tartibi: ogohlantirish}."""
    out = {}
    try:
        out = {i: m for i, m in mcheck.warnings(items)}
    except Exception as e:
        log.warning("mcheck warn: %s", e)
    if not ai_check:
        return out
    txt = []
    for i, it in enumerate(items):
        if i in out or not isinstance(it, dict):
            continue
        try:
            if mcheck.check(it, fix=False).status == "text":
                txt.append(i)
        except Exception:
            pass
    if txt:
        try:
            res = await code_solve([items[i] for i in txt])
        except Exception as e:
            log.warning("code_solve warn: %s", e)
            res = {}
        for k, i in enumerate(txt, 1):
            r, it = res.get(k), items[i]
            if not r:
                continue
            if "o" in it and "c" in r:
                try:
                    c = int(r["c"])
                except (TypeError, ValueError):
                    continue
                if 0 <= c < len(it["o"]) and c != int(it.get("c", 0)):
                    out[i] = f"kalit {'ABCD'[int(it.get('c', 0))] if int(it.get('c', 0)) < 4 else ''}, hisob boʻyicha {'ABCD'[c] if c < 4 else c + 1} ({it['o'][c]})"
            elif "a" in it and "v" in r:
                v = mcheck.parse_val(r.get("v"))
                if v is not None and v != mcheck.F(it["a"]):
                    out[i] = f"javob {it['a']}, hisob boʻyicha {mcheck.fmt(v)}"
    return out


def src_parts(data: dict, p: dict) -> list:
    """Saytdan kelgan manba: rasmlar/PDF (files yoki eski file) va hujjat matni (Word, PowerPoint, Excel, TXT)."""
    fl = data.get("files") if isinstance(data.get("files"), list) else []
    if isinstance(data.get("file"), dict):
        fl = [data["file"]] + fl
    out = []
    for f in fl[:6]:
        if not (isinstance(f, dict) and f.get("data")):
            continue
        mime = str(f.get("mime", ""))
        if mime == "application/pdf" or mime.startswith("image/"):
            out.append({"inline_data": {"mime_type": mime, "data": str(f["data"])}})
    matn = str(p.get("matn") or "").strip()[:60000]
    if matn:
        out.append({"text": "Manba — oʻqituvchi yuklagan hujjat matni:\n<<<\n" + matn + "\n>>>"})
    return out


async def api_ai(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    if not GEMINI_KEY:
        return jerr("AI hali ulanmagan (GEMINI_API_KEY yoʻq).", 503)
    uid, tool, p = u["u"], str(data.get("tool", "")), data.get("p") or {}
    if tool != "savollar" and tool not in TOOL_PROMPTS:
        return jerr("tool")
    if ai_left(uid) <= 0:
        return jerr("Bugungi AI limit tugadi. Ertaga yana urinib koʻring.", 429, limit=True)
    mavzu = clip(p.get("mavzu"), 300)
    if len(mavzu) < 2:
        return jerr("Mavzuni yozing.")
    sinf, fan = clip(p.get("sinf"), 30), clip(p.get("fan"), 60) or "Matematika"
    ai_use(uid)
    stat_inc("ai_t", sub="tools", name=tool)
    try:
        kind = KIND_ALIAS.get(str(p.get("tur") or ""), str(p.get("tur") or ""))
        src = src_parts(data, p)
        if tool == "savollar" and kind in KIND_FMT:
            fobj = src or None
            name, items = await gemini_kind(kind, fan, sinf, mavzu, LANGS.get(str(p.get("til")), LANGS["uz"]), clip(p.get("extra"), 600), fobj)
            if len(items) < (2 if kind in ("order", "group") else 4):
                return jerr("AI yetarlicha material tuza olmadi. Mavzuni boshqacharoq yozing.")
            s, _ = await add_set(uid, name, items, "ai", fan, sinf=re.sub(r"\D", "", sinf)[:2], mavzu=mavzu[:100])
            return web.json_response({"ok": True, "result": {"title": s["name"], "set": s}, "left": ai_left(uid)})
        if tool == "savollar" and (fan.lower() not in MATH_FANS or str(p.get("tur")) == "mc" or src):
            fobj = src or None
            mat = is_math(fan)
            name, items = await gemini_mc(fan, sinf, mavzu, LANGS.get(str(p.get("til")), LANGS["uz"]), 15 if mat else 12, clip(p.get("extra"), 600), fobj)
            rep = {}
            if mat:
                items, rep = await verify_math(items, sinf)
                items = items[:12]
            if len(items) < 4:
                return jerr("AI yetarlicha toʻgʻri savol tuza olmadi. Mavzuni boshqacharoq yozing.")
            s, _ = await add_set(uid, name, items, "ai", fan, sinf=re.sub(r"\D", "", sinf)[:2], mavzu=mavzu[:100])
            return web.json_response({"ok": True, "result": {"title": s["name"], "set": s, "tekshiruv": check_summary(rep)}, "left": ai_left(uid)})
        if tool == "savollar":
            name, items = await gemini_questions(f"{sinf}-sinf, {mavzu}" if sinf else mavzu, 15)
            items, rep = await verify_math(items, sinf)
            items = items[:12]
            if len(items) < 4:
                return jerr("AI yetarlicha toʻgʻri savol tuza olmadi. Mavzuni boshqacharoq yozing.")
            s, _ = await add_set(uid, name, items, "ai", fan, sinf=re.sub(r"\D", "", sinf)[:2], mavzu=mavzu[:100])
            return web.json_response({"ok": True, "result": {"title": s["name"], "set": s, "tekshiruv": check_summary(rep)}, "left": ai_left(uid)})
        lo, hi, df = TOOL_LIMITS.get(tool, (1, 50, 10))
        try:
            n = max(lo, min(hi, int(p.get("n") or df)))
        except (TypeError, ValueError):
            n = df
        fmt = {"n": n, "qiyinlik": clip(p.get("qiyinlik"), 20) or "oʻrta", "vaqt": clip(p.get("vaqt"), 5) or "45",
               "davr": clip(p.get("davr"), 40) or "bir yillik", "soat": clip(p.get("soat"), 3) or "5"}
        lang = LANGS.get(str(p.get("til")), LANGS["uz"])
        head = (f"Sen tajribali oʻqituvchi-metodistsan. Fan: {fan}. Sinf: {sinf or 'koʻrsatilmagan'}. "
                f"Mavzu: «{mavzu}». Til: {lang}. Mazmun yoshga mos, aniq va xatosiz boʻlsin; "
                "matematik ifodalarni oddiy matnda yoz (masalan 3/4, x², √9).\n")
        extra = clip(p.get("extra"), 600)
        if extra:
            head += f"Oʻqituvchining qoʻshimcha istagi: {extra}\n"
        parts = list(src)
        if parts:
            head += "Ilova qilingan manbaga (rasm, PDF yoki hujjat matni) tayanib tuz.\n"
        parts.append({"text": head + TOOL_PROMPTS[tool].format(**fmt) + "\nFaqat JSON qaytar."})
        text = await gemini_call([{"role": "user", "parts": parts}])
        result = parse_json_text(text)
        if not isinstance(result, dict):
            raise ValueError("not object")
        if tool == "test" and is_math(fan) and isinstance(result.get("items"), list):
            src_items = [x for x in result["items"] if isinstance(x, dict)]
            tagged = []
            for k, x in enumerate(src_items):
                o = x.get("options") if isinstance(x.get("options"), list) else []
                try:
                    c = int(x.get("correct", 0))
                except (TypeError, ValueError):
                    c = 0
                if x.get("q") and len(o) >= 2 and 0 <= c < len(o):
                    tagged.append({"q": str(x["q"]), "o": [str(v) for v in o], "c": c, "_k": k})
            checked, rep = await verify_math(tagged, sinf, fast=False)
            new = []
            for it in checked:
                x = dict(src_items[it["_k"]])
                if it["o"] != x.get("options") or it["c"] != x.get("correct"):
                    x["options"], x["correct"] = it["o"], it["c"]
                new.append(x)
            if len(new) >= 3:
                result["items"] = new
            result["tekshiruv"] = check_summary(rep)
        return web.json_response({"ok": True, "result": result, "left": ai_left(uid)})
    except RuntimeError as e:
        log.warning("api_ai %s: %s", tool, e)
        if str(e) == "limit":
            return jerr("AI hozir band (bepul limit). Bir daqiqadan keyin urinib koʻring.", 429)
        return jerr("AI javob bermadi. Birozdan keyin yana urinib koʻring.", 502)
    except Exception as e:
        log.warning("api_ai parse %s: %s", tool, e)
        return jerr("AI javobini oʻqib boʻlmadi. Yana bir bor urinib koʻring.", 502)


DARSLIK_PROMPT = """Sen tajribali {fan} oʻqituvchisisan. Ilova qilingan darslik sahifalari / PDF / Word matni asosida sinfda guruh oʻyini uchun savollar tuz.
Sinf: {sinf}. {mavzu_line}{pages_line}
Qoidalar:
- FAQAT manbadagi maʼlumotga tayan: matn, qoidalar, misollar, jadval va rasmlardan foydalan; manbada yoʻq faktni qoʻshma;
- avval manba nima haqida ekanini aniqla (mavzu nomi); agar manba tayyor test boʻlsa (raqamlangan savollar va A/B/C/D variantlar), JSONga "test": true qoʻsh;
- savollar QISQA (1–2 gap), oʻquvchi 10–30 soniyada javob beradi; diqqat, tushunish va mantiqni tekshirsin, qiyinligi asta-sekin oshsin;
- savollar takrorlanmasin, manbaning turli qismlarini qamrasin;
- qiyinlik: {qiyin};
- til: {lang}.
{fmt}
Faqat JSON qaytar."""

DARSLIK_MC = """{n} ta TEST savoli: har birida 4 ta qisqa variant (1–5 soʻz), faqat bittasi toʻgʻri, xatolari ishonarli. BIRINCHI variant har doim toʻgʻri javob.
JSON: {{"name": "toʻplam uchun qisqa nom", "mavzu": "aniqlangan mavzu", "izoh": "manba haqida bitta gap", "items": [{{"q": "savol", "o": ["toʻgʻri", "xato", "xato", "xato"]}}]}}"""

DARSLIK_NUM = """{n} ta SON-JAVOBLI savol: javob har doim BUTUN SON 0–999 (kasr, manfiy, birlik yoʻq). Manbadagi misol va masalalarga oʻxshash, lekin sonlari boshqa boʻlsin.
Har bir savolga "expr" — javobni hisoblaydigan arifmetik ifoda yoz (faqat raqamlar, + - * / // % ** va qavslar).
JSON: {{"name": "toʻplam uchun qisqa nom", "mavzu": "aniqlangan mavzu", "izoh": "manba haqida bitta gap", "items": [{{"q": "savol", "a": 18, "expr": "(36/4)*2"}}]}}"""

DARSLIK_MAX_FILES = 6

TEST_EXTRACT_PROMPT = """Ilova qilingan fayl(lar)da TAYYOR TEST bor. Vazifang — testni HECH NIMANI OʻZGARTIRMASDAN koʻchirib olish.
{pages_line}Qoidalar:
- savol matni va har bir variantni HARFMA-HARF AYNAN koʻchir: soʻz, imlo, tinish belgisi, son, formula — hammasi asl holicha; tahrirlama, qisqartirma, tarjima qilma, tuzatma;
- savollar va variantlar tartibini saqla; savol raqamini ("1.", "12)") va variant harflarini ("A)", "b.", "C)") olib tashla — faqat matnning oʻzi qolsin;
- formulani oddiy matn bilan yoz (x², √, ½ kabi belgilar bilan), maʼnosi oʻzgarmasin;
- toʻgʻri javob: faylda javoblar kaliti yoki belgilangan javob boʻlsa, FAQAT undan ol va "k": "kalit" yoz; kalit boʻlmasa, savolni oʻzing yech va "k": "ai" yoz;
- savol rasm yoki chizmasiz tushunarsiz boʻlsa, uni ham koʻchir va "rasm": true qoʻsh;
- test boʻlmagan matnni (sarlavha, koʻrsatma) savolga aylantirma; yangi savol qoʻshma;
- {dan_line}eng koʻpi 60 ta savol koʻchir; testda bulardan keyin yana savol qolsa "davomi": true yoz;
- "n" — savolning testdagi asl raqami (boʻlmasa tartib raqami).
{kalit_line}JSON: {{"name": "test nomi (faylda boʻlsa — aynan)", "mavzu": "test mavzusi", "kalit": true, "davomi": false, "items": [{{"n": 1, "q": "savol matni", "o": ["A varianti", "B varianti", "C varianti", "D varianti"], "c": 0, "k": "kalit"}}]}}
"c" — toʻgʻri variantning tartib raqami (0 dan); "kalit" — faylda javoblar kaliti bor-yoʻqligi. Faqat JSON qaytar."""

CHECK_PROMPT = """Quyidagi test savollarini mustaqil yech. Har bir savol uchun toʻgʻri variantning tartib raqamini (0 dan) yoz.
Ishonching komil boʻlmasa ham eng toʻgʻri deb bilganingni tanla.
JSON: {{"a": [0, 2, 1]}} — roppa-rosa {n} ta son, savollar tartibida. Faqat JSON qaytar.

{qs}"""

_LET = {**{ch: i for i, ch in enumerate("ABCDEF")}, **{ch: i for i, ch in enumerate("АБВГДЕ")}}


def parse_key(text: str) -> dict:
    """«1-B, 2) a, 3.D» yoki «1B 2A» -> {1: 1, 2: 0, 3: 3}."""
    out = {}
    for m in re.finditer(r"(\d{1,3})\s*[-–—.):=]?\s*([A-Fa-fА-Еа-е])(?![A-Za-zА-Яа-яʻ’'])", str(text or "")):
        out[int(m.group(1))] = _LET[m.group(2).upper()]
    return out


def norm_test(raw, key: dict | None = None) -> tuple[list[dict], dict]:
    """Tayyor testni oʻzgartirmasdan oʻyin formatiga oʻtkazadi (4 variant). key: {savol raqami: variant}."""
    out, info = [], {"ai": 0, "rasm": 0, "kesildi": 0, "tashlandi": 0, "qolda": 0, "aiidx": [], "rasmidx": []}
    for it in raw if isinstance(raw, list) else []:
        if not isinstance(it, dict):
            continue
        q = str(it.get("q") or "").strip()[:600]
        o = [str(x).strip()[:200] for x in (it.get("o") or []) if str(x).strip()] if isinstance(it.get("o"), list) else []
        try:
            c = int(it.get("c", -1))
        except (TypeError, ValueError):
            c = -1
        try:
            num = int(it.get("n"))
        except (TypeError, ValueError):
            num = None
        k = str(it.get("k"))
        if key and num in key and key[num] < len(o):
            c, k = key[num], "qolda"
        if not q or len(o) < 4 or not 0 <= c < len(o) or len(set(o)) != len(o):
            info["tashlandi"] += 1
            continue
        if len(o) > 4:
            keep = sorted([c] + [i for i in range(len(o)) if i != c][:3])
            c, o = keep.index(c), [o[i] for i in keep]
            info["kesildi"] += 1
        if k == "qolda":
            info["qolda"] += 1
        elif k != "kalit":
            info["ai"] += 1
            info["aiidx"].append(len(out))
        if it.get("rasm") in (True, 1, "true"):
            info["rasm"] += 1
            info["rasmidx"].append(len(out))
        out.append({"q": q, "o": o, "c": c})
    return out[:MAX_ITEMS], info


async def darslik_test(uid, parts: list, p: dict) -> web.Response:
    pages = clip(p.get("betlar"), 40)
    key = parse_key(clip(p.get("kalit"), 3000))
    kalit_line = ("Oʻqituvchi javoblar kalitini alohida berdi — toʻgʻri javobni oʻzing aniqlama, \"k\": \"kalit\" yoz: "
                  + ", ".join(f"{n}-{'ABCDEF'[v]}" for n, v in sorted(key.items())) + "\n") if key else ""
    try:
        dan = max(1, min(999, int(p.get("dan") or 1)))
    except (TypeError, ValueError):
        dan = 1
    parts.append({"text": TEST_EXTRACT_PROMPT.format(pages_line=f"PDFdan faqat shu betlarni oʻqi: {pages}.\n" if pages else "",
                                                     kalit_line=kalit_line,
                                                     dan_line=f"faqat {dan}-savoldan boshlab koʻchir, undan oldingilarini tashla; " if dan > 1 else "")})
    ai_use(uid)
    stat_inc("pdf", sub="tools", name="tayyor-test")
    try:
        obj = parse_json_text(await gemini_call([{"role": "user", "parts": parts}], temperature=0.1, max_tokens=16384))
    except RuntimeError as e:
        log.warning("test: %s", e)
        if str(e) == "limit":
            return jerr("AI hozir band (bepul limit). Bir daqiqadan keyin urinib koʻring.", 429)
        if "http 400" in str(e):
            return jerr("AI faylni oʻqiy olmadi. Rasm aniqroq boʻlsin yoki PDF hajmini kamaytiring.", 400)
        return jerr("AI javob bermadi. Birozdan keyin yana urinib koʻring.", 502)
    except Exception as e:
        log.warning("test parse: %s", e)
        return jerr("AI javobini oʻqib boʻlmadi. Yana bir bor urinib koʻring.", 502)
    if isinstance(obj, list):
        obj = {"items": obj}
    raw_items = obj.get("items") if isinstance(obj, dict) else None
    nums = [int(x["n"]) for x in raw_items or [] if isinstance(x, dict) and str(x.get("n", "")).isdigit()]
    items, info = norm_test(raw_items, key)
    info["oxirgi"] = max(nums) if nums else dan - 1 + len(raw_items or [])
    info["davomi"] = bool(obj.get("davomi")) or len(raw_items or []) > MAX_ITEMS
    if len(items) < 2:
        return jerr("Faylda 4 variantli test topilmadi. Test aniq koʻrinadigan rasm yoki PDF yuklang.")
    info["shubha"], info["tekshirildi"] = [], False
    idx = info["aiidx"]
    if is_math(clip(p.get("fan"), 60) or "Matematika"):
        # Matematika: kalitga tegilmaydi — dastur (va matnli masalalarda kod bilan hisoblash) faqat ogohlantiradi
        hw = await warn_math(items)
        info["hisob"] = {str(i): m for i, m in sorted(hw.items())}
        info["shubha"] = sorted(hw)
        info["tekshirildi"] = True
        info["dastur"] = True
        idx = []
    if idx and ai_left(uid) > 0:
        qs = "\n\n".join(f"{j + 1}. {items[i]['q']}\n" + "\n".join(f"  {v}) {x}" for v, x in enumerate(items[i]["o"])) for j, i in enumerate(idx))
        try:
            ai_use(uid)
            chk = parse_json_text(await gemini_call([{"role": "user", "parts": [{"text": CHECK_PROMPT.format(n=len(idx), qs=qs)}]}],
                                                    temperature=0.1))
            arr = chk.get("a") if isinstance(chk, dict) else chk
            if isinstance(arr, list) and len(arr) == len(idx):
                info["tekshirildi"] = True
                for i, a in zip(idx, arr):
                    try:
                        if int(a) != items[i]["c"]:
                            info["shubha"].append(i)
                    except (TypeError, ValueError):
                        info["shubha"].append(i)
        except Exception as e:
            log.warning("test check: %s", e)
    return web.json_response({"ok": True, "left": ai_left(uid), "tur": "mc", "manba": "test", "info": info,
                              "name": clip(obj.get("name"), 60) or clip(obj.get("mavzu"), 60) or "Tayyor test",
                              "mavzu": clip(obj.get("mavzu"), 120), "izoh": "", "items": items})


async def api_darslik(request: web.Request) -> web.Response:
    """Darslik sahifasi rasmi yoki PDF -> AI savollar (saqlanmaydi: oʻqituvchi tahrirlab saqlaydi)."""
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    if not GEMINI_KEY:
        return jerr("AI hali ulanmagan (GEMINI_API_KEY yoʻq).", 503)
    uid, p = u["u"], data.get("p") or {}
    files = [f for f in (data.get("files") or []) if isinstance(f, dict) and f.get("data")][:DARSLIK_MAX_FILES]
    parts = []
    for f in files:
        mime = str(f.get("mime", ""))
        if mime == "application/pdf" or mime.startswith("image/"):
            parts.append({"inline_data": {"mime_type": mime, "data": str(f["data"])}})
    matn = str(p.get("matn") or "").strip()[:60000]
    if matn:
        parts.append({"text": "Manba — Word hujjatidagi matn (rasmlar alohida ilova qilingan boʻlishi mumkin):\n<<<\n" + matn + "\n>>>"})
    if not parts:
        return jerr("Darslik sahifasining rasmini, PDF yoki Word faylni yuklang.")
    if ai_left(uid) <= 0:
        return jerr("Bugungi AI limit tugadi. Ertaga yana urinib koʻring.", 429, limit=True)
    if str(p.get("manba")) == "test":
        return await darslik_test(uid, parts, p)
    fan = clip(p.get("fan"), 60) or "Matematika"
    sinf = clip(p.get("sinf"), 10)
    tur = KIND_ALIAS.get(str(p.get("tur") or "auto"), str(p.get("tur") or "auto"))
    if tur not in ("mc", "num") and tur not in KIND_FMT:
        tur = "num" if fan.lower() in MATH_FANS else "mc"
    try:
        n = max(6, min(30, int(p.get("n") or 12)))
    except (TypeError, ValueError):
        n = 12
    mavzu, pages, extra = clip(p.get("mavzu"), 200), clip(p.get("betlar"), 40), clip(p.get("extra"), 500)
    text = DARSLIK_PROMPT.format(
        fan=fan, sinf=sinf or "koʻrsatilmagan", qiyin={"1": "oson", "3": "qiyin"}.get(str(p.get("qiyin")), "oʻrta"),
        mavzu_line=f"Oʻqituvchi koʻrsatgan mavzu: «{mavzu}». " if mavzu else "",
        pages_line=f"PDFdan faqat shu betlardan foydalan: {pages}. " if pages else "",
        lang=LANGS.get(str(p.get("til")), LANGS["uz"]),
        fmt=(DARSLIK_MC.format(n=n) if tur == "mc" else DARSLIK_NUM.format(n=n) if tur == "num"
             else KIND_FMT[tur].format(n=max(2, min(KIND_N[tur] * 2, n if tur in ("tf", "pair") else KIND_N[tur])))))
    if extra:
        text += f"\nOʻqituvchining qoʻshimcha istagi: {extra}"
    parts.append({"text": text})
    ai_use(uid)
    stat_inc("pdf", sub="tools", name="darslik")
    try:
        obj = parse_json_text(await gemini_call([{"role": "user", "parts": parts}], temperature=0.6))
    except RuntimeError as e:
        log.warning("darslik: %s", e)
        if str(e) == "limit":
            return jerr("AI hozir band (bepul limit). Bir daqiqadan keyin urinib koʻring.", 429)
        if "http 400" in str(e):
            return jerr("AI faylni oʻqiy olmadi. Rasm aniqroq boʻlsin yoki PDF hajmini kamaytiring.", 400)
        return jerr("AI javob bermadi. Birozdan keyin yana urinib koʻring.", 502)
    except Exception as e:
        log.warning("darslik parse: %s", e)
        return jerr("AI javobini oʻqib boʻlmadi. Yana bir bor urinib koʻring.", 502)
    if isinstance(obj, list):
        obj = {"items": obj}
    raw = obj.get("items") if isinstance(obj, dict) else None
    if tur == "num":
        items = check_items(raw)
    elif tur in KIND_FMT:
        items = [it for it in norm_items(raw) if item_kind(it) == tur]
    else:
        items = [it for it in norm_items([{**it, "c": 0} for it in raw if isinstance(it, dict)] if isinstance(raw, list) else [])
                 if len(it.get("o", [])) == 4]
    rep = {}
    if tur in ("num", "mc") and is_math(fan):
        items, rep = await verify_math(items, sinf)
    if len(items) < (2 if tur in ("order", "group") else 3):
        return jerr("Manbadan yetarlicha savol tuzib boʻlmadi. Sahifa aniqroq tushgan rasmni yuklang yoki boshqa savol turini tanlang.")
    return web.json_response({"ok": True, "left": ai_left(uid), "tur": tur, "tekshiruv": check_summary(rep),
                              "name": clip(obj.get("name"), 60) or clip(obj.get("mavzu"), 60) or "Darslikdan savollar",
                              "mavzu": clip(obj.get("mavzu"), 120), "izoh": clip(obj.get("izoh"), 300), "items": items[:n],
                              "testga": obj.get("test") in (True, 1, "true")})


CHAT_SYSTEM = ("Sen «Bilim Kaliti» saytidagi oʻqituvchilar yordamchisisan. Oʻqituvchiga dars rejalash, mavzuni "
               "tushuntirish usullari, misol va masalalar, oʻyin va interaktiv metodlar, baholash, ota-onalar bilan "
               "muloqot kabi ishlarda amaliy yordam berasan. Odatda oʻzbek tilida (lotin yozuvi) javob ber; "
               "foydalanuvchi boshqa tilda yozsa, oʻsha tilda javob ber. Javoblar aniq, qisqa va tartibli boʻlsin "
               "(markdown: sarlavha, roʻyxat, qalin). Bilmagan narsangni toʻqima.")


STUDIO_IDS = {"misollar", "tezkor", "karra", "butun", "krossmat", "summa", "yolak", "rang", "rangkontur", "sanash", "soat", "mental",
              "qochish", "mantiq", "qator", "ortiqcha", "sudoku", "shifr", "farq", "nuqta", "yashirin", "husnixat", "qidiruv",
              "sozkross", "bogin", "matn", "kartochka", "rasmkarta", "ingliz", "rus", "fanlar"}
STUDIO_SYSTEM = (
    "Sen «Bilim Kaliti» saytining varaq yigʻuvchisisan. Oʻqituvchi soʻrovidan chop etiladigan aralash ish varagʻi rejasini tuz. "
    "Faqat shu roʻyxatdagi varaq turlaridan tanla (id — tavsif): "
    "misollar — sinf va mavzu boʻyicha misollar (kasrlar, tenglamalar, foizlar va h.k.; mavzu matnini 'mavzu' ga yoz); "
    "tezkor — tezkor hisob (4 amal); karra — karra jadvali; butun — butun (manfiy) sonlar; krossmat — matematik krossvord; "
    "summa — summa qutilari; yolak — misol yoʻlagi; rang — rang-misol (yechib boʻyash); rangkontur — rasmli rang-misol; "
    "sanash — rasmlarni sanash (1-sinf); soat — soat va vaqt; mental — mental arifmetika; qochish — qochish xonasi jumbogʻi; "
    "mantiq — mantiqiy jadval; qator — mantiqiy qator; ortiqcha — ortiqchasini top; sudoku — sudoku; shifr — shifr; "
    "farq — farqni top; nuqta — nuqtalarni birlashtir; yashirin — yashirin buyumlar; husnixat — husnixat; qidiruv — soʻz qidirish; "
    "sozkross — rasmli krossvord; bogin — boʻgʻinlardan soʻz; matn — oʻqish matni; kartochka — topishmoq va maqollar; "
    "rasmkarta — rasmli kartochkalar; ingliz — ingliz tili soʻzlari; rus — rus tili soʻzlari; fanlar — fanlar boʻyicha varaq. "
    "Har bir blok taxminan 1 bet. Soʻralgan bet soniga mos 1–6 blok tanla, mavzuga eng mosini birinchi qoʻy, "
    "matematika soʻralsa asosan matematik bloklar, bitta mantiq bloki qoʻshish mumkin. "
    "JSON qaytar: {\"title\": \"qisqa sarlavha\", \"sinf\": 1-7 son, \"blocks\": [{\"id\": \"...\", \"daraja\": \"oson|orta|qiyin\", \"mavzu\": \"faqat misollar uchun, boʻlmasa boʻsh\"}]}")


async def api_studio(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    if not GEMINI_KEY:
        return jerr("AI hali ulanmagan.", 503)
    q = clip(data.get("q"), 400)
    if not q:
        return jerr("empty")
    if ai_left(u["u"], "chat") <= 0:
        return jerr("Bugungi AI limiti tugadi. Ertaga yana urinib koʻring.", 429, limit=True)
    ai_use(u["u"], "chat")
    try:
        text = await gemini_call([{"role": "user", "parts": [{"text": q}]}], system=STUDIO_SYSTEM, json_out=True,
                                 max_tokens=1024, temperature=0.4)
        j = parse_json_text(text) or {}
    except Exception as e:
        log.warning("studio: %s", e)
        return jerr("AI javob bermadi. Birozdan keyin urinib koʻring.", 502)
    blocks = []
    for b in (j.get("blocks") or [])[:6]:
        if isinstance(b, dict) and str(b.get("id")) in STUDIO_IDS:
            blocks.append({"id": str(b["id"]), "daraja": clip(b.get("daraja"), 10), "mavzu": clip(b.get("mavzu"), 80)})
    try:
        sinf = max(1, min(7, int(j.get("sinf") or 0)))
    except (TypeError, ValueError):
        sinf = 0
    stat_inc("ai", sub="tools", name="studiya")
    return web.json_response({"ok": True, "title": clip(j.get("title"), 60), "sinf": sinf, "blocks": blocks})


ADV_SENT: dict[int, tuple[str, int]] = {}


async def api_adv_report(request: web.Request) -> web.Response:
    """Sinf sarguzashti: bosqich tugagach natijani oʻqituvchining Telegram'iga yuboradi (kirgan boʻlsa)."""
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return web.json_response({"ok": False, "auth": False})
    day = _today()
    d, n = ADV_SENT.get(u["u"], ("", 0))
    if d == day and n >= 40:
        return jerr("limit", 429)
    ADV_SENT[u["u"]] = (day, (n + 1) if d == day else 1)
    name = clip(data.get("name"), 40) or "Sinf"
    try:
        st, tot = int(data.get("stage") or 0), int(data.get("total") or 0)
    except (TypeError, ValueError):
        st, tot = 0, 0
    teams = [t for t in (data.get("teams") or []) if isinstance(t, dict)][:6]
    rows = "\n".join(f"{['🥇', '🥈', '🥉'][i] if i < 3 else '▫️'} {clip(t.get('n'), 20)} — {int(t.get('s') or 0)} ⭐"
                     f"{' (+' + str(int(t.get('d') or 0)) + ')' if t.get('d') else ''}"
                     for i, t in enumerate(sorted(teams, key=lambda t: -int(t.get('s') or 0))))
    game = clip(data.get("game"), 40)
    text = (f"🗺 Sinf sarguzashti · {name}\n{st}/{tot}-orol {'yakunlandi' if st < tot else '— sarguzasht tugadi! 🏆'}"
            f"{' (' + game + ')' if game else ''}\n\n{rows}")
    try:
        await bot.send_message(u["u"], text[:3500])
    except Exception as e:
        log.warning("adv report: %s", e)
        return web.json_response({"ok": False})
    stat_inc("adv")
    return web.json_response({"ok": True})


async def api_chat(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    if not GEMINI_KEY:
        return jerr("AI hali ulanmagan (GEMINI_API_KEY yoʻq).", 503)
    if ai_left(u["u"], "chat") <= 0:
        return jerr("Bugungi chat limiti tugadi. Ertaga yana urinib koʻring.", 429, limit=True)
    msgs = [m for m in (data.get("messages") or []) if isinstance(m, dict)][-14:]
    contents = []
    for m in msgs:
        role = "model" if m.get("role") == "model" else "user"
        txt = clip(m.get("text"), 6000)
        if txt:
            contents.append({"role": role, "parts": [{"text": txt}]})
    if not contents or contents[-1]["role"] != "user":
        return jerr("empty")
    f = data.get("file")
    if isinstance(f, dict) and f.get("data"):
        contents[-1]["parts"].insert(0, {"inline_data": {"mime_type": str(f.get("mime")), "data": str(f["data"])}})
    ai_use(u["u"], "chat")
    try:
        text = await gemini_call(contents, system=CHAT_SYSTEM, json_out=False, max_tokens=4096, temperature=0.7)
    except RuntimeError as e:
        log.warning("chat: %s", e)
        return jerr("AI hozir band. Bir daqiqadan keyin urinib koʻring." if str(e) == "limit"
                    else "AI javob bermadi. Birozdan keyin urinib koʻring.", 502)
    return web.json_response({"ok": True, "text": text, "left": ai_left(u["u"], "chat")})


async def api_send(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    html = str(data.get("html", ""))[:3_000_000]
    name = re.sub(r"[^\w\-. ]+", "", str(data.get("name", "hujjat")), flags=re.U).strip()[:60] or "hujjat"
    try:
        await bot.send_document(u["u"], BufferedInputFile(html.encode("utf-8"), filename=name + ".doc"),
                                caption=f"📄 {name}\nWord yoki brauzerda ochiladi. (Bilim Kaliti sayti)")
    except Exception as e:
        log.warning("send: %s", e)
        return jerr("Yuborib boʻlmadi. Botni bloklamaganingizni tekshiring.", 502)
    return web.json_response({"ok": True})


def check_init_data(init_data: str) -> dict | None:
    """Mini App'dan kelgan ma'lumot haqiqatan Telegram'dan ekanini tekshiradi."""
    try:
        pairs = dict(parse_qsl(init_data, strict_parsing=True))
    except ValueError:
        return None
    received = pairs.pop("hash", None)
    if not received:
        return None
    check_string = "\n".join(f"{k}={v}" for k, v in sorted(pairs.items()))
    secret = hmac.new(b"WebAppData", TOKEN.encode(), hashlib.sha256).digest()
    calc = hmac.new(secret, check_string.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(calc, received):
        return None
    if time.time() - int(pairs.get("auth_date", "0")) > 86400:
        return None
    try:
        return json.loads(pairs.get("user", "{}"))
    except json.JSONDecodeError:
        return None


async def api_key(request: web.Request) -> web.Response:
    try:
        data = await request.json()
    except Exception:
        return web.json_response({"ok": False}, status=400)
    user = check_init_data(str(data.get("initData", "")))
    if not user or "id" not in user:
        return web.json_response({"ok": False}, status=403)
    text = str(data.get("text", ""))[:3500]
    if data.get("kind") != "report":  # hisobot javoblar kalitini almashtirmaydi
        KEYS[user["id"]] = (text, time.time())
    if data.get("notify"):
        try:
            await bot.send_message(user["id"], text)
        except Exception as e:  # foydalanuvchi botni bloklagan bo'lishi mumkin
            log.warning("send failed: %s", e)
    return web.json_response({"ok": True})


async def api_sets(request: web.Request) -> web.Response:
    try:
        data = await request.json()
    except Exception:
        return web.json_response({"ok": False}, status=400)
    user = check_init_data(str(data.get("initData", ""))) if data.get("initData") else None
    if not user and data.get("token"):
        t = read_token(str(data["token"]))
        user = {"id": t["u"]} if t else None
    if not user or "id" not in user:
        return web.json_response({"ok": False}, status=403)
    sets = await load_sets(int(user["id"]))
    return web.json_response({"ok": True, "sets": [{"id": s["id"], "name": s["name"], "fan": s.get("fan", ""), "items": s["items"]} for s in sets]})


SITE_INDEX = Path(__file__).parent / "index.html"


async def index(request: web.Request) -> web.StreamResponse:
    # Sayt bosh sahifasi (GitHub Pages bilan bir xil fayl); bo'lmasa oddiy javob.
    if SITE_INDEX.exists():
        return web.FileResponse(SITE_INDEX, headers={"Cache-Control": "no-cache"})
    return web.Response(text="Bilim Kaliti bot ishlayapti.")


BOT_SHORT = "Sinf uchun guruh oʻyinlari, Robo raqib va AI yordamchi — bepul. Sayt: " + SITE_URL.replace("https://", "").rstrip("/")
BOT_DESC = ("🔑 Bilim Kaliti — oʻqituvchilar uchun bepul yordamchi:\n\n"
            "🎮 Elektron doskada 2–4 guruh bellashadigan 20 ta oʻyin\n"
            "🤖 Robo bilan bellashuv va yakka mashq\n"
            "✨ AI: test, taqdimot, dars ishlanma, krossvord\n"
            "📚 Matematika va boshqa fanlar boʻyicha kutubxona\n\n"
            f"🌐 Sayt: {SITE_URL}\n📢 Kanal: @bilimkaliti_uz\n\nBoshlash uchun START ni bosing.")


async def bot_profile() -> None:
    """Bot tavsifi, buyruqlar va «🌐 Sayt» menyu tugmasi (har ishga tushganda yangilanadi)."""
    for call in (lambda: bot.set_my_short_description(short_description=BOT_SHORT[:120]),
                 lambda: bot.set_my_description(description=BOT_DESC[:512]),
                 lambda: bot.set_my_commands([BotCommand(command="start", description="Bosh menyu"),
                                              BotCommand(command="varaqlar", description="Ish varaqlari (chop etish)"),
                                              BotCommand(command="kunlik", description="Har kuni bitta tayyor varaq"),
                                              BotCommand(command="oyinlar", description="Barcha oʻyinlar"),
                                              BotCommand(command="sayt", description="Saytni ochish"),
                                              BotCommand(command="id", description="Telegram ID raqamim")]),
                 lambda: bot.set_chat_menu_button(menu_button=MenuButtonWebApp(text="🌐 Sayt", web_app=WebAppInfo(url=SITE_URL)))):
        try:
            await call()
        except Exception as e:
            log.warning("bot_profile: %s", e)


async def on_startup(app: web.Application) -> None:
    asyncio.create_task(bot_profile())
    if not BASE_URL:
        log.error("BASE_URL topilmadi: webhook oʻrnatilmadi.")
        return
    url = BASE_URL + WEBHOOK_PATH
    # Uyqudan uyg'onganda kelgan xabarlar yo'qolmasin: navbatdagi xabarlar o'chirilmaydi.
    try:
        info = await bot.get_webhook_info()
        if info.url == url:
            log.info("Webhook joyida, kutilayotgan xabarlar: %s", info.pending_update_count)
            return
    except Exception as e:
        log.warning("get_webhook_info: %s", e)
    await bot.set_webhook(url)
    log.info("Webhook oʻrnatildi: %s", BASE_URL)


# ===================== FANLAR NAVBATI (kun jumbogʻi va kanal postlari uchun) =====================
# Matematikadan tashqari fanlar uchun savollar games/sets.json dagi tayyor toʻplamlardan olinadi
# (faqat 4 variantli savollar). Har kuni / har postda navbatdagi fan keladi.
FAN_ICONS = {"Matematika": "🧮", "Ona tili va adabiyot": "📖", "Biologiya": "🧬", "Ingliz tili": "🔤", "Tarix": "🏛️",
             "Fizika": "⚛️", "Geografiya": "🗺️", "Rus tili": "🗣️", "Kimyo": "🧪", "Informatika": "💻",
             "Tabiiy fan": "🌿", "Huquq": "⚖️", "Musiqa": "🎵", "Iqtisodiyot": "💰", "Texnologiya": "🛠️",
             "Tarbiya": "🤝", "Tasviriy sanʼat": "🎨", "Jismoniy tarbiya": "⚽"}


def _is_mc(it) -> bool:
    return (isinstance(it, dict) and isinstance(it.get("q"), str) and isinstance(it.get("o"), list) and len(it["o"]) == 4
            and isinstance(it.get("c"), int) and 0 <= it["c"] < 4 and 10 <= len(it["q"]) <= 250
            and all(isinstance(o, str) and 0 < len(o) <= 100 for o in it["o"]) and len(set(it["o"])) == 4)


def _load_kit_sets() -> dict[str, list[dict]]:
    out: dict[str, list[dict]] = {}
    try:
        for s in json.loads((GAMES_DIR / "sets.json").read_text(encoding="utf-8")):
            items = [it for it in s.get("items", []) if _is_mc(it)]
            if s.get("fan") and s.get("id") and len(items) >= 4:
                out.setdefault(s["fan"], []).append({"id": s["id"], "name": s.get("name", ""), "sinf": str(s.get("sinf") or ""),
                                                     "items": items})
    except Exception as e:
        log.warning("sets.json: %s", e)
    return out


KIT_SETS = _load_kit_sets()
FAN_ORDER = ["Matematika"] + [f for f in FAN_ICONS if f in KIT_SETS] + sorted(f for f in KIT_SETS if f not in FAN_ICONS)


def fan_icon(fan: str) -> str:
    return FAN_ICONS.get(fan, "📚")


# ===================== KUN JUMBOGʻI (har kuni kanalga) =====================
# Har kuni ertalab bitta mantiqiy savol kanalga «viktorina» (quiz) koʻrinishida joylanadi
# va saytning bosh sahifasida ham chiqadi. Render uxlab qolsa, GitHub Actions uni uygʻotadi
# (.github/workflows/kun-jumbogi.yml). Bir kunda faqat bitta jumboq chiqadi.
DAILY_CHANNEL = os.environ.get("DAILY_CHANNEL", "@bilimkaliti_uz").strip()
DAILY_HOUR = int(os.environ.get("DAILY_HOUR", "7") or 7)   # Toshkent vaqti bilan, shu soatdan keyin
DAILY_LOCK = asyncio.Lock()
UZ_MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]


def _tash_now() -> datetime.datetime:
    return datetime.datetime.utcnow() + datetime.timedelta(hours=5)


def _uz_date(d: str) -> str:
    try:
        y, m, dd = (int(x) for x in d.split("-"))
        return f"{dd}-{UZ_MONTHS[m - 1]}"
    except Exception:
        return d


def valid_puzzle(p) -> dict | None:
    if not isinstance(p, dict):
        return None
    q = str(p.get("q", "")).strip()
    o = [str(x).strip()[:100] for x in (p.get("o") or []) if str(x).strip()] if isinstance(p.get("o"), list) else []
    try:
        a = int(p.get("a"))
    except (TypeError, ValueError):
        return None
    e = str(p.get("e", "")).strip()
    if not (10 <= len(q) <= 260) or len(o) != 4 or len(set(o)) != 4 or not 0 <= a < 4:
        return None
    return {"q": q, "o": o, "a": a, "e": e[:190]}


def _shuffle_opts(rng, right, wrong: list) -> tuple[list, int]:
    opts = [str(right)] + [str(w) for w in wrong]
    order = list(range(4))
    rng.shuffle(order)
    return [opts[i] for i in order], order.index(0)


def _wrong(rng, right: int, spread: int = 6) -> list[int]:
    out = set()
    while len(out) < 3:
        w = right + rng.choice([-1, 1]) * rng.randint(1, spread)
        if w != right and w >= 0:
            out.add(w)
    return list(out)


def local_puzzle(seed: str) -> dict:
    """Internet/AI boʻlmasa ham ishlaydigan jumboqlar (har kuni boshqacha)."""
    rng = random.Random("bk-daily-" + seed)
    kind = rng.randrange(8)
    if kind == 0:
        a, d = rng.randint(2, 20), rng.randint(3, 9)
        seq = [a + d * i for i in range(5)]
        r = a + d * 5
        q, e = f"Ketma-ketlikni davom ettiring: {', '.join(map(str, seq))}, …", f"Har safar {d} qoʻshiladi: {seq[-1]} + {d} = {r}."
    elif kind == 1:
        a, k = rng.randint(1, 4), rng.choice([2, 3])
        seq = [a * k ** i for i in range(5)]
        r = a * k ** 5
        q, e = f"Keyingi son qaysi? {', '.join(map(str, seq))}, …", f"Har bir son oldingisidan {k} marta katta: {seq[-1]} × {k} = {r}."
    elif kind == 2:
        n = rng.randint(4, 9)
        seq = [i * i for i in range(n - 4, n)]
        r = n * n
        q, e = f"Qonuniyatni toping: {', '.join(map(str, seq))}, …", f"Bular ketma-ket sonlarning kvadratlari: {n} × {n} = {r}."
    elif kind == 3:
        x, y = rng.randint(6, 25), rng.randint(2, 9)
        r = x
        q, e = (f"Akasi ukasidan {y} yosh katta. Ikkalasining yoshi yigʻindisi {2 * x + y} ga teng. Ukasi necha yoshda?",
                f"({2 * x + y} − {y}) : 2 = {x}. Ukasi {x} yoshda, akasi {x + y} yoshda.")
    elif kind == 4:
        legs_c, legs_r = rng.randint(3, 12), rng.randint(3, 12)
        heads, legs = legs_c + legs_r, 2 * legs_c + 4 * legs_r
        r = legs_r
        q, e = (f"Hovlida tovuqlar va quyonlar bor: jami {heads} ta bosh va {legs} ta oyoq. Nechta quyon bor?",
                f"Hammasi tovuq boʻlsa, {2 * heads} ta oyoq boʻlardi. Ortiqcha {legs - 2 * heads} ta oyoq — har quyonda 2 tadan: {r} ta quyon.")
    elif kind == 5:
        n = rng.choice([5, 6, 7, 8, 10])
        r = n
        q, e = (f"{n} ta mushuk {n} daqiqada {n} ta sichqon tutadi. 100 ta mushuk 100 ta sichqonni necha daqiqada tutadi?",
                f"Har bir mushuk {n} daqiqada bitta sichqon tutadi. 100 ta mushuk 100 ta sichqonni ham {n} daqiqada tutadi.")
    elif kind == 6:
        n = rng.randint(5, 12)
        r = n - 1
        q, e = (f"Daraxt tanasini {n} boʻlakka arralash kerak. Har bir kesish 1 daqiqa. Necha daqiqa ketadi?",
                f"{n} boʻlak uchun {n - 1} marta kesish kerak — {r} daqiqa.")
    else:
        n = rng.randint(4, 8)
        r = n * (n - 1) // 2
        q, e = (f"{n} doʻst uchrashdi va har biri qolganlar bilan bir martadan qoʻl berib koʻrishdi. Jami nechta qoʻl siqish boʻldi?",
                f"Har biri {n - 1} kishi bilan koʻrishadi, lekin har bir juft ikki marta sanalmaydi: {n} × {n - 1} : 2 = {r}.")
    opts, ai = _shuffle_opts(rng, r, _wrong(rng, r, 4 if r < 15 else 8))
    return {"q": q, "o": opts, "a": ai, "e": e[:190]}


async def ai_puzzle(day: str) -> dict | None:
    if not GEMINI_KEY:
        return None
    system = ("Sen boshlangʻich va 5–7-sinf oʻquvchilari uchun mantiqiy jumboqlar tuzuvchi oʻqituvchisan. "
              "Faqat oʻzbek tilida (lotin yozuvida), qisqa va aniq yoz. Savol 1–2 jumla, uzun hisob-kitobsiz, "
              "aqlni charxlaydigan boʻlsin. Javob bir maʼnoli va 100% toʻgʻri boʻlishi shart: kerakli barcha maʼlumot "
              "savolda aniq yozilsin, ikki xil tushunish mumkin boʻlgan (masalan, oila aʼzolarini sanash) savollar tuzma.")
    prompt = (f"Bugungi sana: {day}. Bitta «Kun jumbogʻi» tuz: mantiq, sonli qonuniyat, qiziqarli masala yoki hazil-savol. "
              "JSON qaytar: {\"q\": savol (260 belgidan qisqa), \"o\": [4 ta qisqa variant], \"a\": toʻgʻri variant indeksi 0–3, "
              "\"e\": qisqa yechim (180 belgidan qisqa)}. Variantlar bir-biridan farq qilsin.")
    try:
        text = await gemini_call([{"role": "user", "parts": [{"text": prompt}]}], system=system, max_tokens=1024, temperature=1.0)
        p = valid_puzzle(parse_json_text(text))
        if not p:
            return None
        # Ikkinchi tekshiruv: AI jumboqni mustaqil yechadi; javob mos kelmasa yoki noaniq boʻlsa — tashlanadi.
        check = ("Quyidagi jumboqni diqqat bilan, bosqichma-bosqich yech. Agar savol ikki xil tushunilishi mumkin boʻlsa "
                 "yoki toʻgʻri javob variantlarda boʻlmasa, ok=false qaytar.\n\n"
                 f"Savol: {p['q']}\nVariantlar: " + "; ".join(f"{i}) {o}" for i, o in enumerate(p["o"])) +
                 '\n\nJSON qaytar: {"a": toʻgʻri variant indeksi 0–3, "ok": true/false}')
        v = parse_json_text(await gemini_call([{"role": "user", "parts": [{"text": check}]}], max_tokens=2048, temperature=0.0))
        if not isinstance(v, dict) or v.get("ok") is False or int(v.get("a", -1)) != p["a"]:
            log.info("ai_puzzle rad etildi: %s / %s", p, v)
            return None
        return p
    except Exception as e:
        log.warning("ai_puzzle: %s", e)
        return None


def fan_puzzle(fan: str, day: str) -> dict | None:
    """Matematikadan boshqa fan uchun kunlik savol (tayyor toʻplamlardan, har kuni boshqasi)."""
    items = [it for s in KIT_SETS.get(fan, []) for it in s["items"]]
    if not items:
        return None
    rng = random.Random("bk-daily-fan-" + day)
    it = rng.choice(items)
    order = list(range(4))
    rng.shuffle(order)
    return {"q": it["q"], "o": [it["o"][i] for i in order], "a": order.index(it["c"]), "e": "", "f": fan}


def day_fan(day: str) -> str:
    try:
        n = datetime.date.fromisoformat(day).toordinal()
    except ValueError:
        n = 0
    return FAN_ORDER[n % len(FAN_ORDER)]


async def day_puzzle(day: str) -> dict:
    fan = day_fan(day)
    if fan != "Matematika":
        p = fan_puzzle(fan, day)
        if p:
            return p
    return {**(await ai_puzzle(day) or local_puzzle(day)), "f": "Matematika"}


async def daily_get(create: bool) -> dict | None:
    global LIB_DIRTY
    lib = await lib_load()
    today = _today()
    d = lib.get("daily")
    if d and d.get("d") == today and (d.get("posted") or not create):
        return d
    if not create or _tash_now().hour < DAILY_HOUR:
        return d
    async with DAILY_LOCK:
        d = lib.get("daily")
        if not (d and d.get("d") == today):
            p = await day_puzzle(today)
            d = {"d": today, **p, "posted": False, "tries": 0}
        if not d.get("posted"):
            if DAILY_CHANNEL:
                try:
                    msg = await bot.send_poll(
                        DAILY_CHANNEL, question=(f"🧩 Kun jumbogʻi · {fan_icon(d.get('f', ''))} {d.get('f') or 'Matematika'} · {_uz_date(today)}"
                                  f"\n\n{d['q']}")[:300],
                        options=d["o"], type="quiz", correct_option_id=d["a"],
                        explanation=(d.get("e") or None), is_anonymous=True)
                    d["posted"], d["mid"] = True, msg.message_id
                    stat_inc("daily")
                except Exception as e:
                    log.warning("daily post: %s", e)
                    d["err"] = str(e)[:200]
                    d["tries"] = int(d.get("tries") or 0) + 1
                    if d["tries"] >= 6:
                        d["posted"] = True   # bugun boshqa urinmaymiz
            else:
                d["posted"] = True
        async with LIB_LOCK:
            lib["daily"] = d
            if LIB_CHAT:
                try:
                    await lib_save_index()
                except Exception as e:
                    log.warning("daily save: %s", e)
                    LIB_DIRTY = True
    return d


async def api_daily(request: web.Request) -> web.Response:
    d = await daily_get(True)
    if not d:
        return web.json_response({"ok": True, "p": None})
    return web.json_response({"ok": True, "p": {k: d.get(k) for k in ("d", "q", "o", "a", "e", "f")},
                              "today": d.get("d") == _today(), "channel": DAILY_CHANNEL,
                              "posted": bool(d.get("mid")), "err": d.get("err", "") if not d.get("mid") else ""})


async def daily_loop(app: web.Application) -> None:
    async def loop():
        await asyncio.sleep(30)
        while True:
            try:
                await daily_get(True)
            except Exception as e:
                log.warning("daily loop: %s", e)
            try:
                await dars_post()
            except Exception as e:
                log.warning("dars loop: %s", e)
            try:
                await kanal_post()
            except Exception as e:
                log.warning("kanal loop: %s", e)
            try:
                await kunlik_post()
            except Exception as e:
                log.warning("kunlik loop: %s", e)
            await asyncio.sleep(900)
    app["daily_task"] = asyncio.create_task(loop())


# ===================== ERTANGI DARS UCHUN OʻYIN (haftasiga 2–3 marta kanalga) =====================
# Dushanba, chorshanba, juma kechqurun kanalga «Ertangi darsingiz uchun tayyor oʻyin» posti chiqadi:
# fan + sinf + mavzu + oʻyin + «Oʻyinni ochish» tugmasi. Har safar navbatdagi fan, boshqa mavzu va oʻyin.
# Kunlarni DARS_DAYS bilan oʻzgartirish mumkin (0=dushanba … 6=yakshanba); boʻsh qoldirilsa — oʻchadi.
DARS_DAYS = {int(x) for x in os.environ.get("DARS_DAYS", "0,2,4").split(",") if x.strip().isdigit()}
DARS_HOUR = int(os.environ.get("DARS_HOUR", "18") or 18)   # Toshkent vaqti bilan, shu soatdan keyin
DARS_ORDER = ["5", "3", "6", "2", "7", "4", "1"]           # sinflar navbati (har post — boshqa sinf)
DARS_LOCK = asyncio.Lock()
DARS_GAMES = [x for x in GRADE_GAMES if x[1] not in ("mental", "zanjir")]   # mavzuga bogʻliq boʻlmagan oʻyinlar chiqmaydi


def dars_math(k: int) -> dict | None:
    """Matematika: k-chi matematika posti uchun sinf, mavzu va oʻyin."""
    grades = [g for g in DARS_ORDER if GRADES.get(g)]
    if not grades or not DARS_GAMES:
        return None
    g = grades[k % len(grades)]
    topics = GRADES[g]
    t = topics[(k // len(grades)) % len(topics)]
    slug, gk, title, desc = DARS_GAMES[k % len(DARS_GAMES)]
    return {"fan": "Matematika", "sinf": g, "t": t["n"], "title": title, "desc": desc,
            "url": f"{SITE_URL}games/{slug}.html?g={gk}&sinf={g}&t={t['i']}"}


def dars_pick(k: int) -> dict | None:
    """k-chi post: fanlar navbat bilan; har fan ichida — navbatdagi mavzu yoki toʻplam va oʻyin."""
    if not DARS_GAMES or not FAN_ORDER:
        return None
    fan = FAN_ORDER[k % len(FAN_ORDER)]
    j = k // len(FAN_ORDER)   # shu fanning nechanchi posti
    if fan == "Matematika" or not KIT_SETS.get(fan):
        return dars_math(j)
    sets = KIT_SETS[fan]
    s = sets[j % len(sets)]
    slug, gk, title, desc = DARS_GAMES[(k + j) % len(DARS_GAMES)]
    return {"fan": fan, "sinf": s["sinf"], "t": s["name"], "title": title, "desc": desc,
            "url": f"{SITE_URL}games/{slug}.html?g={gk}&set=k-{s['id']}"}


def dars_text(p: dict) -> str:
    sinf = f"{p['sinf']}-sinf · " if p.get("sinf") else ""
    return (f"🎮 <b>Ertangi darsingiz uchun tayyor oʻyin</b>\n\n"
            f"{fan_icon(p['fan'])} {sinf}{h_esc(p['fan'])}\n"
            f"📌 Mavzu: <b>{h_esc(p['t'])}</b>\n"
            f"{p['title']} — {p['desc']}\n\n"
            f"👥 Sinf 2–4 guruhga boʻlinib, doskada bellashadi. Savollar tayyor — faqat oching va boshlang.\n\n"
            f"💡 Boshqa fan yoki mavzu kerakmi? Saytda tanlang: {SITE_URL}")


async def dars_post() -> None:
    """Bugun post kuni boʻlsa va hali chiqmagan boʻlsa — kanalga joylaydi."""
    global LIB_DIRTY
    now = _tash_now()
    if not DAILY_CHANNEL or now.weekday() not in DARS_DAYS or now.hour < DARS_HOUR:
        return
    lib = await lib_load()
    today = _today()
    st = lib.get("dars") or {}
    if st.get("d") == today and st.get("posted"):
        return
    async with DARS_LOCK:
        st = dict(lib.get("dars") or {})
        if st.get("d") != today:
            st = {"d": today, "k": int(st.get("k") or 0), "posted": False, "tries": 0}
        if st.get("posted"):
            return
        p = dars_pick(st["k"])
        if not p:
            return
        try:
            kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="▶️ Oʻyinni ochish", url=p["url"])]])
            msg = await bot.send_message(DAILY_CHANNEL, dars_text(p), parse_mode="HTML", reply_markup=kb,
                                         disable_web_page_preview=True)
            st.update(posted=True, mid=msg.message_id, k=st["k"] + 1)
            st.pop("err", None)
            stat_inc("dars")
        except Exception as e:
            log.warning("dars post: %s", e)
            st["err"] = str(e)[:200]
            st["tries"] = int(st.get("tries") or 0) + 1
            if st["tries"] >= 6:
                st["posted"] = True   # bugun boshqa urinmaymiz
        async with LIB_LOCK:
            lib["dars"] = st
            if LIB_CHAT:
                try:
                    await lib_save_index()
                except Exception as e:
                    log.warning("dars save: %s", e)
                    LIB_DIRTY = True


async def api_dars(request: web.Request) -> web.Response:
    """GitHub Actions shu manzilni chaqirib botni uygʻotadi va kerak boʻlsa postni joylatadi."""
    await dars_post()
    st = (await lib_load()).get("dars") or {}
    return web.json_response({"ok": True, "d": st.get("d"), "posted": bool(st.get("mid")) and st.get("d") == _today(),
                              "next": dars_pick(int(st.get("k") or 0)), "err": st.get("err", "")})


# ===================== MATERIAL POSTLARI (har kuni kanalga) =====================
# Kuniga bir necha marta kanalga tayyor material (varaq rasmi + «Materialni ochish» tugmasi) joylanadi.
# Rasmlar va matnlar kanal/ papkasida (posts.json), navbat bilan; navbat tugagach yangi variant rasm bilan takrorlanadi.
# Soatlar (Toshkent vaqti): MAT_POST_HOURS="10,13,16". Kam post kerak boʻlsa roʻyxatni qisqartiring; oʻchirish uchun "" (boʻsh) qoʻying.
MAT_HOURS = sorted({int(x) for x in os.environ.get("MAT_POST_HOURS", "10,13,16").split(",") if x.strip().isdigit()})
MAT_LOCK = asyncio.Lock()
KANAL_DIR = Path(__file__).resolve().parent / "kanal"


def kanal_posts() -> list[dict]:
    try:
        return json.loads((KANAL_DIR / "posts.json").read_text(encoding="utf-8"))
    except Exception as e:
        log.warning("kanal posts: %s", e)
        return []


def kanal_pick(k: int) -> dict | None:
    ps = kanal_posts()
    if not ps:
        return None
    p = ps[k % len(ps)]
    v = (k // len(ps)) % max(1, int(p.get("v") or 1)) + 1
    return {"id": p["id"], "cap": p["cap"], "photo": f"{SITE_URL}kanal/{p['id']}_{v}.jpg", "url": f"{SITE_URL}?s=kanal#/material/{p['id']}"}


def kanal_album(a: int) -> dict | None:
    """Albom post: 3 ta varaq rasmi bitta postda (birinchisi katta). Matn birinchi rasmga yoziladi."""
    try:
        al = json.loads((KANAL_DIR / "albomlar.json").read_text(encoding="utf-8"))
    except Exception:
        return None
    if not al:
        return None
    x = al[a % len(al)]
    v = (a // len(al)) % max(1, int(x.get("v") or 1)) + 1
    return {"id": x["id"], "cap": x["cap"], "photos": [f"{SITE_URL}kanal/{i}_{v}.jpg" for i in x["ids"]]}


PAPKA_URL = "https://t.me/addlist/e4hPHvQ9sh43NDli"


async def kanal_papka() -> None:
    """Bir marta: kanalga «Foydali kanallar papkasi» + boʻlimlar mundarijasi posti chiqadi va qadaladi."""
    global LIB_DIRTY
    if not DAILY_CHANNEL:
        return
    lib = await lib_load()
    if (lib.get("kanal") or {}).get("papka"):
        return
    async with MAT_LOCK:
        st = dict(lib.get("kanal") or {})
        if st.get("papka"):
            return
        txt = ("📚 <b>Boshlangʻich sinf oʻqituvchilari uchun papka</b>\n\n"
               "Foydali kanallar bitta bosishda: tayyor ish varaqlari, metodik qoʻllanmalar va dars gʻoyalari bir joyda.\n\n"
               "🗂 <b>Boʻlimlar</b> (bosing — shu mavzudagi hamma postlar chiqadi):\n"
               "#matematika · #mantiq · #diqqat · #ona_tili · #ingliz_tili · #rus_tili · #ijod · #sinf_uchun\n\n"
               "🖨 Tayyor varaqlar: <a href=\"https://bilimkaliti.github.io/?s=kanal\">bilimkaliti.github.io</a>")
        kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="📚 Papkani qoʻshish", url=PAPKA_URL)]])
        try:
            msg = await bot.send_message(DAILY_CHANNEL, txt, parse_mode="HTML", reply_markup=kb, disable_web_page_preview=True)
            st["papka"] = msg.message_id
        except Exception as e:
            log.warning("kanal papka: %s", e)
            return
        try:
            await bot.pin_chat_message(DAILY_CHANNEL, msg.message_id, disable_notification=True)
        except Exception as e:
            log.warning("kanal papka pin: %s", e)
            st["papka_pin_err"] = str(e)[:150]
        async with LIB_LOCK:
            lib["kanal"] = st
            if LIB_CHAT:
                try:
                    await lib_save_index()
                except Exception as e:
                    log.warning("kanal papka save: %s", e)
                    LIB_DIRTY = True


async def kanal_post() -> None:
    """Bugun hali joylanmagan boʻlsa va vaqti kelgan boʻlsa — kanalga bitta material joylaydi."""
    global LIB_DIRTY
    await kanal_papka()
    now = _tash_now()
    allowed = sum(1 for h in MAT_HOURS if h <= now.hour)   # hozirgacha nechta post chiqishi kerak
    if not DAILY_CHANNEL or not allowed:
        return
    lib = await lib_load()
    today = _today()
    st = lib.get("kanal") or {}
    if st.get("d") == today and int(st.get("n") or 0) >= allowed:
        return
    async with MAT_LOCK:
        st = dict(lib.get("kanal") or {})
        if st.get("d") != today:
            st = {"d": today, "k": int(st.get("k") or 0), "a": int(st.get("a") or 0), "n": 0, "tries": 0, "papka": st.get("papka")}
        if int(st.get("n") or 0) >= allowed or int(st.get("tries") or 0) >= 6:
            return
        # Kunning oxirgi posti — albom (3 ta varaq bir postda), qolganlari — bitta material
        alb = kanal_album(int(st.get("a") or 0)) if int(st.get("n") or 0) == len(MAT_HOURS) - 1 and len(MAT_HOURS) > 1 else None
        p = None if alb else kanal_pick(st["k"])
        if not p and not alb:
            return
        try:
            if alb:
                media = [InputMediaPhoto(media=u, caption=alb["cap"] if i == 0 else None, parse_mode="HTML" if i == 0 else None)
                         for i, u in enumerate(alb["photos"])]
                msgs = await bot.send_media_group(DAILY_CHANNEL, media)
                st.update(n=int(st.get("n") or 0) + 1, mid=msgs[0].message_id, a=int(st.get("a") or 0) + 1, last="albom:" + alb["id"], tries=0)
            else:
                kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="📄 Materialni ochish", url=p["url"])]])
                msg = await bot.send_photo(DAILY_CHANNEL, p["photo"], caption=p["cap"], parse_mode="HTML", reply_markup=kb)
                st.update(n=int(st.get("n") or 0) + 1, mid=msg.message_id, k=st["k"] + 1, last=p["id"], tries=0)
            st.pop("err", None)
            stat_inc("kanalmat")
        except Exception as e:
            log.warning("kanal post: %s", e)
            st["err"] = str(e)[:200]
            st["tries"] = int(st.get("tries") or 0) + 1   # 6 marta xato boʻlsa, bugun boshqa urinmaymiz
        async with LIB_LOCK:
            lib["kanal"] = st
            if LIB_CHAT:
                try:
                    await lib_save_index()
                except Exception as e:
                    log.warning("kanal save: %s", e)
                    LIB_DIRTY = True


async def api_kanal(request: web.Request) -> web.Response:
    """GitHub Actions shu manzilni chaqirib botni uygʻotadi va kerak boʻlsa materialni joylatadi."""
    await kanal_post()
    st = (await lib_load()).get("kanal") or {}
    return web.json_response({"ok": True, "d": st.get("d"), "posted_today": int(st.get("n") or 0) if st.get("d") == _today() else 0,
                              "last": st.get("last", ""), "err": st.get("err", ""), "papka": st.get("papka_pin_err", "") or bool(st.get("papka"))})


# ===================== UY VAZIFASI =====================
# Oʻqituvchi toʻplamdan uy vazifasi havolasini oladi. Oʻquvchi uyda oʻynaydi,
# natija darhol oʻqituvchining Telegramiga keladi va saytdagi «Uy vazifalari» sahifasida koʻrinadi.
# Savollar kutubxona kanalida JSON fayl boʻlib saqlanadi, roʻyxat — LIB["hw"].
HW_MAX = 400
HW_PER_TEACHER = 40
HW_RES_MAX = 120
HW_GAMES = {"minora", "xazina", "raketa", "mozaika", "bomba", "tez", "juft"}
HW_ITEMS: dict[str, dict] = {}
HW_RATE: dict[str, float] = {}
HW_IP: dict[str, list] = {}      # bitta IPdan bitta vazifaga yuborishlar (spamdan himoya)
HW_NOTE: dict[str, list] = {}    # o'qituvchiga yuborilgan xabarlar vaqti


def _hw() -> dict:
    return LIB.setdefault("hw", {})


async def hw_payload(hid: str, m: dict) -> dict:
    if hid not in HW_ITEMS:
        d = json.loads((await bot.download(m["f"])).read().decode("utf-8"))
        HW_ITEMS[hid] = d if isinstance(d, dict) else {}
    return HW_ITEMS[hid]


async def api_hw_create(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    if not LIB_CHAT:
        return jerr("Uy vazifasi hali ulanmagan (LIBRARY_CHAT_ID kerak).", 503)
    items = [it for it in norm_items(data.get("items")) if "o" in it or "a" in it]
    if len(items) < 3:
        return jerr("Uy vazifasi uchun kamida 3 ta test yoki son-javobli savol kerak.")
    g = str(data.get("g", "minora"))
    if g not in HW_GAMES:
        g = "minora"
    if g == "bomba" and sum(1 for it in items if "a" in it and 1 <= it["a"] <= 9) < 4:
        g = "minora"
    name = clip(data.get("name"), 60) or "Uy vazifasi"
    note = clip(data.get("note"), 200)
    lib = await lib_load()
    hw = lib.setdefault("hw", {})
    mine = [k for k, m in hw.items() if m.get("u") == u["u"]]
    if len(mine) >= HW_PER_TEACHER:
        return jerr(f"Koʻpi bilan {HW_PER_TEACHER} ta uy vazifasi saqlanadi. Eskilarini oʻchiring.")
    hid = secrets.token_hex(4)
    payload = {"name": name, "note": note, "g": g, "tn": u["n"], "items": items}
    async with LIB_LOCK:
        try:
            doc = await bot.send_document(
                LIB_CHAT, BufferedInputFile(json.dumps(payload, ensure_ascii=False).encode("utf-8"), filename=f"uy-{hid}.json"),
                caption=f"📝 Uy vazifasi: {name}\n{len(items)} ta savol · ✍️ {u['n']}"[:1000], disable_notification=True)
        except Exception as e:
            log.warning("hw create: %s", e)
            return jerr("Saqlab boʻlmadi. Bot kutubxona kanalida administrator ekanini tekshiring.", 502)
        hw[hid] = {"f": doc.document.file_id, "mid": doc.message_id, "u": u["u"], "n": name, "g": g,
                   "c": len(items), "t": int(time.time()), "r": []}
        HW_ITEMS[hid] = payload
        if len(hw) > HW_MAX:
            for k in sorted(hw, key=lambda k: hw[k].get("t", 0))[:len(hw) - HW_MAX]:
                hw.pop(k, None)
        await lib_save_index()
    stat_inc("hw")
    return web.json_response({"ok": True, "id": hid})


async def api_hw_get(request: web.Request) -> web.Response:
    hid = clip((await read_json(request)).get("id"), 20)
    lib = await lib_load()
    m = (lib.get("hw") or {}).get(hid)
    if not m:
        return jerr("Uy vazifasi topilmadi yoki oʻchirilgan.", 404)
    try:
        p = await hw_payload(hid, m)
    except Exception as e:
        log.warning("hw get: %s", e)
        return jerr("Yuklab boʻlmadi", 502)
    return web.json_response({"ok": True, "hw": {"id": hid, "name": p.get("name") or m["n"], "note": p.get("note", ""),
                                                 "g": m.get("g", "minora"), "tn": p.get("tn", ""), "items": p.get("items", [])}})


async def api_hw_submit(request: web.Request) -> web.Response:
    global LIB_DIRTY
    data = await read_json(request)
    hid = clip(data.get("id"), 20)
    lib = await lib_load()
    m = (lib.get("hw") or {}).get(hid)
    if not m:
        return jerr("Uy vazifasi topilmadi", 404)
    name = re.sub(r"\s+", " ", clip(data.get("name"), 60)) or "Oʻquvchi"
    cls = clip(data.get("cls"), 20)
    ip = request.headers.get("X-Forwarded-For", request.remote or "").split(",")[0].strip()
    key = f"{hid}:{ip}:{name.lower()}"
    now = time.time()
    if now - HW_RATE.get(key, 0) < 20:
        return web.json_response({"ok": True, "dup": True})
    ipk = f"{hid}:{ip}"
    hits = [t for t in HW_IP.get(ipk, []) if now - t < 3600]
    if len(hits) >= 60:
        return jerr("Juda koʻp urinish. Birozdan keyin qayta yuboring.", 429)
    HW_IP[ipk] = hits + [now]
    if len(HW_IP) > 5000:
        for k in [k for k, v in HW_IP.items() if not v or now - v[-1] > 3600]:
            HW_IP.pop(k, None)
    HW_RATE[key] = now
    if len(HW_RATE) > 5000:
        for k in [k for k, t in HW_RATE.items() if now - t > 600]:
            HW_RATE.pop(k, None)

    def num(v, hi=100000):
        try:
            return max(0, min(hi, int(v)))
        except (TypeError, ValueError):
            return 0
    right, total, score, sec = num(data.get("right"), 500), num(data.get("total"), 500), num(data.get("score")), num(data.get("sec"), 36000)
    right = min(right, total)
    wrong = [clip(re.sub(r"<[^>]+>", "", str(x)), 120) for x in (data.get("wrong") or [])[:12]] if isinstance(data.get("wrong"), list) else []
    pct = round(100 * right / total) if total else 0
    # natijani serverda tekshirish: savollar soni, vaqt va xato savollar vazifaga mosmi
    flags = []
    try:
        hp = await hw_payload(hid, m)
        hitems = hp.get("items") or []
    except Exception:
        hitems = []
    if hitems:
        if total > max(len(hitems) * 3, 30):
            flags.append("savollar soni vazifadan koʻp")
        norm = lambda t: re.sub(r"[^\w]+", "", str(t).lower())
        qset = {norm(it.get("q") or it.get("a") or "") for it in hitems}
        if wrong and qset and not any(any(norm(w)[:25] and norm(w)[:25] in q or q[:25] in norm(w) for q in qset if q) for w in wrong):
            flags.append("xato savollar vazifada yoʻq")
    if total and right and sec and sec < right:
        flags.append(f"juda tez ({sec} soniyada {right} ta toʻgʻri)")
    if total and not sec:
        flags.append("vaqt koʻrsatilmagan")
    prev = sum(1 for r in m.get("r", []) if r.get("n", "").lower() == name.lower() and (r.get("k") or "") == cls)
    rec = {"n": name, "k": cls, "r": right, "t": total, "s": score, "p": pct, "sec": sec, "ts": int(now), "w": wrong[:8]}
    if flags:
        rec["f"] = "; ".join(flags)
    if prev:
        rec["a"] = prev + 1
    m.setdefault("r", []).append(rec)
    m["r"] = m["r"][-HW_RES_MAX:]
    LIB_DIRTY = True
    stat_inc("hw_done")
    icon = "🟢" if pct >= 80 else "🟡" if pct >= 50 else "🔴"
    txt = (f"📝 Uy vazifasi: «{m['n']}»\n\n{icon} {name}{' (' + cls + ')' if cls else ''}\n"
           f"✅ {right}/{total} toʻgʻri ({pct}%) · ball: {score}" + (f" · ⏱ {sec // 60}:{sec % 60:02d}" if sec else "")
           + (f"\n🔁 {prev + 1}-urinish" if prev else "") + (f"\n⚠️ Shubhali natija: {rec['f']}" if flags else ""))
    if wrong:
        txt += "\n\n❌ Xato qilingan savollar:\n" + "\n".join("• " + w for w in wrong[:6])
    txt += f"\n\nBarcha natijalar: {SITE_URL}#/uy"
    sent = [t for t in HW_NOTE.get(hid, []) if now - t < 3600]
    if len(sent) < 50:
        HW_NOTE[hid] = sent + [now]
        try:
            await bot.send_message(m["u"], txt[:4000], disable_web_page_preview=True)
        except Exception as e:
            log.warning("hw notify: %s", e)
    return web.json_response({"ok": True, "pct": pct})


async def api_hw_list(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    lib = await lib_load()
    out = [{"id": k, "name": m.get("n"), "g": m.get("g"), "c": m.get("c"), "t": m.get("t"), "r": m.get("r", [])}
           for k, m in (lib.get("hw") or {}).items() if m.get("u") == u["u"]]
    out.sort(key=lambda x: -(x.get("t") or 0))
    return web.json_response({"ok": True, "on": bool(LIB_CHAT), "hw": out})


async def api_hw_delete(request: web.Request) -> web.Response:
    data = await read_json(request)
    u = site_user(data)
    if not u:
        return jerr("auth", 401)
    hid = clip(data.get("id"), 20)
    lib = await lib_load()
    m = (lib.get("hw") or {}).get(hid)
    if not m or (m.get("u") != u["u"] and u["u"] != ADMIN_ID):
        return jerr("Ruxsat yoʻq", 403)
    async with LIB_LOCK:
        lib["hw"].pop(hid, None)
        HW_ITEMS.pop(hid, None)
        try:
            await bot.delete_message(LIB_CHAT, m["mid"])
        except Exception:
            pass
        await lib_save_index()
    return web.json_response({"ok": True})


async def lib_shutdown(app: web.Application) -> None:
    """Uyqudan oldin uy vazifasi natijalarini ham saqlab qoʻyadi."""
    if LIB_DIRTY and LIB_CHAT and LIB is not None:
        try:
            async with LIB_LOCK:
                await asyncio.wait_for(lib_save_index(), 20)
        except Exception as e:
            log.warning("lib shutdown: %s", e)


@web.middleware
async def no_cache(request: web.Request, handler):
    response = await handler(request)
    if request.path.startswith("/games/"):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response


def build_app() -> web.Application:
    app = web.Application(middlewares=[cors, no_cache], client_max_size=20 * 1024 * 1024)
    app.router.add_get("/", index)
    app.router.add_post("/api/key", api_key)
    app.router.add_post("/api/sets", api_sets)
    for path, fn in (("/api/ping", api_ping), ("/api/login/start", api_login_start), ("/api/login/check", api_login_check),
                     ("/api/me", api_me), ("/api/ai", api_ai), ("/api/chat", api_chat), ("/api/send", api_send),
                     ("/api/lib/list", api_lib_list), ("/api/lib/get", api_lib_get), ("/api/lib/play", api_lib_play),
                     ("/api/lib/publish", api_lib_publish), ("/api/lib/delete", api_lib_delete), ("/api/lib/report", api_lib_report),
                     ("/api/mat/share", api_mat_share), ("/api/mat/list", api_mat_list), ("/api/mat/print", api_mat_print),
                     ("/api/mat/delete", api_mat_delete), ("/api/mat/report", api_mat_report),
                     ("/api/sets/save", api_sets_save), ("/api/sets/delete", api_sets_delete),
                     ("/api/hit", api_hit), ("/api/counts", api_counts), ("/api/admin/stats", api_admin_stats), ("/api/darslik", api_darslik),
                     ("/api/daily", api_daily), ("/api/hw/create", api_hw_create), ("/api/hw/get", api_hw_get),
                     ("/api/hw/submit", api_hw_submit), ("/api/hw/list", api_hw_list), ("/api/hw/delete", api_hw_delete),
                     ("/api/studio", api_studio), ("/api/adv/report", api_adv_report)):
        app.router.add_post(path, fn)
    app.router.add_get("/api/daily", api_daily)
    app.router.add_get("/api/ping", api_ping)   # UptimeRobot / GitHub uygʻotish GET (va HEAD) bilan keladi
    app.router.add_get("/api/dars", api_dars)
    app.router.add_get("/api/kanal", api_kanal)
    app.router.add_static("/games/", GAMES_DIR)
    SimpleRequestHandler(dispatcher=dp, bot=bot).register(app, path=WEBHOOK_PATH)
    setup_application(app, dp, bot=bot)
    app.on_startup.append(on_startup)
    app.on_startup.append(lib_flush_loop)
    app.on_startup.append(stat_loop)
    app.on_startup.append(daily_loop)
    app.on_shutdown.insert(0, stat_shutdown)
    app.on_shutdown.insert(1, lib_shutdown)
    return app


def main() -> None:
    web.run_app(build_app(), host="0.0.0.0", port=PORT)


if __name__ == "__main__":
    main()
