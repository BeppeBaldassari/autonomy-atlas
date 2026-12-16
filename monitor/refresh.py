"""Check public operator sources and preserve a dated log of observed changes."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET


STATE = Path(__file__).with_name("state.json")
BOUNDARIES = "https://github.com/Robotaxi-Tracker/robotaxi-service-areas"
SOURCES = {
    "waymo-cities": ("Waymo service directory", "https://waymo.com/rides/", "cities", ""),
    "waymo-briefs": ("Waymo service bulletins", "https://waymo.com/blog/", "shorts", r"^/blog/shorts/[^/]+/$"),
    "waymo-news": ("Waymo newsroom", "https://waymo.com/blog/rss.xml", "rss", ""),
    "zoox": ("Zoox newsroom", "https://zoox.com/journal", "zoox", ""),
    "pony": ("Pony.ai newsroom", "https://pony.ai/news?lang=en", "links", r"^/news/[^/]+/?$|^/pony-ai-[^/]+/$"),
    "weride": ("WeRide news releases", "https://ir.weride.ai/news-events/news-releases", "links", r"^/news-releases/news-release-details/[^/]+/?$"),
    "verne": ("Verne newsroom", "https://www.letsverne.com/news", "links", r"^/news-grid/[^/]+/?$"),
    "moia": ("MOIA newsroom", "https://www.moia.io/en/news", "links", r"^/en/news/[^/]+/?$"),
    "motional": ("Motional newsroom", "https://motional.com/news", "links", r"^/news/[^/]+/?$"),
    "lta": ("Singapore LTA newsroom", "https://www.lta.gov.sg/content/ltagov/en/newsroom.html", "links", r"/newsroom/20\d\d/\d+/news-releases/"),
    "aurora": ("Aurora press releases", "https://ir.aurora.tech/news-events/press-releases/rss", "rss", ""),
    "kodiak": ("Kodiak newsroom", "https://kodiak.ai/news", "links", r"^/news/[^/]+/?$"),
    "dubai-rta": ("Dubai RTA newsroom", "https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news", "links", r"/all-news/NewsDetails/"),
    "boundaries": ("Robotaxi Tracker boundary archive", "https://api.github.com/repos/Robotaxi-Tracker/robotaxi-service-areas/git/trees/main?recursive=1", "boundaries", ""),
}
MOBILITY = re.compile(r"robotaxi|cybercab|robobus|ride.hailing|ridepooling|autonomous (?:ride|taxi|shuttle|driving|truck|bus|freight|vehicle|transport|mobility|fleet)|driverless|self.driving|service area|robocab", re.I)
COVERAGE = re.compile(r"expand\w*|extension|additional (?:stop|station|area|neighbou?rhood)|add(?:ing|s|ed)? (?:over |more |new |\d)|service area|new route|wider coverage", re.I)
PLANS = re.compile(r"on.road testing|road test|test rides|pilot|\bpermit\b|\bauthori[sz]|\bapprov|planning to|\bplans to\b|coming to|will (?:soon |begin |launch |offer )", re.I)
LAUNCH = re.compile(r"launch\w*|debut\w*|first (?:public |driverless |commercial |passenger )?(?:rider|ride|service)|open\w* to|welcom\w* (?:new |first )?rider|now (?:available|fully driverless|serving)|commenc\w*|begin\w* (?:operations|offering|service)|goes fully driverless", re.I)
DISRUPTION = re.compile(r"\b(?:suspend|resum|paus|discontinu|ceas)\w*|\bend(?:s|ed) service", re.I)
DATE_IN_TEXT = re.compile(r"\b((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?) \d{1,2}, 20\d{2})\b")
DOTTED_DATE = re.compile(r"\b(\d{1,2}\.\d{1,2}\.20\d{2})\b")
BLOCKED = re.compile(r"(?:verify (?:that )?you are human|access denied|attention required|just a moment)\s*(?:</title>|</h1>)", re.I)
HEADINGS = {"h2", "h3", "h4", "h5"}


def clean(value):
    return " ".join(str(value or "").split())


def fetch(url):
    headers = {"User-Agent": "Mozilla/5.0 (compatible; AutonomyAtlas/1.0; AV deployment research)"}
    with urlopen(Request(url, headers=headers), timeout=18) as response:
        payload = response.read(4_000_001)
    if len(payload) > 4_000_000:
        raise ValueError("Source exceeded parser size limit")
    content = payload.decode("utf-8-sig")
    if BLOCKED.search(content):
        raise ValueError("Source returned a challenge page")
    return content


def canonical(url):
    parts = urlsplit(url)
    return urlunsplit((parts.scheme, parts.netloc, parts.path.rstrip("/"), "", ""))


def date_in(value):
    raw = clean(value)
    try:
        if re.fullmatch(r"20\d{2}-\d{2}-\d{2}(?:T.*)?", raw):
            return datetime.fromisoformat(raw.replace("Z", "+00:00")).date().isoformat()
        found = DATE_IN_TEXT.search(raw)
        if found:
            form = "%b %d, %Y" if len(found.group(1).split()[0]) == 3 else "%B %d, %Y"
            return datetime.strptime(found.group(1), form).date().isoformat()
        found = DOTTED_DATE.search(raw)
        if found:
            return datetime.strptime(found.group(1), "%d.%m.%Y").date().isoformat()
        if raw:
            return parsedate_to_datetime(raw).date().isoformat()
    except (ValueError, TypeError):
        pass
    return None


def classify(text):
    if re.search(r"pulse report|financial results|revenue growth|safety reviews|readiness measure", text, re.I):
        return None
    if not MOBILITY.search(text):
        return None
    if DISRUPTION.search(text):
        return "Service status announcement"
    if PLANS.search(text):
        return "Testing, permit or plans"
    if COVERAGE.search(text):
        return "Coverage announcement"
    if LAUNCH.search(text):
        return "Launch or access announcement"
    return None


class Listings(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.pending = []
        self.city_parts = None
        self.city_key = None
        self.directory = {}

    def handle_starttag(self, tag, raw):
        attrs = dict(raw)
        if tag in {"a", "w-pseudo-link"}:
            url = attrs.get("href") if tag == "a" else attrs.get("data-url")
            self.pending.append({"tag": tag, "url": url, "parts": [], "head": [], "heading": False, "date": None})
        if tag in HEADINGS:
            for entry in self.pending:
                entry["heading"] = True
        if tag == "time" and attrs.get("datetime"):
            for entry in self.pending:
                entry["date"] = date_in(attrs["datetime"])

        if tag == "button" and attrs.get("data-slot") == "map-marker" and attrs.get("data-group-id") == "serving-riders-in":
            self.city_key = attrs.get("data-id")
            self.city_parts = []

    def handle_data(self, data):
        for entry in self.pending:
            entry["parts"].append(data)
            if entry["heading"]:
                entry["head"].append(data)
        if self.city_parts is not None:
            self.city_parts.append(data)

    def handle_endtag(self, tag):
        if tag in HEADINGS:
            for entry in self.pending:
                entry["heading"] = False
        if tag in {"a", "w-pseudo-link"}:
            for i in range(len(self.pending) - 1, -1, -1):
                if self.pending[i]["tag"] == tag:
                    self.links.append(self.pending.pop(i))
                    break
        if tag == "button" and self.city_parts is not None:
            city = clean(" ".join(self.city_parts))
            if self.city_key and city:
                self.directory[self.city_key] = city
            self.city_key = self.city_parts = None


def operator_event(url, title, published, evidence=None):
    text = clean(evidence or title)
    category = classify(text)
    if category:
        return {"id": canonical(url), "url": url, "title": clean(title), "published": published, "category": category}
    return None


def links_observation(content, base, mode, pattern):
    listings = Listings()
    listings.feed(content)
    if mode == "cities":
        if len(listings.directory) < 5:
            raise ValueError("Could not verify the Serving Riders In list")
        return {"snapshot": dict(sorted(listings.directory.items()))}

    items = {}
    matched_links = 0
    hosts = {urlsplit(base).hostname}
    if urlsplit(base).hostname == "pony.ai":
        hosts.add("blog.pony.ai")
    for link in listings.links:
        if not link["url"] or (mode == "shorts" and link["tag"] != "w-pseudo-link"):
            continue
        url = urljoin(base, link["url"])
        parsed = urlsplit(url)
        if parsed.scheme != "https" or parsed.hostname not in hosts or not re.search(pattern, parsed.path):
            continue
        matched_links += 1
        raw = clean(" ".join(link["parts"]))
        headline = clean(" ".join(link["head"])) or raw
        headline = re.sub(r"^Latest News\s*", "", headline)
        headline = re.sub(r"^Published on\s+\w+ \d{1,2},? \d{4}\s*", "", headline)
        headline = re.split(r"\s+News\s+\d{1,2}\.\d{1,2}\.20\d{2}\b", headline, maxsplit=1)[0]
        headline = re.sub(r"\s+20\d\d/\d\d/\d\d\s*$", "", headline)
        published = link["date"] or date_in(raw)
        if mode == "shorts":
            content_start = raw.split(" The Waymo Team")[0]
            category = classify(content_start)
            if category:
                headline = "Waymo · " + category.lower()
                item = operator_event(url, headline, published, content_start)
            else:
                item = None
        else:
            if len(headline) < 12:
                continue
            item = operator_event(url, headline[:200], published)
        if item and (item["id"] not in items or len(item["title"]) > len(items[item["id"]]["title"])):
            items[item["id"]] = item

    if matched_links < 3:
        raise ValueError("Page no longer exposes the expected article links")
    return {"items": list(items.values())}


def rss_observation(content, base):
    feed = ET.fromstring(content)
    nodes = feed.findall("./channel/item")
    if len(nodes) < 3:
        raise ValueError("Expected a populated RSS channel")
    events = []
    for node in nodes[:75]:
        url = node.findtext("link", "")
        if urlsplit(url).scheme != "https" or urlsplit(url).hostname != urlsplit(base).hostname:
            continue
        item = operator_event(url, node.findtext("title"), date_in(node.findtext("pubDate")))
        if item:
            events.append(item)
    return {"items": events}


def zoox_observation(content, base):
    script = re.search(r'<script[^>]+id="__NEXT_DATA__"[^>]*>(.*?)</script>', content, re.S)
    if script is None:
        raise ValueError("Zoox journal data missing")
    props = json.loads(script.group(1))["props"]["pageProps"]["content"]
    articles = []
    def walk(value):
        if isinstance(value, dict):
            if value.get("__typename") == "JournalArticleRecord" and value.get("slug"):
                articles.append(value)
            for item in value.values():
                walk(item)
        elif isinstance(value, list):
            for item in value:
                walk(item)
    walk(props)
    if len(articles) < 3:
        raise ValueError("Zoox journal did not include enough articles")
    items = {}
    for article in articles:
        title = article.get("articleTitle")
        description = article.get("articleDescription")
        if not title:
            continue
        item = operator_event(
            urljoin(base, "/journal/" + article["slug"]), title, date_in(article.get("articleDate")),
            clean(title) + " " + clean(description) + " Zoox robotaxi",
        )
        if item:
            items[item["id"]] = item
    return {"items": list(items.values())}


def boundary_observation(content):
    result = json.loads(content)
    if result.get("truncated"):
        raise ValueError("Boundary index is incomplete")
    paths = {}
    for item in result["tree"]:
        path = item["path"]
        if item["type"] == "blob" and re.fullmatch(r"areas/[\w-]+/[\w-]+/boundary\.geojson", path):
            paths[path] = item["sha"]
    if len(paths) < 5:
        raise ValueError("Boundary index contained unexpectedly few maps")
    return {"snapshot": dict(sorted(paths.items()))}


def observe(key, source):
    _, url, mode, pattern = source
    try:
        content = fetch(url)
        if mode == "rss":
            return rss_observation(content, url)
        if mode == "zoox":
            return zoox_observation(content, url)
        if mode == "boundaries":
            return boundary_observation(content)
        return links_observation(content, url, mode, pattern)
    except (OSError, ValueError, KeyError, TypeError, ET.ParseError) as error:
        print(f"{key}: {type(error).__name__}: {error}")
        return {"error": True}


def delta_events(key, old, new, now):
    if key == "boundaries":
        for path, digest in new.items():
            previous = old.get(path)
            if previous == digest:
                continue
            _, operator, name, _ = path.split("/")
            label = {"tesla": "Tesla", "waymo": "Waymo", "zoox": "Zoox"}.get(operator, operator.title())
            city = name.removesuffix("-" + operator).replace("_", " ").replace("-", " ").title()
            yield {
                "id": f"{path}:{digest}",
                "title": f"{label} · {city} boundary " + ("file changed" if previous else "file added"),
                "category": "Boundary archive",
                "url": f"{BOUNDARIES}/commits/main/{path}",
                "observed": now,
                "source": key,
            }
    elif key == "waymo-cities":
        for market, name in new.items():
            if market not in old:
                yield {
                    "id": f"{key}:{market}:{now[:10]}",
                    "title": f"Waymo lists {name} as serving riders",
                    "category": "Operator directory",
                    "url": SOURCES[key][1],
                    "observed": now,
                    "source": key,
                }


def refresh(state, observations, now):
    existing = {event["id"] for event in state["events"]}
    cutoff = (datetime.fromisoformat(now) - timedelta(days=65)).date().isoformat()
    state["checked"] = now
    for key, result in observations.items():
        health = state["sources"].get(key, {})
        label, url, mode, _ = SOURCES[key]
        metadata = {"label": label, "url": BOUNDARIES if mode == "boundaries" else url}
        if result.get("error"):
            state["sources"][key] = {**health, **metadata, "state": "unavailable"}
            continue
        first = not health.get("success")
        state["sources"][key] = {**metadata, "state": "ok", "success": now}
        if "snapshot" in result:
            new = result["snapshot"]
            state["snapshots"][key + "-current"] = new
            old = state["snapshots"].get(key)
            if old:
                # A temporary or incomplete removal is not a service change.
                state["events"].extend(event for event in delta_events(key, old, new, now) if event["id"] not in existing)
                new = {**old, **new}
            state["snapshots"][key] = new
            continue

        additions = []
        for event in result["items"]:
            if event["id"] in existing:
                continue
            if event.get("published") and not cutoff <= event["published"] <= now[:10]:
                continue
            if first and not event["published"] and len(additions) >= 4:
                continue
            additions.append({**event, "observed": now, "source": key})
            existing.add(event["id"])
        state["events"].extend(additions)
    state["events"] = sorted(
        state["events"],
        key=lambda item: (item.get("published") or item["observed"][:10], item["observed"], item["id"]),
        reverse=True,
    )[:180]
    return state


def main():
    state = json.loads(STATE.read_text(encoding="utf-8"))
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    with ThreadPoolExecutor(max_workers=8) as pool:
        calls = {key: pool.submit(observe, key, src) for key, src in SOURCES.items()}
        observations = {key: task.result() for key, task in calls.items()}
    snapshot = refresh(state, observations, now)
    temporary = STATE.with_suffix(".tmp")
    temporary.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    temporary.replace(STATE)
    ok = [key for key, value in observations.items() if not value.get("error")]
    print(f"{len(ok)}/{len(SOURCES)} sources checked successfully; {len(snapshot['events'])} change-log entries.")


if __name__ == "__main__":
    main()
