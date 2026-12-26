"""Rebuild the outer skyline and verify two Mong Kok pavement connections offline."""
import argparse
import hashlib
import json
from math import cos, radians, sin
from pathlib import Path

from pyproj import Transformer

ROOT = Path(__file__).resolve().parents[1]
HK = ROOT / 'data/hong-kong'
BLOCK = ROOT / 'data/blocks/tst-canton-demo'
TARGET = BLOCK / 'mong-kok-backdrop.json'
PROJECT = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True)


def derive():
    hashes = {}

    def load(file):
        source = file.read_bytes()
        hashes[str(file.relative_to(ROOT))] = hashlib.sha256(source).hexdigest()
        return json.loads(source)

    design = load(BLOCK / 'harbour-links.json')['design']
    e0, n0 = design['originEN']
    t = radians(design['cantDegrees'])
    assert design['scale'] == .45

    def stage(e, n):
        # The selected block lies entirely beyond the local Haiphong blend.
        e, n = e - e0, n - n0
        return [round(.45 * (sin(t) * e - cos(t) * n) - 5.4, 2),
                round(-.45 * (cos(t) * e + sin(t) * n) + 11.09, 2)]

    def project(point):
        return stage(*PROJECT.transform(*point))

    entrances = load(HK / 'street-life/rail-entrance-candidates.geojson')['features']
    station = next(q for q in entrances if q['properties']['source_id'] == 'osm:node:1277848672')
    assert station['properties']['tags']['ref'] == 'D3'
    door = project(station['geometry']['coordinates'])
    assert door == [-986.79, -218.21]

    links = {}
    paths = [240007476, 240007477, 240007475, 240006157, 240007224, 240007223, 240006053]
    for path in load(HK / 'pedestrian/paths-hk1980.json')['paths']:
        p = path['properties']
        key = p['PedestrianRouteID']
        if key not in paths:
            continue
        assert p['Enabled'] == 1 and p['Direction'] == 0 and p['Location'] == 1
        assert p['StreetNameTC'] == '西洋菜南街'
        lines = path['geometry']['coordinates']
        assert len(lines) == 1
        links[key] = [stage(*v[:2]) for v in (lines[0][0], lines[0][-1])]
    assert set(paths) == links.keys()
    for chain in (paths[:4], paths[4:]):
        for a, b in zip(chain, chain[1:]):
            assert len({tuple(x) for x in links[a] + links[b]}) == 3, (a, b)

    # Keep only the distant ring. Close hand-built facades and the two road
    # corridors have separate clearance tests and should never be overwritten.
    ring = []
    for row in load(HK / 'osm/buildings.geojson')['features']:
        for index, polygon in enumerate(row['geometry']['coordinates']):
            u, v = project(polygon[0][0])
            if not (-1125 < u < -759 and -428 < v < -174):
                continue
            xs, zs = zip(*(project(point) for point in polygon[0]))
            a, b, c, d = min(xs), max(xs), min(zs), max(zs)
            if a < -1082 or b > -802 or c < -379 or d > -204:
                continue
            if b > -1007 and a < -866 and d > -304:
                continue
            if b - a < 2 or d - c < 2:
                continue
            ring.append([int(row['properties']['osm_id']), index, a, b, c, d])

    assert len(ring) > 40
    return {
        'sources': hashes,
        'attribution': '© OpenStreetMap contributors (ODbL), Lands Department 3D Pedestrian Network',
        'units': 'Game X/Z, horizontal projection only. No HKPD heights.',
        'station': {'source': station['properties']['source_id'], 'projected': door},
        'pavements': links,
        'bounds': ['osmId', 'part', 'minX', 'maxX', 'minZ', 'maxZ'],
        'ring': sorted(ring),
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    info = derive()
    out = json.dumps(info, indent=2, ensure_ascii=False) + '\n'
    if args.check:
        assert TARGET.read_text(encoding='utf-8') == out, f'Outdated {TARGET}'
    else:
        TARGET.write_text(out, encoding='utf-8')
    print('Verified D3, two pavement chains and', len(info['ring']), 'building envelopes')
