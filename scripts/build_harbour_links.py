"""Derive H2 and pedestrian reference chains for the harbour extension. Offline only."""
import argparse
from collections import Counter
import hashlib
import json
import math
from pathlib import Path

from pyproj import Transformer
from shapely.geometry import LineString, Point, shape
from shapely.ops import substring

ROOT = Path(__file__).resolve().parents[1]
BLOCK = ROOT / 'data/blocks/tst-canton-demo'
HK = ROOT / 'data/hong-kong'
INDEX = ROOT / 'references/blocks/tst-canton-demo/harbour-links.md'
PROJECT = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True)

# Signed OSM ways. A negative sign traverses a bidirectional way backwards.
WEST = [
    790783028, 1262589484, -1214302566, -957465010, 1262589494, -1262589494, 957465010,
    1214302566, 1262589485, 790783023, 1262589473, 1262589472, 1262589471, -151231676,
    1262589465, 1189334742, 901557030, 1160866948, 28112961, 857588229, 1395984607,
    528677143, 1032597218, 1395984605, 859737029, 1190890751, 528677139, 859737012,
    528677142, 637229734, 859737010, 518055286, 784464001, 784464007, 784464008,
    784464000, 25590133, 784464004, 621378919, 784464009, 784464002, 149524414,
    102826324,
]
EAST = [
    5020531, 111783430, 636334244, 245458107, 442616757, 246481118, 1119856151,
    709674358, 709674359, 111783432, 441121937, 1119856162, 1120037575, 1120037574,
    102821102, 1120037572,
]
HAIPHONG = [5020536, 857204678, 493089593, 857204677]

