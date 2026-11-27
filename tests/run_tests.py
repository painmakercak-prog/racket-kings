"""Cowboy Grinder test harness (not shipped to players; Pages just ignores it).

Needs Python 3 and Playwright:  pip install playwright && playwright install chromium
Run from the repo root:          python3 tests/run_tests.py [--shots]

Checks: every cached/referenced file exists, the game boots and plays at three
iPhone sizes with no page scroll and no console errors, and old saves still load
and re-save under the same localStorage key.
"""
import functools
import http.server
import json
import os
import re
import shutil
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
SHOTS = "--shots" in sys.argv
VIEWPORTS = [(390, 844), (375, 667), (430, 932), (390, 664)]  # last = iPhone 14 in Safari with toolbars
FIXTURES = ["save_v3_midgame.json", "save_v3_pre_v6.json"]
RESULTS = []


def check(name, ok, detail=""):
    RESULTS.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  ({detail})" if detail and not ok else ""))


def static_checks():
    sw = open(os.path.join(ROOT, "sw.js")).read()
    cache = re.search(r"const C='([^']+)'", sw).group(1)
    listed = re.findall(r"^ '([^']+)'", sw, re.M)
    missing = [p for p in listed if p != "./" and not os.path.exists(os.path.join(ROOT, p))]
    check("sw.js precache files all exist", not missing, str(missing[:5]))
    on_disk = []
    for d in ("css", "js", "assets"):
        for r, _, fs in os.walk(os.path.join(ROOT, d)):
            on_disk += [os.path.relpath(os.path.join(r, f), ROOT).replace(os.sep, "/") for f in fs]
    unlisted = sorted(set(on_disk) - set(listed))
    check("every shipped file is in the precache list", not unlisted, str(unlisted[:5]))
    assets = open(os.path.join(ROOT, "js", "assets.js")).read()
    paths = re.findall(r'"(assets/[^"]+)"', assets)
    bad = [p for p in paths if not os.path.exists(os.path.join(ROOT, p))]
    check("IMG/SND paths all exist", paths and not bad, str(bad[:5]))
    game = "".join(open(os.path.join(ROOT, "js", f)).read() for f in os.listdir(os.path.join(ROOT, "js")))
    ver = re.search(r"VER='([^']+)'", game).group(1)
    check("VER matches service-worker cache name", cache == "cg-" + ver, f"{cache} vs {ver}")


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html"


def browser(pw):
    chrome = "/usr/bin/google-chrome"
    kw = {"executable_path": chrome} if os.path.exists(chrome) else {}
    return pw.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"], **kw)


class Session:
    def __init__(self, b, url, vp, save=None, tag=""):
        self.vp, self.tag, self.errors, self.failed = vp, tag, [], []
        self.ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, device_scale_factor=2, is_mobile=True, has_touch=True)
        self.ctx.route("**/*hf.space/**", lambda r: r.abort())
        if save is not None:
            self.ctx.add_init_script("if(!sessionStorage.getItem('seeded')){localStorage.setItem('racketkings', %s);sessionStorage.setItem('seeded','1')}" % json.dumps(json.dumps(save)))
        self.p = self.ctx.new_page()
        self.p.on("console", lambda m: self.errors.append(m.text) if m.type == "error" and "hf.space" not in m.text and "ERR_FAILED" not in m.text else None)
        self.p.on("pageerror", lambda e: self.errors.append(str(e)))
        self.p.on("requestfailed", lambda r: self.failed.append(r.url) if "hf.space" not in r.url else None)
        self.p.goto(url)
        self.p.wait_for_selector("#ridebtn")
        self.p.wait_for_timeout(600)

    def shot(self, name):
        if SHOTS:
            self.p.screenshot(path=os.path.join(OUT, f"{self.vp[0]}x{self.vp[1]}_{self.tag}{name}.png"))

    def ev(self, js):
        return self.p.evaluate(js)

    def clear(self):
        self.ev("MQ.length=0;if(window._it&&/Saddlebag Cracked/.test($('mbody').innerHTML))sell(true);closeM()")
        self.p.wait_for_timeout(250)

    def tab(self, t):
        self.clear()
        self.p.click(f'nav button[data-t="{t}"]')
        self.p.wait_for_timeout(300)

    def no_scroll(self):
        return self.ev("document.documentElement.scrollHeight<=innerHeight+1&&document.body.scrollHeight<=innerHeight+1")

    def close(self):
        self.ctx.close()


