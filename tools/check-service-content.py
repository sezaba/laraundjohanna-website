"""Verify the agreed copy remains verbatim when moving dialogs into pages."""
import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path

root = Path(__file__).resolve().parent.parent
source = subprocess.check_output(['git', 'show', '1563b70:js/data.js'], cwd=root)
# Authorized SEO-scope correction; all other source content remains verbatim.
source = source.replace('Laufende Suchmaschinenoptimierung bieten wir nicht an.'.encode(),
                        'Zusätzliche SEO-Leistungen besprechen und kalkulieren wir separat.'.encode())
source = source.replace('unsere KI-Schulungen und LinkedIn'.encode(),
                        'unsere KI-Schulungen, LinkedIn und Social Media'.encode())
# Authorized booking migration; preserve every offer field apart from this URL.
source = source.replace(b'https://cal.com/laraundjohanna/erstgespraech',
                        b'https://bookings.cloud.microsoft/book/LaraundJohanna@laraundjohanna.de/s/DKfsBwotuEOi2_MOjWP2bg2?ismsaljsauthenabled')
data = json.loads(subprocess.check_output(['node', '-e', '''
const fs=require('fs'),vm=require('vm'),c={window:{}};
vm.runInNewContext(fs.readFileSync('js/data.js','utf8'),c);
console.log(JSON.stringify(c.window.LJ_DATA));
'''], cwd=root))
baseline = json.loads(source.decode().split('window.LJ_DATA = ', 1)[1].strip().removesuffix(';'))
for group in ['offers', 'tabs']:
    assert [{k: v for k, v in item.items() if k not in ['groupedUnder', 'navigationName', 'navigationShort']}
            for item in data[group] if item['key'] != 'social-media'] == baseline[group], \
        f'Existing {group} changed beyond the authorized SEO and pricing clarifications'

class Content(HTMLParser):
    def __init__(self):
        super().__init__()
        self.packages, self.faq, self.texts, self.alts = [], [], [], []
        self.card = self.question = None
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'img':
            self.alts.append(attrs.get('alt', ''))
        if tag == 'article' and 'pk' in attrs.get('class', '').split():
            self.card = []
        if tag == 'details':
            self.question = []
    def handle_data(self, text):
        if not text.strip():
            return
        self.texts.append(text.strip())
        if self.card is not None:
            self.card.append(text)
        if self.question is not None:
            self.question.append(text)
    def handle_endtag(self, tag):
        if tag == 'article' and self.card is not None:
            self.packages.append(self.card)
            self.card = None
        if tag == 'details' and self.question is not None:
            self.faq.append(self.question)
            self.question = None

home = (root / 'index.html').read_text()
old_home = subprocess.check_output(['git', 'show', '2d8b46a:index.html'], cwd=root, text=True)
for section in ['galerie', 'ueber-uns', 'kontakt']:
    pattern = rf'<section\b[^>]*\bid="{section}"[^>]*>[\s\S]*?</section>'
    old_section, new_section = Content(), Content()
    old_section.feed(re.search(pattern, old_home)[0])
    current_section = re.search(pattern, home)[0]
    new_section.feed(current_section)
    assert old_section.texts == new_section.texts and old_section.alts == new_section.alts, section
dialog = r'<dialog class="pop pop--kontakt"[\s\S]*?</dialog>'
current_dialog = re.sub(r'\n<input type="hidden" name="anfrageseite" value="/">', '', re.search(dialog, home)[0])
old_dialog = re.sub(r'\n<input type="hidden" name="anfrageseite" value="/">', '', re.search(dialog, old_home)[0])
assert old_dialog == current_dialog, 'Contact form changed beyond source attribution'

service_pages = json.loads((root / 'content/service-pages.json').read_text())
for offer in data['offers']:
    parser = Content()
    page_key = offer.get('groupedUnder', offer['key'])
    html = (root / (page_key + '.html')).read_text()
    parser.feed(html)
    section = next((part for part in service_pages.get(page_key, {}).get('sections', [])
                    if part['key'] == offer['key']), None)
    package_parser = parser
    faq_parser = parser
    if section:
        package_parser, faq_parser = Content(), Content()
        package_parser.feed(re.search(rf'<section class="service service--part" id="{section["id"]}"[\s\S]*?</section>', html)[0])
        faq_parser.feed(re.search(rf'<div class="service-faq-group" id="fragen-{section["id"]}">[\s\S]*?(?=<div class="service-faq-group"|<nav class="service-details__links")', html)[0])
    expected = []
    for package in offer['packages']:
        fields = []
        for key in ['empfehlung', 'name', 'sub', 'price', 'small', 'text']:
            if package.get(key):
                fields.append(package[key])
        fields.extend(package.get('items', []))
        if package.get('price') and package.get('hinweis'):
            fields.append(package['hinweis'])
        if package.get('price'):
            fields.append(package.get('button', 'Paket anfragen'))
        expected.append(fields)
    assert package_parser.packages == expected, f"Package copy differs: {offer['key']}"
    tab = next(t for t in data['tabs'] if t['key'] == offer['key'])
    assert faq_parser.faq == [[q['q'], q['a']] for q in tab['qa']], f"FAQ copy differs: {offer['key']}"
    for key in ['name', 'short', 'intro', 'note', 'cta']:
        if offer.get(key):
            if section and key == 'short':
                continue  # The shared page uses one combined summary.
            page_field = {'name': 'heading', 'intro': 'intro'}.get(key)
            expected_copy = service_pages.get(offer['key'], {}).get(page_field, offer[key]) if page_field else offer[key]
            assert expected_copy in parser.texts, f"Missing copy: {offer['key']}, {key}"
    assert html.count('<h1>') == 1
    assert f'<link rel="canonical" href="https://laraundjohanna.de/{page_key}">' in html
    assert 'id="pop"' not in html
    assert f'href="/{page_key}"' in home
    print(f"{offer['key']}: {len(expected)} packages and {len(tab['qa'])} FAQ copied verbatim")

home_parser = Content()
home_parser.feed(home)
visible_tabs = [t for t in data['tabs'] if not any(o['key'] == t['key'] and o.get('groupedUnder') for o in data['offers'])]
expected_home_faq = []
for tab in visible_tabs:
    expected_home_faq.extend([[q['q'], q['a']] for q in tab['qa']])
    for child in data['offers']:
        if child.get('groupedUnder') == tab['key']:
            child_tab = next(t for t in data['tabs'] if t['key'] == child['key'])
            expected_home_faq.extend([[q['q'], q['a']] for q in child_tab['qa']])
assert home_parser.faq == expected_home_faq
assert 'data-offer="meta-und-kampagnen"' not in home
assert 'id="qa-meta-und-kampagnen"' not in home
assert not (root / 'meta-und-kampagnen.html').exists()
assert '/meta-und-kampagnen /social-media#kampagnen 301' in (root / '_redirects').read_text()
assert '/meta-und-kampagnen' not in (root / 'sitemap.xml').read_text()
print(f"All {sum(len(t['qa']) for t in data['tabs'])} homepage FAQ match the content source; existing homepage sections and contact form unchanged.")
