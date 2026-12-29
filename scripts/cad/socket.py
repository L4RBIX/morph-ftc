"""Pack ENEL intake occurrence Socket M4x20 from read.py's local coordinates."""
from pathlib import Path
import json
import numpy as np

root = Path(__file__).resolve().parents[2]
work = root / 'cad/work/enel-32717'
parts = json.loads((work / 'parts.json').read_text())['parts']
part = next(p for p in parts if p['path'][-1].strip() == 'Socket M4x20')
data = np.load(work / f"parts/{int(part['key'])}.npz")
v = data['v']
assert np.allclose(v.min(0), [-3.5,-3.49,-20], atol=.02)
assert np.allclose(v.max(0), [3.5,3.49,4], atol=.02)
packed = dict(position=np.rint(v.flatten()*1000).astype(int).tolist(),
              normal=np.rint(data['n'].flatten()*127).astype(int).tolist(),
              index=data['f'].flatten().astype(int).tolist())
(root / 'src/three/socket.json').write_text(json.dumps(packed,separators=(',',':'))+'\n')
