"""Keep both daytime R8 approaches, with TD call order and OSM route measure."""
import argparse
import json
from math import hypot
from pathlib import Path

import osmium
from shapely.geometry import LineString, Point
from shapely.ops import substring

from build_airport_bus import ROOT, DIGEST, projection, sha

TARGET = ROOT / 'resort-bus.json'
RELATION = 6896285


def survey(pbf):
    transform, stage = projection()
    assert sha(pbf) == DIGEST
    source = ROOT / 'network-index.json'
    atlas = json.loads(source.read_bytes())
    pattern, = [r for i, d, op, code, r in atlas['bus'] if (i, d, op, code) == (8769, 1, 'LWB+CTB', 'R8')]
    ids, ways = [], {}

    class Route(osmium.SimpleHandler):
        def relation(self, r):
            if r.id == RELATION:
                assert r.tags['ref'] == 'R8'
                ids.extend(m.ref for m in r.members if m.type == 'w')

    Route().apply_file(str(pbf))

    class Ways(osmium.SimpleHandler):
        def way(self, w):
            if w.id in match:
                path = [stage(*transform.transform(n.lon, n.lat)) for n in w.nodes]
                ways[w.id] = [w.tags.get('name:zh', ''), w.tags.get('bridge', ''), path]

    match = set(ids)
    Ways().apply_file(str(pbf), locations=True)
    trace, spans, s = [], [], 0
    for key in ids:
        name, bridge, row = ways[key]
        points = row[::-1] if trace and row[-1] == trace[-1][1:] else row
        assert not trace or trace[-1][1:] == points[0]
        spans.append([key, round(s, 2), name, bridge])
        for x, z in points:
            if trace:
                d = hypot(x-trace[-1][1], z-trace[-1][2])
                if d < .01:
                    continue
                s += d
            trace.append([round(s, 3), x, z])
    line = LineString([p[1:] for p in trace])
    assert 9158 < line.length < 9161
    stops = []
    # The two uses of the lake loop are geometrically coincident. Preserve
    # the observation of the second visit independently of the first.
    for i, code in enumerate(pattern):
        pole, name, _, en = atlas['aliases'][code//10]
        x, z = stage(*atlas['busPoles'][str(pole)][:2])
        pos = Point(x, z)
        a, b = (0, 2300) if i < 3 else (6700, 9100 if i < 5 else s)
        part = substring(line, a, b)
        stops.append(dict(seq=i+1, id=str(pole), use=code%10,
                          name=name.split('/')[0], en=en.split('<br>')[-1].strip('/ '),
                          x=x, z=z, s=round(a+part.project(pos), 3), separation=round(pos.distance(part), 2)))
    assert [row['id'] for row in stops] == ['12351', '12356', '10240', '10239', '12356', '12351']
    assert all(a['s'] < b['s'] for a, b in zip(stops, stops[1:]))
    return {
        'source': dict(relation=RELATION, osmSha256=DIGEST, td=[8769, 1], atlasSha256=sha(source),
                       attribution='© OpenStreetMap contributors, ODbL. Transport Department, HKSAR.'),
        'units': 'Game X/Z and cumulative length s. Heights not measured. Bridge loop not in playable segments.',
        'stops': stops, 'spans': spans, 'spanFields': ['way', 's', 'name', 'bridge'],
        'traceFields': ['s', 'x', 'z'], 'trace': [q for q in trace if q[0] < 2420 or q[0] > 6560],
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('pbf', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = survey(args.pbf)
    output = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    if args.check:
        assert TARGET.read_text(encoding='utf-8') == output, f'Stale {TARGET}'
    else:
        TARGET.write_text(output, encoding='utf-8')
    print(len(data['spans']), 'ways,', [(p['id'], p['s']) for p in data['stops']])
