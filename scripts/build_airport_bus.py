"""Project the playable A21 segment. OSM provides alignment, TD provides stops."""
import argparse
import hashlib
import json
from math import cos, radians, sin, hypot
from pathlib import Path

import osmium
from pyproj import Transformer
from shapely.geometry import LineString, Point

ROOT = Path(__file__).resolve().parents[1] / 'data/blocks/tst-canton-demo'
TARGET = ROOT / 'airport-bus.json'
RELATION = 10791708
DIGEST = '18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def projection():
    design = json.loads((ROOT / 'harbour-links.json').read_bytes())['design']
    t = radians(design['cantDegrees'])
    x0, y0 = design['originEN']
    assert design['scale'] == .45
    transform = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True)

    def stage(e, n):
        e, n = e-x0, n-y0
        # The entire section lies north of the local Haiphong blend.
        return [round(.45*(sin(t)*e-cos(t)*n)-5.4, 2), round(-.45*(cos(t)*e+sin(t)*n)+11.09, 2)]

    return transform, stage


def build(pbf):
    ref = ROOT / 'network-index.json'
    atlas = json.loads(ref.read_bytes())
    transform, stage = projection()
    assert sha(pbf) == DIGEST, 'Use the 2026-12-25 extract. Recheck junctions before accepting a new file.'
    path = []

    class Service(osmium.SimpleHandler):
        def relation(self, r):
            if r.id == RELATION:
                assert r.tags['ref'] == 'A21' and r.tags['from:en'] == 'Airport'
                path.extend(m.ref for m in r.members if m.type == 'w')

    Service().apply_file(str(pbf))
    ways, ids = {}, set(path)

    class Ways(osmium.SimpleHandler):
        def way(self, w):
            if w.id in ids:
                ways[w.id] = (dict(w.tags), [stage(*transform.transform(n.lon, n.lat)) for n in w.nodes])

    Ways().apply_file(str(pbf), locations=True)
    trace, spans = [], []
    s = 0.
    for key in path:
        tags, road = ways[key]
        if trace and road[-1] == trace[-1][1:]:
            road.reverse()
        assert not trace or trace[-1][1:] == road[0], f'Gap before OSM way {key}'
        spans.append([key, round(s, 2), tags.get('name:zh', tags.get('name', '')),
                      tags.get('bridge', ''), tags.get('tunnel', '')])
        for x, z in road:
            if trace:
                step = hypot(x-trace[-1][1], z-trace[-1][2])
                if step < .01:
                    continue
                s += step
            trace.append([round(s, 3), x, z])
        if s > 14460:
            break
    line = LineString([q[1:] for q in trace])
    rows, = [r for i, d, op, code, r in atlas['bus'] if (i, d, op, code) == (1673, 2, 'CTB', 'A21')]
    stops = []
    for index, code in enumerate(rows[:8]):
        pole, name, _, en = atlas['aliases'][code//10]
        x, z = stage(*atlas['busPoles'][str(pole)][:2])
        p = Point(x, z)
        distance, error = round(line.project(p), 2), round(line.distance(p), 2)
        assert error < 12 and (not stops or distance > stops[-1]['s'])
        stops.append(dict(seq=index+1, id=str(pole), name=name, en=en, use=code%10,
                          x=x, z=z, s=distance, separation=error))
    assert [int(q['id']) for q in stops] == [929, 13345, 10240, 12353, 10358, 4105, 9071, 7036]
    assert 14350 < stops[-1]['s'] < 14380 and s > 14460
    return {
        'source': {'relation': RELATION, 'osmSha256': DIGEST, 'td': [1673, 2], 'atlasSha256': sha(ref),
                   'attribution': '© OpenStreetMap contributors, ODbL. Transport Department, HKSAR.'},
        'units': 'Game X/Z, no HKPD height. s = projected path length from OSM origin, not route km.',
        'stops': stops,
        'spanFields': ['osmWay', 'start', 'name', 'bridge', 'tunnel'],
        'spans': spans,
        'traceFields': ['s', 'x', 'z'],
        'trace': trace,
    }


if __name__ == '__main__':
    arg = argparse.ArgumentParser()
    arg.add_argument('pbf', type=Path)
    arg.add_argument('--check', action='store_true')
    cli = arg.parse_args()
    result = build(cli.pbf)
    content = json.dumps(result, ensure_ascii=False, separators=(',', ':'))+'\n'
    if cli.check:
        assert content == TARGET.read_text(encoding='utf-8')
    else:
        TARGET.write_text(content, encoding='utf-8')
    print('Verified', len(result['spans']), 'connected ways and', len(result['stops']), 'TD stops')
