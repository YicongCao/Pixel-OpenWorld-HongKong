"""Rebuild the East TST stair route from the archived 3DPN and stop tables.

Only writes data/blocks/tst-canton-demo/mody-walk.json. --check is offline.
Optional --survey verifies independent LandsD, HyD and CTB query results.
See references/blocks/tst-canton-demo/mody-walk.md for the sample queries.
"""
import argparse
import hashlib
import heapq
import json
import math
from collections import defaultdict
from pathlib import Path

from pyproj import Transformer

ROOT = Path(__file__).resolve().parents[1]
HK = ROOT / 'data/hong-kong'
BLOCK = ROOT / 'data/blocks/tst-canton-demo'
TARGET = BLOCK / 'mody-walk.json'
START = (240019753, 240019385)
FINISH = 240019377
ACCESS = (240000104, 290000974, 290001241)
STOPS = [('003887', 'H2K-inbound', 12, 10000344), ('003301', 'H1-outbound', 16, 4147)]
# Each namespace is independent. The polygon and street references never add edges.
CONTEXT = {
    'roads': [103020536, 236028391, 103020450, 494502147, 37664230, 236051920,
              1194005844, 37664262, 244583098, 149521428, 149521431, 1119859997, 102642100],
    'buildings': [236062126, 236062125],
    'poi_areas': [56754242, 56754251, 236051916, 236062121],
    'pois': [1350925542],
    'transport': [2193608943, 1189559241],
}


def projection(origin):
    """Same reference axis as build_cross_harbour.stage, before local street layout."""
    assert origin['scale'] == .45
    e0, n0 = origin['originEN']
    t = math.radians(origin['cantDegrees'])

    def stage(q):
        e, n = q[0]-e0, q[1]-n0
        x = round(.45 * (math.sin(t) * e - math.cos(t) * n), 2)
        z = round(-.45 * (math.cos(t) * e + math.sin(t) * n) + 1.70, 2)
        mix = max(0, (x+199.52)/256.38 if x < 56.86 else (227.26-x)/170.4)
        return [round(x+(.2 if x > 56.86 else -5.4)*(1-mix), 2), round(z+9.39-3.96*mix, 2)]

    return stage


def length(points):
    return sum(math.dist(a, b) for a, b in zip(points, points[1:]))


def rounded(values):
    return [round(v, 4) for v in values]


def shortest(graph, features, start, targets, exclude):
    # Keep original 3D endpoint tuples, including H. Never snap or split crossings.
    todo = [(0, start, [])]
    seen = set()
    while todo:
        dist, at, steps = heapq.heappop(todo)
        if at in seen:
            continue
        if at in targets:
            return dist, steps
        seen.add(at)
        for dest, idx, weight in graph[at]:
            if dest not in seen and not exclude(features[idx]):
                heapq.heappush(todo, (dist+weight, dest, steps+[idx]))
    raise ValueError('No path between the selected 3DPN endpoints')


def stop_context(sight, project, stage, anchor, links, spec):
    ctb, key, seq, td = spec
    direction = sight['directions'][key]
    order = direction['ctbToTdSeq'].index([ctb, seq])+1
    route = sight['services'][key.split('-')[0]]
    stop = route['stops'][seq-1]
    assert (stop['seq'], stop['td'], stop['use']) == (seq, td, 3)
    station = sight['stations'][ctb]
    en = project(*station['lonLat'])
    # Measure only along the manually identified footway. The perpendicular
    # displacement of an operator point is NOT another traversable network link.
    options = []
    for idx, line in links.items():
        assert anchor in (line[0], line[-1])
        if line[-1] == anchor:
            line = line[::-1]
        for k, (a, b) in enumerate(zip(line, line[1:])):
            de, dn = b[0]-a[0], b[1]-a[1]
            t = ((en[0]-a[0])*de + (en[1]-a[1])*dn)/(de*de+dn*dn)
            t = max(0, min(1, t))
            sample = tuple(u+t*(v-u) for u, v in zip(a, b))
            options.append((math.dist(en, sample[:2]), idx, [*line[:k+1], sample]))
    offset, idx, part = min(options)
    return dict(ctb=ctb, name=station['name'], direction=key, ctbSeq=order,
                ctbAt=direction['at'], lonLat=station['lonLat'], ctbEN=rounded(en),
                tdRoute=route['route'], tdDirection=route['direction'], tdSeq=seq,
                td=td, use=stop['use'], tdEN=stop['en2326'],
                tdCtbOffsetM=round(math.dist(stop['en2326'], en), 2),
                footway=idx, alongM=round(length(part), 2), lateralM=round(offset, 2),
                fromRouteEndENH=list(map(rounded, part))), dict(
                    ctbXZ=stage(en), tdXZ=stage(stop['en2326']),
                    fromRouteEndXZ=list(map(stage, part)))