def smoke(b, url, vp):
    n = f"{vp[0]}x{vp[1]}"
    s = Session(b, url, vp, tag="fresh_")
    s.shot("01_title")
    check(f"{n} title card shows, no subtitle", "Mmhmm Honey" not in s.ev("$('mbody').innerText") and s.ev("document.title") == "Cowboy Grinder")
    s.p.click("#ridebtn")
    s.p.wait_for_timeout(700)
    check(f"{n} Daily Envelope opens after Saddle Up", s.ev("/Daily Envelope/.test($('mbody').innerText)"))
    s.shot("02_daily")
    s.p.click('#mbody button[onclick="claimDaily()"]')
    s.p.wait_for_timeout(300)
    s.shot("03_smithy")
    bags = s.ev("S.hammers")
    s.p.click("#fbtn")
    s.p.wait_for_timeout(700)
    check(f"{n} opening a saddlebag shows the compare popup", s.ev("!!document.querySelector('#mbody .cmp')") and s.ev("S.hammers") <= bags)
    s.shot("04_compare")
    s.p.click('#mbody .b2 .btn.g')
    s.p.wait_for_timeout(300)
    check(f"{n} equip fills the slot", s.ev("Object.keys(S.gear).length") >= 1)
    for t in ["battle", "turf", "shop", "guild", "world", "forge"]:
        s.tab(t)
        check(f"{n} tab {t} renders", s.ev("$('panel').innerText.trim().length>20") and s.ev(f"tab=='{t}'"))
        check(f"{n} tab {t} no page scroll", s.no_scroll())
        s.shot(f"05_tab_{t}")
    s.clear()
    s.p.click("#mute")
    s.p.wait_for_timeout(300)
    check(f"{n} settings opens", s.ev("/Settings/.test($('mbody').innerText)"))
    s.shot("06_settings")
    s.p.click("#mbody button:has-text('Music')")
    s.p.wait_for_timeout(200)
    check(f"{n} music toggle persists to cg_audio", s.ev("JSON.parse(localStorage.getItem('cg_audio')).m===0"))
    s.p.click("#mbody button:has-text('Music')")
    s.clear()
    s.tab("battle")
    s.p.wait_for_function("document.querySelector('#arena .fx.trc')", timeout=6000)
    check(f"{n} duel fires tracers", True)
    s.ev("S.hero.lvl=Math.max(S.hero.lvl,2);hud()")
    s.p.wait_for_timeout(100)
    s.p.click("#skills .sk >> nth=0")
    s.p.wait_for_timeout(500)
    check(f"{n} Quick Draw skill fires and goes on cooldown", s.ev("(S.cd.drive||0)>Date.now()"))
    s.shot("07_duel")
    s.p.wait_for_timeout(1500)
    aud = s.ev("typeof AC!=='undefined'&&!!AC")
    check(f"{n} audio context unlocked after a tap", aud)
    check(f"{n} no console errors", not s.errors, "; ".join(s.errors[:3]))
    check(f"{n} no failed requests", not s.failed, "; ".join(s.failed[:3]))
    s.close()


def tour(b, url, vp):
    """Screens the smoke run does not reach: boss entrance, Second Wind, stats, chat, credits, full bag."""
    fx = json.load(open(os.path.join(ROOT, "tests", "fixtures", "save_v3_midgame.json")))
    fx.update(gems=60, auto=False)
    s = Session(b, url, vp, save=fx, tag="tour_")
    s.clear()
    s.tab("battle")
    s.ev("S.stage=10;B=null;startFight();B.e.max*=50;B.e.hp=B.e.max;drawB();drawFoe()")
    s.p.wait_for_timeout(450)
    s.shot("01_boss_wanted")
    s.p.wait_for_timeout(1500)
    s.shot("02_boss_fight")
    s.ev("B.e.atk=1e7;B.php=1;drawB()")
    s.p.wait_for_function("/dropped you/.test($('mbody').innerHTML)", timeout=8000)
    s.p.wait_for_timeout(250)
    s.shot("03_second_wind")
    check(f"{vp[0]}x{vp[1]} Second Wind offered when a boss drops you", True)
    s.ev("rvGo(0)")
    s.clear()
    s.ev("statSheet()")
    s.p.wait_for_timeout(300)
    s.shot("04_stats")
    s.clear()
    s.ev("credits()")
    s.p.wait_for_timeout(300)
    s.shot("05_credits")
    s.clear()
    s.ev("chatOpen('world')")
    s.p.wait_for_timeout(450)
    s.shot("06_chat")
    s.ev("chatClose()")
    s.ev("S.hammers=hmax();hud()")
    s.tab("forge")
    s.shot("07_bag_full")
    s.ev("joinG('Dalton Posse')")
    s.p.wait_for_timeout(300)
    s.shot("08_posse")
    s.ev("flash('Hero Lv 6! Unlocked Lasso!')")
    s.p.wait_for_timeout(200)
    s.shot("09_levelup")
    s.tab("turf")
    s.shot("11_claims_midgame")
    s.ev("rerollPick()")
    s.p.wait_for_timeout(300)
    s.shot("10_reroll_pick")
    check(f"{vp[0]}x{vp[1]} tour: no console errors", not s.errors, "; ".join(s.errors[:3]))
    s.close()


