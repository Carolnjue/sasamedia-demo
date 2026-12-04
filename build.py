"""Build the Sasa Media demo as a static site served at /<BASE>/ (default /sasamediademo/).

src/    the delivered site code (WPCode snippets 1-3 + the five page bodies)
media/  the 27 photographs (see media/SOURCES.txt)
out:    dist/sasamediademo/  -> upload its contents to public_html/sasamediademo/ on each domain
The demo is private: noindex/nofollow meta on every page + X-Robots-Tag header (.htaccess) + robots.txt-free.
"""
import os, re, shutil, sys
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'sasamediademo').strip('/')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'dist', BASE)
P = '/' + BASE + '/'

PAGES = [  # src file, folder ('' = demo home), <title>
    ('01-home-page.html', '', 'Sasa Media Services Limited | Strategic Communications, Media & Development Communication'),
    ('02-about-page.html', 'about', 'About us | Sasa Media Services Limited'),
    ('03-services-page.html', 'services', 'Services | Sasa Media Services Limited'),
    ('04-work-page.html', 'our-work', 'Our work | Sasa Media Services Limited'),
    ('05-contact-page.html', 'contact', 'Contact | Sasa Media Services Limited'),
]
DESC = ('Nairobi-based corporate publishing, media and development communication agency. Strategic communications, '
        'media monitoring, C4D campaigns, publishing and media buying for public institutions and NGOs across East Africa.')

rd = lambda f: open(os.path.join(HERE, 'src', f), encoding='utf-8').read()
strip_c = lambda t: re.sub(r'^\s*<!--.*?-->\s*', '', t, count=1, flags=re.S)

def fix(t):
    t = t.replace('/wp-content/uploads/2026/10/', P + 'media/')
    # site links -> inside the demo folder
    t = re.sub(r'(href|action)="/(?!/|' + re.escape(BASE) + r'/)', lambda m: f'{m.group(1)}="{P}', t)
    return t

head = strip_c(rd('WPCODE-1-head-styles.html'))
header = strip_c(rd('WPCODE-2-header.html'))
footer = strip_c(rd('WPCODE-3-footer-scripts.html'))
# the WordPress media-month finder is not needed on a static build
footer = re.sub(r'\(function\(\)\{var M="/wp-content/uploads/.*?t\(0\);\}\)\(\);', '', footer, flags=re.S)
assert '/wp-content' not in footer

shutil.rmtree(os.path.join(HERE, 'dist'), ignore_errors=True)
os.makedirs(os.path.join(OUT, 'assets'))
# shared styles and script go to assets/ (cached once for all pages)
links = '\n'.join(re.findall(r'<link[^>]+>', head))
css = '\n'.join(re.findall(r'<style>(.*?)</style>', head, re.S))
open(os.path.join(OUT, 'assets', 'site.css'), 'w', encoding='utf-8').write(fix(css) + '\n.zp-page{left:auto!important;width:auto!important;margin-left:0!important}html{scroll-behavior:smooth}\n' + fix(rd('overrides.css')))
js = '\n'.join(re.findall(r'<script>(.*?)</script>', footer, re.S))
open(os.path.join(OUT, 'assets', 'site.js'), 'w', encoding='utf-8').write(fix(js) + '\n' + rd('overrides.js'))
footer = re.sub(r'<script>.*?</script>', '', footer, flags=re.S)
head = links + '\n<link rel="stylesheet" href="' + P + 'assets/site.css?v=4">'
for f, folder, title in PAGES:
    body = strip_c(rd(f))
    html = f'''<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex">
<meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet, noimageindex">
<meta name="referrer" content="no-referrer">
<title>{title}</title>
<meta name="description" content="{DESC}">
{head}
</head>
<body class="sasa-demo">
{fix(header)}
<main id="content">
{fix(body)}
</main>
{fix(footer)}
<script src="{P}assets/site.js?v=3"></script>
</body>
</html>
'''
    d = os.path.join(OUT, folder); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(html)

shutil.copytree(os.path.join(HERE, 'media'), os.path.join(OUT, 'media'), ignore=shutil.ignore_patterns('*.txt'))
open(os.path.join(OUT, '.htaccess'), 'w').write('''# Sasa Media demo: private preview, reachable by link only
DirectoryIndex index.html
Options -Indexes
<IfModule mod_headers.c>
Header always set X-Robots-Tag "noindex, nofollow, noarchive, nosnippet, noimageindex"
</IfModule>
<IfModule LiteSpeed>
Header always set X-Robots-Tag "noindex, nofollow, noarchive, nosnippet, noimageindex"
</IfModule>
''')

# checks: every internal link resolves, every image exists, no WordPress paths left
alls = {}
for root, _, fs in os.walk(OUT):
    for x in fs:
        if x.endswith('.html'): alls[os.path.relpath(os.path.join(root, x), OUT)] = open(os.path.join(root, x)).read()
bad = []
for name, h in alls.items():
    if '/wp-content' in h: bad.append((name, 'wp-content left'))
    for href in re.findall(r'href="(' + re.escape(P) + r'[^"]*)"', h):
        path, _, anc = href[len(P):].partition('#')
        if path.startswith('assets/'):
            if not os.path.exists(os.path.join(OUT, path.split('?')[0])): bad.append((name, 'missing asset ' + href))
            continue
        page = os.path.join(path, 'index.html') if path else 'index.html'
        if page not in alls: bad.append((name, 'missing page ' + href))
        elif anc and f'id="{anc}"' not in alls[page]: bad.append((name, 'missing anchor ' + href))
    for img in re.findall(re.escape(P) + r'media/([\w.-]+)', h):
        if not os.path.exists(os.path.join(OUT, 'media', img)): bad.append((name, 'missing image ' + img))
    for href in re.findall(r'href="(/[^"]*)"', h):
        if not href.startswith(P) and not href.startswith('//'): bad.append((name, 'outside link ' + href))
assert not bad, bad
print('built', OUT, len(alls), 'pages;', len(os.listdir(os.path.join(OUT, 'media'))), 'images')