# Signed LandsD PedestrianRouteIDs. Do not infer connections from 2D overlaps.
WALKS = {
    'stopToJ': [
        -290022594, -290022588, -290022591, 290022587, 290067122, 290022583, 290067121,
        240019230, -290067112, -240018850, -290067111, -240018781, -240018935, 240022659,
        240018873,
    ],
    'jToSouth': [
        240018931, 240018872, 240019208, -290004395, -240019082, -240018746, -240018778,
        -240019007, 240019308, 240018985,
    ],
    'k11Day': [
        240018706, -290022429, 290022435, 290022433, -290022434, -290022432, -290022415,
    ],
    'shore': [
        -290022495, -290022413, -290022494, -290022411,
    ],
    'outsideInsteadOfK11AndShore': [
        -240019104, -240019274, -240019275, -240019106, -240019105, -290022595, 290022596,
        -290022599, -290022440, -290022444, -290022445, 290022446, 290022448, -290022452,
        -290022453, -290022450, -290022513, -240019242, -240023188, -240023185, 290022410,
    ],
    'toClock': [
        -240018806, -290022504, -290048199, -240018758, -290048112, -290048113, -240018922,
        -240018827, -240018723, -240018835, -240018802, -240018797, -240018924, -240018823,
    ],
    'toPier': [
        -240018697, 240018857, 240018793, 240019296, 240018926, 240019297, 240021804,
        240019289, 240019050, 240018720, 240018910, 240022608, 240018752, 240022610,
        240022609, 240022613, 240022616,
    ],
    'toCanton': [
        -240022616, -240022613, -240022609, -240022610, -240019014, -240019092, -240019169,
        -240019168, 240018953, 240018954, -240019131, -240022003, -240023578, 240023515,
        240018713, 240018811, 290022561, 240019196, 240019195, 240018406,
    ],
    'jAuxLift': [
        -240021304, 240021303, 240018998, 240018997,
    ],
    'haiphong': [
        240018031, -240018400, 240018428, 240018507, 240018506, 240018505, 240017648,
        240018665, 240018571, 240018076, 240023532, 290038685,
    ],
    'jordanC2B1': [
        -240013935, 240013933, -240015043, -240014211, -240014937, 240014376, 240015160,
        240015486, 240014830, 240014568, 240015273, 240014829, 240014828, 240015485,
        240014991, 240014990, 240014989, 240014988, 290040488, 290040486, 290040487,
        240014987, -240014563, -240014825, -240015183, -240015184, -240015276, -240015090,
        -240015091, -240013898, -240015406, -240015087, -240015086, -240014823, -240015266,
        -240015265, -240015179, -240015180, 240015465, 240015462, 240015463,
    ],
    'westPark': [
        290008812, -290010029, 290010023, 290009970, 290009971, 290009997, 290009893,
        290009892, 290010046, -290064239, -290064238,
    ],
    'stopToJAux': [
        -290022594, 290022590, -290022589, -290022586, -290022584, 290067122, 290022583,
        290067121, 240019230, 240018716, -240019306, -240019305,
    ],
}
DAY = ['stopToJ', 'jToSouth', 'k11Day', 'shore', 'toClock', 'toPier', 'toCanton']
OUTDOOR_BYPASS = DAY[:2] + ['outsideInsteadOfK11AndShore'] + DAY[4:]
LANDMARKS = {
    'buildings': {
        'clockTower': 37664321,
        'culturalCentre': 37664345,
        'xiqu': 545997140,
        'mPlus': 549702815,
        'palaceMuseum': 640750810,
        'k11Musea': 1044263638,
        'a1Cover': 1087128390,
        'kowloonMosque': 149352980,
        'icc': 25590249,
        'starFerry': 14941145,
    },
    'poi_areas': {
        'spaceMuseum': 184731574,
        'peninsula': 709674355,
        'avenueOfStars': 14947605,
    },
    'pois': {
        'museumOfArt': 10578103641,
    },
    'transport': {
        'ETS': 2546436295,
        'pierBusStation': 245090969,
    },
    'transport_areas': {
        'JOR': 428509146,
        'TST': 724107013,
    },
}
# These are OSM candidate labels. Official MTR maps group J1–J5 under J.
EXITS = {
    'TST:A1': 1952510747,
    'ETS:J1': 10740506419,
    'ETS:J2': 4402756982,
    'ETS:J3': 515688776,
    'ETS:J4': 8974745438,
    'ETS:J5': 11264962675,
    'ETS:K': 10125880851,
    'ETS:L4': 8974729471,
    'ETS:L5': 1268358716,
    'ETS:N4': 1387112134,
    'JOR:A': 4276009216,
    'JOR:B1a': 4276009223,
    'JOR:B1b': 4276009224,
    'JOR:B2': 3924716007,
    'JOR:C1': 4276009233,
    'JOR:C2': 3924716010,
    'JOR:D': 3924716011,
    'JOR:E': 3924716008,
}
# Adjacent ways with shared ground-level vertices. A junction alone does not grant a crossing.
JUNCTIONS = {
    'ngaCheung': (901557030, 274313508),
    'linCheungW': (528677142, 637229733), 'linCheungE': (637229734, 637229735),
    'austinCanton': (149524414, 102826324),
    'cantonHaiphong': (152073812, 5020536), 'cantonPeking': (152073812, 100126234),
    'cantonSalisbury': (152073812, 5020531),
    'salisburyKowloonPark': (245458107, 102821089),
    'salisburyHankow': (246481118, 116287420),
    'salisburyNathanW': (111783432, 102821031), 'salisburyNathanE': (441121937, 250489472),
    'salisburyMiddle': (1120037575, 152073843),
    'haiphongHankow': (493089593, 100220097), 'haiphongLock': (857204677, 152073842),
    'haiphongNathan': (857204677, 124697423),
}
# (OSM way, first vertex, last vertex), both indices inclusive. The two
# branches share the same start and the same candidate point at southern TST.
J_UNPAID = [(1154892735, 0, 2), (120833359, 7, 12), (1159707398, 1, 2)]
SUBWAY = {
    'middleRoad': J_UNPAID + [(1106561849, 0, 1), (85200935, 0, 4), (152073895, 0, 1)],
    'modyRoad': J_UNPAID + [(1106561848, 1, 0), (152073895, 9, 1)],
}


def joined(segments):
    result = []
    for points in segments:
        if result:
            assert result[-1] == points[0], (result[-1], points[0])
            points = points[1:]
        result.extend(points)
    return result


