"""Validate the H2 northbound stops, road topology and separate public walkway."""
import argparse
import hashlib
import json
import math
from pathlib import Path

from pyproj import Transformer
from shapely.geometry import LineString, Point
from shapely.ops import substring

ROOT = Path(__file__).resolve().parents[1]
BLOCK = ROOT / 'data/blocks/tst-canton-demo'
HK = ROOT / 'data/hong-kong'
INDEX = ROOT / 'references/blocks/tst-canton-demo/kowloon-drive.md'
TARGET = BLOCK / 'kowloon-drive.json'
PROJECT = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True)

# Each end way is clipped at the operator stop. Preserve shared terminal ways.
ROADS = [
    [116287420, 442616752, 493061949, 709674328, 709674329, 709674332, 709674330,
     857204679, 100220088, 152073849, 100220097, 493089593, 857204677, 124697423],
    [124697423, 524481545, 102833832, 102640456, 102674733, 863479726, 1204058023,
     1204058022, 1204058021, 1204058020, 1204058015, 523909551, 102506132],
    [102506132, 102506130, 1200878752, 30658263, 311890779, 102640453, 102441821],
    [102441821, 1200878747, 1200878748, 150771591, 311890775, 1200878735, 441107643,
     99517996, 1214742153, 641655936, 101176342, 970635262, 1200967499, 1200967498,
     30149054, 314015212, 102411824, 102411827, 102411838, 30148520, 1200967497,
     263841398, 278015434, 947213767, 947213765, 947213764, 30343509, 1196816168,
     282735527, 30343553, 30658221, 1462422342, 1196816171, 251340013, 1196816172,
     30658225, 1196816170, 1196816178, 282735525, 1196816176, 1196816175, 282735519,
     1160865424, 151226305, 901557026, 274282134, 274311250, 274313051, 864696309,
     864696303, 864696302, 1204054275, 864198731, 864198727],
    [864198727, 28112961, 1160866947, 1160866946, 1262589490, 1262589466, 151231676,
     1262589476, 1262589475, 1262589474, 790783028],
]
# Signed 3DPN route IDs. No assumption of a public indoor path from the kerb.
BRIDGE = [290048221, 290029371, 290029360, -290029359, -290029363, -290029366,
          -290029367, -290029368, -290029353, 290029352, 290008870, 290008883,
          290008887, -290008889, -290008886]


def joined(groups):
    out = []
    for seq in groups:
        if out:
            assert out[-1] == seq[0], (out[-1], seq[0])
        out.extend(seq[1:] if out else seq)
    return out


