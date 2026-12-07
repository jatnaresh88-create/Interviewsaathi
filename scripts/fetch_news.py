#!/usr/bin/env python3
"""Build a Hindi-only, source-linked India news feed from Hindi RSS feeds."""
import hashlib, html, json, re, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FEEDS = [
    {"name":"पीआईबी हिंदी","url":"https://pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=1","category":"सरकारी समाचार"},
    {"name":"गूगल समाचार - देश","url":"https://news.google.com/rss/search?q=%E0%A4%AD%E0%A4%BE%E0%A4%B0%E0%A4%A4+when%3A1d&hl=hi&gl=IN&ceid=IN%3Ahi","category":"देश"},
    {"name":"गूगल समाचार - व्यापार","url":"https://news.google.com/rss/search?q=%E0%A4%AD%E0%A4%BE%E0%A4%B0%E0%A4%A4+%E0%A4%B5%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%AA%E0%A4%BE%E0%A4%B0+when%3A1d&hl=hi&gl=IN&ceid=IN%3Ahi","category":"व्यापार"},
    {"name":"गूगल समाचार - शिक्षा और रोजगार","url":"https://news.google.com/rss/search?q=%E0%A4%AD%E0%A4%BE%E0%A4%B0%E0%A4%A4+%E0%A4%B6%E0%A4%BF%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%BE+%E0%A4%A8%E0%A5%8C%E0%A4%95%E0%A4%B0%E0%A5%80+%E0%A4%AA%E0%A4%B0%E0%A5%80%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%BE+when%3A1d&hl=hi&gl=IN&ceid=IN%3Ahi","category":"शिक्षा और रोजगार"},
    {"name":"गूगल समाचार - तकनीक","url":"https://news.google.com/rss/search?q=%E0%A4%AD%E0%A4%BE%E0%A4%B0%E0%A4%A4+%E0%A4%A4%E0%A4%95%E0%A4%A8%E0%A5%80%E0%A4%95+when%3A1d&hl=hi&gl=IN&ceid=IN%3Ahi","category":"तकनीक"},
]
now=datetime.now(timezone.utc)
items=[]
def clean(v):
    return re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",v or ""))).strip()
def is_hindi(v):
    # Keep only headlines written in Devanagari; do not show English-language headlines.
    return bool(re.search(r"[\u0900-\u097F]",v)) and not bool(re.search(r"[A-Za-z]",v))
for feed in FEEDS:
    try:
        req=urllib.request.Request(feed["url"],headers={"User-Agent":"Mozilla/5.0 InterviewSaathiHindiNews/1.0"})
        with urllib.request.urlopen(req,timeout=25) as res: root=ET.fromstring(res.read())
        for item in root.findall(".//item"):
            title=clean(item.findtext("title")); link=clean(item.findtext("link"))
            raw=clean(item.findtext("pubDate"))
            if not title or not is_hindi(title) or not link.startswith("http"): continue
            try: published=parsedate_to_datetime(raw).astimezone(timezone.utc).isoformat() if raw else now.isoformat()
            except Exception: published=now.isoformat()
            key=hashlib.sha256((title+"|"+link).encode()).hexdigest()[:18]
            items.append({"id":key,"title":title,"summary":title,"source_name":feed["name"],"source_url":link,"published_at":published,"category":feed["category"]})
    except Exception as exc: print("Feed unavailable:",feed["name"],exc)
unique={x["id"]:x for x in items}
news=sorted(unique.values(),key=lambda x:x["published_at"],reverse=True)[:80]
Path("news.json").write_text(json.dumps({"generated_at":now.isoformat(),"news":news},ensure_ascii=False,indent=2),encoding="utf-8")
print("Published",len(news),"Hindi-only news items")
