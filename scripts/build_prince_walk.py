"""Rebuild the Fa Yuen Street / Mong Kok East / Prince Edward survey offline.

Writes prince-walk.json only. Two pairs of one-way escalators require solving
each direction independently. Use --check to verify without writing.
"""
import argparse
from collections import defaultdict
import hashlib
import json
import math
from pathlib import Path
import re
from zipfile import ZipFile

import osmium

from build_lockhart_walk import PBF_SHA, digest
from build_mody_walk import BLOCK, HK, ROOT, length, projection
from build_north_walk import route
from survey_island_walks import PREFIX, SHA256, metric, shortest

OUTPUT = BLOCK / 'prince-walk.json'
TERMINUS = 290000298
LIFT = 290001206
# Start of each line in its signed direction. These are exact 3DPN vertices.
NELSON, FLOWER, CORNER, STAIRS, EAST, PRINCE = (
    -240006170, 240022712, 240007891, -240008082, 290042183, 240002070)
MARKET_FORK, MARKET_STALLS = 240002233, 240002853
NODES = (1277848683, 4102394735, 3607107712)
WAYS = {
    'garden': [101183519, 922285686, 101183507, 102548831, 150771610, 150771675, 970658212],
    'bridge': [954149986, 954149987, 316650911, 37517695, 365075566, 102548827, 263355346],
    'mkk': [37517415, 37517422, 37517528, 435487595, 1345092636, 1463162554, 543670955, 1544880713],
    'prince': [102548823, 258641833, 102153179, 246487408, 996069449,
               102149743, 150771640, 710583146, 710583148, 1114793347],
}


def records(archive):
    # Same fixed GeoJSON framing as survey_island_walks, Kowloon prefilter.
    with archive.open(PREFIX+'PedestrianRoute.geojson') as stream:
        header, data = stream.read(1 << 20).split(b'"features": [\n    {', 1)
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
                if re.search(rb'114\.1[67]\d*,\s+22\.3[12]', row):
                    yield json.loads(b'{'+row+b'}')
            if not chunk:
                break
        assert count == 465892, count


def access_times(z):
    def props(table):
        for f in json.loads(z.read(PREFIX+table+'.geojson'))['features']:
            yield f['properties']

    times = {t['AcsTimeID']: t for t in props('AccessTime')}
    slots = list(props('AccessTimeDetails'))
    selected = []
    for key, rule, day, start, end in (
            (TERMINUS, 'OPEN', 'ED', 0, 2359), (LIFT, 'CLOSE', 'TUE', 1600, 1800)):
        item = times[key]
        span = [(s['DayCode'], s['FromTime'], s['ToTime']) for s in slots if s['AcsTimeID'] == key]
        assert item['AcsTimeTyp'] == rule and span == [(day, start, end)]
        selected.append(dict(id=key, name=item['DescTC'], rule=rule, day=day,
                             hours=[start, end], amended=item['LstAmdDt']))
    return selected


def survey(z, stage):
    graph, coords, attrs = defaultdict(list), {}, {}
    for f in records(z):
        a, g = f['properties'], f['geometry']
        if a['Enabled'] != 1 or g['type'] != 'LineString':
            continue
        pts = g['coordinates']
        lon, lat, _ = pts[0]
        if not (114.162 < lon < 114.179 and 22.313 < lat < 22.329):
            continue
        i = a['PedestrianRouteID']
        assert i not in coords and all(len(p) == 3 for p in pts)
        coords[i], attrs[i] = pts, a
        # Outdoor, plus the public Mong Kok East PTI. No lift or paid area.
        access = a.get('AccessTimeID')
        public = a['Location'] == 1 or (a['Location'] == 2 and access == TERMINUS)
        if not public or access not in (None, TERMINUS) or a['FeatureType'] == 10:
            continue
        u, v = tuple(pts[0]), tuple(pts[-1])
        d = length([metric(tuple(p)) for p in pts])
        assert a['Direction'] in (-1, 0, 1)
        if a['Direction'] >= 0:
            graph[u].append((v, d, i))
        if a['Direction'] <= 0:
            graph[v].append((u, d, -i))

    assert len(coords) == 13063
    assert len({abs(i) for edges in graph.values() for _, _, i in edges}) == 11932

    def path(*keys):
        stops = [tuple(coords[abs(i)][0 if i > 0 else -1]) for i in keys]
        return [i for a, b in zip(stops, stops[1:]) for i in shortest(graph, a, b)[1]]

    def describe(ids):
        result = route(ids, coords, attrs, stage)
        for leg, i in zip(result['legs'], ids):
            a = attrs[abs(i)]
            assert a['Direction'] == 0 or (a['Direction'] == 1) == (i > 0)
            leg.update(direction=a['Direction'], location=a['Location'])
        return result

    # FE is the current game's east crossing endpoint. Fix the Argyle corner
    # to retain the public pavement instead of cutting across a retail podium.
    stops = (FLOWER, CORNER, STAIRS, EAST)
    ids = dict(nelson=path(NELSON, FLOWER), toEast=path(*stops), toFaYuen=path(*stops[::-1]),
               toPrince=path(EAST, PRINCE), fromPrince=path(PRINCE, EAST))
    ids['market'] = path(MARKET_FORK, MARKET_STALLS)
    assert ids['market'] == [-240001952, 240002191, 240001972, -240002853]
    assert ids['market'] == [-i for i in path(MARKET_STALLS, MARKET_FORK)[::-1]]
    assert MARKET_FORK in ids['toPrince']
    assert [len(v) for v in ids.values()] == [30, 57, 57, 60, 60, 4]
    assert [[i for i in seq if attrs[abs(i)]['Direction']] for seq in ids.values()] == [
        [], [-240006298], [240021644], [240006060], [-240006354], []]
    assert ids['nelson'][-2:] == [-240006231, -240022712]
    assert ids['toEast'][:2] == [240022712, 240006231]
    assert ids['toEast'][-8:] == [-i for i in ids['toPrince'][7::-1]]
    assert attrs[290061409].get('AccessTimeID') == LIFT
    assert all(attrs[i]['FeatureType'] == 10 for i in (290061409, 290061410))
    return {k: describe(v) for k, v in ids.items()}, describe([290061409, 290061410])


