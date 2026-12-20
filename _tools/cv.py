"""Genera los CV de una página con Chromium, Playwright y las fuentes del sitio."""
from pathlib import Path
from base64 import b64encode
import re
import os
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://vigneauuu.github.io/portafolio/'
MAIL = 'nicolassvigneau@gmail.com'

def resume(en):
    def tr(es, english):
        return english if en else es

    return f"""<!doctype html>
<html lang="{tr('es-CL','en')}"><head><meta charset="utf-8">
<title>Matías Vigneau · {tr('Currículum','Resume')}</title>

<style>
@font-face {{font-family:Plex;src:url(assets/fonts/ibm-plex-sans-400-latin.woff2)}}
@font-face {{font-family:Plex;font-weight:600;src:url(assets/fonts/ibm-plex-sans-600-latin.woff2)}}
@font-face {{font-family:Space;src:url(assets/fonts/space-grotesk-400-700-latin.woff2);font-weight:400 700}}
@page {{size:A4;margin:16mm 18mm}}
body {{margin:0;font:11pt/1.42 Plex;color:#242536}}
h1,h2,h3,p {{margin:0}}
h1 {{font:700 31pt/1.12 Space;letter-spacing:-.04em;color:#141328}}
h1 span {{color:#c34726}}
h2 {{margin:16pt 0 6pt;padding-bottom:3pt;font:700 11pt Space;color:#943b23;letter-spacing:.09em;text-transform:uppercase;border-bottom:1pt solid #dacdc8}}
h3 {{font:600 11.5pt Space;color:#15132b;margin:8pt 0 3pt}}
a {{color:#332c69;text-underline-offset:2pt}}
header p {{font:600 13pt Space;margin:3pt 0 7pt}}
header {{padding-bottom:10pt;border-bottom:2pt solid #262145;margin-bottom:11pt}}
nav {{font-size:10.3pt}}
strong {{font-weight:600}}
</style></head><body>
<header>
<h1>Matías Vigneau<span>.</span></h1>
<p>{tr('Software, redes y sistemas','Software, networks and systems')} · Santiago, Chile</p>
<nav><a href="mailto:{MAIL}">{MAIL}</a> &nbsp; · &nbsp;
<a href="{SITE}{'en.html' if en else ''}">{tr('Portafolio','Portfolio')}</a> &nbsp; · &nbsp;
<a href="https://github.com/vigneauuu">GitHub</a> &nbsp; · &nbsp;
<a href="https://www.linkedin.com/in/matiasvigneau/">LinkedIn</a></nav>
</header>
<p>{tr('Estudiante de ingeniería con experiencia en medición de redes, desarrollo web y administración de servicios Linux. Busco mi Práctica II y estoy abierto a oportunidades laborales en software, redes y sistemas.', 'Engineering student with experience in network measurement, web development and Linux services. I am looking for my second internship and am open to job opportunities in software, networking and systems.')}</p>
<h2>{tr('Formación','Education')}</h2>
<h3>Universidad Diego Portales · Santiago, Chile</h3>
<p>{tr('Ingeniería Civil en Informática y Telecomunicaciones · En curso','Computer Science and Telecommunications Engineering · In progress')}</p>
<h2>{tr('Práctica y proyectos','Internship and selected projects')}</h2>
<h3><a href="{SITE}#proyecto-dns">{tr('Evaluación de filtros DNS y VPN','DNS and VPN filter evaluation')}</a> · {tr('Práctica I, UDP','UDP internship')} · 2026</h3>
<p>{tr('Programé pdns-lab en Python e hice 43.840 consultas DNS desde Chile. Diseñé un índice de confiabilidad parental de cinco factores y comparé tres distribuciones de pesos para comprobar si cambiaba la clasificación.', 'Built pdns-lab in Python and ran 43,840 DNS queries from Chile. Designed a five-factor index to compare parental filters and tested three sets of weights to check whether the ranking changed.')}</p>
<h3><a href="https://github.com/vigneauuu/teclea-io">Teclea.io</a> · JavaScript, Node.js, Turso</h3>
<p>{tr('Desarrollé una escuela de mecanografía en español con 18 clases, guía visual de dedos, pruebas de velocidad y duelos en vivo entre dos jugadores.', 'Developed a Spanish typing school with 18 lessons, visual finger guidance, speed tests and real-time typing races between two players.')}</p>
<h3><a href="{SITE}#proyecto-orsay">MatiFlix</a> · Linux, Jellyfin, Python, FFmpeg</h3>
<p>{tr('Adapté un cliente de Jellyfin para una Samsung Orsay. Preparé los archivos para reproducción directa en la red local y ajusté la navegación al control remoto de la TV.', 'Adapted a Jellyfin client for a Samsung Orsay TV. Prepared media for direct playback over the local network and redesigned navigation for the TV remote.')}</p>
<h2>{tr('Experiencia laboral','Work experience')}</h2>
<h3>{tr('Asistente de servicio','Passenger service assistant')} · Valsegur / Metro de Santiago</h3>
<p>{tr('Más de dos años en el cargo. Oriento a pasajeros, coordino tareas por radio, reviso trenes en estaciones terminales y apoyo la apertura de la estación según el turno.', 'Over two years in my current role. I assist passengers, coordinate with colleagues by radio, check arriving trains at terminal stations and help open the station on assigned shifts.')}</p>
<h3>{tr('Soporte técnico independiente','Independent technical support')}</h3>
<p>{tr('Diagnóstico de fallas, mejoras de hardware y configuración de software en equipos personales.', 'Diagnosed faults, upgraded hardware and configured software on personal devices.')}</p>
<h3>{tr('Panadería familiar · 1 año','Family bakery · 1 year')}</h3>
<p>{tr('Antes de entrar a Valsegur, atendí al público y me encargué de las ventas y la caja.', 'Before joining Valsegur, I served customers, handled sales and operated the cash register.')}</p>
<h2>{tr('Herramientas','Technical skills')}</h2>
<p><strong>{tr('Desarrollo','Development')}</strong> · Python, JavaScript, Node.js, Express, HTML, CSS, SQLite, PostgreSQL, Git.</p>
<p><strong>{tr('Redes y sistemas','Networks and systems')}</strong> · Linux, Bash, Docker, systemd, Wireshark, DNS, SSH.</p>
</body></html>"""

if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'))
        for en, file in [(False,'cv-matias-vigneau.pdf'),(True,'matias-vigneau-resume.pdf')]:
            page = browser.new_page()
            def font(match):
                data = (ROOT / match[0]).read_bytes()
                return 'data:font/woff2;base64,' + b64encode(data).decode()
            page.set_content(re.sub(r'assets/fonts/[\w-]+\.woff2', font, resume(en)))
            page.evaluate('document.fonts.ready')
            page.pdf(path=ROOT/'assets'/file,prefer_css_page_size=True,print_background=True,tagged=True)
            page.close()
        browser.close()
