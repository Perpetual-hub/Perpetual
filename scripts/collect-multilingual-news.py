"""Collect recent articles from non-English energy news sites that allow automated reading.

    python3 -I scripts/collect-multilingual-news.py SINCE OUT.json
    (SINCE as YYYY-MM-DD; a cache folder is made next to OUT.json)

Covers Spanish, Portuguese, German, French and Indonesian trade press, and Korean and
Vietnamese sites whose sitemaps carry dates. Each site's robots.txt was checked on
2026-12-01. Some sitemaps refresh lastmod on old articles, so the article's own
publication date must be checked when it is read. Facts are translated into English
and the source keeps its original-language title.
"""
import gzip, json, re, sys, subprocess, time, hashlib, os
UA="PerpetualDataBot/0.1 (https://v1.perpterminal.com; open data research)"
SINCE=sys.argv[1]; OUT=sys.argv[2]; CACHE=os.path.join(os.path.dirname(os.path.abspath(OUT)),'cache-multilingual'); os.makedirs(CACHE,exist_ok=True)
SITES=[("Energía Estratégica","es",["https://energiaestrategica.com/sitemap/0.xml","https://energiaestrategica.com/sitemap/1.xml"]),
("El Periódico de la Energía","es",["https://elperiodicodelaenergia.com/sitemaps/sitemap.xml"]),
("CanalEnergia","pt",["https://www.canalenergia.com.br/sitemap-news.xml","https://www.canalenergia.com.br/sitemap_index.xml"]),
("Solarserver","de",["https://www.solarserver.de/sitemap-news.xml","https://www.solarserver.de/sitemap_index.xml"]),
("Revista Electricidad","es",["https://www.revistaei.cl/sitemap_index.xml"]),
("Electimes","ko",["https://www.electimes.com/sitemap.xml"]),
("Năng lượng Việt Nam","vi",["https://nangluongvietnam.vn/sitemap.xml"]),
("Dunia Energi","id",["https://www.dunia-energi.com/sitemap_index.xml"]),
("Katadata","id",["https://www.katadata.co.id/sitemap.xml"]),
("GreenUnivers","fr",["https://www.greenunivers.com/sitemap_index.xml"]),
("REVE","es",["https://evwind.aeeolica.org/sitemap.xml"])]
def get(u):
    f=os.path.join(CACHE,hashlib.md5(u.encode()).hexdigest()+'.x')
    if os.path.exists(f) and time.time()-os.path.getmtime(f)<3*3600: return open(f,'rb').read()
    b=subprocess.run(['curl','-sL','--compressed','--max-time','40','-A',UA,u],capture_output=True).stdout
    if b[:2]==b'\x1f\x8b':
        try: b=gzip.decompress(b)
        except Exception: pass
    open(f,'wb').write(b); time.sleep(0.4); return b
def entries(xml):
    for m in re.finditer(r'<(url|sitemap)>(.*?)</\1>',xml,re.S):
        loc=re.search(r'<loc>\s*(?:<!\[CDATA\[)?([^<\]]+)',m.group(2)); mod=re.search(r'<(?:lastmod|news:publication_date)>([^<]+)',m.group(2))
        t=re.search(r'<news:title>(?:<!\[CDATA\[)?([^<\]]+)',m.group(2))
        if loc: yield m.group(1),loc.group(1).strip().replace('&amp;','&'),(mod.group(1)[:10] if mod else ''),(t.group(1).strip() if t else '')
out=[]; seen=set()
for pub,lang,roots in SITES:
    n=0; queue=list(roots); depth={r:0 for r in roots}
    while queue:
        u=queue.pop(0)
        try: xml=get(u).decode('utf-8','ignore')
        except Exception as e: continue
        for kind,loc,mod,title in entries(xml):
            if kind=='sitemap' or loc.endswith('.xml') or '.xml?' in loc:
                # follow only recent / post sitemaps
                if depth[u]<2 and (not mod or mod>=SINCE) and not re.search(r'(tag|category|author|page|attachment|product|video|image)',loc,re.I):
                    if re.search(r'20(1\d|2[0-4])',loc) and not re.search(r'2026|2025',loc): continue
                    if loc not in depth: depth[loc]=depth[u]+1; queue.append(loc)
                continue
            if mod and mod<SINCE: continue
            if not mod: continue
            if loc in seen: continue
            seen.add(loc); n+=1
            slug=re.sub(r'[^a-z0-9]+',' ',loc.rstrip('/').rsplit('/',1)[-1].lower().rsplit('.',1)[0]).strip()
            out.append({"url":loc,"publisher":pub,"lang":lang,"lastmod":mod,"title":title,"slug":slug})
    print(pub,n,file=sys.stderr)
json.dump(out,open(OUT,'w'),ensure_ascii=False,indent=0)
print(len(out))
