"""Visible waterfront structures and airport service roads. No navigation edges."""
import argparse
import json
from math import atan2, hypot
from pathlib import Path

import osmium
from shapely.geometry import LineString, Polygon, box

from build_airport_bus import DIGEST, ROOT, projection, sha

TARGET = ROOT / 'window-edges.json'
# The west headland, with separate deck, club and parking pier footprints.
PIERS = {1444260598, 1443753442, 583453339, 152073864, 152073851, 152073809}
# Blocks beyond the existing airport annex and passenger clearance building.
# Omit roof outlines that duplicate their buildings and sites under construction.
AIR = {728275520, 1204348927, 1067919724, 1068379832, 555353829, 181594810,
       1527214579, 971354887, 971354888, 971354889, 28069491, 591620470,
       555092073, 555092075, 555092081, 555092088, 555092092, 555092095,
       555092097, 555092100, 555092102, 588447111, 588864525, 637116493,
       637116494, 1194188488, 1110474974, 1110474977}


def survey(pbf):
    if sha(pbf) != DIGEST:
        raise ValueError('Expected archived 2026-12-25 Hong Kong extract')
    transform, stage = projection()
    coast, blocks, streets = {}, [], []
    gate = box(-2680, 9430, -2180, 9700)
    apron = box(-2740, 10108, -2260, 10549)

    class Survey(osmium.SimpleHandler):
        def way(self, w):
            road = w.tags.get('highway')
            if w.id not in PIERS | AIR:
                if road not in ('service', 'unclassified', 'tertiary') or any(
                        tag in w.tags for tag in ('bridge', 'tunnel', 'layer')):
                    return
                start = w.nodes[0].location
                if not start.valid() or not (113.90 < start.lon < 113.98 and 22.29 < start.lat < 22.34):
                    return
            pts = [stage(*transform.transform(n.lon, n.lat)) for n in w.nodes if n.location.valid()]
            if w.id in PIERS:
                coast[w.id] = pts
            elif w.id in AIR:
                rect = Polygon(pts).minimum_rotated_rectangle.normalize()
                a, b, c = list(rect.exterior.coords)[:3]
                x, z = rect.centroid.coords[0]
                blocks.append([w.id, round(x, 2), round(z, 2), round(hypot(b[0]-a[0], b[1]-a[1]), 2),
                               round(hypot(c[0]-b[0], c[1]-b[1]), 2),
                               round(atan2(a[1]-b[1], b[0]-a[0]), 5),
                               int(w.tags.get('building:levels', '0'))])
            elif len(pts) > 1:
                line = LineString(pts)
                if line.length > 18 and (gate.contains(line) or apron.contains(line)):
                    streets.append([w.id, [[x, z] for x, z in line.simplify(.65).coords]])

    Survey().apply_file(str(pbf), locations=True)
    assert set(coast) == PIERS and {b[0] for b in blocks} == AIR
    return {
        'source': {'osmSha256': DIGEST, 'attribution': '© OpenStreetMap contributors, ODbL.'},
        'units': 'Game XZ (airport-bus projection). No heights or routable nodes.',
        'fields': ['way', 'x', 'z', 'width', 'depth', 'yaw', 'levelsOrZero'],
        'waterfront': dict(sorted(coast.items())), 'blocks': sorted(blocks), 'streets': sorted(streets),
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('pbf', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = survey(args.pbf)
    output = json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n'
    if args.check:
        assert TARGET.read_text(encoding='utf-8') == output, f'Stale {TARGET}'
    else:
        TARGET.write_text(output, encoding='utf-8')
    print(len(data['waterfront']), 'waterfront forms,', len(data['blocks']), 'blocks,', len(data['streets']), 'roads')
