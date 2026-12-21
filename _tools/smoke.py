#!/usr/bin/env python3
"""Comprueba la navegación de la portada, proyectos, herramientas y cancha.
python _tools/smoke.py
python _tools/smoke.py https://vigneauuu.github.io/portafolio/ --browser webkit
"""
import argparse
import re
import traceback
import os
from urllib.parse import urlsplit, urldefrag
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('url', nargs='?', default='http://127.0.0.1:8790/')
parser.add_argument('--browser', choices=['chromium','webkit','firefox','both'],default='both')
parser.add_argument('--timeout', type=int, default=9000)
parser.add_argument('--motion', choices=['reduce','no-preference'],default='reduce')
parser.add_argument('--width', type=int, help='Ancho de pantalla alternativo en píxeles CSS.')
opt = parser.parse_args()
base = urldefrag(opt.url)[0]
expect.set_options(timeout=opt.timeout)
cases = ['dns','teclea','orsay']
sections = ['proyectos','experiencia','herramientas','sobre-mi']
def step(s): print(' ·',s,flush=True)

class Portfolio:
    def __init__(self,page,phone):
        self.p = page
        self.phone = phone
        self.find = page.locator
        self.errors = []
        page.set_default_timeout(opt.timeout)
        page.on("pageerror", lambda e:self.errors.append(f'JS: {e}'))
        page.on("response", lambda r:self.errors.append(f'HTTP {r.status}: {r.url}') if r.status>=400 and urlsplit(r.url).netloc==urlsplit(base).netloc else None)
    def activate(self,selector):
        control = self.find(selector) if isinstance(selector,str) else selector
        if self.phone: control.tap()
        else: control.click()
    def hash(self,anchor):
        self.p.wait_for_function('a=>location.hash==="#"+a',arg=anchor)
        expect(self.find('#'+anchor)).to_be_visible()
    def fits(self):
        dims = self.p.evaluate('''() => [document.documentElement.scrollWidth,document.documentElement.clientWidth,window.innerWidth]''')
        assert dims[0] <= dims[1]+1, (self.p.url, dims)
    def home(self):
        expect(self.find('.home')).to_be_visible()
        expect(self.find('h1:visible')).to_have_count(1)
        expect(self.find('.skip-link')).to_have_attribute('href','#contenido')
        expect(self.find('article[data-station]:visible')).to_have_count(0)
        self.fits()
    def visit(self):
        r = self.p.goto(base,wait_until='domcontentloaded',timeout=max(30000,opt.timeout))
        assert r.ok, r.status
        self.p.evaluate('document.fonts.ready')
        self.home()
        self.p.wait_for_function("() => !document.documentElement.classList.contains('entering') || getComputedStyle(document.querySelector('.welcome')).pointerEvents === 'none'")
        expect(self.find('#hero-name')).to_be_visible()
        if opt.motion == 'reduce':
            expect(self.find('#replay')).to_be_hidden()
        else:
            self.activate('#replay')
            expect(self.find('.welcome.playing')).to_be_visible()
            if self.phone:
                self.p.touchscreen.tap(120, 200)
            else:
                self.p.keyboard.press('Enter')
            expect(self.find('.welcome.playing')).to_have_count(0)
            expect(self.find('.welcome')).to_be_hidden()
        expect(self.find('.train')).to_have_attribute('href','#experiencia')
        # The visible disc and the accessible button share one day/night state.
        self.activate('.celestial')
        expect(self.find('#night')).to_have_attribute('aria-pressed','true')
        if opt.motion == 'reduce':
            expect(self.find('.eclipse')).to_have_count(0)
        else:
            self.activate('#pause')
            expect(self.find('.eclipse')).to_have_count(0)
            self.activate('#pause')
        self.activate('.celestial')
        expect(self.find('#night')).to_have_attribute('aria-pressed','false')
        for selector in ('#night','#pause'):
            button=self.find(selector)
            if selector=='#pause' and opt.motion=='reduce' and (not button.is_visible() or button.is_disabled()):
                print(' · Pausa inactiva en movimiento reducido. Validar con --motion no-preference', flush=True)
                continue
            expect(button).to_be_visible()
            original=button.get_attribute('aria-pressed')
            assert original in ('true','false'),(selector,original)
            self.activate(button)
            expect(button).to_have_attribute('aria-pressed','true' if original=='false' else 'false')
            self.activate(button)
            expect(button).to_have_attribute('aria-pressed',original)
        assert not self.errors,self.errors
    def menu(self,anchor):
        trigger = self.find('.menu-toggle')
        if self.phone:
            expect(trigger).to_be_visible()
            expect(trigger).to_have_attribute('aria-expanded','false')
            self.activate(trigger)
            expect(trigger).to_have_attribute('aria-expanded','true')
        else: expect(trigger).to_be_hidden()
        self.activate(f'#menu a[href="#{anchor}"]')
        self.hash(anchor)
        if self.phone: expect(trigger).to_have_attribute('aria-expanded','false')
        self.home()
        expect(self.find('#'+anchor)).to_be_in_viewport()
    def overview(self):
        self.activate('.intro-actions a[href="#proyectos"]')
        self.hash('proyectos')
        expect(self.find('#proyectos [data-stop]:visible')).to_have_count(3)
        expect(self.find('#proyectos article.world-project')).to_have_count(3)
        expect(self.find('#proyectos article.world-project:visible')).to_have_count(1)
        expect(self.find('#proyectos article.world-project:visible')).to_have_attribute('data-case','dns')
        expect(self.find('#proyectos article.project-small:visible')).to_have_count(3)
        names = self.find('#proyectos article h3').all_text_contents()
        assert len(set(names))==6 and all(names), names
        for row in self.find('#proyectos .project-small').all():
            links = row.locator('a').evaluate_all('els=>els.map(a=>a.href)')
            assert links and all(s.startswith('https://') for s in links), links
        self.fits()
    def model(self,name):
        # A valid project name and working controls can still hide a blank canvas.
        canvas=self.find('.webgl #model')
        if not canvas.count() and self.find('.model-poster').is_visible():
            return
        self.p.wait_for_function("""name => {
            const model = document.getElementById('model')
            return model.dataset.case === name &&
              model.width >= Math.min(1080,model.clientWidth * Math.max(2,devicePixelRatio))
        }""",arg=name)
        painted=canvas.evaluate("""async model => {
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            const c=document.createElement('canvas')
            c.width=40
            c.height=28
            const ctx=c.getContext('2d')
            ctx.drawImage(model,0,0,c.width,c.height)
            const rgba=ctx.getImageData(0,0,c.width,c.height).data
            return rgba.some((v,i)=>i%4===3 && v>128)
        }""")
        assert painted, f'El modelo {name} quedó transparente al detenerse'
    def choose(self, name, preview=False):
        control=self.find(f'[data-stop="{cases.index(name)}"]')
        self.activate(control)
        expect(control).to_have_attribute('aria-pressed','true')
        expect(self.find('[data-stop][aria-pressed=true]')).to_have_count(1)
        self.model(name)
        if preview:
            self.activate('.object-controls .act')
        visible=self.find('#proyectos article.world-project:visible')
        expect(visible).to_have_count(1)
        expect(visible).to_have_attribute('data-case',name)
        link=visible.locator(f'a[href="#proyecto-{name}"]')
        expect(link).to_be_visible()
        self.fits()
        self.activate(link)
    def academic(self):
        expect(self.find('#archivo .history-list')).to_be_hidden()
        self.activate('#archivo summary')
        year_buttons=self.find('.year-picker button')
        expect(year_buttons).to_have_count(4)
        expect(self.find('.history-list > li')).to_have_count(7)
        for label,count in [('2026',1),('2025',4),('2024',2),('Todos',7)]:
            choice=year_buttons.filter(has_text=label)
            self.activate(choice)
            expect(choice).to_have_attribute('aria-pressed','true')
            expect(self.find('.year-picker button[aria-pressed=true]')).to_have_count(1)
            rows=self.find('.history-list > li:visible')
            expect(rows).to_have_count(count)
            for record in rows.all():
                stamp=record.locator('time').get_attribute('datetime')
                assert stamp and (label=='Todos' or stamp.startswith(label)),(label,stamp)
                expect(record.locator('h4')).to_be_visible()
            self.fits()
        self.activate('#archivo summary')
        expect(self.find('#archivo .history-list')).to_be_hidden()
    def case(self,name):
        self.hash('proyecto-'+name)
        expect(self.find('h1')).to_have_count(1)
        expect(self.find('.station h2:visible')).to_have_count(1)
        expect(self.find('.skip-link')).to_have_attribute('href','#proyecto-'+name)
        expect(self.find('.home')).to_be_hidden()
        expect(self.find('article[data-station]:visible')).to_have_count(1)
        expect(self.find(f'#proyecto-{name} .case-nav')).to_be_visible()
        self.fits()
    def back(self,name):
        self.activate(f'#proyecto-{name} .case-nav a[href="#proyectos"]')
        self.hash('proyectos')
        self.home()
        expect(self.find('#proyectos')).to_be_in_viewport()
    def research(self):
        self.activate('#dns-weights summary')
        expect(self.find('#weight-profile option')).to_have_count(10)
        self.find('#weight-profile').select_option(index=0)
        expect(self.find('#weight-scores td')).to_have_count(3)
        self.activate('#dns-weights summary')
        expect(self.find('#dial-name')).to_have_text('Mullvad Familiar')
        expect(self.find('#study-chart [data-rank="1"]')).to_have_attribute('aria-pressed','true')
        expect(self.find('#study-chart [data-rank="2"]')).to_contain_text('AdGuard Familiar')
        if self.p.viewport_size['width'] <= 850:
            self.find('.study-plot').evaluate("el => el.scrollIntoView({behavior:'instant', block:'start'})")
            expect(self.find('#study-metric')).to_be_in_viewport(ratio=0.95)
        self.activate('[data-score="adultTrust"]')
        expect(self.find('#dial-score')).to_have_text('98,9')
        expect(self.find('#study-chart [data-rank="0"]')).to_contain_text('AdGuard Familiar')
        self.activate('[data-score="trust"]')
        expect(self.find('#dial-score')).to_have_text('97,8')
        expect(self.find('#dial-factors li')).to_have_count(5)
        self.activate('#indice-dns a[href="#comparar-dns"]')
        self.hash('comparar-dns')
        expect(self.find('#dns-matrix')).to_be_visible()
        expect(self.find('#dns-matrix-body tr')).to_have_count(10)
        self.fits()
    def typing(self):
        if self.phone:
            expect(self.find('#typing-input')).to_be_hidden()
            expect(self.find('#typing-next')).to_be_hidden()
            buttons = self.find('#mini-keyboard button:visible')
            expect(buttons).to_have_count(28)
            assert buttons.evaluate_all("els=>els.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.getAttribute('aria-label'))")
            self.activate('[data-key="d"]')
            expect(self.find('#typing-finger')).to_have_text('Medio izq.')
            expect(self.find('#typing-input')).not_to_be_focused()
            self.activate('#watch-class')
            expect(self.find('#teclea-class video')).to_be_in_viewport()
            return
        line=self.find('#typing-line')
        box=self.find('#typing-input')
        target=line.text_content()
        assert len(target)>6,target
        self.activate('#mini-keyboard .active')
        expect(box).to_have_value(target[:1])
        if self.phone: expect(box).not_to_be_focused()
        self.activate('#mini-keyboard [data-key="Backspace"]')
        expect(box).to_have_value('')
        self.activate('#typing-reset')
        self.activate('.typing-surface')
        expect(box).to_be_focused()
        self.p.keyboard.type(target[:3])
        expect(line.locator('.ch-ok')).to_have_count(3)
        expect(self.find('#mini-keyboard .active')).to_have_attribute('data-key',target[3])
        expect(self.find('#finger-guide .active')).to_have_count(1)
        self.p.keyboard.type('!')
        expect(line.locator('.ch-err')).to_have_count(1)
        expect(self.find('#typing-acc')).to_have_text('75%')
        self.activate('#typing-reset')
        expect(box).to_have_value('')
        expect(self.find('#typing-acc')).to_have_text('100%')
        self.p.keyboard.insert_text(target)
        expect(self.find('#typing-finger')).to_have_text('Completado')
        expect(line.locator('.ch-ok')).to_have_count(len(target))
        self.activate('#typing-next')
        expect(line).not_to_have_text(target)
        expect(box).to_have_value('')
    def tv(self):
        img=self.find('#orsay-image')
        expect(self.find('[data-orsay="series"]')).to_have_attribute('aria-pressed','true')
        seen=set()
        for mode in ['series','idioma','catalogo']:
            b=self.find(f'[data-orsay="{mode}"]')
            self.activate(b)
            expect(b).to_have_attribute('aria-pressed','true')
            expect(self.find('[data-orsay][aria-pressed=true]')).to_have_count(1)
            self.p.wait_for_function("""() => {
                const img=document.getElementById('orsay-image')
                return img.complete && img.naturalWidth>0
            }""")
            src=img.get_attribute('src')
            assert mode in src and src not in seen and img.get_attribute('alt'), src
            seen.add(src)
        self.activate('.tv-viewport')
        expect(self.find('.tv-dialog')).to_be_visible()
        self.activate('.tv-zoom')
        expect(self.find('.tv-zoom')).to_have_attribute('aria-pressed','true')
        self.activate('[data-channel="-1"]')
        expect(self.find('.tv-enlarged img')).to_have_attribute('src',re.compile('idioma'))
        self.activate('.tv-close')
        expect(self.find('.tv-dialog')).to_be_hidden()
        for stage in self.find('.signal-stops button').all():
            self.activate(stage)
            expect(self.find('#'+stage.get_attribute('aria-controls'))).to_be_visible()
    def projects(self):
        for name in cases:
            self.choose(name, preview=name in ('dns','orsay'))
            self.case(name)
            if name=='dns': self.research()
            if name=='teclea': self.typing()
            if name=='orsay': self.tv()
            self.back(name)
            if name=='dns': expect(self.find('.model-hint')).to_contain_text('DNS4EU Infantil')
            if name=='orsay': expect(self.find('.model-hint')).to_contain_text('Audio y subtítulos')
        self.choose('dns')
        self.case('dns')
        for prev,nxt in zip(cases,cases[1:]+cases[:1]):
            self.activate(f'#proyecto-{prev} .case-nav a[href="#proyecto-{nxt}"]')
            self.case(nxt)
        self.p.go_back()
        self.case('orsay')
        self.p.go_forward()
        self.case('dns')
        self.back('dns')
        for name in cases:
            self.p.goto(base+'#proyecto-'+name,wait_until='domcontentloaded')
            self.case(name)
            self.back(name)
    def reload_home(self):
        # Record even an intro that finishes before slow assets have loaded.
        self.p.add_init_script('''new MutationObserver((_, observer) => {
          if (document.querySelector('.welcome.playing')) {
            window.sawIntro = true;
            observer.disconnect();
          }
        }).observe(document, {attributes: true, attributeFilter: ['class'], subtree: true});''')
        self.choose('dns')
        self.case('dns')
        for attempt in range(2):
            if attempt:
                self.p.evaluate("window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'})")
                assert self.p.evaluate('scrollY > 0 && !location.hash')
            self.p.reload(wait_until='load')
            expect(self.find('.welcome')).to_be_hidden()
            self.home()
            assert self.p.url == base, self.p.url
            self.p.wait_for_function('scrollY === 0')
            assert self.p.evaluate('!!window.sawIntro') == (opt.motion != 'reduce')
    def resume_tab(self):
        # Simulate Safari restoring a stale fragment after the reader scrolled away.
        self.menu('experiencia')
        self.p.evaluate("""() => {
          scrollTo({top:0, behavior:'instant'});
          Object.defineProperty(document,'hidden',{configurable:true,value:true});
          document.dispatchEvent(new Event('visibilitychange'));
          document.querySelector('#experiencia').scrollIntoView({behavior:'instant'});
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        }""")
        self.p.wait_for_function("scrollY === 0 && location.hash === '#experiencia'")
        # A discarded tab can come back as a reload with its history entry intact.
        self.p.evaluate("""() => {
          document.querySelector('#herramientas').scrollIntoView({behavior:'instant'});
          Object.defineProperty(document,'hidden',{configurable:true,value:true});
          document.dispatchEvent(new Event('visibilitychange'));
        }""")
        self.p.reload(wait_until='load')
        expect(self.find('#stack-title')).to_be_in_viewport()
        self.p.wait_for_function("!history.state?.mvReading && location.hash === '#experiencia'")
    def detail(self,key):
        info=self.find('.tool-detail')
        expect(info).to_be_visible()
        expect(info.locator('p')).to_have_text(re.compile(r'\S{2,}'))
        expect(self.find(f'[data-tool="{key}"]')).to_have_attribute('aria-pressed','true')
        expect(self.find('[data-tool][aria-pressed=true]')).to_have_count(1)
        link=info.locator('a')
        expect(link).to_be_visible()
        href=link.get_attribute('href')
        assert href and href.startswith(('#','https://','./')), (key,href)
        if key in ('bootstrap','fetch'): assert href.endswith('/Entrega4WEB'), href
        if href.startswith('#'): expect(self.find(href)).to_have_count(1)
        self.fits()
        return info.locator('p').inner_text()
    def tools(self):
        self.activate('.wordmark')
        self.p.wait_for_function('()=>location.hash==="#inicio"')
        self.menu('herramientas')
        expect(self.find('[data-use="featured"]')).to_have_attribute('aria-pressed','true')
        self.activate('[data-tool="javascript"]')
        expect(self.find('[data-tool="playwright"].same-project')).to_have_count(1)
        expect(self.find('[data-tool="python"].same-project')).to_have_count(0)
        self.activate('.tool-plan')
        plan=self.find('#plan-dialog')
        expect(plan).to_be_visible()
        expect(self.find('#plan-title')).to_have_text('Teclea.io')
        expect(self.find('#plan-tools')).to_contain_text('Playwright')
        expect(self.find('#plan-dialog .plan-image svg')).to_be_visible()
        slider=plan.locator('input')
        expect(slider).to_have_value('100')
        slider.press('Home')
        expect(slider).to_have_value('0')
        slider.press('End')
        expect(slider).to_have_value('100')
        if self.phone:
            self.activate('#plan-dialog button')
        else:
            self.p.keyboard.press('Escape')
        expect(plan).to_be_hidden()
        expect(self.find('[data-tool="javascript"]')).to_have_attribute('aria-pressed','true')
        for group,count in [('featured',18),('academic',18),('all',36)]:
            self.activate(f'[data-use="{group}"]')
            expect(self.find('[data-tool]:visible')).to_have_count(count)
            expect(self.find('[data-tool][aria-pressed=true]:visible')).to_have_count(1)
        all_tools=self.find('button[data-tool]')
        expect(all_tools).to_have_count(36)
        icons=self.find('button[data-tool] :is(img,svg)')
        expect(icons).to_have_count(36)
        texts=set()
        for b in all_tools.all():
            # Place the tool below the sticky bar before a real click or tap.
            b.evaluate("""el=>el.scrollIntoView({block:'center',behavior:'instant'})""")
            self.activate(b)
            key=b.get_attribute('data-tool')
            texts.add(self.detail(key))
        assert len(texts)==36, ('Ejemplos distintos',len(texts))
    def court(self):
        c=self.find('#court-canvas')
        c.scroll_into_view_if_needed()
        expect(c).to_be_visible()
        sample="""el=>{
          const a=el.getContext('2d').getImageData(0,0,el.width,el.height).data
          let v=0
          for(let i=0;i<a.length;i+=4) v=(Math.imul(v,31)+a[i]+a[i+1]+a[i+2])>>>0
          return v
        }"""
        # Las imágenes se cargan al acercarse a la cancha, incluso al saltar por ancla.
        self.p.wait_for_function("""() => document.querySelector('#court-canvas')
            .getContext('2d').getImageData(240,140,1,1).data[3] > 0""",timeout=opt.timeout)
        initial=c.evaluate(sample)
        assert initial!=0,'Canvas vacío'
        # A key without a new aim must not launch a shot.
        c.press('Enter')
        expect(self.find('#court-tip')).to_be_visible()
        c.press('ArrowRight')
        changed=c.evaluate(sample)
        assert changed!=initial,'El canvas no respondió al apuntar'
        expect(self.find('#court-tip')).to_be_hidden()
        for _ in range(27):
            self.p.keyboard.press('ArrowRight')
        c.press('Enter')
        expect(self.find('#court-score')).to_have_text('3 pts')
        self.p.wait_for_timeout(1200)
        c.press('Enter')
        expect(self.find('#court-score')).to_have_text('3 pts')
        self.activate('#court-modes')
        self.activate('[data-mode="time"]')
        expect(self.find('#court-status')).to_have_text('0:45')
        self.activate('#court-pause')
        expect(self.find('#court-result')).to_be_visible()
        self.activate('#court-again')
        expand=self.find('#court-expand')
        expect(expand).to_have_text('Jugar a pantalla completa')
        expand.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        before=self.p.evaluate("scrollY")
        self.activate(expand)
        expect(self.find('#court-dialog')).to_be_visible()
        expect(expand).to_have_text('Salir')
        expect(c).to_have_css('touch-action','none')
        expect(self.find('body')).to_have_css('overflow','hidden')
        dialog=self.find('#court-dialog')
        assert dialog.evaluate('el=>el.clientWidth===innerWidth && Math.abs(el.clientHeight-innerHeight)<=1')
        if self.p.evaluate("matchMedia('(orientation:portrait) and (min-height:500px)').matches"):
            # Un gesto bajo el canvas debe apuntar y permitir cancelar.
            pad=dialog.locator('.court-pad').bounding_box()
            assert pad and pad['height'] > 0, pad
            x,y=pad['x']+pad['width']*.35,pad['y']+pad['height']*.7
            self.p.mouse.move(x,y)
            self.p.mouse.down()
            self.p.mouse.move(x+48,y-66,steps=4)
            expect(self.find('#court-tip')).to_be_hidden()
            self.p.mouse.move(x,y)
            self.p.mouse.up()
            expect(self.find('#court-tip')).to_be_visible()
        self.p.keyboard.press('Escape')
        expect(self.find('#cancha #court-expand')).to_be_visible()
        self.p.wait_for_function('y=>Math.abs(scrollY-y)<2',arg=before)
        self.activate(expand)
        expect(self.find('#court-dialog')).to_be_visible()
        for place in ('tree','arena','beach','santiago'):
            self.activate('#court-scenes')
            self.activate('[data-scene="'+place+'"]')
            expect(self.find('.arcade')).to_have_attribute('data-place',place)
        self.activate('#court-modes')
        self.activate('[data-mode="extreme"]')
        expect(self.find('#court-status')).to_have_attribute('aria-label','3 vidas')
        self.activate('#court-expand')
        expect(self.find('#court-dialog')).not_to_be_visible()
        self.activate('#court-modes')
        self.activate('[data-mode="free"]')
        expect(self.find('#court-best')).to_have_text('Récord 3')
        self.fits()
    def run(self):
        self.visit()
        step('Portada, introducción MV, modo noche y pausa')
        self.overview()
        step('6 proyectos con enlaces')
        self.academic()
        step('7 registros académicos y selección por año')
        self.projects()
        step('3 casos, teclado, controles de TV, hashes directos, atrás y adelante')
        self.reload_home()
        step('Recarga desde una ficha y desde el pie de la portada')
        self.resume_tab()
        step('Reanudación de pestaña con fragmento anterior')
        for s in sections: self.menu(s)
        self.court()
        self.activate('.nav-contact')
        self.hash('contacto')
        expect(self.find('#contacto')).to_be_in_viewport()
        expect(self.find('.nav-contact')).to_have_attribute('aria-current','location')
        step('Menú, contacto y cancha en los tres modos de juego')
        self.tools()
        step('36 herramientas con icono, ejemplo y enlace')
        assert not self.errors,self.errors

failed=False
with sync_playwright() as w:
    for browser in (['chromium','webkit'] if opt.browser=='both' else [opt.browser]):
        phone=browser=='webkit'
        config=w.devices['iPhone 13'].copy() if phone else {'viewport':{'width':1440,'height':900}}
        if opt.width: config['viewport']={**config['viewport'],'width':opt.width}
        executable=os.getenv(browser.upper() + '_PATH')
        launch={'executable_path':executable} if executable else {}
        print(browser,'iPhone 13' if phone else 'desktop',config['viewport'],base,flush=True)
        if browser=='chromium':
            launch['args']=['--enable-unsafe-swiftshader']
        b=getattr(w,browser).launch(**launch)
        page=b.new_page(**config,locale='es-CL',reduced_motion=opt.motion)
        check=Portfolio(page,phone)
        try:
            check.run()
            print('OK',browser,flush=True)
        except Exception:
            failed=True
            print('Fallo',page.url,check.errors,flush=True)
            traceback.print_exc()
        finally:
            b.close()
raise SystemExit(int(failed))