def build(survey=None):
    hashes = {}
    manifest = json.loads((HK/'manifest.json').read_bytes())

    def read(path):
        data = path.read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        hashes[path.relative_to(ROOT).as_posix()] = digest
        if path.is_relative_to(HK):
            assert digest == manifest['outputs'][path.relative_to(HK).as_posix()]['sha256']
        return json.loads(data)

    origin = read(BLOCK/'harbour-links.json')['design']
    stage = projection(origin)
    project = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True).transform
    sight = read(BLOCK/'sightseeing.json')
    paths = read(HK/'pedestrian/paths-hk1980.json')
    assert (paths['horizontal_crs'], paths['vertical_crs']) == ('EPSG:2326', 'EPSG:5738')
    graph = defaultdict(list)
    features, lines = {}, {}
    for row in paths['paths']:
        a = row['properties']
        coords = row['geometry']['coordinates']
        if a['Enabled'] != 1 or a['Direction'] != 0 or len(coords) != 1:
            continue
        idx = a['PedestrianRouteID']
        points = list(map(tuple, coords[0]))
        assert idx not in features
        features[idx], lines[idx] = a, points
        u, v = points[0], points[-1]
        weight = length(points)
        graph[u].append((v, idx, weight))
        graph[v].append((u, idx, weight))

    def ends(idx):
        return {lines[idx][0], lines[idx][-1]}

    start, = ends(START[0]) & ends(START[1])
    search = (graph, features, start, ends(FINISH))
    distance, stair = shortest(*search, lambda a: a['FeatureType'] == 10)
    assert (len(stair), round(distance, 2)) == (33, 429.70)
    assert stair[24:29] == [240019462, 240019597, 240020362, 240019580, 240019430]
    assert [features[i]['FeatureType'] for i in stair if features[i]['FeatureType'] != 1] == [
        33, 7, 30, 6, 30, 12, 2, 2, 2, 12]
    trace, legs = [start], []
    for idx in stair:
        a, points = features[idx], lines[idx]
        reverse = points[-1] == trace[-1]
        if reverse:
            points = points[::-1]
        assert points[0] == trace[-1] and a['PositionCertainty'] == 1
        assert a['AccessTimeID'] in (None, 240000104)
        first = len(trace)-1
        trace.extend(points[1:])
        legs.append(dict(id=idx, reverse=reverse, vertices=[first, len(trace)-1],
                         name=a['AliasNameTC'], type=a['FeatureType'], covered=a['WeatherProof'] == 1,
                         barrier=a['WheelchairBarrier'] == 1, access=a['AccessTimeID'],
                         amended=a['LastAmendmentDate'][:10], lengthM=round(length(points), 3)))
    assert trace[-1] in ends(FINISH) and math.isclose(length(trace), distance)
    stops, stop_xz = {}, {}
    for spec, anchor, ids in zip(STOPS, [start, trace[-1]], [START, (FINISH,)]):
        stops[spec[0]], stop_xz[spec[0]] = stop_context(
            sight, project, stage, anchor, {idx: lines[idx] for idx in ids}, spec)
    assert [s['ctbXZ'] for s in stop_xz.values()] == [[78.86, -453.75], [184.0, -366.37]]

    alternatives = {}
    for name, exclude in [('unrestricted', lambda a: False),
                          ('excludeFlaggedBarriers', lambda a: a['WheelchairBarrier'] == 1)]:
        m, chosen = shortest(*search, exclude)
        alternatives[name] = dict(lengthM=round(m, 2), ids=chosen,
                                  stairs=[i for i in chosen if features[i]['FeatureType'] == 12],
                                  lifts=[i for i in chosen if features[i]['FeatureType'] == 10])
    assert alternatives['unrestricted']['stairs'] == [240019462]
    assert alternatives['excludeFlaggedBarriers']['lifts'] == [290065142, 240020367]
    relations = read(HK/'pedestrian/relations.json')
    access = {k: [r for r in relations[k] if r['AccessTimeID'] in ACCESS]
              for k in ('AccessTime', 'AccessTimeDetails')}
    assert {tuple(r[k] for k in ('AccessTimeID', 'DayCode', 'FromTime', 'ToTime'))
            for r in access['AccessTimeDetails']} == {
        (240000104, 'ED', 0, 2359), (290000974, 'TUE', 830, 1130), (290001241, 'TUE', 1430, 1730)}
    lifts = {i: int(features[i]['AccessTimeID']) for i in alternatives['excludeFlaggedBarriers']['lifts']}

    context = []
    for layer, ids in CONTEXT.items():
        rows = read(HK/f'osm/{layer}.geojson')['features']
        selected = {int(r['properties']['osm_id']): r for r in rows}
        for idx in ids:
            a, g = selected[idx]['properties'], selected[idx]['geometry']
            c = g['coordinates']
            if g['type'] == 'Point':
                c = [c]
            elif g['type'] == 'MultiPolygon':
                assert len(c) == 1
                c = c[0][0]  # Outer ring only. Not a collision mesh.
            else:
                assert g['type'] == 'LineString'
            context.append(dict(source=a['source_id'], name=a['name'], kind=a['fclass'],
                                bridge=a.get('bridge'), layer=a.get('layer'),
                                xz=[stage(project(*p)) for p in c]))
    if survey:
        ids = set(stair) | set(START) | {FINISH} | set(lifts)
        verify_survey(survey, sight, features, lines, ids, access)
    return dict(sourceSHA256=hashes, selection=manifest['created'], tdGenerated=sight['tdGenerated'],
                axes='ENH = EPSG:2326 easting,northing + EPSG:5738 HKPD metres. lonLat = OGC:CRS84.',
                stops=stops, access=access, liftAccess=lifts, alternatives=alternatives,
                route=dict(startIntersection=START, finishFootway=FINISH,
                           lengthM=round(distance, 3), enh=list(map(rounded, trace)), legs=legs),
                design=dict(axis='build_cross_harbour.stage, no street or height remapping',
                            originEN=origin['originEN'], cantDegrees=origin['cantDegrees'],
                            scale=origin['scale'], stageXZ=list(map(stage, trace)),
                            stops=stop_xz, osm=context))


