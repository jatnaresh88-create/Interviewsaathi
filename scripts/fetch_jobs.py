#!/usr/bin/env python3
"""Fetch public recruitment headlines into a review-first static JSON feed.
Third-party RSS entries are never presented as official notifications.
"""
import hashlib, html, json, re, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FEEDS = [
    {"name": "Indian Government Jobs (RSS aggregator)", "url": "https://www.indgovtjobs.in/feeds/posts/default?alt=rss", "kind": "aggregator"},
]
OUT = Path("jobs.json")\nNEW_OUT = Path("new_jobs.json")
now = datetime.now(timezone.utc)
items = []

def clean(value):
    value = re.sub(r"<[^>]+>", " ", value or "")
    return re.sub(r"\s+", " ", html.unescape(value)).strip()

for feed in FEEDS:
    req = urllib.request.Request(feed["url"], headers={"User-Agent": "InterviewSaathiJobUpdates/1.0 (+https://jatnaresh88-create.github.io/Interviewsaathi/)"})
    try:
        with urllib.request.urlopen(req, timeout=25) as response:
            root = ET.fromstring(response.read())
        for item in root.findall(".//item"):
            title = clean(item.findtext("title"))
            link = clean(item.findtext("link"))
            summary = clean(item.findtext("description"))[:500]
            raw_date = clean(item.findtext("pubDate"))
            if not title or not link.startswith("http"):
                continue
            try:
                published = parsedate_to_datetime(raw_date).astimezone(timezone.utc).isoformat() if raw_date else now.isoformat()
            except Exception:
                published = now.isoformat()
            key = hashlib.sha256((title + "|" + link).encode("utf-8")).hexdigest()[:18]
            items.append({
                "id": key, "title": title, "summary": summary, "source_name": feed["name"],
                "source_url": link, "published_at": published,
                "status": "review_required",
                "notice": "Aggregator listing. Confirm vacancy, dates, eligibility and apply link on the official department website before applying."
            })
    except Exception as exc:
        print(f"Feed unavailable: {feed['name']}: {exc}")

# Keep newest first and avoid duplicates. Compare with the previous feed for email alerts.
unique = {job["id"]: job for job in items}
jobs = sorted(unique.values(), key=lambda x: x["published_at"], reverse=True)[:100]
try:
    previous = json.loads(OUT.read_text(encoding="utf-8")).get("jobs", [])
    previous_ids = {job.get("id") for job in previous}
except Exception:
    previous_ids = set()
new_jobs = [job for job in jobs if job["id"] not in previous_ids][:10]
NEW_OUT.write_text(json.dumps({"jobs": new_jobs}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
payload = {
    "generated_at": now.isoformat(),
    "coverage": "India",
    "source_policy": "Official portal directory + third-party RSS discovery; every aggregator item requires official verification.",
    "jobs": jobs,
    "feed_errors": len(FEEDS) if not items else 0
}
OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Wrote {len(jobs)} recruitment headlines to {OUT}")
