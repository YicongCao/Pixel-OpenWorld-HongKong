"""Compare West Kowloon pedestrian candidates from the two archived networks.

Run with --check for an offline comparison. Optional --pbf checks the way
indices, node identities, levels and lift access against the later OSM extract.
Optional --survey checks the LandsD and HyD extracts listed in west-walk.md.
Only writes data/blocks/tst-canton-demo/west-walk.json.
"""
import argparse
import hashlib
import json
import math
from collections import defaultdict
from pathlib import Path

from pyproj import Transformer

from build_mody_walk import BLOCK, HK, ROOT, length, projection, rounded, shortest

TARGET = BLOCK/'west-walk.json'
PBF_SHA = '18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9'
DOORS = {
    'AUS-F': 3230273821, 'AUS-E': 11384842235, 'AUS-C': 5917702058,
    'AUS-D4': 5276888139, 'WEK-A': 5276887509, 'WEK-N': 5276888141,
    'WEK-D': 5890242545, 'WEK-M': 5889966299, 'KOW-C1': 10164505894,
}
# Inclusive indices in the unmodified LineStrings. Repeated ring vertex 8 = 0.
# Changes of level are explicit. No inferred floor from the geometry's layer.
RUNS = [
    ('AUS-S', 'AUS-F', 'F-lift', [(1227784389, [3, 2, 1, 0])]),
    ('AUS-concourse', 'F-lift', 'AUS-C', [
        (1501799415, [2, 1, 0]), (270461602, [1, 0]),
        (1501801066, [3, 2, 1]), (626839565, [2, 1])]),
    ('subway', 'AUS-C', 'WEK-A', [(626839565, [1, 0])]),
    # WEK A to the B1 west lift is documented by the MTR plan only.
    ('WEK-L1', 'WEK-lift', 'WEK-M', [(1547715667, [2, 1, 0]), (1547715669, [1, 2, 3])]),
    ('M-bridge', 'WEK-M', 'ELEMENTS-door', [(621378924, [2, 1, 0])]),
    ('ELEMENTS-1', 'ELEMENTS-door', 'ELEMENTS-lift', [
        (1147813948, [0, 1, 2, 3, 4]), (1150623668, [2, 1]),
        (1150623675, [3, 2]), (1416961011, [0, 1])]),
    ('ELEMENTS-2', 'ELEMENTS-lift', 'Artist-door', [
        (1416961006, [1, 0]), (1416961010, [5, 6, 7]), (1150623673, [1, 0]),
        (1416961012, [7, 8, 1, 2, 3]), (1286261253, [1, 0])]),
    ('Artist-bridge', 'Artist-door', 'Artist-south', [(1021391882, [2, 1, 0])]),
]
ANCHORS = {**DOORS, 'F-lift': 9401697228, 'WEK-lift': 14077001997,
           'ELEMENTS-door': 5870086796, 'ELEMENTS-lift': 13020895685,
           'Artist-door': 9810960241, 'Artist-south': 9810960240}


def read_osm(read, stage, pbf):
    project = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True).transform
    entrances = read(HK/'street-life/rail-entrance-candidates.geojson')['features']
    nodes = {r['properties']['source_id']: r for r in entrances}
    roads = read(HK/'osm/roads.geojson')['features']
    lines = {int(r['properties']['osm_id']): r['geometry']['coordinates'] for r in roads}
    points = {}
    for name, node in DOORS.items():
        r = nodes[f'osm:node:{node}']
        assert r['properties']['tags']['ref'] == name.split('-')[1]
        points[name] = r['geometry']['coordinates']

    runs, xz = {}, {}
    for key, start, end, ways in RUNS:
        trace = []
        for idx, order in ways:
            line = [lines[idx][j] for j in order]
            if trace:
                assert line[0] == trace[-1]
            trace.extend(line[1:] if trace else line)
        assert points.setdefault(start, trace[0]) == trace[0]
        assert points.setdefault(end, trace[-1]) == trace[-1]
        en = [project(*p) for p in trace]
        runs[key] = dict(start=start, end=end, wayIndices=ways,
                         horizontalM=round(length(en), 2), lonLat=trace)
        xz[key] = list(map(stage, en))
    assert set(points) == set(ANCHORS)
    if pbf:
        verify_pbf(pbf, points, lines)
    anchors = {name: dict(node=ANCHORS[name], lonLat=p, en=rounded(project(*p)))
               for name, p in points.items()}
    projected = {name: stage(project(*p)) for name, p in points.items()}
    context = {}
    # Surveyed outer footprints for orientation only. They are neither interior
    # wall plans nor walkable surfaces, and carry no inferred storey elevation.
    for layer, ids in [('buildings', [545997140, 621378922, 1501670676, 623740603, 1415166820]),
                       ('poi_areas', [857588228])]:
        rows = read(HK/f'osm/{layer}.geojson')['features']
        by_id = {int(r['properties']['osm_id']): r for r in rows}
        for idx in ids:
            f = by_id[idx]
            assert f['geometry']['type'] == 'MultiPolygon' and len(f['geometry']['coordinates']) == 1
            context[idx] = dict(source=f['properties']['source_id'],
                                xz=[stage(project(*p)) for p in f['geometry']['coordinates'][0][0]])
    return anchors, runs, projected, xz, context


