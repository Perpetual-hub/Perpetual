"""Fill Not Rated answers from newly read sources.

    python3 research/policy/rate.py research/policy/review_15_iclg.py

The file defines SOURCES = {iso: [(id, title, publisher, url, published, "s"|"p")]} and
RATINGS = [(iso, segment, question, "S"|"M"|"U", "h"|"m"|"l", reason, [source ids])].
Only answers that are Not Rated are filled. Each fill is logged with today's date.
"""
import json, os, runpy, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TODAY = "2026-12-09"
R = {"S": "supportive", "M": "mixed", "U": "unsupportive"}
CF = {"h": "high", "m": "medium", "l": "low"}
NAME = {"access": "Market Access", "terms": "Revenue Bankability", "buyer": "Offtaker & Payment Risk", "ownership": "Ownership & Capital Mobility", "build": "Permitting & Grid Access", "stability": "Regulatory Stability"}
ns = runpy.run_path(sys.argv[1])
files = {}
def load(iso):
    if iso not in files:
        p = os.path.join(ROOT, "content", "policy", "countries", f"{iso.lower()}.json")
        files[iso] = (p, json.load(open(p)))
    return files[iso][1]
for iso, srcs in ns.get("SOURCES", {}).items():
    c = load(iso)
    for s in srcs:
        sid, title, pub, url, published, kind = s[:6]
        if any(x["id"] == sid for x in c["sources"]): continue
        x = {"id": sid, "title": title, "publisher": pub, "url": url, "accessed": TODAY, "kind": {"p": "primary", "s": "secondary"}[kind]}
        if published: x["published"] = published
        c["sources"].append(x)
filled = skipped = 0
for iso, seg, q, code, conf, reason, sids in ns["RATINGS"]:
    c = load(iso)
    known = {s["id"] for s in c["sources"]}
    assert all(s in known for s in sids), (iso, sids)
    cur = c["segments"][seg]["ratings"][q]
    if cur["rating"] != "not_rated":
        skipped += 1; continue
    c["segments"][seg]["ratings"][q] = {"rating": R[code], "sources": sids, "confidence": CF[conf], "reason": reason}
    c["log"].append({"date": TODAY, "segment": seg, "question": NAME[q], "from": "Not Rated", "to": R[code].title(), "reason": reason})
    c["lastReviewed"] = TODAY
    filled += 1
for p, c in files.values():
    json.dump(c, open(p, "w"), indent=2, ensure_ascii=False); open(p, "a").write("\n")
print(f"filled {filled}, skipped {skipped} already rated")
