"""Separates compound parts into their loose pieces, so each piece can be given to its own mechanism.

    cad/venv/bin/python -I scripts/cad/split.py <slug> [show]

cad/robots/<slug>.json lists the compounds under "split" (occurrence numbers). Pieces keep the exact geometry and placement
of the compound; only the grouping changes. Running it twice is safe.
"""
import json, pathlib, sys

import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

ROOT = pathlib.Path(__file__).resolve().parents[2]
slug = sys.argv[1]
work = ROOT / "cad/work" / slug
spec = json.loads((ROOT / "cad/robots" / f"{slug}.json").read_text())
data = json.loads((work / "parts.json").read_text())


def pieces(d):
    _, inv = np.unique(np.round(d["v"], 2), axis=0, return_inverse=True)
    g = inv.ravel()[d["f"]]
    n = int(inv.max()) + 1
    link = coo_matrix((np.ones(2 * len(g)), (np.r_[g[:, 0], g[:, 1]], np.r_[g[:, 1], g[:, 2]])), shape=(n, n))
    label = connected_components(link, False)[1][g[:, 0]]
    for u in np.unique(label):
        f = d["f"][label == u]
        keep, new = np.unique(f, return_inverse=True)
        yield {"v": d["v"][keep], "n": d["n"][keep], "f": new.reshape(-1, 3).astype(np.int32), "c": d["c"][label == u]}


def cut(d, m, rule):
    """Fused plates: triangles go to one side of a plane or the other, by where their middle sits in the CAD."""
    mid = (d["v"][d["f"]].mean(1) @ m[:3, :3].T + m[:3, 3])[:, "xyz".index(rule["axis"])]
    side = np.searchsorted(rule["at"], mid)
    for u in np.unique(side):
        f = d["f"][side == u]
        keep, new = np.unique(f, return_inverse=True)
        yield {"v": d["v"][keep], "n": d["n"][keep], "f": new.reshape(-1, 3).astype(np.int32), "c": d["c"][side == u]}


out, lost = [], set(spec.get("split", []))
for i, p in enumerate(data["parts"]):
    p.setdefault("occ", i)
    if p["occ"] not in spec.get("split", []):
        out.append(p)
        continue
    lost.discard(p["occ"])
    if "whole" in p:  # already split once: go back to the whole part first
        if any("whole" in q and q["occ"] == p["occ"] for q in out):
            continue
        p = {**p, "key": p["whole"]}
    m = np.array(p["m"])
    found = list(pieces(np.load(work / f"parts/{p['key']}.npz")))
    found.sort(key=lambda x: -len(x["f"]))
    for rule in spec.get("cuts", []):
        if rule["occ"] == p["occ"]:
            sides = list(cut(found[rule["piece"]], m, rule))
            if "then" in rule:  # one side is cut once more, along another axis
                k = rule["then"]["side"]
                sides[k:k + 1] = cut(sides[k], m, rule["then"])
            found[rule["piece"]] = sides
    found = [(f"{k}{'abcdefgh'[j]}" if isinstance(x, list) else str(k), y) for k, x in enumerate(found) for j, y in enumerate(x if isinstance(x, list) else [x])]
    for k, x in found:
        key = f"{p['key']}.{k}"
        np.savez(work / f"parts/{key}.npz", **x)
        q = x["v"] @ m[:3, :3].T + m[:3, 3]
        out.append({**p, "whole": p["key"], "key": key, "piece": k, "lo": q.min(0).round(3).tolist(), "hi": q.max(0).round(3).tolist(), "tris": len(x["f"])})
if lost:
    sys.exit(f"occurrences {sorted(lost)} are in the spec but not in parts.json")
data["parts"] = out
(work / "parts.json").write_text(json.dumps(data, ensure_ascii=False))
print(slug, len(out), "parts after splitting", spec.get("split", []))
if "show" in sys.argv:
    for p in out:
        if "piece" in p:
            print(p["occ"], p["piece"], p["tris"], [round(x) for x in p["lo"]], [round(x) for x in p["hi"]])
