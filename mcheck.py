"""Bilim Kaliti — matematik savollarni dastur bilan tekshirish.

Uch qavat:
  1) tezkor hisoblagich (Python Fraction): 4 amal, kasr, aralash kasr, daraja, foiz, EKUK/EKUB,
     taqqoslash, yaxlitlash, chiziqli tenglama — 1–7-sinflar;
  2) SymPy (faqat kerak boʻlganda yuklanadi): ildiz, kvadrat tenglama, sistema, koʻrsatkichli tenglama,
     algebraik ifodani soddalashtirish — 8–11-sinflar;
  3) matnli masalalar — app.py da Gemini «kod bilan hisoblash» orqali (bu modul ularni 'text' deb belgilaydi).

Asosiy funksiya: check(item, sinf) -> Verdict.  AI toʻplamlari uchun: fix_ai(items, sinf) -> (items, report).
Oʻqituvchi toʻplami / tayyor test uchun: warnings(items) -> [(index, matn)] — hech narsa oʻzgartirilmaydi.
"""
from __future__ import annotations

import ast
import math
import random
import re
from fractions import Fraction as F

# ---------------------------------------------------------------- matnni tozalash
_SUP = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹ˣʸⁿ", "0123456789xyn")
_SUPRE = re.compile(r"([0-9a-zA-Z)\]])([⁰¹²³⁴⁵⁶⁷⁸⁹ˣʸⁿ]+)")
_FRACS = {"½": " 1/2", "⅓": " 1/3", "⅔": " 2/3", "¼": " 1/4", "¾": " 3/4", "⅕": " 1/5", "⅖": " 2/5",
          "⅗": " 3/5", "⅘": " 4/5", "⅙": " 1/6", "⅚": " 5/6", "⅛": " 1/8", "⅜": " 3/8", "⅝": " 5/8", "⅞": " 7/8"}
_BOX = "☐□▢◻⬜…"


def norm(s: str) -> str:
    s = str(s or "")
    for k, v in _FRACS.items():
        s = s.replace(k, v)
    s = s.replace(" ", " ").replace(" ", " ").replace(" ", " ")
    s = re.sub(r"[−–—‒]", "-", s)
    s = re.sub(r"[×·∙⋅•✕]", "*", s)
    s = s.replace("÷", ":")
    s = _SUPRE.sub(lambda m: m.group(1) + "^(" + m.group(2).translate(_SUP) + ")", s)
    s = re.sub(r"(?<=\d),(?=\d)", ".", s)                      # 3,5 -> 3.5
    s = re.sub(r"(?<=\d) (?=\d{3}(?!\d|\s*/))", "", s)          # 7 080 -> 7080 (aralash kasrga tegmaydi)
    s = re.sub(r"(?<=\d) (?=\d{3}(?!\d|\s*/))", "", s)
    return re.sub(r"\s+", " ", s).strip()


# ---------------------------------------------------------------- son javobni oʻqish
_UNIT = r"(?:[a-zA-Zʻʼ'`ʹ°%²³.\s]{0,16})"
_NUMRE = re.compile(r"^\s*([-+]?)\s*(\d+(?:\.\d+)?)(?:\s+(\d+)\s*/\s*(\d+)|\s*/\s*(\d+))?\s*(" + _UNIT + r")\s*$")


def parse_val(s) -> F | None:
    """«18», «−3», «3,5», «3/4», «1 2/63», «12 sm», «25 %», «7 080» -> Fraction. Aks holda None."""
    if isinstance(s, bool):
        return None
    if isinstance(s, (int, float)):
        return F(s).limit_denominator(10 ** 6) if math.isfinite(s) else None
    t = norm(s)
    if not t or len(t) > 40:
        return None
    m = _NUMRE.match(t)
    if not m:
        return None
    sign, a, n2, d2, d1 = m.group(1), m.group(2), m.group(3), m.group(4), m.group(5)
    unit = (m.group(6) or "").strip().lower()
    if unit and re.search(r"[a-z]", unit) and re.search(r"\b(x|y|a|b|n|m)\b", unit) and len(unit) <= 2:
        return None                       # «3x» — ifoda, son emas
    try:
        v = F(a)
        if n2 is not None:
            if "." in a or int(d2) == 0:
                return None
            v = v + F(int(n2), int(d2))
        elif d1 is not None:
            if "." in a or int(d1) == 0:
                return None
            v = F(int(a), int(d1))
    except (ValueError, ZeroDivisionError):
        return None
    return -v if sign == "-" else v


