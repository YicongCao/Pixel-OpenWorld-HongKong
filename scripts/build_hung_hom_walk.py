"""Reconstruct the Mody Road to Hung Hom public approach and its three branches.

All inputs are archived locally. The only output is hung-hom-walk.json.
Use --check to compare the current derived file without writing it.
"""
import argparse
import hashlib
import json
import math
from collections import defaultdict

from pyproj import Transformer

from build_mody_walk import (BLOCK, HK, ROOT, START, length, projection, rounded,
                             shortest, stop_context)

OUTPUT = BLOCK / 'hung-hom-walk.json'
# An endpoint of a footway is not the door of the coach. Keep the offsets.
STOPS = {
    'mody': ('003887', 'H2K-inbound', 12, 10000344),
    'north': ('001475', 'H1-outbound', 15, 9015),
    'south': ('001476', 'H2K-inbound', 13, 9014),
}
# OSM supplies context only. In particular, a bridge or a street intersecting
# the line in plan view does not create a new pedestrian-network vertex.
CONTEXT = {
    'roads': [103020619, 88718984, 857186486, 85460158, 245454546, 152073855,
              184883531, 1191389379, 152073894, 152073897, 1095134846, 1095134845],
    'buildings': [56754241, 236028367],
    'poi_areas': [56754242, 56754241, 184428263, 121554924],
    'pois': [927570104, 4844660329],
    'transport': [2193608943, 527734370, 11055082221],
}


def street_context(read, project, stage):
    result = []
    for layer, ids in CONTEXT.items():
        rows = read(HK/f'osm/{layer}.geojson')['features']
        index = {int(r['properties']['osm_id']): r for r in rows}
        for i in ids:
            row = index[i]
            attrs, geometry = row['properties'], row['geometry']
            q = geometry['coordinates']
            if geometry['type'] == 'Point':
                q = [q]
            elif geometry['type'] == 'MultiPolygon':
                assert len(q) == 1
                q = q[0][0]
            else:
                assert geometry['type'] == 'LineString'
            result.append(dict(source=attrs['source_id'], name=attrs['name'],
                               kind=attrs['fclass'], layer=attrs.get('layer'),
                               bridge=attrs.get('bridge'), xz=[stage(project(*p)) for p in q]))
    return result


