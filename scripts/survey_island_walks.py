"""Read three outdoor 3DPN candidates on Hong Kong Island. No files are written.

Usage: python3 scripts/survey_island_walks.py [path/to/3dpn.zip] [--ids]
"""
import argparse
from collections import Counter, defaultdict
from functools import lru_cache
import hashlib
import heapq
import json
import math
from pathlib import Path
import re
import zipfile

from pyproj import Transformer

from build_mody_walk import BLOCK, ROOT, projection

SHA256 = '3aea6f3a393475c83386150ce5834eeb714b1d8ac834e8bcabff241741fc70e1'
PREFIX = '3DPN_P2_GeoJSON/'
# Use surveyed outdoor endpoints, not a nearest-node join to a building.
# All six anchors refer to the first vertex of the source line.
PAIRS = [
    ('波斯富街至菲林明道 45E 過路處', 280009275, 280003909),
    ('中環站 A 附近至金鐘站 A 附近', 250011451, 250018412),
    ('港灣道會展附近至添馬公園', 280004629, 250016654),
]


def records(archive):
    # Stream the fixed, hash-checked file, including the first and last row.
    # Check the count so a different indentation cannot silently drop features.
    with archive.open(PREFIX+'PedestrianRoute.geojson') as stream:
        data = stream.read(1 << 20)
        header, data = data.split(b'"features": [\n    {', 1)
        assert b'CRS84' in header
        count = 0
        while True:
            chunk = stream.read(1 << 20)
            parts = (data+chunk).split(b'\n    },\n    {')
            data = parts.pop()
            if not chunk:
                parts.append(data.rsplit(b'\n    }', 1)[0])
            for row in parts:
                count += 1
                # Cheap bounding prefilter on the first coordinate, followed
                # by the exact study window in load_network below.
                if re.search(rb'114\.1[4-9]\d*,\s+22\.2[789]', row):
                    yield json.loads(b'{'+row+b'}')
            if not chunk:
                break
        assert count == 465892, count


@lru_cache(maxsize=None)
def metric(p):
    return (*transform(*p[:2]), p[2])


transform = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True).transform


def load_network(archive):
    graph, ends, attrs = defaultdict(list), {}, {}
    for row in records(archive):
        a, g = row['properties'], row['geometry']
        if (a['Enabled'], a['Direction'], a['Location']) != (1, 0, 1):
            continue
        if g['type'] != 'LineString' or a['FeatureType'] == 10:
            continue
        points = list(map(tuple, g['coordinates']))
        lon, lat, _ = points[0]
        if not (114.147 < lon < 114.193 and 22.270 < lat < 22.299):
            continue
        i = a['PedestrianRouteID']
        assert i not in attrs and all(len(p) == 3 for p in points)
        attrs[i] = a
        u, v = ends[i] = points[0], points[-1]
        length = sum(math.dist(metric(p), metric(q)) for p, q in zip(points, points[1:]))
        # Preserve the exact CRS84 + H tuples for topology, even on bridges.
        graph[u].append((v, length, i))
        graph[v].append((u, length, -i))
    return graph, ends, attrs


def shortest(graph, start, end):
    heap = [(0, start)]
    best, back = {start: 0}, {}
    while heap:
        d, node = heapq.heappop(heap)
        if d > best[node]:
            continue
        if node == end:
            path = []
            while node != start:
                node, i = back[node]
                path.append(i)
            return d, path[::-1]
        for target, w, i in graph[node]:
            if d+w < best.get(target, math.inf):
                best[target], back[target] = d+w, (node, i)
                heapq.heappush(heap, (d+w, target))
    raise ValueError('No two-way outdoor route in the study window')


def survey(path, show_ids):
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA256:
        raise ValueError('3DPN snapshot differs from the 2026-09-16 release')
    stage = projection(json.loads((BLOCK/'harbour-links.json').read_bytes())['design'])

    def point(p):
        return [*stage(metric(p)), p[2]]  # game X/Z reference, unscaled HKPD

    with zipfile.ZipFile(path) as archive:
        graph, ends, attrs = load_network(archive)

        def table(name):
            items = json.loads(archive.read(PREFIX+name+'.geojson'))['features']
            return [r['properties'] for r in items]

        rules = {a['AcsTimeID']: a for a in table('AccessTime')}
        times = table('AccessTimeDetails')

    print(f'Outdoor edges: {len(attrs)}. X Z HKPD(m). Negative IDs run backwards.')
    for name, first, last in PAIRS:
        start, end = ends[first][0], ends[last][0]
        distance, route = shortest(graph, start, end)
        assert math.isclose(distance, shortest(graph, end, start)[0])
        rows = [attrs[abs(i)] for i in route]
        print(f'\n{name}: {first} {point(start)} -> {last} {point(end)}')
        print(f'{len(rows)} segments, {distance:.2f} m, both directions')
        print('FeatureType:', dict(sorted(Counter(r['FeatureType'] for r in rows).items())))
        print('Stairs:', [i for i in route if attrs[abs(i)]['FeatureType'] == 12])
        print('Via:', ' → '.join(dict.fromkeys(r.get('AliasNameTC') or '—' for r in rows)))
        access = sorted({r['AccessTimeID'] for r in rows if r.get('AccessTimeID')})
        print('AccessTimeID:', access)
        for k in access:
            rule = rules[k]
            slots = [(a['DayCode'], a['FromTime'], a['ToTime']) for a in times if a['AcsTimeID'] == k]
            assert slots
            print(k, rule['DescTC'], rule['AcsTimeTyp'], slots,
                  [i for i in route if attrs[abs(i)].get('AccessTimeID') == k])
        if show_ids:
            print('Signed route:', *route)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', nargs='?', type=Path, default=ROOT/'.local/bbi/3dpn.zip')
    parser.add_argument('--ids', action='store_true', help='Include all signed pedestrian route IDs')
    args = parser.parse_args()
    survey(args.archive, args.ids)