def fmt(v: F, style: str = "auto") -> str:
    """Fraction -> matn. style: 'mixed' (1 2/63), 'improper' (65/63), 'dec' (3.5 -> «3,5»), 'auto'."""
    v = F(v)
    if v.denominator == 1:
        return str(v.numerator).replace("-", "−")
    sgn = "−" if v < 0 else ""
    a = abs(v)
    if style == "dec":
        d = a.denominator
        while d % 2 == 0:
            d //= 2
        while d % 5 == 0:
            d //= 5
        if d == 1:
            s = f"{float(a):.6f}".rstrip("0").rstrip(".").replace(".", ",")
            return sgn + s
        style = "auto"
    if style == "mixed" or (style == "auto" and a > 1):
        w, r = divmod(a.numerator, a.denominator)
        if w and r:
            return f"{sgn}{w} {r}/{a.denominator}"
    return f"{sgn}{a.numerator}/{a.denominator}"


def style_of(s: str) -> str:
    t = norm(s)
    if re.search(r"\d\s+\d+/\d+", t):
        return "mixed"
    if "/" in t:
        return "improper"
    if re.search(r"\d\.\d", t):
        return "dec"
    return "auto"


# ---------------------------------------------------------------- 1-qavat: ifoda hisoblagich
class _Poly(dict):
    """Bitta oʻzgaruvchili koʻphad: {daraja: koeffitsiyent}."""

    @staticmethod
    def c(v):
        return _Poly({0: F(v)})

    def deg(self):
        return max([k for k, v in self.items() if v] or [0])

    def const(self):
        return self.deg() == 0

    def __add__(self, o):
        r = _Poly(self)
        for k, v in o.items():
            r[k] = r.get(k, 0) + v
        return r

    def __neg__(self):
        return _Poly({k: -v for k, v in self.items()})

    def __sub__(self, o):
        return self + (-o)

    def __mul__(self, o):
        r = _Poly()
        for k, v in self.items():
            for k2, v2 in o.items():
                r[k + k2] = r.get(k + k2, 0) + v * v2
        if r.deg() > 4:
            raise ValueError("deg")
        return r


class _Bad(Exception):
    pass


def _fact(n):
    if n.denominator != 1 or not 0 <= n <= 12:
        raise _Bad("fact")
    return F(math.factorial(int(n)))


def _isqrt(v: F):
    if v < 0:
        raise _Bad("sqrt-")
    n, d = math.isqrt(v.numerator), math.isqrt(v.denominator)
    if n * n == v.numerator and d * d == v.denominator:
        return F(n, d)
    raise _Bad("sqrt")          # aniq ildiz emas -> SymPy


def _prep(e: str, var: str | None = None) -> str:
    e = norm(e)
    e = e.replace(":", "/").replace("^", "**")
    for b in _BOX + "?":
        e = e.replace(b, " X ")
    e = re.sub(r"(\d+)\s*!", r"fact(\1)", e)
    e = re.sub(r"√\s*\(", "sqrt(", e)
    e = re.sub(r"√\s*(\d+(?:\.\d+)?)", r"sqrt(\1)", e)
    e = re.sub(r"(?<![\d.)])(\d+)\s+(\d+)\s*/\s*(\d+)", r"(\1+\2/\3)", e)        # aralash son
    e = re.sub(r"(?<![\d.])(\d+(?:\.\d+)?)\s*/\s*(\d+)(?![\d.])", r"(\1/\2)", e)     # kasr — bitta son: 1/7 : 1/8
    if var:
        e = re.sub(rf"(?<![a-zA-Z]){var}(?![a-zA-Z])", " X ", e)
    e = re.sub(r"(\d|\))\s*(X|\(|sqrt|fact)", r"\1*\2", e)                      # 2x, 5(x+1)
    e = re.sub(r"X\s*(\(|\d)", r"X*\1", e)
    return e.strip()


