"""Recompute the two original north-shore surveys and outdoor alternatives.

Sources: the same archives and projection as build_lockhart_walk.py. This
command writes only north-walk.json. Use --check for read-only verification.
"""
import argparse
from collections import Counter
import hashlib
import json
import math
from pathlib import Path
from zipfile import ZipFile

import osmium

from build_lockhart_walk import PBF_SHA, digest
from build_mody_walk import BLOCK, HK, ROOT, length, projection, rounded
from survey_island_walks import PAIRS, SHA256, load_network, metric, records, shortest

OUTPUT = BLOCK / 'north-walk.json'
STAIRS = 250016788
# IDs signed by travel direction. Leg ranges and point ranges are zero-based.
PLATFORM = [250016702, 250016747, -250016650, 250016831, -250016654]
SEA = [-250017115, -250017226, -250016576, -250016943, -250017076,
       250016623, 250016903, 250017091, 250016684, -250016941, -250016730]
GATE = [290020579, 250016739, 250016911]
LINK = [-280004393, -280004875, -280004764, -280004762,
        -280004766, -280004765, -280004763]
WAYS = {
    'expo': [26490161, 107497692, 148858984, 731940898, 731940902, 734177975, 734177977,
             754002043, 754002054, 754002056, 754002057, 998741854,
             1064828764, 1064828765, 1064828768],
    'tamar': [138602057, 311799388, 392192443, 665105225, 311799393, 960155303, 960155304, 960155305],
    'tunnel': [142227296, 142227298],
    'coast': [1117392711, 1117392712, 1117392713, 1117392714, 1117392715],
    'admiralty': [392192441, 918333897, 581931491, 242113699, 918333898,
                  1112861620, 32551371, 32551381, 32551382, 266507730],
    'central': [295407426, 295407445, 251370286, 32530862],
}
NODES = (6875521372, 6875521383, 5478192364, 1442107006, 2556667486)


def osm_context(pbf, stage):
    labels = {i: name for name, ids in WAYS.items() for i in ids}
    ways, nodes = {}, {}

    def pos(location):
        return stage(metric((location.lon, location.lat, 0)))

    def selected(tags):
        return {t.k: t.v for t in tags if t.k in (
            'name', 'ref', 'highway', 'bridge', 'tunnel', 'building', 'natural', 'wall',
            'indoor', 'level', 'entrance', 'railway', 'layer', 'covered', 'leisure', 'service')}

    class Survey(osmium.SimpleHandler):
        def node(self, n):
            if n.id in NODES:
                nodes[n.id] = dict(id=n.id, xz=pos(n.location), tags=selected(n.tags))

        def way(self, w):
            if w.id in labels:
                ways[w.id] = dict(id=w.id, group=labels[w.id], tags=selected(w.tags),
                                  xz=[pos(n.location) for n in w.nodes])

    Survey().apply_file(str(pbf), locations=True)
    assert set(ways) == set(labels) and set(nodes) == set(NODES)
    for i in WAYS['tunnel']:
        assert ways[i]['tags']['layer'] == '-1' and ways[i]['tags']['tunnel'] == 'yes'
    assert ways[242113699]['tags']['layer'] == '2'
    assert all(ways[i]['tags']['natural'] == 'coastline' for i in WAYS['coast'])
    return dict(ways=[ways[i] for i in labels], nodes=[nodes[i] for i in NODES])


def access_times(z):
    def table(key):
        return [f['properties'] for f in json.loads(
            z.read(f'3DPN_P2_GeoJSON/{key}.geojson'))['features']]

    expected = {250000089: [0, 2359], 250000090: [0, 2359], 280000023: [0, 2359],
                290000282: [900, 1700], 290000165: [800, 2200], 290000167: [800, 2200]}
    rules = {r['AcsTimeID']: r for r in table('AccessTime')}
    slots = table('AccessTimeDetails')
    result = []
    for key, pair in expected.items():
        rule = rules[key]
        times = [[r['DayCode'], r['FromTime'], r['ToTime']] for r in slots if r['AcsTimeID'] == key]
        assert rule['AcsTimeTyp'] == 'OPEN' and times == [['ED', *pair]]
        result.append(dict(id=key, name=rule['DescTC'], openEveryDay=pair, amended=rule['LstAmdDt']))
    return result


