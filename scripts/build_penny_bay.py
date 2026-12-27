"""Project R8 roadside landmarks. Do not author terrain heights or overwrite the road."""
import argparse
import json
from pathlib import Path

import osmium
from shapely.geometry import LineString, Polygon

from build_airport_bus import ROOT, DIGEST, projection, sha

TARGET = ROOT / 'penny-bay.json'
WAYS = {
    'bank': [31858183], 'islet': [119860700], 'piers': [953270482, 953270483, 953270484, 953271808],
    'trail': [100781816, 164315232, 164315248, 100439320],
    'wood': [353908868, 796708779, 796708780, 796579584, 796579583, 881788714, 741045462,
             797013641, 1448360061, 881788710, 197853139, 796702542, 707104208, 881788713],
    'rail': [31975849, 636569538, 636569539, 219997166],
    'siding': [636569540, 220247469],
    'cliffs': [666395678, 666395681, *range(696362395, 696362406)],
    'station': [160085555], 'halls': [164315204, 164315208, 164315213],
    'tanks': [164315196, 164315200, 164315201, 164315259],
    'stacks': [1414105208, 1414105209, 1414105210],
    'services': [449054276, 449054277], 'shelter': [164315220],
}


def survey(pbf):
    source = ROOT / 'resort-bus.json'
    assert sha(pbf) == DIGEST == json.loads(source.read_bytes())['source']['osmSha256']
    transform, stage = projection()
    indices = {key: group for group, keys in WAYS.items() for key in keys}
    points = {}

    class Inventory(osmium.SimpleHandler):
        def way(self, w):
            if w.id not in indices:
                return
            line = [stage(*transform.transform(n.lon, n.lat)) for n in w.nodes]
            kind = indices[w.id]
            if kind in ('rail', 'siding', 'cliffs', 'trail'):
                if kind in ('rail', 'siding'):
                    assert w.tags['railway'] == 'subway' and w.tags.get('tunnel') is None
                if kind == 'trail':
                    assert w.tags['highway'] == 'path' and w.tags['bicycle'] == 'designated'
                coords = LineString(line).simplify(.43 if kind == 'trail' else .17).coords
            else:
                assert w.is_closed()
                tolerance = {'bank': .43, 'wood': 2.4, 'islet': .38}.get(kind, .13)
                coords = Polygon(line).simplify(tolerance).exterior.coords[:-1]
            points[w.id] = [list(p) for p in coords]

    Inventory().apply_file(str(pbf), locations=True)
    assert indices.keys() == points.keys()
    lake, = WAYS['bank']
    island, = WAYS['islet']
    assert Polygon(points[lake]).contains(Polygon(points[island]))
    for key in ('rail', 'siding', 'trail'):
        old = None
        for way in WAYS[key]:
            chain = points[way]
            if old == chain[-1]:
                chain.reverse()
            assert old is None or old == chain[0]
            old = chain[-1]
    assert points[WAYS['trail'][0]][0] == points[WAYS['trail'][-1]][-1]
    return {
        'source': {'osmSha256': DIGEST, 'routeSha256': sha(source),
                   'attribution': '© OpenStreetMap contributors, ODbL.'},
        'units': 'Game X/Z. Rail, siding, trail and cliffs are polylines; others are exterior rings.',
        'groups': WAYS, 'ways': dict(sorted(points.items())),
    }


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('pbf', type=Path)
    cli.add_argument('--check', action='store_true')
    args = cli.parse_args()
    data = survey(args.pbf)
    output = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    if args.check:
        assert TARGET.read_text(encoding='utf-8') == output, f'Stale {TARGET}'
    else:
        TARGET.write_text(output, encoding='utf-8')
    print(len(data['ways']), 'Penny’s Bay features')
