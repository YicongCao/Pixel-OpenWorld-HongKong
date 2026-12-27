"""Extract the A21 coast, rail traces and peak observations around north Lantau."""
import argparse
import json
from math import atan2, hypot
from pathlib import Path

import osmium
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import polygonize, split, substring, unary_union

from build_airport_bus import DIGEST, ROOT, projection, sha

TARGET = ROOT / 'lantau-shore.json'
# Visible from the moving coach. Suppress sidings, tunnels and construction.
WAYS = {219994040, 219993789, 219994059, 219993851, 219993794, 219993841,
        219993715, 219993718, 31889960, 334664293, 447055337, 232594419}


def coords(shape):
    return [[round(x, 2), round(z, 2)] for x, z in shape.coords]


def survey(pbf):
    assert sha(pbf) == DIGEST
    transform, stage = projection()
    route = ROOT / 'airport-bus.json'
    trace = LineString([v[1:] for v in json.loads(route.read_bytes())['trace']])
    side = substring(trace, 2320, 6880)
    extent = box(-3600, 5100, -1100, 11300)
    ways, coast, peaks, shells = {}, {}, [], []

    def inside(n):
        return n.valid() and 113.87 < n.lon < 114.055 and 22.245 < n.lat < 22.38

    def pt(n):
        return stage(*transform.transform(n.lon, n.lat))

    class North(osmium.SimpleHandler):
        def node(self, n):
            if n.tags.get('natural') == 'peak' and n.tags.get('ele') and inside(n.location):
                p = pt(n.location)
                if side.distance(Point(p)) < 720 and p[1] > 5730:
                    peaks.append([n.id, *p, float(n.tags['ele'])])

        def way(self, w):
            if w.id not in WAYS and w.tags.get('natural') != 'coastline' and not w.tags.get('building'):
                return
            if not any(inside(n.location) for n in w.nodes):
                return
            path = [pt(n.location) for n in w.nodes if n.location.valid()]
            if len(path) < 2:
                return
            line = LineString(path)
            if w.id in WAYS:
                ways[w.id] = coords(line.simplify(.63))
            elif w.tags.get('natural') == 'coastline' and extent.intersects(line):
                coast[w.id] = extent.intersection(line)
            elif w.tags.get('building') not in (None, 'construction') and line.is_ring:
                shape = Polygon(path)
                if shape.area < 73 or shape.distance(side) > 249:
                    return
                # Stage the counterparts to the maintenance yards and the
                # residential blocks across the water, away from the road.
                if not 7010 < shape.centroid.y < 9560:
                    return
                rect = shape.minimum_rotated_rectangle
                if side.distance(rect) < 24 or shape.area < .52 * rect.area:
                    return
                a, b, c = list(rect.exterior.coords)[:3]
                x, z = rect.centroid.coords[0]
                shells.append([w.id, round(x, 2), round(z, 2), round(hypot(b[0]-a[0], b[1]-a[1]), 2),
                               round(hypot(c[0]-b[0], c[1]-b[1]), 2), round(atan2(a[1]-b[1], b[0]-a[0]), 5)])

    North().apply_file(str(pbf), locations=True)
    assert set(ways) == WAYS
    polygons = sorted(polygonize(unary_union([extent.boundary, *coast.values()])), key=lambda p: -p.area)
    _, land, air = polygons[:3]
    assert land.contains(trace.interpolate(4800)) and air.contains(trace.interpolate(330))
    # Terminate at the same sea wall joint as the Hong Kong Port model.
    left, right = [-2366.1747, 10192.1537], [-2434.0517, 10159.4376]
    seam = LineString([[left[0]+2, left[1]+1], [right[0]-2, right[1]-1]])
    island, = [p for p in split(air, seam).geoms if p.contains(trace.interpolate(333))]
    mainland = land.intersection(box(-3600, 6065, -1100, 11021))
    panels = []
    for z in range(6065, 10200, 510):
        patch = mainland.intersection(box(-3600, z, -1100, z+510))
        for p in getattr(patch, 'geoms', [patch]):
            if p.area > 2000:
                panels.append(coords(p.simplify(3.0).normalize().exterior)[:-1])
    return {
        'source': dict(osmSha256=DIGEST, routeSha256=sha(route), coastline=sorted(coast),
                       attribution='© OpenStreetMap contributors. ODbL.'),
        'units': 'Projected game XZ. Peak ele from OSM in metres, not a surveyed terrain model.',
        'air': coords(island.simplify(1.16).normalize().exterior)[:-1],
        'land': panels, 'peaks': sorted(peaks), 'features': ways, 'buildings': sorted(shells),
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('pbf', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = survey(args.pbf)
    output = json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n'
    if args.check:
        assert TARGET.read_text() == output, f'Stale {TARGET}'
    else:
        TARGET.write_text(output, encoding='utf-8')
    print(len(data['land']), 'patches,', len(data['peaks']), 'peaks,', len(data['buildings']), 'buildings')
