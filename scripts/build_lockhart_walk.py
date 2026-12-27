"""Build the Percival Street to Fleming Road ground route from archived data.

Run with --check for offline verification. Only lockhart-walk.json is written.
Both local archives are immutable inputs, not runtime dependencies.
"""
import argparse
from collections import Counter
import hashlib
import json
import math
from pathlib import Path
from zipfile import ZipFile

import osmium

from build_mody_walk import BLOCK, HK, ROOT, length, projection, rounded
from survey_island_walks import SHA256, load_network, metric, records, shortest

OUTPUT = BLOCK/'lockhart-walk.json'
PBF_SHA = '18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9'
FIRST, LAST = 280009275, 280003909
# Zero-based inclusive vertex intervals, not synthetic road crossings.
CROSSINGS = [
    (4, 5, 32), (33, 35, 32), (39, 42, 32), (49, 50, 32),
    (65, 66, 30), (81, 82, 30), (94, 95, 30),
    (109, 110, 30), (110, 111, 6), (111, 112, 30),
    (112, 114, 6), (114, 115, 33), (126, 127, 33),
]
# These ways are spatial context, never traversable joins.
WAYS = {
    'percival': [1194667081, 1194667079, 1114800302, 87081196, 722645933, 87081153],
    'lockhart': [294141027, 1201824479, 1201824478, 87148774, 86325198,
                 522725811, 295102598, 87148782, 295787354],
    'canal': [148784037, 87148757, 26434945, 87148783],
    'flyover': [1194693248, 1194693246, 939243065, 485146379],
    'junctions': [86325205, 87470688, 87148785, 88008392, 86325218],
    'johnston': [505674638, 1253211953, 963983606, 963983608, 963983607, 148784072],
    'tram': [242379505, 242379506, 1059750838],
    'buildings': [198994695, 221070951, 82091085, 1457536396, 701545146, 295779293, 362419370],
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def context(path, stage):
    selected = {i: group for group in WAYS for i in WAYS[group]}
    ways, nodes = {}, {}

    def project(loc):
        return stage(metric((loc.lon, loc.lat, 0)))

    class Survey(osmium.SimpleHandler):
        def node(self, n):
            if n.id in (2498627238, 7009742611, 7009742612):
                nodes[n.id] = dict(id=n.id, xz=project(n.location))

        def way(self, w):
            if w.id not in selected:
                return
            tags = {t.k: t.v for t in w.tags if t.k in
                    ('name', 'name:zh', 'highway', 'bridge', 'building', 'railway', 'layer')}
            ways[w.id] = dict(id=w.id, group=selected[w.id], tags=tags,
                              xz=[project(n.location) for n in w.nodes])

    Survey().apply_file(str(path), locations=True)
    assert set(ways) == set(selected) and len(nodes) == 3
    for i in WAYS['flyover']:
        tags = ways[i]['tags']
        assert (tags['bridge'], tags['layer'], tags['highway']) == ('viaduct', '1', 'trunk')
    return dict(ways=[ways[i] for i in selected], nodes=[nodes[i] for i in sorted(nodes)])


def main_route(archive):
    graph, ends, attrs = load_network(archive)
    a, b = ends[FIRST][0], ends[LAST][0]
    metres, ids = shortest(graph, a, b)
    assert len(ids) == 118 and round(metres, 3) == 996.332
    assert math.isclose(shortest(graph, b, a)[0], metres)
    assert ids[:2] == [-280009749, -280008946] and ids[-2:] == [290045019, 280003908]
    assert ids[33:38] == [-280000377, -280000378, -280000379, -280000381, -280000380]
    assert ids[95:101] == [-280003018, 280003195, -280002856, -280003787, 280002959, 280004157]
    assert ids[110] == -280003039
    chosen = {abs(i) for i in ids}
    coords = {r['properties']['PedestrianRouteID']: r['geometry']['coordinates']
              for r in records(archive) if r['properties']['PedestrianRouteID'] in chosen}
    raw, legs = [a], []
    for signed in ids:
        i = abs(signed)
        row = attrs[i]
        points = list(map(tuple, coords[i]))
        if signed < 0:
            points.reverse()
        assert raw[-1] == points[0]  # exact CRS84 + HKPD junction
        assert row['PositionCertainty'] == 1 and row.get('AccessTimeID') is None
        lo = len(raw)-1
        raw.extend(points[1:])
        wx = row['WeatherProof']
        legs.append(dict(id=i, reverse=signed < 0, name=row['AliasNameTC'],
                         type=row['FeatureType'], vertices=[lo, len(raw)-1],
                         crossingFeature=row.get('CrossingFeature'), weatherProof=wx,
                         covered={1: True, 2: False, 3: None}[wx],
                         barrier=row['WheelchairBarrier'] == 1,
                         amended=row['LastAmendmentDate'], lengthM=round(length(list(map(metric, points))), 4)))
    enh = list(map(metric, raw))
    assert raw[-1] == b and len(raw) == 138 and math.isclose(length(enh), metres)
    assert Counter(g['type'] for g in legs) == {1: 98, 6: 3, 7: 3, 30: 5, 32: 7, 33: 2}
    assert Counter(g['weatherProof'] for g in legs) == {1: 9, 2: 82, 3: 27}
    assert not any(g['barrier'] for g in legs)
    arms = []
    for lo, hi, kind in CROSSINGS:
        section = [g for g in legs if lo <= g['vertices'][0] < hi]
        assert section[0]['vertices'][0] == lo and section[-1]['vertices'][1] == hi
        assert all(g['type'] == kind and g['crossingFeature'] == 1 for g in section)
        arms.append(dict(vertices=[lo, hi], type=kind, ids=[g['id'] for g in section],
                         lengthM=round(length(enh[lo:hi+1]), 4)))
    assert sum(len(c['ids']) for c in arms) == 17
    return dict(startFirstVertexOf=FIRST, endFirstVertexOf=LAST, lengthM=round(metres, 4),
                groundHKPD=[round(fn(p[2] for p in raw), 4) for fn in (min, max)],
                lonLatH=raw, enh=list(map(rounded, enh)), legs=legs,
                crossingRuns=arms, driveways=[g['id'] for g in legs if g['type'] == 7]), enh


def build(source, pbf):
    if digest(source) != SHA256 or digest(pbf) != PBF_SHA:
        raise ValueError('Archive version differs from the documented survey')
    dictionary = HK/'reference/3DPN_DataDictionary_v2.2.pdf'
    base = BLOCK/'harbour-links.json'
    origin = json.loads(base.read_bytes())['design']
    stage = projection(origin)
    with ZipFile(source) as archive:
        route, enh = main_route(archive)
    xz = [stage(p) for p in enh]
    assert xz[0] == [986.8, -462.84] and xz[-1] == [1132.22, -108.76]
    assert max(p[2] for p in enh[38:44])-min(p[2] for p in enh[38:44]) < .13
    return dict(
        sources=dict(
            pedestrian=dict(provider='Lands Department / CSDI', version='2026-09-16', sha256=SHA256,
                            url='https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265',
                            terms='https://portal.csdi.gov.hk/csdi-webpage/doc/TNC'),
            osm=dict(provider='Geofabrik Hong Kong, © OpenStreetMap contributors', licence='ODbL 1.0',
                     terms='https://www.openstreetmap.org/copyright',
                     snapshot='2026-12-25T21:21:35Z', sha256=PBF_SHA),
            localSHA256={p.relative_to(ROOT).as_posix(): digest(p) for p in (dictionary, base)}),
        axes='Original lonLatH: OGC:CRS84 + HKPD metres. ENH: EPSG:2326 + EPSG:5738 metres.',
        selection='survey_island_walks.load_network: enabled two-way outdoor lines excluding lifts. '
                  'Match exact original XYZ endpoints. Shortest 3D length in both directions.',
        route=route,
        design=dict(axis='build_mody_walk.projection, no street or height adjustment',
                    originEN=origin['originEN'], cantDegrees=origin['cantDegrees'], scale=origin['scale'],
                    xz=xz, osm=context(pbf, stage)))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ROOT/'.local/bbi/3dpn.zip')
    parser.add_argument('--pbf', type=Path, default=ROOT/'.local/island-rail/hk.pbf')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    payload = build(args.archive, args.pbf)
    raw = (json.dumps(payload, ensure_ascii=False, indent=1, allow_nan=False)+'\n').encode()
    if args.check:
        if OUTPUT.read_bytes() != raw:
            parser.error(f'{OUTPUT.name} differs from the archived inputs')
    else:
        OUTPUT.write_bytes(raw)
    print(OUTPUT.name, hashlib.sha256(raw).hexdigest())
