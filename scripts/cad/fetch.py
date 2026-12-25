"""Downloads original CAD that its authors publish as plain files.

    python3 -I scripts/cad/fetch.py [slug ...]      (no slug = everything in cad/sources.json)

Files come down in 1 MB ranges on a few connections, so a lossy line can resume instead of starting again.
Onshape documents are not fetched here: Onshape's terms rule out scripted access, so those are exported by hand
in the web viewer (see docs/ASSET_PIPELINE.md).
"""
import concurrent.futures as cf, hashlib, json, pathlib, sys, threading, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
CHUNK, WORKERS = 1 << 20, 12
AGENT = {"User-Agent": "morph-cad-fetch/1"}


def ask(url, headers=None, timeout=45):
    return urllib.request.urlopen(urllib.request.Request(url, headers={**AGENT, **(headers or {})}), timeout=timeout)


def fetch(url, dest):
    part = dest.with_suffix(dest.suffix + ".part")
    state = dest.with_suffix(dest.suffix + ".json")
    with ask(url, {"Range": "bytes=0-0"}) as r:
        ranged = r.status == 206
        size = int(r.headers["Content-Range"].split("/")[1]) if ranged else int(r.headers.get("Content-Length") or 0)
        final = r.geturl()
    if not ranged:
        with ask(url, timeout=600) as r, open(part, "wb") as f:
            while b := r.read(1 << 16):
                f.write(b)
        part.rename(dest)
        return
    done = set(json.loads(state.read_text())) if state.exists() and part.exists() else set()
    if not part.exists():
        with open(part, "wb") as f:
            f.truncate(size)
    lock = threading.Lock()

    def one(i):
        lo, hi = i * CHUNK, min(size, (i + 1) * CHUNK) - 1
        for attempt in range(60):
            try:
                with ask(url if attempt else final, {"Range": f"bytes={lo}-{hi}"}) as r:
                    data = r.read()
                if len(data) == hi - lo + 1:
                    with lock, open(part, "r+b") as f:
                        f.seek(lo)
                        f.write(data)
                        done.add(i)
                        state.write_text(json.dumps(sorted(done)))
                    return
            except OSError:
                time.sleep(min(20, 1 + attempt))
        raise SystemExit(f"gave up on part {i} of {dest.name}")

    todo = [i for i in range((size + CHUNK - 1) // CHUNK) if i not in done]
    with cf.ThreadPoolExecutor(WORKERS) as pool:
        list(pool.map(one, todo))
    part.rename(dest)
    state.unlink()


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while b := f.read(1 << 20):
            h.update(b)
    return h.hexdigest()


for item in json.loads((ROOT / "cad/sources.json").read_text()):
    if len(sys.argv) > 1 and item["slug"] not in sys.argv[1:]:
        continue
    folder = ROOT / "cad/originals" / item["slug"]
    folder.mkdir(parents=True, exist_ok=True)
    for f in item["files"]:
        dest = folder / f["name"]
        if not dest.exists():
            if not f.get("url"):
                how = f"unpack it from {f['from']}" if "from" in f else f"export or copy it by hand from {item['page'] or 'the team drive'}"
                print("missing:", item["slug"], f["name"], how, flush=True)
                continue
            fetch(f["url"], dest)
        got = sha(dest)
        verdict = "new" if not f.get("sha256") else "ok" if got == f["sha256"] else "HASH DIFFERS"
        print(item["slug"], f["name"], dest.stat().st_size, got, verdict, flush=True)
