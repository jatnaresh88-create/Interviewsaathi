#!/usr/bin/env python3
"""Build a daily, source-linked India news feed from public RSS feeds."""
import hashlib, html, json, re, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FEEDS = [
    {"name":"Press Information Bureau (PIB)","url":"https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1","category":"Government"},
    {"name":"PIB Hindi","url":"https://pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=1","category":"सरकारी समाचार"},
    {"name":"Google News - India","url":"https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en","category":"India"},
    {"name":"Google News - Business","url":"https://news.google.com/rss/search?q=India+business+when:1d&hl=en-IN&gl=IN&ceid=IN:en","category":"Business"},
    {"name":"Google News - Education & Jobs","url":"https://news.google.com/rss/search?q=India+education+jobs+exam+when:1d&hl=en-IN&gl=IN&ceid=IN:en","category":"Education & Jobs"},
]
now=datetime.now(timezone.utc)
items=[]
def clean(v):
    return re.sub(r"\\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",v or ""))).strip()
for feed in FEEDS:
    try:
        req=urllib.request.Request(feed["url"],headers={"User-Agent":"Mozilla/5.0 InterviewSaathiDailyNews/1.0"})
        with urllib.request.urlopen(req,timeout=25) as res: root=ET.fromstring(res.read())
        for item in root.findall(".//item"):
            title=clean(item.findtext("title")); link=clean(item.findtext("link"))
            desc=clean(item.findtext("description"))[:420]
            raw=clean(item.findtext("pubDate"))
            if not title or not link.startswith("http"): continue
            try: published=parsedate_to_datetime(raw).astimezone(timezone.utc).isoformat() if raw else now.isoformat()
            except Exception: published=now.isoformat()
            source=item.find("{http://search.yahoo.com/mrss/}group")
            key=hashlib.sha256((title+"|"+link).encode()).hexdigest()[:18]
            items.append({"id":key,"title":title,"summary":desc,"source_name":feed["name"],"source_url":link,"published_at":published,"category":feed["category"]})
    except Exception as exc: print("Feed unavailable:",feed["name"],exc)
unique={x["id"]:x for x in items}
news=sorted(unique.values(),key=lambda x:x["published_at"],reverse=True)[:80]
Path("news.json").write_text(json.dumps({"generated_at":now.isoformat(),"news":news},ensure_ascii=False,indent=2),encoding="utf-8")
print("Published",len(news),"news items")
