#!/usr/bin/env python3
"""Scraper: zet de voorraad van www.geroauto.nl over naar data/voorraad.json.

Gebruik:
    python3 scripts/scrape_voorraad.py            # volledige run (listing + details + foto's)
    python3 scripts/scrape_voorraad.py --no-fotos # alleen data, geen foto-downloads

De oude site draait op de AutoData/Wheelerdelta occasionmodule. Elke auto heeft
een detailpagina met een spec-lijst (ul#specificationsTable), optiegroepen
(#detailsAccessoires) en een fotolijst (#thumbs).
"""
import html
import json
import pathlib
import re
import sys
import time
import urllib.request

BASE = "https://www.geroauto.nl"
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36")
ROOT = pathlib.Path(__file__).resolve().parent.parent
FOTO_DIR = ROOT / "assets" / "img" / "voorraad"
DATA_FILE = ROOT / "data" / "voorraad.json"


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": BASE + "/voorraadlijst/"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", errors="replace")


def fetch_bytes(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": BASE + "/voorraadlijst/"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def clean(s: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def parse_listing(page):
    cars = []
    for m in re.finditer(r'<div id="(\d+)" class="resultaat gallery3">(.*?)<div class="resultaat-bottom">',
                         page, re.S):
        car_id, blok = m.group(1), m.group(2)
        url = re.search(r'href="(/occasion/[^"]+)"', blok)
        titel = re.search(r'<div class="car-header">\s*<a[^>]*>([^<]+)</a>', blok)
        prijs = re.search(r"flPrijsVerkoop = parseInt\('(\d+)'\)", blok)
        cars.append({
            "id": car_id,
            "detail_url": BASE + url.group(1) if url else None,
            "titel": clean(titel.group(1)) if titel else None,
            "prijs": int(prijs.group(1)) if prijs else None,
        })
    return cars


def parse_detail(page):
    d = {}
    spec_m = re.search(r'<ul id="specificationsTable">(.*?)</ul>', page, re.S)
    specs = {}
    if spec_m:
        items = re.findall(r'<li class="label([^"]*)"[^>]*>(.*?)</li>\s*<li class="waarde([^"]*)"[^>]*>(.*?)</li>',
                           spec_m.group(1), re.S)
        for lab_cls, lab, _w_cls, waarde in items:
            if "mobiel" in lab_cls:
                continue  # mobiel-items zijn duplicaten van desktop-items
            key = clean(re.sub(r"<[^>]+>", "", lab)).rstrip(":")
            val = clean(re.sub(r"<[^>]+>", " ", waarde))
            if key and val:
                specs[key] = val
    d["specs"] = specs

    opties = {}
    acc_m = re.search(r'<div class="specificaties" id="detailsAccessoires">(.*?)(<DIV id="thumbs"|<div id="detailsOpmerkingen")',
                      page, re.S)
    if acc_m:
        for grp in re.finditer(r'<strong>([^<]+)</strong>\s*<ul>(.*?)</ul>', acc_m.group(1), re.S):
            naam = clean(grp.group(1)).rstrip(":")
            items = [clean(re.sub(r"<[^>]+>", " ", li)) for li in re.findall(r"<li>(.*?)</li>", grp.group(2), re.S)]
            items = [i for i in items if i]
            if items:
                opties[naam] = items
    d["opties"] = opties

    opm_m = re.search(r'id="detailsOpmerkingen".*?<div class="titel2">[^<]*</div>(.*?)</div>', page, re.S)
    if opm_m:
        txt = clean(re.sub(r"<[^>]+>", " ", opm_m.group(1)))
        d["opmerkingen"] = txt or None
    else:
        d["opmerkingen"] = None

    fotos = re.findall(r'<a href="(/static-storage\d*/autodata/images/occasions-module/[^"?]+)[^"]*" class="website_fancybox"',
                       page)
    d["foto_paths"] = fotos
    return d


def norm_int(s):
    if not s:
        return None
    digits = re.sub(r"[^\d]", "", s)
    return int(digits) if digits else None


def build_record(basis, det):
    sp = det["specs"]
    merk = sp.get("Merk", "")
    model = sp.get("Model", "")
    slug = re.sub(r"[^a-z0-9]+", "-", f"{merk}-{model}-{basis['id']}".lower()).strip("-")
    return {
        "id": basis["id"],
        "slug": slug,
        "titel": basis["titel"],
        "merk": merk,
        "model": model,
        "uitvoering": sp.get("Uitvoering", ""),
        "prijs": basis["prijs"],
        "bouwjaar": norm_int(sp.get("Bouwjaar") or sp.get("Datum deel 1", "")[-4:] if sp.get("Datum deel 1") else sp.get("Bouwjaar")),
        "km_stand": norm_int(sp.get("Km. stand")),
        "brandstof": sp.get("Brandstof", ""),
        "transmissie": sp.get("Transmissie", ""),
        "kenteken": sp.get("Kenteken", ""),
        "inrichting": sp.get("Inrichting", ""),
        "kleur": sp.get("Kleur", ""),
        "apk_tot": sp.get("APK", "") or sp.get("Vervaldatum APK", ""),
        "vermogen": sp.get("Vermogen motor", "") or sp.get("Vermogen", ""),
        "specs": sp,
        "opties": det["opties"],
        "opmerkingen": det["opmerkingen"],
        "aantal_fotos": len(det["foto_paths"]),
        "fotos": [f"assets/img/voorraad/{basis['id']}_{i + 1}.jpg" for i in range(len(det["foto_paths"]))],
        "bron_url": basis["detail_url"],
    }


def main() -> None:
    download_fotos = "--no-fotos" not in sys.argv
    print("Listing ophalen...")
    listing = fetch(BASE + "/voorraadlijst/")
    cars = parse_listing(listing)
    print(f"{len(cars)} auto's gevonden in de listing")

    FOTO_DIR.mkdir(parents=True, exist_ok=True)
    records = []
    for i, basis in enumerate(cars, 1):
        print(f"[{i}/{len(cars)}] {basis['titel']}")
        det = parse_detail(fetch(basis["detail_url"]))
        rec = build_record(basis, det)
        # Bouwjaar staat niet altijd in de spec-lijst; val terug op de listing-tekst.
        if not rec["bouwjaar"]:
            jaar = re.search(r"Bouwjaar</li><li>(\d{4})", listing[listing.find(f'id="{basis["id"]}"'):][:4000])
            rec["bouwjaar"] = int(jaar.group(1)) if jaar else None
        records.append(rec)

        if download_fotos:
            for n, path in enumerate(det["foto_paths"], 1):
                dest = FOTO_DIR / f"{basis['id']}_{n}.jpg"
                if dest.exists() and dest.stat().st_size > 1000:
                    continue
                try:
                    dest.write_bytes(fetch_bytes(f"{BASE}/800x600!{path}"))
                except Exception as e:  # noqa: BLE001 - één kapotte foto mag de run niet stoppen
                    print(f"  foto {n} mislukt: {e}")
                time.sleep(0.1)
        time.sleep(0.2)

    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    DATA_FILE.write_text(json.dumps({
        "bijgewerkt": time.strftime("%Y-%m-%d"),
        "bron": BASE + "/voorraadlijst/",
        "aantal": len(records),
        "autos": records,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Klaar: {len(records)} auto's naar {DATA_FILE}")


if __name__ == "__main__":
    main()
