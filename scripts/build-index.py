#!/usr/bin/env python3
"""
Zero-dependency generator for gonwe.cn static blog:
- Scans post/*.md (skipping unindexed drafts like start.md)
- Generates:
  - posts.json       (structured index for frontend search, prev/next, archives & AI)
  - llms.txt         (llmstxt.org compliant directory for AI agents)
  - llms-full.txt    (complete concatenated Markdown corpus for single-fetch AI ingestion)
  - atom.xml         (fresh Atom feed of latest 25 posts)
- Also updates the static post list and stats block inside index.html (between markers)
"""

import html
import json
import math
import pathlib
import re
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
POST_DIR = ROOT / "post"
SITE_URL = "https://gonwe.cn"
SKIP_SLUGS = {"start"}

FM_RE = re.compile(r"^---\n([\s\S]*?)\n---\n?", re.M)
CODE_FENCE_RE = re.compile(r"```[\s\S]*?```", re.M)
MD_SYNTAX_RE = re.compile(r"[#>*`_~\[\]\(\)!|]")


def parse_post(path: pathlib.Path) -> dict:
    raw = path.read_text(encoding="utf-8", errors="replace").replace("\r\n", "\n")
    slug = path.stem
    fm = {}
    body = raw
    m = FM_RE.match(raw)
    if m:
        body = raw[m.end():].strip()
        cur_key = ""
        for line in m.group(1).splitlines():
            km = re.match(r"^(\w+):\s*(.*)$", line)
            if km:
                cur_key = km.group(1)
                fm[cur_key] = km.group(2).strip().strip('"').strip("'")
            elif cur_key == "categories" and not fm.get("categories"):
                im = re.match(r"^\s*-\s*(.+)$", line)
                if im:
                    fm["categories"] = im.group(1).strip().strip('"').strip("'")

    title = fm.get("title") or slug
    raw_date = (fm.get("date") or "2022-01-01").replace("/", "-")
    date_iso = raw_date[:10]
    # Normalize YYYY-MM-DD
    dm = re.match(r"^(\d{4})-(\d{1,2})-(\d{1,2})", date_iso)
    if dm:
        date_iso = f"{int(dm.group(1)):04d}-{int(dm.group(2)):02d}-{int(dm.group(3)):02d}"
    else:
        date_iso = "2022-01-01"

    category = fm.get("categories") or "随笔"
    # Clean plain-text excerpt from body
    no_code = CODE_FENCE_RE.sub(" ", body)
    lines = []
    for ln in no_code.splitlines():
        s = ln.strip()
        if not s or s.startswith("#") or s.startswith("![") or s.startswith("<"):
            continue
        # Strip markdown links [text](url) -> text
        s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
        s = MD_SYNTAX_RE.sub("", s)
        s = re.sub(r"\s+", " ", s).strip()
        if len(s) >= 8:
            lines.append(s)
        if sum(len(x) for x in lines) >= 140:
            break
    excerpt = " ".join(lines)[:120].rstrip()
    if len(" ".join(lines)) > 120:
        excerpt += "…"

    # Word / CJK char count for reading time estimate (~400 CJK chars or 220 words / min)
    cjk_count = len(re.findall(r"[\u4e00-\u9fff]", body))
    latin_words = len(re.findall(r"[A-Za-z0-9_]+", CODE_FENCE_RE.sub(" ", body)))
    units = cjk_count + latin_words
    reading_min = max(1, math.ceil(units / 380))

    status = (fm.get("status") or "publish").lower()
    is_hidden = status in {"hidden", "draft", "private"} or (fm.get("hidden", "").lower() in {"true", "1", "yes"})

    return {
        "slug": slug,
        "title": title,
        "date": date_iso,
        "short_date": date_iso[2:],
        "year": date_iso[:4],
        "category": category,
        "excerpt": excerpt,
        "chars": units,
        "reading_min": reading_min,
        "url": f"{SITE_URL}/post.html?slug={slug}",
        "markdown_url": f"{SITE_URL}/post/{slug}.md",
        "_hidden": is_hidden,
        "_body": body,
    }


