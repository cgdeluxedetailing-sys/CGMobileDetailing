#!/usr/bin/env python3
"""Dependency-free integrity check: run from any directory before publishing."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://www.cgmobiledetailing.com/'
BOOK = 'https://book.squareup.com/appointments/6gp7r1n2oogeyd/location/LA8QSYT1S3P4X/services'
SERVICE_IDS = {'3ERQLOR2FJU225FZSK3HXTOD', '5NWSJYHGN25BPZDH3TYJ3RZP', 'QRHCEUZNEHRJYEJKGIQLNVP4', 'UZTNVHE2IVPF6RAFAPEDXRQQ', '4ZTKRYKTDI6QQLCDJFJASRHL', 'PHLGCYRSJML54WTJJX42PKY3', 'FMLHV2O46EMBER3SK67M37LQ', 'RC52Q2DLTCJC5NB26PZ7ZVR2', 'PRH7KV7B2VV4CBZBUTLLUHWA', '7IKD3WJAVJNXZADISY3WE324', '4JY6SPUSU5FDPBHZOVYCCFDD', 'RRJXLCBTDQ4NAVPMI57MANOZ'}
class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(); self.ids=[]; self.links=[]; self.assets=[]; self.canon=[]; self.descriptions=[]; self.og=[]; self.h1=0; self.title=''; self.schemas=[]; self.active=None; self.buffer=''; self.feed(text)
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if tag=='h1':self.h1+=1
        if tag=='a' and a.get('href'):self.links.append(a['href'])
        if tag in ('img','script','source') and a.get('src'):self.assets.append(a['src'])
        if tag=='link' and a.get('rel')=='stylesheet':self.assets.append(a['href'])
        if tag=='link' and a.get('rel')=='canonical':self.canon.append(a['href'])
        if tag=='meta' and a.get('name')=='description':self.descriptions.append(a.get('content',''))
        if tag=='meta' and a.get('property')=='og:url':self.og.append(a.get('content',''))
        if tag=='title' or (tag=='script' and a.get('type')=='application/ld+json'):self.active=tag;self.buffer=''
    def handle_data(self,data):
        if self.active:self.buffer+=data
    def handle_endtag(self,tag):
        if tag==self.active:
            if tag=='title':self.title=self.buffer
            else:self.schemas.append(json.loads(self.buffer))
            self.active=None

pages={p.name:Page(p.read_text()) for p in ROOT.glob('*.html')}
errors=[]
def require(ok,msg):
    if not ok:errors.append(msg)
for name,p in pages.items():
    expected=ORIGIN+('' if name=='index.html' else name)
    text=(ROOT/name).read_text()
    require(p.h1==1,f'{name}: expected exactly one H1')
    require(bool(p.title.strip()),f'{name}: missing title')
    require(len(p.descriptions)==1 and bool(p.descriptions[0]),f'{name}: missing/duplicate description')
    require(p.canon==[expected],f'{name}: canonical mismatch')
    require(p.og==[expected],f'{name}: social URL mismatch')
    require(len(p.ids)==len(set(p.ids)),f'{name}: duplicate IDs')
    require('cgdeluxedetailing-sys.github.io' not in text,f'{name}: old domain')
    require('$419' not in text, f'{name}: retired Showroom price')
    require('cg-mobile-detailing.square.site' not in text,f'{name}: obsolete booking URL')
    require('"AutoDetailing"' not in text,f'{name}: invalid business schema type')
    require('tel:0436288675' in p.links,f'{name}: missing direct call')
    for url in p.links+p.assets:
        u=urlsplit(url)
        if u.scheme or u.netloc:
            if 'book.squareup.com'==u.netloc:
                require(url==BOOK or (url.startswith(BOOK+'/') and url[len(BOOK)+1:] in SERVICE_IDS),f'{name}: unrecognized booking route {url}')
            continue
        path=unquote(u.path)
        target=(ROOT/path) if path else ROOT/name
        require(target.exists(),f'{name}: missing local target {url}')
        if u.fragment and target.name in pages:
            require(unquote(u.fragment) in pages[target.name].ids,f'{name}: missing anchor {url}')
    def check_schema(obj):
        if isinstance(obj,dict):
            if obj.get('@type')=='AutomotiveBusiness':require(obj.get('@id')==ORIGIN+'#business' and obj.get('url')==ORIGIN,f'{name}: inconsistent business identity')
            for v in obj.values():check_schema(v)
        elif isinstance(obj,list):
            for v in obj:check_schema(v)
        elif isinstance(obj,str) and obj.startswith(ORIGIN):
            path=urlsplit(obj).path.lstrip('/') or 'index.html'
            require((ROOT/unquote(path)).exists(),f'{name}: missing structured-data URL {obj}')
    for schema in p.schemas:check_schema(schema)
urls=[e.text for e in ET.parse(ROOT/'sitemap.xml').findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
expected={ORIGIN+('' if name=='index.html' else name) for name in pages}
require(set(urls)==expected and len(urls)==len(expected),'Sitemap must contain every indexable page exactly once')
require('Sitemap: '+ORIGIN+'sitemap.xml' in (ROOT/'robots.txt').read_text(),'Robots sitemap mismatch')
require(len({p.title for p in pages.values()})==len(pages),'Duplicate page titles')
if errors:
    print('\n'.join(errors));raise SystemExit(f'FAILED: {len(errors)} problems')
print(f'PASS: {len(pages)} pages; canonical/social URLs, unique titles, schemas, local assets and anchors, phone/booking routes, sitemap and robots.')