def verify_survey(src, sight, features, lines, ids, access):
    """Compare separately captured services without relying on HTTP or mutable timestamps."""
    from shapely.geometry import Polygon, Point, LineString

    def read(name):
        return json.loads((src/name).read_bytes())

    for ctb, key, _, _ in STOPS:
        code, direction = key.split('-')
        order = read('live.'+direction)['data']
        assert [(a['route'], a['dir'], a['seq'], a['stop']) for a in order] == [
            (code, direction[0].upper(), seq, stop)
            for seq, (stop, _) in enumerate(sight['directions'][key]['ctbToTdSeq'], 1)]
        stop = read('live.'+ctb)['data']
        assert (stop['stop'], stop['name_tc'], [float(stop['long']), float(stop['lat'])]) == (
            ctb, sight['stations'][ctb]['name'], sight['stations'][ctb]['lonLat'])
    result = read('live.ped')
    assert result['spatialReference']['latestWkid'] == 2326 and result['hasZ']
    rows = {r['attributes']['PedestrianRouteID']: r for r in result['features']}
    for idx in ids:
        attrs = rows[idx]['attributes']
        for key in ('FeatureType', 'Location', 'AliasNameTC', 'Direction', 'Enabled',
                    'AccessTimeID', 'WeatherProof', 'WheelchairBarrier', 'PositionCertainty'):
            assert attrs[key] == features[idx][key], (idx, key)
        assert list(map(tuple, rows[idx]['geometry']['paths'][0])) == lines[idx]
    for table, keys, name in [('AccessTime', ('AccessTimeID', 'AccessTimeType'), 'live.1005'),
                              ('AccessTimeDetails', ('AccessTimeID', 'DayCode', 'FromTime', 'ToTime'), 'live.1006')]:
        assert {tuple(a[k] for k in keys) for a in access[table]} == {
            tuple(r['attributes'][k] for k in keys) for r in read(name)['features']}
    result = read('bridge.json')
    assert result['spatialReference']['latestWkid'] == 2326
    footprints = {r['attributes']['STR_NO']: Polygon(r['geometry']['rings'][0])
                  for r in result['features'] if r['attributes']['STR_NO'] in ('KF35', 'KF35A')}
    for idx, structure in [(240019462, 'KF35'), (240020362, 'KF35'), (240019430, 'KF35A')]:
        mid = LineString(lines[idx]).interpolate(.5, normalized=True)
        assert footprints[structure].contains(Point(mid.x, mid.y))
    print(f'Checked {len(ids)} LandsD segments, 3 access rules, KF35/35A and both CTB stops.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--survey', type=Path, help='Directory of independent query snapshots')
    args = parser.parse_args()
    payload = build(args.survey)
    raw = (json.dumps(payload, ensure_ascii=False, indent=1)+'\n').encode()
    if args.check:
        if TARGET.read_bytes() != raw:
            parser.error(f'{TARGET.name} differs from the archive-derived walk')
    else:
        TARGET.write_bytes(raw)
    print('33 legs, 429.70 m, two staircases.', TARGET.name, hashlib.sha256(raw).hexdigest())