def verify_pbf(src, points, lines):
    """External audit only. The offline build never needs osmium or network access."""
    import osmium

    assert hashlib.sha256(src.read_bytes()).hexdigest() == PBF_SHA
    emergency = {1501795357, 1427306713, 667674030}
    wanted = {i for _, _, _, run in RUNS for i, _ in run}
    ways, nodes = {}, {}

    class Collect(osmium.SimpleHandler):
        def way(self, w):
            if w.id in wanted | emergency:
                ways[w.id] = [n.ref for n in w.nodes], dict(w.tags)

    Collect().apply_file(str(src))
    ids = set(ANCHORS.values()) | {n for i in wanted for n in ways[i][0]}

    class Inspect(osmium.SimpleHandler):
        def node(self, n):
            if n.id in ids:
                nodes[n.id] = [n.location.lon, n.location.lat], dict(n.tags)

    Inspect().apply_file(str(src))
    for name, node in ANCHORS.items():
        assert nodes[node][0] == points[name]
    for name, levels in [('F-lift', None), ('WEK-lift', 'L1;G;B1;B3M'),
                         ('ELEMENTS-lift', '1;2;2M;3;PR')]:
        lift = nodes[ANCHORS[name]][1]
        assert lift['highway'] == 'elevator' and lift.get('level:ref') == levels
        if levels:
            assert lift['access'] == 'yes'
    for key, start, end, run in RUNS:
        at = ANCHORS[start]
        for idx, order in run:
            ns, t = ways[idx]
            assert [nodes[node][0] for node in ns] == lines[idx] and at == ns[order[0]]
            assert t['highway'] == 'footway' and t.get('access') not in ('private', 'no')
            assert t.get('foot') != 'no' and t.get('oneway:foot', 'no') == 'no'
            if key.startswith('ELEMENTS'):
                assert t['level:ref'] == key[-1] and t['access'] == 'yes'
            elif key.endswith('bridge'):
                assert t['bridge'] == t['covered'] == 'yes'
            elif key == 'WEK-L1':
                assert t['level:ref'] == 'L1'
            else:
                assert t['tunnel'] == 'yes'
            at = ns[order[-1]]
        assert at == ANCHORS[end]
    for idx in emergency:
        assert ways[idx][1]['designation:en'] == 'Emergency vehicular access'
    print(f'Checked {len(wanted)} ways and {len(ids)} nodes against the December PBF.')


def verify_survey(src, paths, access, results, artist_way):
    from shapely.geometry import LineString, Polygon

    def load(name):
        return json.loads((src/name).read_bytes())

    survey = load('live.ped')
    assert survey['spatialReference']['latestWkid'] == 2326 and survey['hasZ']
    assert not survey.get('exceededTransferLimit') and len(survey['features']) == 2102
    original = {f['properties']['PedestrianRouteID']: f for f in paths['paths']}
    checked = set()
    for row in survey['features']:
        a = row['attributes']
        idx = a['PedestrianRouteID']
        f = original[idx]
        assert f['geometry']['coordinates'] == row['geometry']['paths'], idx
        for key in ('Enabled', 'Direction', 'Location', 'FeatureType', 'AliasNameTC',
                    'AccessTimeID', 'WeatherProof', 'WheelchairBarrier', 'PositionCertainty'):
            assert f['properties'][key] == a[key], (idx, key)
        checked.add(idx)
    assert {i for route in results.values() for i in route['ids']} <= checked
    assert {240015178, 290008955, 290031965, 290029384, 290029400} <= checked
    for file, keys, names in [('live.1005', ('AccessTimeID', 'AccessTimeType'), ('id', 'type')),
                              ('live.1006', ('AccessTimeID', 'DayCode', 'FromTime', 'ToTime'),
                               ('id', 'day', 'start', 'end'))]:
        assert {tuple(row['attributes'][key] for key in keys) for row in load(file)['features']} == {
            tuple(s[k] for k in names) for s in access.values()}
    bridges = load('bridge.json')
    assert bridges['spatialReference']['latestWkid'] == 2326
    shape, = [f['geometry']['rings'] for f in bridges['features'] if f['attributes']['STR_NO'] == 'KF174']
    footprint = Polygon(shape[0], shape[1:])
    project = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True).transform
    way = LineString([project(*p) for p in artist_way])
    assert round(way.intersection(footprint).length, 2) == 73.77
    for idx in (290048221, 290029371, 290029360, 290029359):
        line = LineString(original[idx]['geometry']['coordinates'][0])
        assert footprint.contains(line.interpolate(.5, normalized=True))
    print(f'Checked {len(checked)} LandsD paths, 3 access rules and KF174.')