def metres(point):
    return [round(n, 3) for n in point]


def pedestrian_routes(source, stage):
    paths = {item['properties']['PedestrianRouteID']: item for item in
             source(HK / 'pedestrian/paths-hk1980.json')['paths']}
    relations = source(HK / 'pedestrian/relations.json')
    times, records, lines = set(), {}, {}
    for name, ids in WALKS.items():
        segments, kinds, hours, vertical = [], [], set(), {}
        for i in ids:
            item = paths[abs(i)]
            prop = item['properties']
            assert prop['Enabled'] == 1 and prop['Direction'] == 0 and prop['Location'] in (1, 2)
            assert len(item['geometry']['coordinates']) == 1
            pts = item['geometry']['coordinates'][0][::1 if i > 0 else -1]
            segments.append(pts)
            kind = prop['FeatureType']
            kinds.append(kind)
            if prop['AccessTimeID']:
                hours.add(int(prop['AccessTimeID']))
            if kind in (10, 11, 12):
                vertical[str(i)] = dict(kind=kind, wheelchair=prop['WheelchairAccess'],
                                        fromENH=metres(pts[0]), toENH=metres(pts[-1]))
        times.update(hours)
        pts = lines[name] = joined(segments)
        records[name] = dict(routeIds=ids, fromENH=metres(pts[0]), toENH=metres(pts[-1]),
                             length3dM=round(sum(map(math.dist, pts, pts[1:])), 2),
                             featureCounts=dict(Counter(kinds)), accessTimeIds=sorted(hours),
                             vertical=vertical)
    for link in (DAY, OUTDOOR_BYPASS, ['stopToJAux', 'jAuxLift']):
        joined(lines[name] for name in link)
    assert lines['jAuxLift'][-1] in lines['jToSouth']
    schedules = [r for r in relations['AccessTimeDetails'] if r['AccessTimeID'] in times]
    assert times == {r['AccessTimeID'] for r in schedules}
    assert records['k11Day']['accessTimeIds'] == [290000508]
    assert records['jAuxLift']['vertical']['240021303']['wheelchair'] == 2
    projected = {key: [[*stage(q), round(q[2], 3)] for q in pts] for key, pts in lines.items()}
    terminal_counts = {}
    for terminal in (1511000294, 1511000604, 1511000293):
        station = next(t for t in relations['PedRouteRelTerminalPoly'] if t['TerminalID'] == terminal)
        locations = Counter(item['properties']['Location'] for item in paths.values()
                            if item['properties']['TerminalID'] == terminal)
        terminal_counts[str(terminal)] = dict(name=station['ChineseName'], byLocation=dict(locations))
    return dict(chains=records, access=schedules, viaK11=DAY, bypassK11=OUTDOOR_BYPASS,
                terminalSamples=terminal_counts), projected


