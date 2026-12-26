"""Build the southbound Canton Road reference and the separate stage transform."""
import hashlib
import json
from pathlib import Path

from pyproj import Transformer
from shapely.geometry import LineString, Point

ROOT = Path(__file__).resolve().parents[1]
BLOCK = ROOT / 'data/blocks/tst-canton-demo'
HK = ROOT / 'data/hong-kong'
hashes = {}


def source(path):
    raw = path.read_bytes()
    hashes[str(path.relative_to(ROOT))] = hashlib.sha256(raw).hexdigest()
    return json.loads(raw)


def build():
    layout = source(BLOCK / 'layout.json')
    roads = source(HK / 'osm/roads.geojson')['features']
    ways = {int(f['properties']['osm_id']): f for f in roads}
    transport = BLOCK / 'transport-v1'
    stop_order = source(transport / 'h2-inbound.json')['data']
    assert [s['stop'] for s in stop_order[6:8] if s['route'] == 'H2' and s['dir'] == 'I'] == ['001403', '001402']
    project = Transformer.from_crs('OGC:CRS84', 'EPSG:2326', always_xy=True)

    def projected(way):
        return [project.transform(*p) for p in ways[way]['geometry']['coordinates']]

    chain = [547281953, 245457934, 832141434, 564217668, 1213964897, 152073812]
    points = []
    for way in chain:
        segment = projected(way)
        assert ways[way]['properties']['oneway'] == 'F'
        assert not points or segment[0] == points[-1], way
        points.extend(segment[1:] if points else segment)
    line = LineString(points)
    base = LineString(projected(564217668))
    assert abs(base.length - layout['sourceLengthM']) < .02
    origin = line.project(base.interpolate(.5, normalized=True))
    scale = layout['designScale']

    stops = []
    for row in stop_order[6:8]:
        data = source(transport / ('stop-' + row['stop'] + '.json'))['data']
        assert data['stop'] == row['stop']
        pos = Point(project.transform(float(data['long']), float(data['lat'])))
        assert line.distance(pos) < 6
        stops.append(dict(citybusId=row['stop'], name=data['name_tc'].split(',')[0],
                          archiveSeq=row['seq'], offsetM=round(line.distance(pos), 2),
                          alongM=round(line.project(pos), 2)))
    assert stops[0]['alongM'] < stops[1]['alongM']
    # The original demo shifts the Haiphong junction. Preserve it explicitly.
    crossings = []
    for way, x in [(691828417, -44), (1169655223, -4), (1169655226, 25), (964906492, 150)]:
        foot = ways[way]['properties']
        assert foot['layer'] == 0 and foot['bridge'] == 'F' and foot['tunnel'] == 'F'
        hit = LineString(projected(way)).intersection(line)
        assert hit.geom_type == 'Point' and not hit.is_empty
        crossings.append(dict(osm=way, alongM=round(line.project(hit), 2), gameX=x))

    transit = source(HK / 'transport/bus.json')
    kmb = [s['STOP_ID'] for s in transit['route_stops_in_region'] if
           s['ROUTE_ID'] == '1123' and s['ROUTE_SEQ'] == '2' and s['STOP_SEQ'] in ('4', '5')]
    assert kmb == ['13364', '1278']
    return {
        'sourceSha256': hashes,
        'reference': {
            'sources': 'OSM 2026-10-22, TD 2026-10-14, CTB 2026-11-01 archive. Normal service only.',
            'crs': 'EPSG:2326, metres measured along the connected road centreline',
            'southboundWays': chain, 'h2Inbound': stops,
            'kmb271': {'tdRoute': '1123', 'tdDirection': '2', 'tdStops': kmb},
            'lengthBetweenStopsM': round(stops[1]['alongM'] - stops[0]['alongM'], 2),
        },
        'design': {
            'mapping': 'Straightened, anchored to the original demo. +X south, -Z east. Kerb and crossing widths authored.',
            'originM': round(origin, 3), 'scale': scale,
            'doorX': [round((s['alongM'] - origin) * scale, 2) for s in stops],
            'crossings': crossings,
        },
    }


if __name__ == '__main__':
    path = BLOCK / 'tour-v1.json'
    path.write_text(json.dumps(build(), ensure_ascii=False, indent=2) + '\n')
    print(path.relative_to(ROOT))
