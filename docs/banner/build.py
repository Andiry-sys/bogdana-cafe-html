"""Builds the outdoor banner (3:1) in the site style: docs/banner/banner.html (open it in a browser to preview).
   pip install segno && python docs/banner/build.py && node docs/banner/render.js
   Fonts, colours and seal logo are taken from the site itself; QR codes are real.
   pizza-print.jpg = the menu photo quattro-stagioni-1200.webp enlarged 3x with an ESRGAN neural network (for print)."""
import re, pathlib, segno
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]

def qr(url):
    q = segno.make(url, error='q', micro=False)
    return q.svg_inline(scale=1, border=0, dark='#221e1b', omitsize=True, svgclass='qr__code')

index = (ROOT / 'index.html').read_text(encoding='utf8')
seal = re.search(r'<svg class="logo__mark logo__mark--seal".*?</svg>', index, re.S).group(0).replace('aria-hidden="true"', 'class="seal"', 1)
seal = seal.replace('class="logo__mark logo__mark--seal" ', '')
phone = re.search(r'<symbol id="i-phone"([^>]*)>(.*?)</symbol>', index, re.S)
phone_icon = f'<svg{phone.group(1)}>{phone.group(2)}</svg>'
css = (ROOT / 'assets/css/style.css').read_text(encoding='utf8')
fonts = '\n'.join(re.findall(r'@font-face\s*\{.*?\}', css, re.S)).replace("url('../", "url('../../assets/")

html = (HERE / 'template.html').read_text(encoding='utf8')
for k, v in {'/*FONTS*/': fonts, '<!--SEAL-->': seal, '<!--PHONE_ICON-->': phone_icon,
             '<!--QR_SITE-->': qr('https://pizza-brusenky.com.ua/'),
             '<!--QR_INSTAGRAM-->': qr('https://www.instagram.com/pizza.brusenky/')}.items():
    assert k in html, k
    html = html.replace(k, v)
(HERE / 'banner.html').write_text(html, encoding='utf8')