def _ev(node, lin: bool):
    if isinstance(node, ast.Expression):
        return _ev(node.body, lin)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
        v = F(str(node.value))
        return _Poly.c(v) if lin else v
    if isinstance(node, ast.Name) and node.id == "X" and lin:
        return _Poly({1: F(1)})
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.USub, ast.UAdd)):
        v = _ev(node.operand, lin)
        return -v if isinstance(node.op, ast.USub) else v
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in ("fact", "sqrt") and len(node.args) == 1:
        v = _ev(node.args[0], lin)
        if lin:
            if not v.const():
                raise _Bad("fn")
            v = v.get(0, F(0))
        r = _fact(v) if node.func.id == "fact" else _isqrt(v)
        return _Poly.c(r) if lin else r
    if isinstance(node, ast.BinOp):
        a, b = _ev(node.left, lin), _ev(node.right, lin)
        op = type(node.op)
        if op is ast.Add:
            return a + b
        if op is ast.Sub:
            return a - b
        if op is ast.Mult:
            return a * b
        if op is ast.Div:
            if lin:
                if not b.const() or b.get(0, 0) == 0:
                    raise _Bad("div")
                k = 1 / b.get(0, F(0))
                return _Poly({d: c * k for d, c in a.items()})
            if b == 0:
                raise _Bad("div0")
            return a / b
        if op is ast.Pow:
            if lin:
                if not b.const():
                    raise _Bad("pow")
                b = b.get(0, F(0))
                if b.denominator != 1 or not 0 <= b <= 4:
                    raise _Bad("pow")
                r = _Poly.c(1)
                for _ in range(int(b)):
                    r = r * a
                return r
            if b.denominator != 1 or abs(b) > 20 or abs(a) > 10 ** 6:
                raise _Bad("pow")
            return a ** int(b)
    raise _Bad("node")


def calc(expr: str) -> F | None:
    """Faqat sonlardan iborat ifoda qiymati (aniq kasr). Hisoblab boʻlmasa None."""
    try:
        e = _prep(expr)
        if "X" in e or len(e) > 160 or re.search(r"[a-zA-Z]", re.sub(r"fact|sqrt", "", e)):
            return None
        return _ev(ast.parse(e, mode="eval"), False)
    except (_Bad, SyntaxError, ValueError, ZeroDivisionError, OverflowError, TypeError, RecursionError):
        return None


def solve_lin(lhs: str, rhs: str, var: str | None) -> F | None:
    """Bitta nomaʼlumli chiziqli tenglama (x, □, ? …). Chiziqli boʻlmasa None."""
    try:
        a = _ev(ast.parse(_prep(lhs, var), mode="eval"), True)
        b = _ev(ast.parse(_prep(rhs, var), mode="eval"), True)
    except (_Bad, SyntaxError, ValueError, ZeroDivisionError, OverflowError, TypeError, RecursionError):
        return None
    p = a - b
    if p.deg() != 1:
        return None
    return -p.get(0, F(0)) / p[1]


# ---------------------------------------------------------------- 2-qavat: SymPy (dangasa yuklash)
_SP = None


def _sympy():
    global _SP
    if _SP is None:
        try:
            import sympy
            from sympy.parsing.sympy_parser import (convert_xor, implicit_multiplication_application,
                                                    parse_expr, standard_transformations)
            _SP = (sympy, parse_expr, standard_transformations + (implicit_multiplication_application, convert_xor))
        except Exception:
            _SP = False
    return _SP


def _sp_parse(s: str):
    sp = _sympy()
    if not sp:
        return None
    sympy, parse_expr, tr = sp
    e = norm(s)
    e = re.sub(r"(?<![\d.])(\d+)\s*/\s*(\d+)(?![\d.])", r"(\1/\2)", e)
    e = e.replace(":", "/").replace("√", "sqrt").replace("π", "pi")
    e = re.sub(r"(\d+(?:\.\d+)?)\s*°", r"(\1*pi/180)", e)
    e = re.sub(r"\b(tg)\b", "tan", e)
    e = re.sub(r"\b(ctg)\b", "cot", e)
    e = re.sub(r"\blg\b", "log10", e)
    e = re.sub(r"\|([^|]+)\|", r"Abs(\1)", e)
    e = re.sub(r"(?<![\d.)])(\d+)\s+(\d+)\s*/\s*(\d+)", r"(\1+\2/\3)", e)
    if len(e) > 160 or re.search(r"[^0-9a-zA-Z+\-*/^().,\s=<>_]", e) or "__" in e:
        return None
    try:
        loc = {"log10": lambda z: sympy.log(z, 10), "e": sympy.E}
        return parse_expr(e, transformations=tr, local_dict=loc, evaluate=True)
    except Exception:
        return None


def _sp_val(expr) -> F | object | None:
    """SymPy ifoda -> Fraction (ratsional boʻlsa) yoki aniq SymPy son."""
    sp = _sympy()
    if not sp or expr is None:
        return None
    sympy = sp[0]
    try:
        v = sympy.nsimplify(sympy.simplify(expr))
        if v.free_symbols:
            return None
        if v.is_Rational:
            return F(int(v.p), int(v.q))
        if v.is_real:
            return v
    except Exception:
        return None
    return None


def _same(a, b) -> bool:
    """Ikki qiymat tengmi (Fraction yoki SymPy son)."""
    if a is None or b is None:
        return False
    if isinstance(a, F) and isinstance(b, F):
        return a == b
    sp = _sympy()
    if not sp:
        return False
    try:
        return bool(sp[0].simplify(sp[0].nsimplify(a) - sp[0].nsimplify(b)) == 0)
    except Exception:
        return False


