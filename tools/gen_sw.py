"""Regenerate sw.js: cache name + precache list of every shipped file.

    python3 tools/gen_sw.py cg-v12
"""
import os
import sys

CACHE = sys.argv[1]
shell = ["./", "index.html", "manifest.webmanifest", "icon.svg"]
for d in ("css", "js", "assets"):
    for root, _, files in os.walk(d):
        for f in sorted(files):
            shell.append(os.path.join(root, f).replace(os.sep, "/"))
listing = ",\n ".join(repr(x) for x in shell)
sw = f"""const C='{CACHE}';
const SHELL=[
 {listing}];
self.addEventListener('install',e=>{{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)))}});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const isAsset=u=>u.origin==location.origin&&u.pathname.includes('/assets/');
self.addEventListener('fetch',e=>{{if(e.request.method!='GET')return;const u=new URL(e.request.url);
 if(isAsset(u)){{e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{{if(r.ok){{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}}return r}})));return}}
 if(u.origin!=location.origin)return;
 e.respondWith(fetch(e.request,{{cache:'no-store'}}).then(r=>{{if(r.ok){{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}}return r}}).catch(()=>caches.match(e.request)))}});
"""
open("sw.js", "w").write(sw)
print(len(shell), "files precached as", CACHE)