def build():
    hashes = {}

    def source(file):
        data = file.read_bytes()
        hashes[str(file.relative_to(ROOT))] = hashlib.sha256(data).hexdigest()
        return json.loads(data)

    raw = INDEX.read_text(encoding='utf-8').split('```json\n', 1)[1].split('\n```', 1)[0]
    hashes[str(INDEX.relative_to(ROOT)) + '#json'] = hashlib.sha256(raw.encode()).hexdigest()
    ext = json.loads(raw)
    harbour = source(BLOCK / 'harbour-links.json')['design']
    e0, n0 = harbour['originEN']
    t = math.radians(harbour['cantDegrees'])
    assert harbour['scale'] == .45

    def stage(q):
        e, n = q[0] - e0, q[1] - n0
        x = round(.45 * (math.sin(t) * e - math.cos(t) * n), 2)
        z = round(-.45 * (math.cos(t) * e + math.sin(t) * n) + 1.70, 2)
        blend = max(0, (x + 199.52) / 256.38 if x < 56.86 else (227.26 - x) / 170.4)
        return [round(x + (.20 if x > 56.86 else -5.40) * (1 - blend), 2),
                round(z + 9.39 - 3.96 * blend, 2)]

    archive = source(BLOCK / 'transport-v1/h2-inbound.json')['data'][:6]
    td = source(HK / 'transport/bus.json')
    rows = sorted((s for s in td['route_stops_in_region'] if s['ROUTE_ID'] == '8221'
                   and s['ROUTE_SEQ'] == '1' and int(s['STOP_SEQ']) <= 6), key=lambda s: int(s['STOP_SEQ']))
    positions = {s['STOP_ID']: [int(s['X']), int(s['Y'])] for s in td['stops']}
    assert [s['STOP_ID'] for s in rows] == ['13236', '4232', '4028', '866', '10000065', '10000140']
    assert [s['STOP_PICK_DROP'] for s in rows] == ['2'] + ['3'] * 5
    assert (ext['routeId'], ext['routeSeq'], ext['shapeSR']) == (8221, 1, 2326)
    assert len(ext['paths']) == 5
    joined(ext['paths'])
    ways = {int(f['properties']['osm_id']): f for f in source(HK / 'osm/roads.geojson')['features']}

    def coords(i):
        assert ways[i]['properties']['oneway'] in ('B', 'F')
        return [PROJECT.transform(*q) for q in ways[i]['geometry']['coordinates']]

    ids = [leg[0] for leg in ROADS] + [ROADS[-1][-1]]
    reference, points, anchors = [], [], []
    for i, (code, name, lon, lat) in enumerate(ext['ctbStops']):
        assert archive[i]['route'] == 'H2' and archive[i]['dir'] == 'I'
        assert int(archive[i]['seq']) == i+1 and archive[i]['stop'] == code == ext['ctbOrder'][i+1]
        xy = PROJECT.transform(lon, lat)
        centre = LineString(coords(ids[i]))
        q = centre.interpolate(centre.project(Point(xy)))
        assert q.distance(Point(xy)) < 8
        points.append(q)
        at = positions[rows[i]['STOP_ID']]
        reference.append(dict(ctbId=code, name=name, archivedSeq=i+1, observedSeq=i+2, tdId=rows[i]['STOP_ID'],
                              pickDrop=rows[i]['STOP_PICK_DROP'], ctbEN=[round(v, 3) for v in xy], tdEN=at,
                              separationM=round(math.dist(xy, at), 2), toRoadM=round(q.distance(Point(xy)), 2)))
        anchors.append(dict(ctb=stage(xy), centre=stage(q.coords[0])))
    roads, sampled = [], []
    for i, leg in enumerate(ROADS):
        chain = LineString(joined(coords(k) for k in leg))
        clipped = substring(chain, chain.project(points[i]), chain.project(points[i+1]))
        assert clipped.distance(points[i]) < .001 and clipped.distance(points[i+1]) < .001
        td_line = LineString(ext['paths'][i])
        assert clipped.hausdorff_distance(td_line) < 50
        layers = [k for k in leg if int(ways[k]['properties']['layer'])]
        roads.append(dict(ways=leg, elevated=layers, lengthM=round(clipped.length, 2),
                          tdLengthM=round(td_line.length, 2)))
        sampled.append([stage(q) for q in clipped.simplify(.75).coords])
    assert [k for leg in roads for k in leg['elevated']] == [1462422342, 1196816171]
    paths = {f['properties']['PedestrianRouteID']: f for f in source(HK / 'pedestrian/paths-hk1980.json')['paths']}
    segments = []
    for k in BRIDGE:
        f = paths[abs(k)]
        row = f['properties']
        assert row['Location'] == row['Enabled'] == 1 and row['Direction'] == 0
        assert not row['AccessTimeID']
        segments.append(f['geometry']['coordinates'][0][::1 if k > 0 else -1])
    chain = joined(segments)
    landings = [line[0] for line in segments] + [chain[-1]]
    walk = dict(ids=BRIDGE, length3dM=round(sum(map(math.dist, chain, chain[1:])), 2),
                endpointsENH=[[round(v, 3) for v in q] for q in landings])
    return dict(sourceSha256=hashes, reference=dict(crs='EPSG:2326 metres, original 3DPN heights',
                route='CTB H2 inbound / TD 8221-1', stops=reference, roads=roads, artistSquareBridge=walk),
                design=dict(projection='harbour-links; X south, -Z east. Reference projections before staging.',
                            stopsXZ=anchors, roadXZ=sampled, pedestrianXZ=[stage(q) for q in landings]))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    result = build()
    data = json.dumps(result, indent=2, ensure_ascii=False) + '\n'
    if args.check:
        assert TARGET.read_text(encoding='utf-8') == data, f'Outdated {TARGET}'
    else:
        TARGET.write_text(data, encoding='utf-8')
    print('Checked six stops, five road chains and the Artist Square Bridge')