def read_3dpn(read, stage, anchors, survey, artist_way):
    paths = read(HK/'pedestrian/paths-hk1980.json')
    assert (paths['horizontal_crs'], paths['vertical_crs']) == ('EPSG:2326', 'EPSG:5738')
    graph, attrs, lines = defaultdict(list), {}, {}
    for feature in paths['paths']:
        a = feature['properties']
        c = feature['geometry']['coordinates']
        if a['Enabled'] != 1 or a['Direction'] != 0 or len(c) != 1:
            continue
        idx = a['PedestrianRouteID']
        assert idx not in lines
        line = list(map(tuple, c[0]))
        attrs[idx], lines[idx] = a, line
        u, v, weight = line[0], line[-1], length(line)
        graph[u].append((v, idx, weight))
        graph[v].append((u, idx, weight))

    def first(idx):
        return lines[idx][0]

    def intersection(i, j):
        p, = {first(i), lines[i][-1]} & {first(j), lines[j][-1]}
        return p

    # The station interior is absent from this extract. Endpoints are survey
    # candidates with finite offsets to OSM portals, never synthetic connectors.
    f, e = first(240015304), first(290008955)
    outer = first(290008952)
    other = intersection(290031965, 290008944)
    bridge = first(290048221)
    plaza = intersection(290008886, 290009890)
    assert len(graph[f]) == len(graph[outer]) == len(graph[bridge]) == 1

    def no_link(to, exclude):
        try:
            shortest(graph, attrs, f, {to}, exclude)
        except ValueError:
            return
        raise ValueError('Revisit the southern corridor or the Austin inter-level connection')

    no_link(e, lambda a: False)
    no_link(plaza, lambda a: any(stage(p)[0] <= -275 for p in lines[a['PedestrianRouteID']]))
    marks = dict(fTunnel=f, eBranch=e, westOfXiqu=outer, westRestart=other,
                 bridgeNorth=bridge, mPlus=plaza)
    offsets = {name: round(math.dist(p[:2], anchors[name]['en']), 2)
               for name, p in [('AUS-F', f), ('AUS-E', e), ('Artist-door', bridge)]}
    results = {}
    xz = {}
    for label, start, end, step_free, count, expected in [
            ('xiquRamp', f, outer, True, 19, 343.11),
            ('northDetour', f, plaza, False, 100, 1934.34),
            ('artistStairs', bridge, plaza, False, 15, 429.59),
            ('artistLift', bridge, plaza, True, 25, 732.94)]:
        def exclude(a):
            return step_free and a['WheelchairBarrier'] != 2

        distance, ids = shortest(graph, attrs, start, {end}, exclude)
        assert len(ids) == count and round(distance, 2) == expected
        back, _ = shortest(graph, attrs, end, {start}, exclude)
        assert math.isclose(distance, back)
        trace = [start]
        end_indices = []
        for i in ids:
            line = lines[i]
            if line[-1] == trace[-1]:
                line = line[::-1]
            assert line[0] == trace[-1]
            trace.extend(line[1:])
            end_indices.append(len(trace)-1)
        assert trace[-1] == end and math.isclose(length(trace), distance)
        result = dict(lengthM=round(distance, 3), ids=ids,
                      stairs=[i for i in ids if attrs[i]['FeatureType'] == 12],
                      lifts=[i for i in ids if attrs[i]['FeatureType'] == 10],
                      access={i: int(attrs[i]['AccessTimeID']) for i in ids if attrs[i]['AccessTimeID']})
        if label in ('xiquRamp', 'artistStairs'):
            result.update(endIndices=end_indices, enh=list(map(rounded, trace)))
            xz[label] = list(map(stage, trace))
        results[label] = result
    assert results['artistLift']['lifts'] == [290029383]
    assert results['artistStairs']['stairs'] == [290029359, 290029367, 290008887]
    assert attrs[290029384]['WheelchairBarrier'] == 1
    groups = read(HK/'pedestrian/relations.json')
    access = {}
    for i in [240015178, 290029383, 290029400]:
        key = int(attrs[i]['AccessTimeID'])
        rule, = [r for r in groups['AccessTime'] if r['AccessTimeID'] == key]
        slot, = [r for r in groups['AccessTimeDetails'] if r['AccessTimeID'] == key]
        access[i] = dict(id=key, type=rule['AccessTimeType'], day=slot['DayCode'],
                         start=slot['FromTime'], end=slot['ToTime'])
    assert [(s['type'], s['day'], s['start'], s['end']) for s in access.values()] == [
        ('OPEN', 'ED', 545, 100), ('CLOSE', 'MON', 1300, 1400), ('CLOSE', 'MON', 1400, 1500)]
    if survey:
        verify_survey(survey, paths, access, results, artist_way)
    report = dict(endpointsENH={name: rounded(q) for name, q in marks.items()},
                  osmOffsetM=offsets, southernGapHorizontalM=round(math.dist(outer[:2], other[:2]), 2),
                  routes=results, localAccess=access)
    return report, {k: stage(q) for k, q in marks.items()}, xz