def _sp_solve(eqs: list[str], var: str):
    sp = _sympy()
    if not sp:
        return None
    sympy = sp[0]
    try:
        ex = []
        for e in eqs:
            l, r = e.split("=", 1)
            L, R = _sp_parse(l), _sp_parse(r)
            if L is None or R is None:
                return None
            ex.append(sympy.Eq(L, R))
        syms = sorted(set().union(*[q.free_symbols for q in ex]), key=str)
        target = sympy.Symbol(var)
        if target not in syms or len(syms) > 3:
            return None
        sol = sympy.solve(ex, syms, dict=True)
        vals = []
        for s in sol:
            if target in s:
                v = _sp_val(s[target])
                if v is not None:
                    vals.append(v)
        return vals or None
    except Exception:
        return None


# ---------------------------------------------------------------- savolni tushunish
class R:
    """Savolning toʻgʻri javobi: kind = val | vals | sym | pick | expr."""
    __slots__ = ("kind", "v", "layer")

    def __init__(self, kind, v, layer=1):
        self.kind, self.v, self.layer = kind, v, layer


_PREFIX = re.compile(r"^(?:hisoblang|ifodaning qiymatini toping|ifodaning qiymati|qiymatini toping|natijani toping|"
                     r"toping|yeching|hisobla|ifoda qiymati|amalni bajaring|amallarni bajaring|soddalashtiring)\s*[:.]?\s*",
                     re.I)
_QEND = re.compile(r"\s*=\s*\??\s*\.?$")
_ADV = re.compile(r"√|\b(?:log|lg|ln|sin|cos|tg|ctg|tan|cot)\b|\blog_?\d|\|")


def _vars_in(s: str) -> set:
    t = re.sub(r"sqrt|fact|log|sin|cos|tan|cot|tg|ctg|lg|ln|Abs|pi", "", norm(s))
    return set(re.findall(r"(?<![a-zA-Zʻʼ'])([a-z])(?![a-zA-Zʻʼ'])", t))


def _pure(s: str, allow_letters=False) -> bool:
    t = norm(s)
    if not allow_letters and _vars_in(t):
        return False
    return bool(re.fullmatch(r"[0-9a-zA-Z+\-*/:^().\s!√|π°" + _BOX + r"?]+", t)) and bool(re.search(r"\d" if not allow_letters else r"[\da-z]", t))


