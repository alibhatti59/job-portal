"""Hide anything that could identify a candidate while their work is under blind review."""
import re

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
URL = re.compile(r"(?:https?://|www\.)\S+", re.I)
HANDLE = re.compile(r"(?<!\w)@[A-Za-z0-9_]{3,}(?:\.[A-Za-z0-9_]+)*")
PHONE = re.compile(r"(?<!\w)\+?\d[\d\s().-]{7,}\d(?!\w)")


def _phone(match: re.Match) -> str:
    # only treat long digit runs as phone numbers, so dates like 2026-12-02 survive
    digits = sum(ch.isdigit() for ch in match.group())
    return "[phone hidden]" if digits >= 9 else match.group()


def redact(text: str, name: str | None = None) -> tuple[str, int]:
    """Return (clean_text, number_of_items_hidden)."""
    count = 0
    text, n = EMAIL.subn("[email hidden]", text)
    count += n
    text, n = URL.subn("[link hidden]", text)
    count += n
    text, n = HANDLE.subn("[handle hidden]", text)
    count += n

    def phone(m):
        nonlocal count
        out = _phone(m)
        if out != m.group():
            count += 1
        return out

    text = PHONE.sub(phone, text)

    if name:
        parts = {p for p in re.split(r"\s+", name.strip()) if len(p) >= 3}
        if parts:
            pattern = re.compile(r"\b(?:%s)\b" % "|".join(re.escape(p) for p in sorted(parts)), re.I)
            text, n = pattern.subn("[name hidden]", text)
            count += n
    return text, count