def build():
    hashes = {}

    def source(path):
        data = path.read_bytes()
        hashes[str(path.relative_to(ROOT))] = hashlib.sha256(data).hexdigest()
        return json.loads(data)

    raw = INDEX.read_text(encoding='utf8').split('```json\n', 1)[1].split('\n```', 1)[0]
    ext = json.loads(raw)
    hashes[str(INDEX.relative_to(ROOT)) + '#json'] = hashlib.sha256(raw.encode()).hexdigest()
    tour = source(BLOCK / 'tour-v1.json')
    legacy = source(BLOCK.parent / 'tst-nathan-haiphong/implementation/layout.json')
    ways = {int(f['properties']['osm_id']): f for f in source(HK / 'osm/roads.geojson')['features']}

    def coordinates(i):
        f = ways[abs(i)]
        assert f['properties']['oneway'] in ('B', 'F' if i > 0 else 'T')
        return [PROJECT.transform(*q) for q in f['geometry']['coordinates'][::1 if i > 0 else -1]]

    def road(ids):
        return LineString(joined(coordinates(i) for i in ids))

    # Keep the earlier straightened corridor exactly. Adjacent districts get a rotated
    # reference grid tied to the two ends of this corridor and the existing A1 corner.
    canton = tour['reference']['southboundWays']
    main = road(canton)
    centre = road([564217668]).interpolate(.5, normalized=True)
    scale = tour['design']['scale']
    assert abs(main.project(centre) - tour['design']['originM']) < .001 and scale == .45
    dx, dy = [u - v for u, v in zip(main.coords[-1], main.coords[0])]
    angle = math.atan2(dx, -dy)

    def stage(q):
        e, n = q[0] - centre.x, q[1] - centre.y
        x = round(scale * (math.sin(angle) * e - math.cos(angle) * n), 2)
        z = round(-scale * (math.cos(angle) * e + math.sin(angle) * n) + 1.70, 2)
        blend = max(0, (x + 199.52) / 256.38 if x < 56.86 else (227.26 - x) / 170.4)
        return [round(x + (.20 if x > 56.86 else -5.40) * (1 - blend), 2),
                round(z + 9.39 - 3.96 * blend, 2)]

    def sample(line, tolerance=.6):
        return [stage(q) for q in line.simplify(tolerance, preserve_topology=False).coords]

    assert stage(main.coords[0]) == [-204.92, 1.5] and stage(main.coords[-1]) == [227.46, 1.5]
    west, east = road(WEST), road(EAST)
    joined([list(west.coords), list(main.coords), list(east.coords)])
    td = source(HK / 'transport/bus.json')
    td_rows = sorted([s for s in td['route_stops_in_region'] if s['ROUTE_ID'] == '8221'
                      and s['ROUTE_SEQ'] == '1' and 6 <= int(s['STOP_SEQ']) <= 9],
                     key=lambda s: int(s['STOP_SEQ']))
    td_stops = {r['STOP_ID']: (float(r['X']), float(r['Y'])) for r in td['stops']}
    transport = BLOCK / 'transport-v1'
    archive = source(transport / 'h2-inbound.json')['data'][5:9]
    assert all(s['route'] == 'H2' and s['dir'] == 'I' for s in archive)
    assert [s['STOP_ID'] for s in td_rows] == ['10000140', '9000', '1278', '1279']
    assert (ext['routeId'], ext['routeSeq'], ext['shapeSR']) == (8221, 1, 2326)
    sections = [ext['paths'][str(n)] for n in (6, 7, 8)]
    reverse = Transformer.from_crs(2326, 'OGC:CRS84', always_xy=True)
    xmin, ymin, xmax, ymax = source(HK / 'manifest.json')['selection_bbox_crs84']
    for q in joined(sections):
        lon, lat = reverse.transform(*q)
        assert xmin <= lon <= xmax and ymin <= lat <= ymax
    td_nodes = [sec[0] for sec in sections] + [sections[-1][-1]]
    stops, doors, offsets = [], [], []
    for i, line in enumerate((west, main, main, east)):
        code, label, lon, lat = ext['ctbStops'][i]
        assert code == archive[i]['stop'] and ext['ctbOrder'][i] == [7 + i, code]
        assert td_rows[i]['STOP_PICK_DROP'] == '3'
        if i in (1, 2):
            old = source(transport / f'stop-{code}.json')['data']
            assert old['stop'] == code and math.dist((float(old['long']), float(old['lat'])), (lon, lat)) < 1e-6
        td_id = td_rows[i]['STOP_ID']
        point = Point(PROJECT.transform(lon, lat))
        s = line.project(point)
        offsets.append(s)
        snap = line.interpolate(s)
        assert point.distance(snap) < 6
        stops.append(dict(ctbId=code, name=label, ctbSeq=archive[i]['seq'], recentSeq=7 + i,
                          ctbEN=metres(point.coords[0]), tdId=td_id, tdEN=td_stops[td_id],
                          tdRouteNodeEN=td_nodes[i], tdVsCtbM=round(point.distance(Point(td_stops[td_id])), 2),
                          roadEN=metres(snap.coords[0]), offsetM=round(point.distance(snap), 2)))
        if i in (1, 2):
            x, z, yaw = tour['design']['doorX'][i - 1], 0, 0
            assert round((s - main.project(centre)) * scale, 2) == x
        else:
            x, z = stage(snap.coords[0])
            yaw = -1.093 if i == 0 else 1.752
            a, b = [stage(line.interpolate(s + delta).coords[0]) for delta in (-2, 2)]
            assert abs(math.atan2(a[1] - b[1], b[0] - a[0]) - yaw) < .03
            x, z = round(x - 1.5 * math.sin(yaw), 2), round(z - 1.5 * math.cos(yaw), 2)
        doors.append(dict(id='CTB:' + code, x=x, z=z, yaw=yaw))

    # The OSM way at the Palace Museum ends on the returning lane. The TD route
    # shows the real turning circle, so retain its arc instead of a zero-radius U-turn.
    west_from_stop = substring(west, offsets[0], west.length)
    east_to_stop = substring(east, 0, offsets[3])
    first = road(WEST[:1])
    turn = sections[0][65:138]
    after = road(WEST[9:])
    assert math.dist(first.coords[-1], turn[0]) < 16 and math.dist(turn[-1], after.coords[0]) < 16
    controls = {
        'museumAustin': sample(substring(first, offsets[0], first.length))
        + sample(LineString(turn), .22) + sample(after),
        'canton': [stage(main.coords[0]), [doors[1]['x'], 1.5], [doors[2]['x'], 1.5], stage(main.coords[-1])],
        'salisbury': sample(east_to_stop),
        'haiphong': sample(road(HAIPHONG)),
    }

    def interval(ids, length, td_length):
        return dict(ways=ids, roadLengthM=round(length, 2), tdLengthM=round(td_length, 2))

    lengths = [LineString(sec).length for sec in sections]
    roads = {
        'westToXiqu': interval(WEST + canton[:1], west_from_stop.length + offsets[1], lengths[0]),
        'xiquToPeking': interval(canton, offsets[2] - offsets[1], lengths[1]),
        'pekingToEast': interval(canton[-1:] + EAST, main.length - offsets[2] + offsets[3], lengths[2]),
        'haiphong': dict(ways=HAIPHONG, roadLengthM=round(road(HAIPHONG).length, 2)),
    }
    assert road(canton[:1]).length > offsets[1] and main.length - offsets[2] < road(canton[-1:]).length
    subsurface = []
    for i in WEST + canton + EAST:
        prop = ways[abs(i)]['properties']
        if prop['layer'] != 0:
            assert prop['layer'] == -1 and prop['tunnel'] == 'T'
            subsurface.append(i)

    junctions, projected_junctions = {}, {}
    for name, (i, j) in JUNCTIONS.items():
        assert ways[i]['properties']['layer'] == ways[j]['properties']['layer'] == 0
        common = set(coordinates(i)).intersection(coordinates(j))
        assert len(common) == 1, name
        q = common.pop()
        junctions[name] = dict(ways=[i, j], en=metres(q))
        projected_junctions[name] = stage(q)

    anchors, projected_anchors, outlines = {}, {}, {}

    def anchor(key, ref, point):
        anchors[key] = dict(source=ref, en=metres(point))
        projected_anchors[key] = stage(point)

    for dataset, items in LANDMARKS.items():
        features = {int(f['properties']['osm_id']): f
                    for f in source(HK / f'osm/{dataset}.geojson')['features']}
        for key, osm in items.items():
            feature = features[osm]
            g = shape(feature['geometry'])
            anchor(key, feature['properties']['source_id'], PROJECT.transform(*g.centroid.coords[0]))
            if g.geom_type == 'MultiPolygon':
                outlines[key] = [[stage(PROJECT.transform(*p)) for p in poly.exterior.coords] for poly in g.geoms]
    ferry = next(f for f in source(HK / 'transport/ferry.json')['stops'] if f['STOP_ID'] == '101119')
    anchor('ferryStop', ferry['source_id'], (float(ferry['X']), float(ferry['Y'])))
    entrances = {f['properties']['source_id']: f for f in
                 source(HK / 'street-life/rail-entrance-candidates.geojson')['features']}
    for key, node in EXITS.items():
        ref = f'osm:node:{node}'
        f = entrances[ref]
        assert f['properties']['tags']['ref'] == key.split(':')[1].rstrip('ab')
        anchor(key, ref, PROJECT.transform(*f['geometry']['coordinates']))
    assert projected_anchors['TST:A1'] == [56.86, -140]

    pedestrian, walks = pedestrian_routes(source, stage)
    e, n = legacy['originEpsg2326']
    walks['legacyA1WestToNorth'] = [
        [*stage((e + q['x'], n + q['z'])), round(legacy['heightDatumHkpd'] + q['y'], 3)]
        for q in reversed(legacy['route'])]
    assert min(math.dist(walks['haiphong'][-1], q) for q in walks['legacyA1WestToNorth']) < .02

    # OSM gives continuous tunnel alignments but no gate or floor elevations.
    subway, candidates = {}, {}
    for name, links in SUBWAY.items():
        parts = []
        for i, a, b in links:
            f = ways[i]['properties']
            assert (f['layer'], f['tunnel'], f['fclass'], f['oneway']) == (-1, 'T', 'footway', 'B')
            parts.append(coordinates(i)[min(a, b):max(a, b) + 1][::1 if a < b else -1])
        pts = joined(parts)
        assert coordinates(1154892734)[-1] == pts[0]
        subway[name] = dict(waySlices=links, length2dM=round(LineString(pts).length, 2))
        candidates[name] = [stage(q) for q in pts]
    assert candidates['middleRoad'][-1] == candidates['modyRoad'][-1]
    return {
        'sourceSha256': hashes,
        'reference': {
            'crs': 'EPSG:2326 E,N metres. 3DPN third coordinate H metres above HKPD.',
            'snapshots': 'OSM 2026-10-22, TD 2026-10-14, CTB 2026-11-01, CTB + CSDI extract ' + ext['date'],
            'h2': dict(ctbDirection='I', tdRoute='8221', tdSeq='1', stops=stops),
            'roads': roads, 'tunnelWays': subsurface, 'junctions': junctions,
            'anchors': anchors, 'pedestrian': pedestrian, 'legacyA1Ids': legacy['routeSourceIds'],
            'unpaidTransfer': dict(
                fromStation='ETS', toStation='TST', via=['中間道', '麼地道'],
                requiresExitAndReentry=True, alignmentOnly=subway),
        },
        'design': {
            'axes': '+X south, -Z east. XZ and XZ-HKPD samples, not Three.js XYZ. Positive yaw turns +X toward -Z.',
            'scale': scale, 'originEN': metres(centre.coords[0]), 'cantDegrees': round(math.degrees(angle), 6),
            'projectedDoors': doors, 'controls': controls, 'junctions': projected_junctions,
            'tunnelSpans': {str(i): [stage(coordinates(i)[0]), stage(coordinates(i)[-1])] for i in subsurface},
            'anchors': projected_anchors, 'outlines': outlines, 'walks': walks,
            'unpaidCandidates': candidates,
            'authoredN2': {
                'salisburyEdgesX': [227.5, 239.3],
                'eastDoor': dict(id='CTB:001587', x=227.5, z=-233.21, yaw=math.pi / 2),
                'jRampTop': [224, -191], 'southLift': [252.99, -189.63],
                'haiphongStart': [26.0655, -19.5], 'a1Entry': [56.86, -141.5],
            },
        },
    }


def formatted(value, depth=0):
    """Keep numeric traces together, with separate lines for named objects."""
    if isinstance(value, dict) and value:
        pad = '  ' * depth
        fields = [json.dumps(str(k), ensure_ascii=False) + ': ' + formatted(v, depth + 1)
                  for k, v in value.items()]
        return '{\n' + ',\n'.join(pad + '  ' + field for field in fields) + '\n' + pad + '}'
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'), allow_nan=False)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify without writing')
    args = parser.parse_args()
    target = BLOCK / 'harbour-links.json'
    result = build()
    payload = formatted(result) + '\n'
    if args.check:
        if target.read_text(encoding='utf8') != payload:
            raise SystemExit(f'Stale file: {target}')
    else:
        target.write_text(payload, encoding='utf8')
    print(target.relative_to(ROOT))