def understand(q: str, opts: list | None = None) -> R | None:
    """Savoldan toʻgʻri javobni hisoblaydi. Tushunilmasa (matnli masala) — None."""
    t = norm(q)
    low = t.lower()

    # --- taqqoslash: «6/7 □ 1/2. Qaysi belgi?»
    if re.search(r"qaysi belgi|belgini qo|belgi qo", low):
        m = re.match(r"^(.+?)\s*[" + _BOX + r"]\s*(.+?)(?:[.,]\s*|\s+)(?:qaysi|belgini|belgi)", t, re.I)
        if m:
            a, b = calc(m.group(1)), calc(m.group(2))
            if a is not None and b is not None:
                return R("sym", "<" if a < b else ">" if a > b else "=")
        return None

    # --- variantlardan tanlash: eng kichik / eng katta / boʻlinadi
    if opts:
        vals = [parse_val(o) for o in opts]
        if all(v is not None for v in vals) and re.search(r"qaysi\s+(son|kasr|qiymat)", low):
            if re.search(r"eng\s+kichik", low) and "maxraj" not in low:
                m = min(vals)
                return R("pick", {i for i, v in enumerate(vals) if v == m})
            if re.search(r"eng\s+katta", low):
                m = max(vals)
                return R("pick", {i for i, v in enumerate(vals) if v == m})
            m = re.search(r"(\d+)\s*ga\s+(?:qoldiqsiz\s+)?boʻlinadi|(\d+)\s*ga\s+bo'linadi", t)
            if m:
                d = int(m.group(1) or m.group(2))
                if d:
                    return R("pick", {i for i, v in enumerate(vals) if v.denominator == 1 and v % d == 0})

    # --- EKUK / EKUB / umumiy maxraj
    if re.search(r"\bekuk\b|eng kichik umumiy karrali|eng kichik umumiy (?:bo'luvchi|boʻluvchi)?\s*maxraj", low) or \
            re.search(r"umumiy maxraj", low) and "eng kichik" in low:
        if "maxraj" in low:
            ds = [int(d) for d in re.findall(r"\d+\s*/\s*(\d+)", t)]
        else:
            ds = [int(x) for x in re.findall(r"\d+", re.sub(r"\(\s*\)", "", t))]
        ds = [d for d in ds if d > 0]
        if len(ds) >= 2 and max(ds) < 10 ** 6:
            return R("val", F(math.lcm(*ds)))
        return None
    if re.search(r"\bekub\b|eng katta umumiy (?:bo'luvchi|boʻluvchi)", low):
        ds = [int(x) for x in re.findall(r"\d+", t)]
        if len(ds) >= 2:
            return R("val", F(math.gcd(*ds)))
        return None

    # --- foiz va qism: «300 ning 40 % i», «24 ning 3/4 qismi»
    m = re.fullmatch(r"(\d+(?:\.\d+)?)\s*(?:sonining|ning)\s+(\d+(?:\.\d+)?)\s*%\s*(?:i|ini)?\s*(?:nechaga teng|ni toping|toping|qancha)?\s*\??", t, re.I)
    if m:
        return R("val", F(m.group(1)) * F(m.group(2)) / 100)
    m = re.fullmatch(r"(\d+(?:\.\d+)?)\s*(?:sonining|ning)\s+(\d+)\s*/\s*(\d+)\s*(?:qismi|qismini)\s*(?:nechaga teng|ni toping|toping|qancha)?\s*\??", t, re.I)
    if m and int(m.group(3)):
        return R("val", F(m.group(1)) * F(int(m.group(2)), int(m.group(3))))

    # --- yaxlitlash
    m = re.fullmatch(r"(\d+(?:\.\d+)?)\s*(?:ni|sonini)\s+(oʻnlar|o'nlar|yuzlar|minglar|birlar|oʻndan birlar|o'ndan birlar)\s*(?:xonasi)?gacha\s+yaxlitlang\.?", t, re.I)
    if m:
        k = {"birlar": 1, "oʻnlar": 10, "o'nlar": 10, "yuzlar": 100, "minglar": 1000}.get(m.group(2).lower())
        v = F(m.group(1))
        if k:
            return R("val", F(math.floor(v / k + F(1, 2)) * k))
        return R("val", F(math.floor(v * 10 + F(1, 2)), 10))

    # --- tenglama(lar): «8x + 9 = 3x + 24. x = ?», «156 + ? = 468», «x + y = 13, 4x + y = 37. x = ?»
    ask = re.search(r"(?:^|[.,;]\s*|\s)([a-z])\s*=\s*\?\s*\.?$", t)
    body = t[:ask.start()].rstrip(" .,;") if ask else t
    eqs = [e.strip() for e in re.split(r"[;,]\s*(?=[^,;]*=)", body) if "=" in e]
    if ask and eqs:
        var = ask.group(1)
        if len(eqs) == 1 and eqs[0].count("=") == 1:
            l, r = eqs[0].split("=")
            if _pure(l, True) and _pure(r, True) and _vars_in(l + r) <= {var}:
                v = solve_lin(l, r, var)
                if v is not None:
                    return R("val", v)
        if all(e.count("=") == 1 and all(_pure(s, True) for s in e.split("=")) for e in eqs):
            vals = _sp_solve(eqs, var)
            if vals:
                return R("vals", vals, 2) if len(vals) > 1 else R("val", vals[0], 2)
        return None
    if not ask and t.count("=") == 1 and any(b in t for b in _BOX + "?"):
        l, r = t.rstrip(" .").split("=")
        r = r.strip()
        if r in ("?", "") or r.rstrip("?").strip() == "":
            pass
        elif _pure(l) and _pure(r):
            v = solve_lin(l, r, None)
            if v is not None:
                return R("val", v)
            return None

    # --- sof ifoda: «175 : 7 = ?», «Hisoblang: 3 1/2 + 2 1/4»
    e = _PREFIX.sub("", t)
    m = re.match(r"^[^\d=:]*[a-zA-Zʻʼ']\s*:\s*(?=\S)", e)
    if m and not re.search(r"\d", m.group(0)):
        e = e[m.end():]
    had_prefix = e != t
    # «9x² + 2x + 7 koʻphadning x = 1 dagi qiymati», «y = 5x + 15 funksiyaning x = 3 dagi qiymati»
    m = re.match(r"^(?:[a-z]\s*=\s*)?(.+?)\s+(?:koʻphadning|ko'phadning|ifodaning|funksiyaning|birhadning)\s+([a-z])\s*=\s*(-?\d+(?:\.\d+)?(?:\s*/\s*\d+)?)\s*(?:da|dagi)\s+qiymati", t, re.I)
    if m and _pure(m.group(1), True) and _vars_in(m.group(1)) <= {m.group(2)}:
        try:
            p = _ev(ast.parse(_prep(m.group(1), m.group(2)), mode="eval"), True)
            x = parse_val(m.group(3))
            if x is not None:
                return R("val", sum((c * x ** d for d, c in p.items()), F(0)))
        except (_Bad, SyntaxError, ValueError, ZeroDivisionError, TypeError):
            pass
    e2 = _QEND.sub("", e)
    if (e2 != e or had_prefix) and e2 and "=" not in e2:
        if _pure(e2):
            v = calc(e2)
            if v is not None:
                return R("val", v)
            if _ADV.search(e2) or "^" in norm(e2):
                v = _sp_val(_sp_parse(e2))
                if v is not None:
                    return R("val", v, 2)
            return None
        if _pure(e2, True) and _vars_in(e2) and opts:
            ex = _sp_parse(e2)
            if ex is not None:
                return R("expr", ex, 2)
    return None


