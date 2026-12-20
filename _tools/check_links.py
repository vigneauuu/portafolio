"""Comprueba enlaces y recursos locales de ambas páginas sin pedir acceso a la red."""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://vigneauuu.github.io/portafolio/'


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed(path.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if fields.get('id'):
            self.ids.add(fields['id'])
        for name in ('href', 'xlink:href', 'src', 'poster', 'data-poster'):
            if fields.get(name):
                self.links.append((self.getpos()[0], fields[name]))
        if tag == 'meta' and (fields.get('property') or fields.get('name')) in (
            'og:url', 'og:image', 'twitter:image'
        ):
            self.links.append((self.getpos()[0], fields['content']))


def css_links(path):
    css = path.read_text(encoding='utf-8')
    for match in re.finditer(r"""url\(\s*['"]?([^'")\s]+)['"]?\s*\)""", css):
        yield css.count('\n', 0, match.start()) + 1, match.group(1)


def main():
    documents = {path: Document(path) for path in (
        ROOT / 'index.html', ROOT / 'en.html', ROOT / 'favicon.svg', *(ROOT / 'assets').rglob('*.svg')
    )}
    sources = {path: doc.links for path, doc in documents.items()}
    sources[ROOT / 'site.css'] = css_links(ROOT / 'site.css')
    failures = []
    checked = 0
    for source, links in sources.items():
        name = source.relative_to(ROOT).as_posix()
        for line, value in links:
            url = urljoin(SITE + name, value)
            if not url.startswith(SITE):
                if urlsplit(value).scheme or urlsplit(value).netloc:
                    continue
                failures.append(f'{name}:{line} fuera del sitio: {value}')
                continue
            parts = urlsplit(url[len(SITE):])
            target = (ROOT / unquote(parts.path)).resolve()
            if target.is_dir():
                target /= 'index.html'
            checked += 1
            if ROOT not in target.parents or not target.is_file():
                failures.append(f'{name}:{line} falta el archivo: {value}')
            elif parts.fragment and target in documents:
                if unquote(parts.fragment) not in documents[target].ids:
                    failures.append(f'{name}:{line} falta el ancla: {value}')
    if failures:
        sys.exit('\n'.join(failures))
    print(f'OK · {checked} referencias locales de HTML, SVG y CSS')


if __name__ == '__main__':
    main()