def osm_context(pbf, stage):
    labels = {i: name for name, ids in WAYS.items() for i in ids}
    ways, nodes, refs = {}, {}, {}

    def pos(location):
        return stage(metric((location.lon, location.lat, 0)))

    def selected(tags):
        return {t.k: t.v for t in tags if t.k in (
            'name', 'ref', 'highway', 'bridge', 'incline', 'footway', 'building',
            'indoor', 'level', 'railway', 'layer', 'covered', 'wheelchair', 'oneway')}

    class Survey(osmium.SimpleHandler):
        def node(self, n):
            if n.id in NODES:
                nodes[n.id] = dict(id=n.id, xz=pos(n.location), tags=selected(n.tags))

        def way(self, w):
            if w.id in labels:
                refs[w.id] = [n.ref for n in w.nodes]
                ways[w.id] = dict(id=w.id, group=labels[w.id], tags=selected(w.tags),
                                  xz=[pos(n.location) for n in w.nodes])

    Survey().apply_file(str(pbf), locations=True)
    assert set(ways) == set(labels) and set(nodes) == set(NODES)
    assert [nodes[i]['tags']['ref'] for i in NODES] == ['E2', 'B', 'B2']
    assert all(nodes[i]['tags']['railway'] == 'subway_entrance' for i in NODES)
    assert all(ways[i]['tags']['layer'] == '2' for i in (1463162554, 1345092636))
    assert refs[1463162554][-2] == refs[1345092636][-1]
    assert refs[1345092636][0] == NODES[1] and refs[710583146][0] == NODES[2]
    # OSM-internal links only. Never conflate a nearby 3DPN vertex by XZ.
    return dict(ways=[ways[i] for i in labels], nodes=[nodes[i] for i in NODES],
                mkkB=[ways[1463162554]['xz'][-1], *ways[1345092636]['xz'][::-1]],
                preB2=ways[710583146]['xz'][::-1])


def build(source, pbf):
    if digest(source) != SHA256 or digest(pbf) != PBF_SHA:
        raise ValueError('Archive version differs from the documented survey')
    base = BLOCK/'harbour-links.json'
    origin = json.loads(base.read_bytes())['design']
    stage = projection(origin)
    with ZipFile(source) as z:
        times = access_times(z)
        routes, lift = survey(z, stage)
    osm = osm_context(pbf, stage)
    for k, link in [('toEast', 'mkkB'), ('toPrince', 'preB2')]:
        assert 0 < math.dist(routes[k]['xz'][-1], osm[link][0]) < 1
    return dict(
        sources=dict(
            pedestrian=dict(provider='Lands Department / CSDI', version='2026-09-16', sha256=SHA256,
                            url='https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265',
                            terms='https://portal.csdi.gov.hk/csdi-webpage/doc/TNC'),
            osm=dict(provider='Geofabrik Hong Kong, © OpenStreetMap contributors', licence='ODbL 1.0',
                     terms='https://www.openstreetmap.org/copyright',
                     snapshot='2026-12-25T21:21:35Z', sha256=PBF_SHA),
            localSHA256={p.relative_to(ROOT).as_posix(): digest(p) for p in
                         (base, HK/'reference/3DPN_DataDictionary_v2.2.pdf')}),
        axes='lonLatH: OGC:CRS84 + HKPD metres. enh: EPSG:2326 + EPSG:5738 metres. '
             'xz: design projection before local street and height adjustments.',
        accessTimes=times, routes=routes, excludedLift=lift,
        design=dict(originEN=origin['originEN'], cantDegrees=origin['cantDegrees'],
                    scale=origin['scale'], osm=osm))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ROOT/'.local/bbi/3dpn.zip')
    parser.add_argument('--pbf', type=Path, default=ROOT/'.local/island-rail/hk.pbf')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    payload = build(args.archive, args.pbf)
    raw = (json.dumps(payload, ensure_ascii=False, indent=1, allow_nan=False)+'\n').encode()
    if args.check:
        if OUTPUT.read_bytes() != raw:
            parser.error(f'{OUTPUT.name} differs from the archived inputs')
    else:
        OUTPUT.write_bytes(raw)
    print(OUTPUT.name, hashlib.sha256(raw).hexdigest())
