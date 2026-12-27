"""Derive scenery around the A21, without generating game heights or moving the road."""
import argparse
import json
from math import atan2, cos, hypot, radians, sin
from pathlib import Path

import osmium
from pyproj import Transformer
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import polygonize, substring, unary_union

from build_airport_bus import DIGEST, ROOT, sha

TARGET = ROOT / 'flyover-city.json'
# Raised terraces on the Tsing Yi tunnel approach are modelled with the tunnel.
TUNNEL = {249095484, 249095494, 1199676562, 1199676563, 1199676564, 557856025}
# Irregular, important or frontage-specific footprints are authored separately.
DETAIL = {
    205717579, 449045502, 1369666847, 230401302, 374446716,  # port warehouses
    232252505, 232252508, 232252509, 232252510, 232252511, 232252512, 102240442,  # AquaMarine, Hoi Lai
    1021169189, 1021169190, 1021169191, 1021169192, 1021169193,  # Hoi Tak, Hoi Tat
    174037675, 858895719, 858895720, 746325649, 30658239, 174629895,  # school, courts, fire, hotel, Pioneer
}


def number(value):
    try:
        return float(value)
    except ValueError:
        return 0


def coords(geom):
    return [[round(x, 2), round(z, 2)] for x, z in geom.coords]


def build(pbf):
    route = ROOT / 'airport-bus.json'
    source = json.loads(route.read_bytes())
    assert sha(pbf) == source['source']['osmSha256'] == DIGEST
    trace = LineString([row[1:] for row in source['trace']])
    design = json.loads((ROOT / 'harbour-links.json').read_bytes())['design']
    t = radians(design['cantDegrees'])
    e0, n0 = design['originEN']
    assert design['scale'] == .45
    transform = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True)

    def stage(n):
        e, m = transform.transform(n.lon, n.lat)
        e, m = e - e0, m - n0
        return [round(.45 * (sin(t)*e - cos(t)*m) - 5.4, 2),
                round(-.45 * (cos(t)*e + sin(t)*m) + 11.09, 2)]

    def inside(n):
        return 114.074 < n.lon < 114.189 and 22.30 < n.lat < 22.383

    # Outside the close-up sets, preserve oriented dimensions. The right-hand
    # carriageway has a wider exclusion zone. Join bends with round caps so a
    # polygon behind one tangent cannot enter the neighbouring one.
    limits = [substring(trace, 10330, 12610).buffer(18.1),
              substring(trace, 12580, 14130).buffer(15.8),
              substring(trace, 14104, 14300).buffer(20)]
    strip = unary_union(limits)
    side = substring(trace, 10330, 14226)
    extent = box(-3660, -331, -1008, 2730)
    edges, peaks, buildings, details, roads = {}, [], [], {}, []
    parks, tracks = [], []
    greenspace = {'wood', 'scrub', 'grass', 'forest', 'park', 'pitch', 'recreation_ground', 'sports_centre'}
    catchment = side.buffer(720)
    # Ignore the dense, hand-built Mong Kok block and its own outer ring.
    exclude = box(-1085, -415, -860, 430)

    class Survey(osmium.SimpleHandler):
        def node(self, n):
            if n.tags.get('natural') != 'peak' or not inside(n.location):
                return
            x, z = stage(n.location)
            if side.distance(Point(x, z)) < 720 and extent.contains(Point(x, z)):
                peaks.append([n.id, x, z, number(n.tags.get('ele', ''))])

        def way(self, w):
            if len(w.nodes) < 2 or w.id in TUNNEL:
                return
            shore = w.tags.get('natural') == 'coastline'
            patch = w.tags.get('natural') or w.tags.get('leisure') or w.tags.get('landuse')
            bmx = w.tags.get('sport') == 'bmx' and w.tags.get('leisure') == 'track'
            solid = w.tags.get('building') or w.id == 1369666847
            ground = w.tags.get('highway') in {'motorway', 'trunk', 'primary', 'secondary', 'tertiary'} \
                and 'bridge' not in w.tags and 'tunnel' not in w.tags
            if not (shore or solid or ground or bmx or patch in greenspace):
                return
            if not (any(inside(n) for n in w.nodes) if shore else inside(w.nodes[0])):
                return
            if shore:
                edge = LineString([stage(n) for n in w.nodes])
                if edge.intersects(extent):
                    edges[w.id] = edge
                return
            if not catchment.contains(Point(*stage(w.nodes[0]))):
                return
            if bmx:
                line = LineString([stage(n) for n in w.nodes])
                if 10740 < trace.project(line.centroid) < 10900:
                    tracks.append([w.id, coords(line.simplify(.48))])
                return
            if patch in greenspace and not solid:
                if len(w.nodes) >= 4 and w.is_closed():
                    poly = Polygon([stage(n) for n in w.nodes])
                    if 10640 < trace.project(poly.centroid) < 13925 and poly.distance(side) < 235 \
                            and 110 < poly.area < 70000 and poly.is_valid and not poly.intersects(exclude):
                        form = poly.simplify(1.38).exterior
                        parks.append([w.id, patch, coords(form)[:-1]])
                return
            if ground:
                line = LineString([stage(n) for n in w.nodes])
                if line.length < 18 or line.distance(side) > 135 or exclude.intersects(line):
                    return
                s = trace.project(line.centroid)
                if 10660 < s < 12560 or 13475 < s < 13890:
                    roads.append([w.id, coords(line.simplify(1.2))])
                return
            if len(w.nodes) < 4 or not w.is_closed() or solid in {'no', 'roof', 'bridge'}:
                return
            if w.tags.get('location') == 'underground' or number(w.tags.get('layer', '')) < 0:
                return
            poly = Polygon([stage(n) for n in w.nodes])
            if poly.area < 19:
                return
            s = trace.project(poly.centroid)
            if w.id in DETAIL:
                # A facade can refer to these points even if its precise
                # compressed footprint later needs hand-cut pavement clearance.
                details[w.id] = [round(s, 2), coords(poly.simplify(.65).exterior)[:-1]]
                return
            if not 10320 < s < 14230:
                return
            d = poly.distance(side)
            if d > 680 or poly.area < (54 if d < 95 else 109 if d < 205 else 218 if d < 340 else 430):
                return
            bounds = poly.minimum_rotated_rectangle
            if bounds.intersects(strip) or bounds.intersects(exclude):
                return
            x, z = bounds.centroid.coords[0]
            (a, b), (c, e), (f, g) = bounds.exterior.coords[:3]
            width, depth = hypot(c-a, e-b), hypot(f-c, g-e)
            if min(width, depth) < 2.5 or max(width, depth) > 188:
                return
            kind = 1 if solid in ('industrial', 'warehouse', 'manufacture') or poly.area > 2300 and s < 12400 \
                else 2 if solid in ('school', 'university', 'public', 'hospital') else 0
            buildings.append([w.id, round(x, 2), round(z, 2), round(width, 2), round(depth, 2),
                              round(atan2(b-e, c-a), 5), number(w.tags.get('height', '')),
                              number(w.tags.get('building:levels', '')), kind, round(d)])

    Survey().apply_file(str(pbf), locations=True)
    assert details.keys() == DETAIL
    # Anchors on known dry land choose the landward polygons without guessing
    # winding from the mirrored stage coordinates. Leave the typhoon shelter open.
    faces = list(polygonize(unary_union([*edges.values(), extent.exterior])))
    land = []
    for anchor in [(-2729, 1700), (-2675, 2260), (-1050, 1230)]:
        site, = [p for p in faces if p.contains(Point(anchor))]
        assert not site.interiors and site.area > 24000
        land.append(coords(site.simplify(2.25).normalize().exterior)[:-1])
    assert len(land) == 3 and len(buildings) > 360
    return {
        'source': {'osmSha256': DIGEST, 'routeSha256': sha(route), 'coastWays': sorted(edges),
                   'attribution': '© OpenStreetMap contributors. ODbL.'},
        'units': 'Game X/Z; yaw radians. Raw OSM height/ele in metres (0 missing). No ground elevation model.',
        'land': land,
        'peakFields': ['node', 'x', 'z', 'ele'],
        'peaks': sorted(peaks),
        'buildingFields': ['way', 'x', 'z', 'width', 'depth', 'yaw', 'height', 'levels', 'industrial1Civic2', 'distance'],
        'buildings': sorted(buildings),
        'detailedFields': ['projectedS', 'outlineXZ'],
        'detailed': dict(sorted(details.items())),
        'roadFields': ['way', 'centreXZ'],
        'roads': sorted(roads),
        'parkFields': ['way', 'kind', 'outlineXZ'],
        'parks': sorted(parks),
        'trackFields': ['way', 'centreXZ'],
        'tracks': sorted(tracks),
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('pbf', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    city = build(args.pbf)
    text = json.dumps(city, ensure_ascii=False, separators=(',', ':')) + '\n'
    if args.check:
        assert TARGET.read_text(encoding='utf-8') == text, f'Stale {TARGET}'
    else:
        TARGET.write_text(text, encoding='utf-8')
    print('Verified', len(city['buildings']), 'outer envelopes,', len(city['detailed']), 'frontages,',
          len(city['roads']), 'surface roads and', len(city['peaks']), 'peaks')
