"""Offline verification of H2 across Victoria Harbour and the walk to Hung Hom D1."""
import argparse
import hashlib
import json
import math
from pathlib import Path

from pyproj import Transformer

ROOT = Path(__file__).resolve().parents[1]
HK = ROOT / 'data/hong-kong'
BLOCK = ROOT / 'data/blocks/tst-canton-demo'
TARGET = BLOCK / 'cross-harbour.json'
INDEX = ROOT / 'references/blocks/tst-canton-demo/cross-harbour.md'
STAIRS = [290049265, 240016095, 240015842, 290048761, 240015954, 240015835,
          240016149, 240015847, 240016018]


def distance(points):
    return round(sum(map(math.dist, points, points[1:])), 2)


def build():
    hashes = {}

    def read(p):
        data = p.read_bytes()
        hashes[str(p.relative_to(ROOT))] = hashlib.sha256(data).hexdigest()
        return json.loads(data)

    raw = INDEX.read_text(encoding='utf8').split('```json\n', 1)[1].split('\n```', 1)[0]
    hashes[str(INDEX.relative_to(ROOT))+'#json'] = hashlib.sha256(raw.encode()).hexdigest()
    ext = json.loads(raw)
    origin = read(BLOCK / 'harbour-links.json')['design']
    project = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True)
    e0, n0 = origin['originEN']
    t = math.radians(origin['cantDegrees'])
    assert origin['scale'] == .45 and ext['sr'] == 2326

    def stage(q):
        e, n = q[0]-e0, q[1]-n0
        x = round(.45 * (math.sin(t) * e - math.cos(t) * n), 2)
        z = round(-.45 * (math.cos(t) * e + math.sin(t) * n) + 1.70, 2)
        mix = max(0, (x+199.52)/256.38 if x < 56.86 else (227.26-x)/170.4)
        return [round(x+(.2 if x > 56.86 else -5.4)*(1-mix), 2), round(z+9.39-3.96*mix, 2)]

    assert (ext['tdId'], ext['tdDirection'], ext['objectId']) == (8221, 1, 1118)
    assert ext['tdRows'] == [[9,1279,3], [10,9014,3], [11,7136,3], [12,3022,3], [13,360,1]]
    bounds = read(HK / 'manifest.json')['selection_bbox_crs84']
    archive = read(BLOCK / 'transport-v1/h2-inbound.json')['data'][8:13]
    original = read(HK / 'transport/bus.json')['route_stops_in_region']
    local = {int(s['STOP_SEQ']): int(s['STOP_ID']) for s in original if s['ROUTE_ID'] == '8221'
             and s['ROUTE_SEQ'] == '1' and int(s['STOP_SEQ']) >= 9}
    assert local == {9:1279, 10:9014}
    legs = ext['paths']
    assert [len(s) for s in legs] == [142, 62, 73, 142]
    assert all(a[-1] == b[0] for a, b in zip(legs, legs[1:]))
    stops, doors = [], []
    for i, (seq, code, name, lon, lat) in enumerate(ext['ctbRows']):
        row = archive[i]
        td_seq, td_id, rule = ext['tdRows'][i]
        assert row['stop'] == code and row['dir'] == 'I' and row['route'] == 'H2'
        assert row['seq'] == td_seq == seq-1
        xy = project.transform(lon, lat)
        assert (bounds[0] <= lon <= bounds[2] and bounds[1] <= lat <= bounds[3]) == (td_seq in local)
        node = legs[i][0] if i < len(legs) else legs[-1][-1]
        stops.append(dict(id=code, name=name, ctbSeq=td_seq, observedSeq=seq, tdId=td_id,
                          pickDrop=rule, en=[round(v, 3) for v in xy], tdRouteNode=node,
                          offsetM=round(math.dist(xy, node), 2)))
        doors.append(stage(xy))
    sections = ext['boreWays']
    assert [s[1:3] for s in sections] == [[-2,2]]*3 + [[-1,3]]
    assert all(a[-2:] == b[3:5] for a, b in zip(sections, sections[1:]))
    paths = {f['properties']['PedestrianRouteID']: f for f in read(HK / 'pedestrian/paths-hk1980.json')['paths']}
    points = []
    for key in STAIRS:
        item = paths[key]
        row = item['properties']
        assert row['Enabled'] == row['Location'] == 1 and row['Direction'] == 0 and not row['AccessTimeID']
        step = item['geometry']['coordinates'][0]
        if points:
            assert points[-1] == step[0]
        points.extend(step[1:] if points else step)
    assert paths[240015835]['properties']['FeatureType'] == 12
    walk = dict(routeIDs=STAIRS, lengthM=distance(points), startENH=points[0], endENH=points[-1])
    return dict(sourceSha256=hashes, reference=dict(route='H2 I, TD 8221-1', crs='EPSG:2326, 3DPN original H',
                stops=stops, lengthsM=[distance(s) for s in legs], tunnel=sections, walkToD1=walk),
                design=dict(mapping='harbour-links projected XZ before road widening, not playable coordinates',
                            stopXZ=doors, tunnelXZ=[stage(sections[0][3:5]), stage(sections[-1][-2:])],
                            walkXZ=[stage(q) for q in points], tdXZ=[[stage(q) for q in leg] for leg in legs]))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    result = build()
    text = json.dumps(result, indent=2, ensure_ascii=False)+'\n'
    if args.check:
        assert TARGET.read_text(encoding='utf8') == text, f'Outdated {TARGET}'
    else:
        TARGET.write_text(text, encoding='utf8')
    print(result['reference']['lengthsM'], result['reference']['walkToD1']['lengthM'])