def build_all():
    posts = []
    hidden_count = 0
    for md in POST_DIR.glob("*.md"):
        if md.stem in SKIP_SLUGS:
            continue
        p = parse_post(md)
        if p.get("_hidden"):
            hidden_count += 1
            continue
        posts.append(p)

    # Sort newest first, tie-break by numeric slug descending
    def sort_key(p):
        slug_num = int(p["slug"]) if p["slug"].isdigit() else 0
        return (p["date"], slug_num)

    posts.sort(key=sort_key, reverse=True)

    # Category counts in stable display order (newest-activity first)
    cat_counts = {}
    for p in posts:
        cat_counts[p["category"]] = cat_counts.get(p["category"], 0) + 1

    # 1. Write posts.json
    public_posts = [{k: v for k, v in p.items() if not k.startswith("_")} for p in posts]
    years = sorted({p["year"] for p in posts}, reverse=True)
    meta = {
        "site": "清风自鸣",
        "subtitle": "个人技术备忘与日常折腾记录",
        "url": SITE_URL,
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "total": len(public_posts),
        "years": years,
        "categories": [{"name": k, "count": v} for k, v in cat_counts.items()],
        "posts": public_posts,
    }
    (ROOT / "posts.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # 2. Write llms.txt (following llmstxt.org specification)
    llms_lines = [
        "# 清风自鸣 · gonwe.cn",
        "",
        "> 个人技术备忘录（Linux 桌面、KDE Plasma 6、PipeWire、Tauri/AUR、Android 工具、前端与日常记录）。",
        "",
        "## AI / Machine-Readable Endpoints",
        "",
        f"- [Full Blog Corpus (llms-full.txt)]({SITE_URL}/llms-full.txt): Single-file complete Markdown export of all {len(posts)} posts for one-shot context loading.",
        f"- [Structured Index (posts.json)]({SITE_URL}/posts.json): JSON metadata index (slug, title, date, category, excerpt, reading time, raw Markdown URL).",
        f"- [Atom Feed (atom.xml)]({SITE_URL}/atom.xml): Latest 25 posts in Atom XML format.",
        f"- [Archives]({SITE_URL}/archives/): Chronological archive grouped by year.",
        "",
        "## Posts by Category",
        "",
    ]
    for cat, cnt in cat_counts.items():
        llms_lines.append(f"### {cat} ({cnt})")
        llms_lines.append("")
        for p in posts:
            if p["category"] != cat:
                continue
            desc = f" — {p['excerpt']}" if p["excerpt"] else ""
            llms_lines.append(f"- [{p['title']}]({p['markdown_url']}) ({p['date']}){desc}")
        llms_lines.append("")

    (ROOT / "llms.txt").write_text("\n".join(llms_lines).rstrip() + "\n", encoding="utf-8")

    # 3. Write llms-full.txt (complete blog Markdown corpus)
    full_parts = [
        "# 清风自鸣 · gonwe.cn (Full Markdown Corpus)",
        "",
        f"> Source: {SITE_URL} | Index: {SITE_URL}/llms.txt | Total Posts: {len(posts)}",
        "",
    ]
    for p in posts:
        full_parts.extend([
            "---",
            "",
            f"## {p['title']}",
            f"- URL: {p['url']}",
            f"- Raw Markdown: {p['markdown_url']}",
            f"- Date: {p['date']}",
            f"- Category: {p['category']}",
            "",
            p["_body"],
            "",
        ])
    (ROOT / "llms-full.txt").write_text("\n".join(full_parts).rstrip() + "\n", encoding="utf-8")

    # 4. Write fresh atom.xml (latest 25 posts)
    updated_iso = posts[0]["date"] + "T00:00:00Z" if posts else "2026-12-31T00:00:00Z"
    atom_entries = []
    for p in posts[:25]:
        atom_entries.append(
            f"""  <entry>
    <title>{html.escape(p['title'])}</title>
    <id>{p['url']}</id>
    <link href="{p['url']}"/>
    <updated>{p['date']}T00:00:00Z</updated>
    <category term="{html.escape(p['category'])}"/>
    <summary>{html.escape(p['excerpt'])}</summary>
  </entry>"""
        )
    atom_xml = f"""<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>{SITE_URL}/</id>
  <title>清风自鸣</title>
  <subtitle>个人技术备忘与日常折腾记录</subtitle>
  <updated>{updated_iso}</updated>
  <link rel="alternate" href="{SITE_URL}/"/>
  <link rel="self" href="{SITE_URL}/atom.xml"/>
  <author><name>清风自鸣</name></author>
{chr(10).join(atom_entries)}
</feed>
"""
    (ROOT / "atom.xml").write_text(atom_xml, encoding="utf-8")

    # 5. Update static markers inside index.html if present
    index_path = ROOT / "index.html"
    if index_path.exists():
        idx_html = index_path.read_text(encoding="utf-8")
        # Build understated baseline stats
        year_span = f"{years[-1]}–{years[0]}" if len(years) >= 2 else (years[0] if years else "")
        stats_html = (
            f'<span>{len(posts)} 篇备忘</span>'
            f'<span class="hero-meta-dot">·</span>'
            f'<span>{year_span}</span>'
        )
        # Build category buttons
        cat_btns = [f'<button type="button" class="cat-pill is-active" data-cat="">全部 <span class="pill-n">{len(posts)}</span></button>']
        for cat, cnt in cat_counts.items():
            cat_btns.append(
                f'<button type="button" class="cat-pill" data-cat="{html.escape(cat)}">{html.escape(cat)} <span class="pill-n">{cnt}</span></button>'
            )
        cats_html = "".join(cat_btns)
        # Build year-grouped SSR post list
        groups_html = []
        by_year = {}
        for p in posts:
            by_year.setdefault(p["year"], []).append(p)
        for y in years:
            y_rows = []
            for p in by_year.get(y, []):
                y_rows.append(
                    f'      <a href="/post.html?slug={p["slug"]}" class="post-row" data-cat="{html.escape(p["category"])}" data-q="{html.escape((p["title"] + " " + p["category"] + " " + p["excerpt"]).lower())}">\n'
                    f'        <time class="post-date" datetime="{p["date"]}">{p["date"][5:]}</time>\n'
                    f'        <span class="post-title">{html.escape(p["title"])}</span>\n'
                    f'        <span class="post-meta-right"><span class="post-cat">{html.escape(p["category"])}</span><span class="post-read">{p["reading_min"]}m</span></span>\n'
                    f'      </a>'
                )
            groups_html.append(
                f'    <div class="home-year-group" data-year="{y}">\n'
                f'      <div class="home-year-label">{y}</div>\n'
                f'      <div class="post-list">\n'
                + "\n".join(y_rows) +
                f'\n      </div>\n'
                f'    </div>'
            )
        list_html = "\n".join(groups_html)

        def replace_block(src: str, name: str, content: str) -> str:
            pat = re.compile(rf"(<!-- {name}:START -->)[\s\S]*?(<!-- {name}:END -->)")
            return pat.sub(lambda m: f"{m.group(1)}\n{content}\n    {m.group(2)}", src)

        idx_html = replace_block(idx_html, "STATS", stats_html)
        idx_html = replace_block(idx_html, "CATS", cats_html)
        idx_html = replace_block(idx_html, "POSTS", list_html)
        index_path.write_text(idx_html, encoding="utf-8")

    print(
        f"Built {len(posts)} public posts (hidden={hidden_count}) | "
        f"posts.json={((ROOT / 'posts.json').stat().st_size)//1024}KB | "
        f"llms.txt={((ROOT / 'llms.txt').stat().st_size)//1024}KB | "
        f"llms-full.txt={((ROOT / 'llms-full.txt').stat().st_size)//1024}KB"
    )


if __name__ == "__main__":
    build_all()
