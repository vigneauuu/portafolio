"""Actualiza la versión de cada CSS y módulo ES local, incluidas sus dependencias."""
from functools import lru_cache
from hashlib import sha256
from pathlib import Path
import re
import sys
from contact import MAIL

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = re.compile(r"""((?:src=|href=|from\s+|import\(\s*)['"])(\.{1,2}/[\w./-]+\.(?:js|css))(?:\?v=[\da-f]+)?(?=['"])""")
changed = []


@lru_cache(None)
def version(path):
    def update(match):
        prefix, url = match.groups()
        digest = version((path.parent / url).resolve())
        return f"{prefix}{url}?v={digest}"

    source = path.read_text(encoding="utf-8")
    result = REFERENCE.sub(update, source)
    if path.suffix == ".html":
        result, count = re.subn(r'href="mailto:[^"]+">[^<\s]+', f'href="mailto:{MAIL}">{MAIL}', result)
        if count != 1:
            sys.exit(f"Se esperaba un enlace de contacto en {path.name}")
    if result != source:
        changed.append(path.relative_to(ROOT))
        if "--check" not in sys.argv:
            path.write_text(result, encoding="utf-8")
    return sha256(result.encode()).hexdigest()[:12]


if __name__ == "__main__":
    version(ROOT / "index.html")
    version(ROOT / "en.html")
    for name in changed:
        print(name)
    if changed and "--check" in sys.argv:
        sys.exit("Ejecuta python3 _tools/version_assets.py para actualizar las referencias.")