# ---------------------------------------------------------------- sinf va oʻyin talablari
_LIMIT = {1: 20, 2: 100, 3: 1000, 4: 10 ** 6}          # savoldagi sonlar
_ALIM = {1: 30, 2: 1000, 3: 10 ** 4, 4: 10 ** 7}         # javob (oʻlchov birliklarini almashtirishda kattaroq boʻladi)
_GADV = re.compile(r"√|\b(?:log|lg|ln|sin|cos|tg|ctg|tan|cot|arcsin|arccos|arctg)\b|\blog_?\d")


def grade_of(sinf) -> int:
    m = re.search(r"\d+", str(sinf or ""))
    g = int(m.group()) if m else 0
    return g if 1 <= g <= 11 else 0


def grade_issue(q: str, answer, g: int) -> str:
    """Savol sinf darajasidan oshib ketganmi? Boʻlsa — sababi."""
    if not g:
        return ""
    t = norm(q)
    if g <= 4:
        lim = _LIMIT[g]
        nums = [int(x) for x in re.findall(r"(?<![\d.])\d+(?![\d.])", re.sub(r"\d+\s*-\s*sinf", "", t))]
        if nums and max(nums) > lim:
            return f"{g}-sinf uchun son katta ({max(nums)})"
    if isinstance(answer, F):
        if g <= 4 and answer.denominator == 1 and abs(answer) > _ALIM[g]:
            return f"{g}-sinf uchun javob katta ({answer})"
        if g <= 2 and answer.denominator != 1:
            return f"{g}-sinfda kasr javob boʻlmaydi"
        if g <= 5 and answer < 0:
            return f"{g}-sinfda manfiy son hali oʻtilmagan"
        if g <= 4 and answer.denominator > 12:
            return f"{g}-sinf uchun kasr murakkab"
    if g <= 6 and (_GADV.search(t) or re.search(r"(?<![a-zA-Zʻ'])[a-ln-z]\s*\^\s*\(?2\)?\s*[-+=]", t)):
        return f"{g}-sinf uchun mavzu murakkab"
    if g <= 8 and re.search(r"\b(?:log|lg|ln|sin|cos|tg|ctg|tan|cot)\b", t):
        return f"{g}-sinf uchun mavzu murakkab"
    return ""


def heavy(q: str, g: int) -> bool:
    """10–30 soniyada yechib boʻlmaydigan darajada ogʻirmi (tezkor oʻyinlar uchun)."""
    t = norm(q)
    if any(int(d) > 100 for d in re.findall(r"\d+\s*/\s*(\d+)", t)):
        return True
    if re.search(r"\d{3,}\s*\*\s*\d{3,}", t) or re.search(r"\d{4,}\s*\*\s*\d{2,}|\d{2,}\s*\*\s*\d{4,}", t):
        return True
    if g and g <= 6 and any(len(x) > 7 for x in re.findall(r"\d+", t)):
        return True
    return False