def offline_and_soak(b, url):
    """Register the service worker, go offline, reload: the game must still boot with art.
    Then let auto mode run for a minute and require zero errors."""
    fx = json.load(open(os.path.join(ROOT, "tests", "fixtures", "save_v3_midgame.json")))
    fx.update(auto=True)
    s = Session(b, url, (390, 844), save=fx, tag="sw_")
    s.ev("navigator.serviceWorker.register('sw.js')")
    s.p.wait_for_function("navigator.serviceWorker.controller||navigator.serviceWorker.ready.then(()=>1)", timeout=20000)
    s.p.wait_for_timeout(6000)
    cached = s.ev("caches.open('cg-' + VER).then(c=>c.keys()).then(k=>k.length)")
    check("service worker precached the files", cached > 150, str(cached))
    s.ctx.set_offline(True)
    s.p.reload()
    s.p.wait_for_selector("#ridebtn", timeout=15000)
    s.p.wait_for_timeout(1500)
    art_ok = s.ev("[...document.querySelectorAll('img')].filter(i=>i.src&&i.src.startsWith('http')).every(i=>i.complete&&i.naturalWidth>0)")
    check("offline reload boots with all art", art_ok and s.ev("getComputedStyle($('arena')).backgroundImage.includes('bg')"))
    s.ctx.set_offline(False)
    s.clear()
    s.ev("S.auto=true;save();render()")
    s.p.wait_for_timeout(60000)
    check("60s auto-play soak: no errors", not s.errors, "; ".join(s.errors[:3]))
    check("60s auto-play soak: still fighting", s.ev("!!B&&S.stage>=1"))
    s.close()


def save_compat(b, url, fx_name):
    fx = json.load(open(os.path.join(ROOT, "tests", "fixtures", fx_name)))
    s = Session(b, url, (390, 844), save=fx, tag="save_")
    S = s.ev("JSON.parse(JSON.stringify(S))")
    same = ["stage", "best", "forgeLvl", "hero", "server", "v"]
    diff = [k for k in same if S.get(k) != fx.get(k)]
    check(f"{fx_name}: core fields load unchanged", not diff, str(diff))
    gear_ok = all({k: v for k, v in S["gear"][sl].items() if k != "sub"} == {k: v for k, v in g.items() if k != "sub"} for sl, g in fx["gear"].items())
    check(f"{fx_name}: equipped gear loads unchanged", gear_ok)
    if any("sub" in g for g in fx["gear"].values()):
        check(f"{fx_name}: substats preserved", all(S["gear"][sl]["sub"] == g["sub"] for sl, g in fx["gear"].items()))
    else:
        check(f"{fx_name}: v6 migration adds substats", all(isinstance(g.get("sub"), dict) for g in S["gear"].values()))
    check(f"{fx_name}: currencies not lost", S["gold"] >= fx["gold"] and S["gems"] >= fx["gems"] and S["hammers"] >= min(fx["hammers"], 45))
    check(f"{fx_name}: no save fields dropped", not (set(fx) - set(S)), str(set(fx) - set(S)))
    s.ev("closeM();save()")
    raw = s.ev("localStorage.getItem('racketkings')")
    re_parsed = json.loads(raw)
    check(f"{fx_name}: save() writes 'racketkings' and parses", re_parsed.get("v") == 3 and re_parsed.get("v6") == 1)
    s.p.reload()
    s.p.wait_for_selector("#ridebtn")
    check(f"{fx_name}: still loads after reload", s.ev("S.stage") == fx["stage"] and s.ev("S.v") == 3)
    check(f"{fx_name}: no console errors", not s.errors, "; ".join(s.errors[:3]))
    s.close()


def main():
    if SHOTS:
        shutil.rmtree(OUT, ignore_errors=True)
        os.makedirs(OUT)
    static_checks()
    srv, url = serve()
    try:
        with sync_playwright() as pw:
            b = browser(pw)
            for vp in VIEWPORTS:
                smoke(b, url, vp)
                if SHOTS:
                    tour(b, url, vp)
            for fx in FIXTURES:
                save_compat(b, url, fx)
            offline_and_soak(b, url)
            b.close()
    finally:
        srv.shutdown()
    bad = [r for r in RESULTS if not r[1]]
    print(f"\n{len(RESULTS) - len(bad)}/{len(RESULTS)} passed")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