def build():
    hashes = {}
    manifest = json.loads((HK/'manifest.json').read_bytes())

    def read(path, binary=False):
        data = path.read_bytes()
        sha = hashlib.sha256(data).hexdigest()
        hashes[path.relative_to(ROOT).as_posix()] = sha
        if path.is_relative_to(HK):
            assert sha == manifest['outputs'][path.relative_to(HK).as_posix()]['sha256']
        return data if binary else json.loads(data)

    read(HK/'reference/3DPN_DataDictionary_v2.2.pdf', binary=True)
    catalog = {r['id']: r for r in read(HK/'source-catalog.json')}
    source = catalog['csdi-pedestrian-fgdb']
    sight = read(BLOCK/'sightseeing.json')
    origin = read(BLOCK/'harbour-links.json')['design']
    stage = projection(origin)
    project = Transformer.from_crs('OGC:CRS84', 2326, always_xy=True).transform
    source_walk = read(BLOCK/'cross-harbour.json')['reference']['walkToD1']
    paths = read(HK/'pedestrian/paths-hk1980.json')
    assert (paths['horizontal_crs'], paths['vertical_crs']) == ('EPSG:2326', 'EPSG:5738')
    graph, features, lines = defaultdict(list), {}, {}
    for row in paths['paths']:
        a, coords = row['properties'], row['geometry']['coordinates']
        if a['Enabled'] != 1 or a['Direction'] != 0 or len(coords) != 1:
            continue
        i = a['PedestrianRouteID']
        points = list(map(tuple, coords[0]))
        assert i not in features
        features[i], lines[i] = a, points
        u, v = points[0], points[-1]
        weight = length(points)
        graph[u].append((v, i, weight))
        graph[v].append((u, i, weight))

    def ends(i):
        return {lines[i][0], lines[i][-1]}

    def shared(a, b):
        point, = ends(a) & ends(b)
        return point

    start = shared(*START)
    assert rounded(start) == read(BLOCK/'mody-walk.json')['route']['enh'][0]
    targets = dict(north=shared(240016196, 240016145),
                   south=shared(240015842, 240016095),
                   d1=tuple(source_walk['endENH']))
    assert targets['d1'] in ends(240016018)
    expected = dict(north=(53, 514.312), south=(57, 615.970), d1=(54, 596.744))
    traces, alternatives = {}, {}

    def signed(path, target):
        at, ids = start, []
        for i in path:
            assert at in ends(i)
            reverse = lines[i][-1] == at
            ids.append(-i if reverse else i)
            at = lines[i][0 if reverse else -1]
        assert at == target
        return ids

    for key, target in targets.items():
        search = graph, features, start, {target}
        distance, path = shortest(*search, lambda a: a['FeatureType'] == 10)
        assert (len(path), round(distance, 3)) == expected[key]
        assert all(features[i]['Location'] == 1 and features[i]['PositionCertainty'] == 1
                   and features[i]['AccessTimeID'] is None for i in path)
        assert math.isclose(shortest(graph, features, target, {start},
                                    lambda a: a['FeatureType'] == 10)[0], distance)
        traces[key] = signed(path, target)
        # Keep this diagnostic outside the playable stair path. A candidate
        # without a barrier flag can still contain time-limited indoor lifts.
        metres, option = shortest(*search, lambda a: a['WheelchairBarrier'] == 1)
        lifts = [i for i in option if features[i]['FeatureType'] == 10]
        assert not any(features[i]['FeatureType'] == 12 for i in option)
        alternatives[key] = dict(lengthM=round(metres, 3), signedIds=signed(option, target),
                                 lifts=lifts)

    north, south, station = (traces[k] for k in ('north', 'south', 'd1'))
    assert north[:50] == south[:50] == station[:50]
    assert north[25:28] == [-240020090, -240020355, -240020354]
    assert [features[abs(i)]['FeatureType'] for i in north[25:28]] == [32, 6, 32]
    assert north[45:50] == [-240016032, -240015996, 240016030, 240015878, 240015841]
    assert north[50:] == [240015946, 240015988, 240016196]
    assert south[50:52] == station[50:52] == [240015910, 240016011]
    assert list(reversed([abs(i) for i in south[52:]])) == source_walk['routeIDs'][2:7]
    assert station[52:] == source_walk['routeIDs'][7:]

    # Store each common piece once. Never match on rounded or projected data.
    junction = shared(240015841, 240015946)
    elbow = shared(240016011, 240015847)
    xz = {}

    def trace(name, ids, first, last):
        vertices, legs = [first], []
        for code in ids:
            i, reverse = abs(code), code < 0
            a = features[i]
            points = lines[i][::-1] if reverse else lines[i]
            assert vertices[-1] == points[0]
            lo = len(vertices)-1
            vertices.extend(points[1:])
            legs.append(dict(id=i, reverse=reverse, vertices=[lo, len(vertices)-1],
                             name=a['AliasNameTC'], type=a['FeatureType'],
                             covered=a['WeatherProof'] == 1, barrier=a['WheelchairBarrier'] == 1,
                             amended=a['LastAmendmentDate'][:10], lengthM=round(length(points), 3)))
        assert vertices[-1] == last
        xz[name] = [stage(p) for p in vertices]
        return dict(lengthM=round(length(vertices), 4), enh=list(map(rounded, vertices)), legs=legs)

    parts = dict(
        common=trace('common', north[:50], start, junction),
        north=trace('north', north[50:], junction, targets['north']),
        overRoad=trace('overRoad', station[50:52], junction, elbow),
        south=trace('south', south[52:], elbow, targets['south']),
        d1=trace('d1', station[52:], elbow, targets['d1']),
    )
    assert round(parts['common']['lengthM'], 3) == 481.483
    routes = {}
    for key, ids in traces.items():
        sequence = ['common', key] if key == 'north' else ['common', 'overRoad', key]
        assert math.isclose(sum(parts[part]['lengthM'] for part in sequence),
                            expected[key][1], abs_tol=.001)
        routes[key] = dict(parts=sequence, legs=len(ids), lengthM=expected[key][1])

    stops, stops_xz = {}, {}
    for key, ids in [('mody', START), ('north', [240016145]), ('south', [240016095])]:
        stops[key], stops_xz[key] = stop_context(
            sight, project, stage, start if key == 'mody' else targets[key],
            {i: lines[i] for i in ids}, STOPS[key])

    lifts = sorted({i for a in alternatives.values() for i in a['lifts']})
    assert lifts == [240016927, 240016928, 240016935]
    relations = read(HK/'pedestrian/relations.json')
    closures = []
    for i in lifts:
        access = int(features[i]['AccessTimeID'])
        rule, = [r for r in relations['AccessTime'] if r['AccessTimeID'] == access]
        slot, = [r for r in relations['AccessTimeDetails'] if r['AccessTimeID'] == access]
        assert rule['AccessTimeType'] == 'CLOSE' and slot['DayCode'] == 'SAT'
        assert (slot['FromTime'], slot['ToTime']) == ((1030, 1130) if i == 240016935 else (1130, 1530))
        closures.append(dict(id=i, enh=list(map(rounded, lines[i])), rule=rule['AccessTimeType'], **slot))

    context = street_context(read, project, stage)
    return dict(
        sourcesSHA256=hashes, selection=manifest['created'], tdGenerated=sight['tdGenerated'],
        csdi=dict(provider=source['provider'], url=source['source_page'],
                  version='2026-09-16', retrieved=source['retrieved_at'], sha256=source['sha256'],
                  terms=catalog['csdi-terms']['url']),
        osm='2026-10-22 Geofabrik, © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright',
        axes='ENH: EPSG:2326 easting, northing + EPSG:5738 HKPD metres. lonLat: OGC:CRS84.',
        filter=dict(input=len(paths['paths']), selected=len(lines), Enabled=1, Direction=0, singlePart=True,
                    rule='Exact unrounded ENH endpoints; shortest 3D polyline length, excluding lifts.'),
        stops=stops, routes=routes, parts=parts,
        alternatives=dict(rule='Exclude WheelchairBarrier=1; signedIds < 0 traversed in reverse.',
                          candidates=alternatives, closures=closures),
        design=dict(axis='build_mody_walk.projection; no street or height adjustment',
                    originEN=origin['originEN'], cantDegrees=origin['cantDegrees'], scale=origin['scale'],
                    stops=stops_xz, xz=xz, osmContext=context),
    )


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Check a byte-identical offline rebuild')
    args = parser.parse_args()
    raw = (json.dumps(build(), ensure_ascii=False, indent=1, allow_nan=False)+'\n').encode()
    if args.check:
        if OUTPUT.read_bytes() != raw:
            parser.error(f'{OUTPUT.name} differs from the archived inputs')
    else:
        OUTPUT.write_bytes(raw)
    print(OUTPUT.name, hashlib.sha256(raw).hexdigest())