# ---------------------------------------------------------------- notoʻgʻri variantlar (tipik xatolar)
def distractors(v: F, q: str, k: int = 3, style: str = "auto") -> list[str]:
    cands: list[F] = []
    t = norm(q)
    m = re.search(r"(\d+)\s*/\s*(\d+)\s*([+\-])\s*(\d+)\s*/\s*(\d+)", t)
    if m:                                             # surat+surat / maxraj+maxraj
        a, b, op, c, d = int(m.group(1)), int(m.group(2)), m.group(3), int(m.group(4)), int(m.group(5))
        if b + d:
            cands.append(F(a + c if op == "+" else abs(a - c), b + d))
        if b and d:
            cands.append(F(a + c if op == "+" else abs(a - c), max(b, d)))
    if v.denominator != 1:
        n, d = v.numerator, v.denominator
        cands += [F(n + 1, d), F(max(1, n - 1), d), F(n, d + 1), v + 1, v - 1 if v > 1 else v + 2, F(d, n) if n else v + 3]
    else:
        n = int(v)
        nums = [int(x) for x in re.findall(r"\d+", t)][:4]
        if len(nums) >= 2:
            a, b = nums[0], nums[1]
            cands += [F(a + b), F(abs(a - b)), F(a * b)]
            if b and a % b == 0:
                cands.append(F(a // b))
        cands += [F(n + 1), F(n - 1), F(n + 10), F(n - 10), F(n + 2), F(n * 10), F(int(str(abs(n))[::-1] or 0))]
    out, seen = [], {v}
    for c in cands:
        if c in seen or (v >= 0 and c < 0):
            continue
        seen.add(c)
        out.append(fmt(c, style))
        if len(out) >= k:
            break
    i = 1
    while len(out) < k:
        c = v + i * (1 if v.denominator == 1 else F(1, v.denominator))
        if c not in seen:
            seen.add(c)
            out.append(fmt(c, style))
        i += 1
    return out


# ---------------------------------------------------------------- bitta savolni tekshirish
class Verdict:
    """status: ok | fixed | wrong | dup | text | skip.  item — (tuzatilgan) savol."""
    __slots__ = ("status", "item", "msg", "layer", "value")

    def __init__(self, status, item, msg="", layer=0, value=None):
        self.status, self.item, self.msg, self.layer, self.value = status, item, msg, layer, value


def _show(v) -> str:
    return fmt(v) if isinstance(v, F) else str(v)


def check(item: dict, fix: bool = True) -> Verdict:
    """Savolni tekshiradi. fix=True — AI toʻplami: belgini toʻgʻrilaydi, takror toʻgʻri variantni almashtiradi."""
    q = str(item.get("q", ""))
    if not q or ("a" not in item and "o" not in item):
        return Verdict("skip", item)
    opts = item.get("o") if isinstance(item.get("o"), list) else None
    try:
        r = understand(q, opts)
    except Exception:
        r = None
    if r is None:
        return Verdict("text", item)

    # --- son javobli savol
    if opts is None:
        a = parse_val(item.get("a"))
        if r.kind == "val":
            if a is not None and _same(a, r.v):
                return Verdict("ok", item, layer=r.layer, value=r.v)
            return Verdict("wrong", item, f"javob {item.get('a')} emas, {_show(r.v)}", r.layer, r.v)
        if r.kind == "vals":
            if a is not None and any(_same(a, x) for x in r.v):
                return Verdict("ok", item, layer=r.layer, value=a)
            return Verdict("wrong", item, "javob " + " yoki ".join(_show(x) for x in r.v), r.layer)
        return Verdict("text", item)

    # --- variantli savol
    c = item.get("c", 0)
    if r.kind == "sym":
        hits = {i for i, o in enumerate(opts) if norm(o).strip() == r.v}
    elif r.kind == "pick":
        hits = set(r.v)
    elif r.kind in ("val", "vals"):
        targets = [r.v] if r.kind == "val" else list(r.v)
        hits = set()
        for i, o in enumerate(opts):
            pv = parse_val(o)
            if pv is None and r.layer == 2:
                pv = _sp_val(_sp_parse(o))
            if pv is not None and any(_same(pv, x) for x in targets):
                hits.add(i)
        if r.kind == "vals" and not hits:
            for i, o in enumerate(opts):            # «2 va 3», «x₁ = 2; x₂ = 3»
                got = [parse_val(x) for x in re.findall(r"-?\d+(?:\s*/\s*\d+)?", norm(o))]
                if got and len(got) == len(targets) and all(any(_same(g, x) for x in targets) for g in got):
                    hits.add(i)
    elif r.kind == "expr":
        sp = _sympy()
        hits = set()
        for i, o in enumerate(opts):
            ox = _sp_parse(o)
            try:
                if ox is not None and sp and sp[0].simplify(ox - r.v) == 0:
                    hits.add(i)
            except Exception:
                pass
    else:
        return Verdict("text", item)

    val = r.v if r.kind == "val" else None
    if len(hits) == 1:
        h = next(iter(hits))
        if h == c:
            return Verdict("ok", item, layer=r.layer, value=val)
        if fix:
            return Verdict("fixed", {**item, "c": h}, f"toʻgʻri javob «{opts[h]}» (belgi {c + 1}-variantda edi)", r.layer, val)
        return Verdict("wrong", item, f"kalit {'ABCD'[c] if c < 4 else c + 1}, hisob boʻyicha {'ABCD'[h] if h < 4 else h + 1} ({opts[h]})", r.layer, val)
    if not hits:
        want = _show(r.v) if r.kind in ("val", "sym") else ""
        return Verdict("wrong", item, ("toʻgʻri javob variantlarda yoʻq" + (f" ({want})" if want else "")), r.layer, val)
    # bir nechta toʻgʻri variant
    if fix and isinstance(val, F) and c in hits:
        o = list(opts)
        st = style_of(opts[c])
        rep = [d for d in distractors(val, q, 6, st) if parse_val(d) not in [parse_val(x) for x in o]]
        for i in sorted(hits - {c}):
            if not rep:
                return Verdict("dup", item, "bir nechta toʻgʻri variant", r.layer, val)
            o[i] = rep.pop(0)
        return Verdict("fixed", {**item, "o": o}, "takror toʻgʻri variant almashtirildi", r.layer, val)
    return Verdict("dup", item, "bir nechta variant toʻgʻri: " + ", ".join(opts[i] for i in sorted(hits)), r.layer, val)


def to_mc(item: dict, v: F, rng: random.Random | None = None) -> dict:
    """Son yozib boʻlmaydigan javob (kasr, manfiy) -> 4 variantli savol."""
    rng = rng or random.Random(hash(item.get("q", "")) & 0xffff)
    st = "mixed" if v.denominator != 1 and abs(v) > 1 else "auto"
    o = [fmt(v, st)] + distractors(v, item["q"], 3, st)
    rng.shuffle(o)
    return {"q": item["q"], "o": o, "c": o.index(fmt(v, st))}


def fix_ai(items: list[dict], sinf="", fast: bool = True) -> tuple[list[dict], dict]:
    """AI tuzgan matematik toʻplamni tekshiradi va tuzatadi.
    Qaytaradi: (savollar, hisobot). Savolda "_t": 1 — matnli masala (3-qavatda tekshirish kerak)."""
    g = grade_of(sinf)
    out, rep = [], {"ok": 0, "fixed": 0, "drop": 0, "text": 0, "grade": 0, "mc": 0, "sabab": []}
    for it in items:
        if not isinstance(it, dict) or ("a" not in it and "o" not in it):
            out.append(it)
            continue
        v = check(it, fix=True)
        if v.status == "wrong" and isinstance(v.value, F) and v.layer == 1:
            # 1-qavat hisobi aniq: AI javobini toʻgʻrilaymiz
            if "o" not in it:
                v = Verdict("fixed", {**it, "a": int(v.value)} if v.value.denominator == 1 and 0 <= v.value <= 9999
                            else to_mc(it, v.value), v.msg, 1, v.value)
            else:
                o, c = list(it["o"]), int(it.get("c", 0))
                new = fmt(v.value, style_of(o[c]))
                if new not in o and all(parse_val(x) != v.value for x in o):
                    o[c] = new
                    v = Verdict("fixed", {**it, "o": o}, v.msg, 1, v.value)
        if v.status in ("wrong", "dup"):
            rep["drop"] += 1
            rep["sabab"].append(f"«{it.get('q', '')[:60]}»: {v.msg}")
            continue
        cur = v.item
        why = grade_issue(cur.get("q", ""), v.value if isinstance(v.value, F) else parse_val(cur.get("a")), g)
        if why or (fast and heavy(cur.get("q", ""), g)):
            rep["grade"] += 1
            rep["sabab"].append(f"«{cur.get('q', '')[:60]}»: {why or 'tezkor oʻyin uchun ogʻir'}")
            continue
        if "a" in cur and "o" not in cur and isinstance(v.value, F) and \
                (v.value.denominator != 1 or v.value < 0 or v.value > 9999):
            cur = to_mc(cur, v.value)
            rep["mc"] += 1
        if v.status == "text":
            rep["text"] += 1
            cur = {**cur, "_t": 1}
        else:
            rep["fixed" if v.status == "fixed" else "ok"] += 1
        out.append(cur)
    return out, rep


def warnings(items: list[dict]) -> list[tuple[int, str]]:
    """Oʻqituvchi toʻplami yoki tayyor test: hech narsa oʻzgartirilmaydi, faqat ogohlantirish."""
    res = []
    for i, it in enumerate(items):
        if not isinstance(it, dict):
            continue
        try:
            v = check(it, fix=False)
        except Exception:
            continue
        if v.status in ("wrong", "dup"):
            res.append((i, v.msg))
        elif "a" in it and "o" not in it:
            a = parse_val(it.get("a"))
            if a is not None and (a.denominator != 1 or a < 0):
                res.append((i, "bu javobni son yozadigan oʻyinda terib boʻlmaydi"))
    return res
