"""Regenera las páginas de servicios con el diseño nuevo.
El contenido (títulos, textos, listas) se toma de la carpeta tools/servicios-original/."""
import re, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'servicios-original')
LOGO = '<path d="M50.5 4.5H302V256L251 205V56H102Z"/><path d="M49 56H102L251 205V258H49Z"/><path d="M4 56H45V262H251V303H4Z"/>'
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
PAGES = [
  ('liquidacion-impuestos.html', 'Liquidación de impuestos', 'servicios-1.jpg'),
  ('registros-contables.html', 'Registros contables', 'servicios-5.jpg'),
  ('gestion-contable-cooperativas-agrarias.html', 'Gestión contable para cooperativas agrarias', '3.jpg'),
  ('balances-para-bancos.html', 'Balances para bancos', 'servicios-2.jpg'),
  ('liquidacion-sueldos.html', 'Liquidación de sueldos', 'servicios-4.jpg'),
  ('declaraciones-juradas.html', 'Declaraciones juradas', 'servicios-3.jpg'),
]
# Orden y textos de la lista lateral (como en el sitio original)
SIDE = [
  ('liquidacion-impuestos.html', 'Liquidación de impuestos'),
  ('balances-para-bancos.html', 'Balances para bancos'),
  ('declaraciones-juradas.html', 'Declaraciones juradas'),
  ('liquidacion-sueldos.html', 'Liquidación de sueldos'),
  ('registros-contables.html', 'Registros contables'),
  ('gestion-contable-cooperativas-agrarias.html', 'Gestión contable para cooperativas agrarias'),
]

def extract(fname):
    s = open(os.path.join(SRC, fname), encoding='utf-8').read()
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    h1 = re.search(r'<h1>(.*?)</h1>', s, re.S).group(1).strip()
    m = re.search(r'<img src="assets/img/servicios/[^"]+"[^>]*>(.*?)</div>\s*</div>\s*</div>\s*</section>', s, re.S)
    body = m.group(1)
    body = re.sub(r'\s*<i class="bi[^"]*"></i>\s*', '', body)
    body = re.sub(r'<span>(.*?)</span>', r'\1', body, flags=re.S)
    body = re.sub(r'\s+', ' ', body).strip()
    body = body.replace('<h3>', '\n<h3 data-fade>').replace('<p>', '\n<p data-fade>').replace('<ul>', '\n<ul data-stagger>').replace('<li>', '\n  <li>')
    body = re.sub(r'<p data-fade> ', '<p data-fade>', body); body = re.sub(r' </p>', '</p>', body)
    return h1, body