def select(z):
    graph, ends, attrs = load_network(z)

    def filtered(predicate):
        return {p: [edge for edge in edges if predicate(attrs[abs(edge[2])])]
                for p, edges in graph.items()}

    def both(net, a, b):
        dist, ids = shortest(net, a, b)
        assert math.isclose(shortest(net, b, a)[0], dist)
        return ids

    def original(i):
        _, first, last = PAIRS[i]
        return both(graph, ends[first][0], ends[last][0])

    expo, central = original(2), original(1)
    full = filtered(lambda a: a.get('AccessTimeID') is None)
    harcourt = both(full, ends[PAIRS[1][1]][0], ends[STAIRS][0])
    bridge = both(full, ends[280004732][0], ends[290046475][0])
    assert len(expo) == 68 and expo[61] == -250017115
    assert len(central) == 99 and central[-1] == -250018412
    assert len(harcourt) == 110 and harcourt[:92] == central[:92]
    assert harcourt[92] == -290046228 and harcourt[-1] == -STAIRS
    assert len(bridge) == 23 and bridge[-7:] == LINK
    # Local sensitivity check, not an accessibility threshold. Exclude steep
    # generic path records near the shoreline, never invent an at-grade join.
    calm = filtered(lambda a: a.get('AccessTimeID') in (None, 250000089, 250000090, 280000023)
                    and not (a['FeatureType'] in (1, 23) and a['Gradient'] > .2))
    start = ends[250017115][1]
    assert both(calm, start, ends[PAIRS[2][2]][0]) == PLATFORM
    assert both(calm, start, ends[250016730][0]) == SEA
    selections = dict(expo=expo, platform=PLATFORM, promenade=SEA, expoBridge=bridge,
                      central=central, harcourt=harcourt, admiraltyBridge=GATE)
    chosen = {abs(i) for seq in selections.values() for i in seq}
    coords = {r['properties']['PedestrianRouteID']: r['geometry']['coordinates']
              for r in records(z) if r['properties']['PedestrianRouteID'] in chosen}
    return selections, coords, attrs


def route(ids, coords, attrs, stage):
    raw, legs, runs = [], [], []
    for signed in ids:
        key = abs(signed)
        a = attrs[key]
        pts = coords[key][::-1 if signed < 0 else 1]
        if not raw:
            raw.append(pts[0])
        assert raw[-1] == pts[0]  # exact source lon/lat/H, not rounded XZ
        first = len(raw)-1
        raw.extend(pts[1:])
        last = len(raw)-1
        kind, crossing = a['FeatureType'], a.get('CrossingFeature')
        metres = length([metric(tuple(p)) for p in pts])
        legs.append(dict(id=key, reverse=signed < 0, vertices=[first, last],
                         name=a['AliasNameTC'], type=kind, crossingFeature=crossing,
                         access=a.get('AccessTimeID'), gradient=a['Gradient'],
                         weatherProof=a['WeatherProof'], barrier=a['WheelchairBarrier'] == 1,
                         amended=a['LastAmendmentDate'], lengthM=round(metres, 4)))
        if kind in (6, 30, 31, 32, 33):
            if (runs and runs[-1]['vertices'][1] == first and runs[-1]['type'] == kind
                    and runs[-1]['crossingFeature'] == crossing):
                runs[-1]['vertices'][1] = last
                runs[-1]['ids'].append(key)
            else:
                runs.append(dict(vertices=[first, last], type=kind, crossingFeature=crossing, ids=[key]))
    enh = [metric(tuple(p)) for p in raw]
    for run in runs:
        i, j = run['vertices']
        run['lengthM'] = round(length(enh[i:j+1]), 4)
    return dict(lengthM=round(length(enh), 4), lonLatH=raw, enh=list(map(rounded, enh)),
                xz=list(map(stage, enh)), legs=legs, crossingRuns=runs,
                heightHKPD=[round(fn(p[2] for p in raw), 4) for fn in (min, max)])


def build(source, pbf):
    if digest(source) != SHA256 or digest(pbf) != PBF_SHA:
        raise ValueError('Archive version differs from the documented survey')
    base = BLOCK/'harbour-links.json'
    origin = json.loads(base.read_bytes())['design']
    stage = projection(origin)
    with ZipFile(source) as z:
        times = access_times(z)
        selections, coords, attrs = select(z)
        routes = {k: route(ids, coords, attrs, stage) for k, ids in selections.items()}
    main, other = routes['expo'], routes['central']
    assert len(main['xz']) == 109 and len(other['xz']) == 160
    assert round(main['lengthM'], 2) == 1004.88 and round(other['lengthM'], 2) == 1086.07
    assert [Counter(a['type'] for a in r['legs'])[12] for r in (main, other, routes['harcourt'])] == [3, 5, 6]
    assert routes['expoBridge']['lonLatH'][-1] == main['lonLatH'][5]
    assert routes['platform']['lonLatH'][0] == routes['promenade']['lonLatH'][0] == main['lonLatH'][99]
    assert routes['platform']['lonLatH'][-1] == main['lonLatH'][-1]
    assert routes['harcourt']['lonLatH'][-1] == routes['admiraltyBridge']['lonLatH'][0]
    assert routes['harcourt']['lonLatH'][:150] == other['lonLatH'][:150]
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
        accessTimes=times, routes=routes,
        design=dict(originEN=origin['originEN'], cantDegrees=origin['cantDegrees'],
                    scale=origin['scale'], osm=osm_context(pbf, stage)))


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
