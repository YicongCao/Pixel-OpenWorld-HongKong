"""Archive the street-side contours visible from the R8 upper deck."""
import argparse
import json
from pathlib import Path

import osmium
from shapely.geometry import LineString, box

from build_airport_bus import DIGEST, ROOT, projection, sha

TARGET = ROOT / 'resort-verges.json'
GROUPS = {
    'publicBuildings': [164315193, 164315202, 164315203, 164315210, 164315211,
                        164315212, 164315214, 164315215, 164315217, 164315263],
    'carParks': [157475259, 157475272, 157475290],
    'gardens': [965392799, 965392800, 1076789515, 1076789520],
    'trees': [157475260, 162813504, 182957753, 197290823, 258430317,
              258430318, 741045470, 1076789518, 1424075639, 1424075640],
    'streets': [31890249, 100781812, 197290021, 467478824, 1311245989,
                715034756, 160663211, 1311245990, 1311245992, 1311245993],
}


def extract(pbf):
    assert sha(pbf) == DIGEST
    transform, stage = projection()
    selected = {code for group in GROUPS.values() for code in group}
    window = box(-2090, 5260, -1620, 6010)
    ways = {}

    class Extractor(osmium.SimpleHandler):
        def way(self, w):
            if w.id not in selected:
                return
            pts = [stage(*transform.transform(n.lon, n.lat)) for n in w.nodes]
            geom = LineString(pts)
            assert geom.intersects(window)
            ways[w.id] = dict(id=w.id, name=w.tags.get('name:zh', ''),
                              xz=[[round(x, 2), round(z, 2)]
                                  for x, z in geom.simplify(.24).coords])

    Extractor().apply_file(str(pbf), locations=True)
    assert selected == ways.keys()
    return {'source': {'osmSha256': DIGEST,
                       'attribution': '© OpenStreetMap contributors, ODbL.'},
            'units': 'Projected game X/Z only, no HKPD heights.',
            **{kind: [ways[k] for k in ids] for kind, ids in GROUPS.items()}}


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('pbf', type=Path)
    ap.add_argument('--check', action='store_true')
    args = ap.parse_args()
    data = extract(args.pbf)
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    if args.check:
        assert TARGET.read_text() == text
    else:
        TARGET.write_text(text)
    print(', '.join(f'{len(ids)} {kind}' for kind, ids in GROUPS.items()))