def page(i, fname, label, img):
    h1, body = extract(fname)
    nxt = PAGES[(i + 1) % len(PAGES)]
    side = ''.join(
        f'<a href="{'#' if f == fname else f}"{' class="is-current" aria-current="page"' if f == fname else ''}>{t}{ARROW}</a>'
        for f, t in SIDE)
    words = h1.split(' ')
    # dividir el H1 en dos líneas para la animación
    cut = max(1, (len(words) + 1) // 2) if len(h1) > 18 else len(words)
    l1, l2 = ' '.join(words[:cut]), ' '.join(words[cut:])
    title_html = f'<span class="split-line"><span data-page-line style="display:inline-block">{l1}</span></span>'
    if l2:
        title_html += f'<span class="split-line"><span data-page-line style="display:inline-block"><em>{l2}</em></span></span>'
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{h1} — Tabeira de León &amp; Asoc.</title>
  <meta name="description" content="{h1} en Uruguay. Estudio Tabeira de León &amp; Asoc., Aiguá — asesoramiento fiscal, contable, laboral y financiero.">
  <meta name="theme-color" content="#0d0b0b">
  <link rel="icon" href="assets/img/logo-solo.png">
  <link rel="apple-touch-icon" href="assets/img/logo-solo.png">
  <link rel="preload" href="assets/fonts/cormorant-garamond-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/inter-tight-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/css/tdl.css?v=202612022200">
</head>
<body class="is-loading">

  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="tdl-logo" viewBox="4 4 298 299">{LOGO}</symbol></svg>

  <div class="progress" id="progress"></div>

  <header class="header" id="header">
    <div class="wrap header__in">
      <a href="index.html" class="brand" aria-label="Tabeira de León &amp; Asoc. — Inicio">
        <svg class="brand__mark"><use href="#tdl-logo"/></svg>
        <img class="brand__word brand__word--light" src="assets/img/brand/wordmark-light.png" alt="Tabeira de León &amp; Asoc. Estudio Contable">
        <img class="brand__word brand__word--dark" src="assets/img/brand/wordmark.png" alt="">
      </a>
      <nav class="nav" aria-label="Principal">
        <a href="index.html#hero">Inicio</a>
        <a href="index.html#about">Nosotros</a>
        <a href="index.html#services" class="is-active">Servicios</a>
        <a href="index.html#portfolio">Clientes y experiencia</a>
        <a href="index.html#contact">Contacto</a>
        <a class="nav__cta" href="https://wa.me/59891994203" target="_blank" rel="noopener">Hablemos</a>
      </nav>
      <button class="burger" id="burger" aria-label="Abrir menú"><span></span><span></span></button>
    </div>
  </header>

  <div class="mobile-menu" id="mobileMenu" data-lenis-prevent>
    <ul>
      <li><a href="index.html#hero">Inicio <small>01</small></a></li>
      <li><a href="index.html#about">Nosotros <small>02</small></a></li>
      <li><a href="index.html#services">Servicios <small>03</small></a></li>
      <li><a href="index.html#portfolio">Clientes y experiencia <small>04</small></a></li>
      <li><a href="index.html#contact">Contacto <small>05</small></a></li>
    </ul>
    <div class="mobile-menu__foot">
      <a class="mobile-menu__cta" href="https://wa.me/59891994203" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>Hablemos por WhatsApp</a>
      <span>Gral. Artigas 752, Aiguá 20500</span>
      <a href="tel:+59891994203">+598 091 994 203</a>
      <a href="mailto:info@tabeiradeleon.com">info@tabeiradeleon.com</a>
    </div>
  </div>

  <main>
    <section class="page-hero" data-theme="dark">
      <div class="page-hero__bg"><img src="assets/img/web/{img}" alt="" data-parallax="16"></div>
      <div class="wrap">
        <nav class="crumbs" data-page-fade aria-label="Ruta"><a href="index.html">Inicio</a><span>{h1}</span></nav>
        <h1 class="display">{title_html}</h1>
        <div class="page-hero__meta" data-page-fade><span>Servicio <b>0{i + 1}</b> / 06</span><span>Tabeira de León &amp; Asoc. — Estudio Contable</span></div>
      </div>
    </section>

    <section class="detail" data-theme="light">
      <div class="wrap detail__grid">
        <aside class="side">
          <div class="side__box">
            <h4>Lista de Servicios</h4>
            <div class="side__list">{side}</div>
          </div>
          <div class="side__box side__help">
            <h4>Tienes Alguna Duda?</h4>
            <p><a href="tel:+59891994203">+598 091 994 203</a></p>
            <p><a href="mailto:info@tabeiradeleon.com">info@tabeiradeleon.com</a></p>
          </div>
        </aside>
        <article class="article">
          <div class="article__img" data-clip><img src="assets/img/web/{img}" alt="{h1}" data-parallax="10"></div>
{body}
        </article>
      </div>
    </section>

    <section class="next-svc" data-theme="dark">
      <div class="wrap">
        <a href="{nxt[0]}"><small>Siguiente servicio</small><div class="display">{nxt[1]} →</div></a>
      </div>
    </section>
  </main>

  <footer class="footer" data-theme="dark">
    <div class="wrap">
      <div class="footer__top">
        <div><p class="footer__claim">Asesoramiento y <em>soluciones</em>.</p></div>
        <div>
          <h4>Estudio</h4>
          <ul><li><a href="index.html#about">Nosotros</a></li><li><a href="index.html#services">Servicios</a></li><li><a href="index.html#portfolio">Clientes y experiencia</a></li><li><a href="index.html#contact">Contacto</a></li></ul>
        </div>
        <div>
          <h4>Contacto</h4>
          <ul><li>Gral. Artigas 752, Aiguá 20500</li><li><a href="tel:+59891994203">+598 091 994 203</a></li><li><a href="mailto:info@tabeiradeleon.com">info@tabeiradeleon.com</a></li></ul>
        </div>
      </div>
      <div class="footer__giant" data-footer-giant>
        <svg viewBox="4 4 298 299" aria-hidden="true">{LOGO}</svg>
        <span>Tabeira de León</span>
      </div>
      <div class="footer__bottom">
        <p>© Copyright <strong>tabeiradeleon.com</strong> / Todos los derechos reservados</p>
        <p>Sitio web desarrollado por | <a href="https://digitalbuilders.net" target="_blank" rel="noopener">Digital Builders</a></p>
      </div>
    </div>
  </footer>

  <button class="totop" id="toTop" type="button" aria-label="Volver al inicio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>
  <a class="wa" href="https://wa.me/59891994203?text=Vengo%20de%20su%20sitio%20web%2C%20me%20interesa%20alguno%20de%20sus%20servicios" target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp">
    <svg viewBox="0 0 32 32" fill="currentColor"><path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.3.6 4.53 1.74 6.5L3 29l6.68-1.75a13 13 0 0 0 6.36 1.62h.01C23.21 28.87 29 23.05 29 15.87 29 8.7 23.2 3 16.04 3Zm0 23.68h-.01a10.8 10.8 0 0 1-5.5-1.5l-.4-.24-3.96 1.04 1.06-3.86-.26-.4a10.75 10.75 0 0 1-1.65-5.72c0-5.95 4.85-10.8 10.82-10.8 5.96 0 10.7 4.74 10.7 10.67 0 5.96-4.84 10.8-10.8 10.8Zm5.93-8.08c-.32-.16-1.92-.95-2.22-1.06-.3-.1-.51-.16-.73.16-.21.32-.84 1.06-1.03 1.27-.19.22-.38.24-.7.08-.33-.16-1.38-.5-2.62-1.6a9.85 9.85 0 0 1-1.82-2.26c-.19-.32-.02-.5.14-.66.15-.14.33-.38.49-.57.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.53-.54-.73-.55h-.62c-.22 0-.57.08-.86.4-.3.32-1.13 1.1-1.13 2.69 0 1.58 1.16 3.12 1.32 3.33.16.22 2.28 3.48 5.53 4.88.77.33 1.37.53 1.84.68.78.25 1.48.21 2.04.13.62-.1 1.92-.79 2.19-1.55.27-.76.27-1.42.19-1.55-.08-.14-.3-.22-.62-.38Z"/></svg>
  </a>

  <div class="cursor" id="cursor"><div class="cursor__dot"></div><div class="cursor__ring"><span></span></div></div>
  <div class="grain" aria-hidden="true"></div>

  <script src="assets/vendor/gsap/gsap.min.js"></script>
  <script src="assets/vendor/gsap/ScrollTrigger.min.js"></script>
  <script src="assets/vendor/gsap/SplitText.min.js"></script>
  <script src="assets/vendor/lenis/lenis.min.js"></script>
  <script src="assets/js/tdl.js?v=202612022200"></script>
</body>
</html>
'''

if __name__ == '__main__':
    for i, (f, label, img) in enumerate(PAGES):
        open(os.path.join(ROOT, f), 'w', encoding='utf-8').write(page(i, f, label, img))
        print('ok', f)
    import subprocess, sys
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'img_sizes.py')] + [os.path.join(ROOT, f) for f, _, _ in PAGES], check=True)