def build(pbf=None, survey=None):
    hashes = {}
    manifest = json.loads((HK/'manifest.json').read_bytes())
    street = json.loads((HK/'street-life/manifest.json').read_bytes())

    def read(path):
        data = path.read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        hashes[path.relative_to(ROOT).as_posix()] = digest
        if path.parent == HK/'street-life':
            assert digest == street['outputs'][path.name]
        elif path.is_relative_to(HK):
            assert digest == manifest['outputs'][path.relative_to(HK).as_posix()]['sha256']
        return json.loads(data)

    origin = read(BLOCK/'harbour-links.json')['design']
    stage = projection(origin)
    anchors, runs, marks, xz, context = read_osm(read, stage, pbf)
    paths, ends, traces = read_3dpn(read, stage, anchors, survey, runs['Artist-bridge']['lonLat'])
    return dict(sourceSHA256=hashes, selection=manifest['created'], auditPbfSHA256=PBF_SHA,
                axes='lonLat = OGC:CRS84. EN = EPSG:2326 metres. H = EPSG:5738 HKPD. No H for OSM.',
                osm=dict(anchors=anchors, runs=runs),
                pedestrian=paths,
                design=dict(axis='build_cross_harbour.stage before local remapping',
                            originEN=origin['originEN'], cantDegrees=origin['cantDegrees'],
                            scale=origin['scale'], osmXZ=marks, runsXZ=xz, context=context,
                            endpointsXZ=ends, routesXZ=traces,
                            candidate=['AUS-S', 'lift S to concourse', 'AUS-concourse', 'subway',
                                       'WEK-A to WEK-lift via B1 unpaid hall (plan only)', 'lift B1 to L1',
                                       'WEK-L1', 'M-bridge', 'ELEMENTS-1', 'lift 1 to 2', 'ELEMENTS-2',
                                       'Artist-door to bridgeNorth (same portal, separate surveys)',
                                       'artistStairs'],
                            restrictions='Station opening hours and lift availability apply. No 24/7 claim.'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--pbf', type=Path, help='Optional Geofabrik Hong Kong extract for cross-checking')
    parser.add_argument('--survey', type=Path, help='Directory of optional CSDI query captures')
    args = parser.parse_args()
    raw = (json.dumps(build(args.pbf, args.survey), ensure_ascii=False, indent=1)+'\n').encode()
    if args.check:
        if TARGET.read_bytes() != raw:
            parser.error(f'{TARGET.name} differs from the archived geometry')
    else:
        TARGET.write_bytes(raw)
    print('8 OSM runs, 4 bidirectional 3DPN checks.', TARGET.name, hashlib.sha256(raw).hexdigest())
