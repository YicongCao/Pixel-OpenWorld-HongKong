"""Rebuild the Repulse Bay Beach survey from three offline sources.

Only writes repulse-walk.json. --check recomputes and compares without writing.
Input versions, attribution, service restrictions and interpretation are in
references/blocks/tst-canton-demo/repulse-walk.md.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
from zipfile import ZipFile

import osmium

from build_lockhart_walk import PBF_SHA, digest
from build_mody_walk import BLOCK, HK, ROOT, projection
from build_north_walk import route
from survey_island_walks import PREFIX, SHA256, metric

OUTPUT = BLOCK / 'repulse-walk.json'
BUS_SHA = '9c97d9fc4113917ef4d1741c6de75c2c02faee30696bbfc6e52597d9846dabfb'
# Signed IDs follow the survey from the inland footway across to the shore.
# Approaches retain the whole edge supporting the stop, not a fictitious pier.
CHAINS = {
    'h3Path': [-270008868, -270009074],
    'h4Path': [-270008911],
    'beach': [-270009076, -270009075, -270008991, 270008920, -270008994,
              -270008944, -270008956, -270008864, -270008985, 270013341,
              -270009046, -270009045, -270013340, -270008897, 270008973,
              270008919, 270008979, 270008853, 270008901, 270008884],
    'parallel': [270008900],  # short seaside alternative to 270008853, same ends
    'seaview': [-270008863],  # beyond the beach junction
}
H3_FRAME = (3161.99, -724.42, 1.181)
WAYS = {
    'repulseRoad': [95473824, 1125775738, 1125775741],
    'stairs': [1055099649, 93357594, 227778944],
    'beachRoad': [953759858, 155997129, 1125775729, 227778939, 1125775731],
    'seaview': [93073566, 1125775733, 1125775734],
    'landmarks': [227779866, 227778952],
    'sideStreet': [93073607],
}
NODES = (2364385722, 2364385785, 6328338429, 6705051571, 9695235908)


def uv(xz):
    x, z, angle = H3_FRAME
    u, v = xz[0]-x, xz[1]-z
    c, s = math.cos(angle), math.sin(angle)
    return [round(u*c-v*s, 2), round(u*s+v*c, 2)]


def survey(source, stage):
    keys = {abs(i) for ids in CHAINS.values() for i in ids}
    coords, attrs = {}, {}
    # Fixed record framing as in survey_island_walks. Use IDs, as the
    # north-shore bounding window in that script excludes Southern District.
    pattern = re.compile(rb'"PedestrianRouteID"\s*:\s*(2700\d{5})\b')
    with ZipFile(source) as z, z.open(PREFIX+'PedestrianRoute.geojson') as stream:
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
                match = pattern.search(row)
                if not match or (key := int(match[1])) not in keys:
                    continue
                f = json.loads(b'{'+row+b'}')
                a, g = f['properties'], f['geometry']
                assert a['PedestrianRouteID'] == key and key not in coords
                assert a['Enabled'] == a['Location'] == 1 and a['Direction'] == 0
                assert a.get('AccessTimeID') is None and g['type'] == 'LineString'
                assert all(len(p) == 3 for p in g['coordinates'])
                coords[key], attrs[key] = g['coordinates'], a
            if not chunk:
                break
        assert count == 465892 and set(coords) == keys, (count, keys-set(coords))

    routes = {}
    for label, ids in CHAINS.items():
        r = route(ids, coords, attrs, stage)
        reverse = route([-i for i in reversed(ids)], coords, attrs, stage)
        assert reverse['lonLatH'] == r['lonLatH'][::-1] and reverse['lengthM'] == r['lengthM']
        r['uv'] = list(map(uv, r['xz']))
        routes[label] = r

    main = routes['beach']
    pts = main['lonLatH']
    assert routes['h3Path']['lonLatH'][-1] == pts[0]
    assert routes['h4Path']['lonLatH'][-1] == pts[main['legs'][1]['vertices'][1]]
    assert routes['seaview']['lonLatH'][0] == pts[-1]
    i, j = main['legs'][17]['vertices']
    assert routes['parallel']['lonLatH'] == [pts[i], pts[j]] and i+1 < j
    assert [(a['id'], a['type']) for a in main['legs'] if a['type'] != 1] == [
        (270009076, 30), (270008994, 12), (270008864, 12), (270009046, 32), (270008973, 11)]
    return routes


def transit(table, stage):
    rows = json.loads(table.read_bytes())
    result = {}
    for name, seq, td, stop, before, after in (
            ('H3', 6, 436, '002252', 3113, 10010), ('H4', 3, 411, '002241', 10010, 3114)):
        service = rows['services'][name]
        prev, here, nxt = service['stops'][seq-2:seq+1]
        assert [p['td'] for p in (prev, here, nxt)] == [before, td, after]
        assert here['use'] == 3 and here['seq'] == seq and service['direction'] == 1
        assert rows['directions'][name+'-outbound']['ctbToTdSeq'][seq-1] == [stop, seq]
        station = rows['stations'][stop]
        assert station['name'] == here['name'] == '淺水灣海灘, 淺水灣道'
        en = metric((*station['lonLat'], 0))[:2]
        txz, cxz = stage(here['en2326']), stage(en)
        result[name] = dict(route=service['route'], direction=1, feature=service['feature'],
                            before=prev['name'], after=nxt['name'],
                            td=dict(**here, xz=txz, uv=uv(txz)),
                            ctb=dict(**station, id=stop, xz=cxz, uv=uv(cxz)),
                            sourceOffsetM=round(math.dist(en, here['en2326']), 3))
    return result


def osm_context(pbf, stage):
    labels = {i: name for name, ids in WAYS.items() for i in ids}
    nodes, ways = {}, {}

    def pos(n):
        return stage(metric((n.location.lon, n.location.lat, 0)))

    def tags(obj):
        return {t.k: t.v for t in obj.tags if t.k in (
            'name', 'highway', 'building', 'crossing', 'ref', 'ref:ctb', 'footway', 'operator')}

    class Survey(osmium.SimpleHandler):
        def node(self, n):
            if n.id in NODES:
                nodes[n.id] = dict(id=n.id, tags=tags(n), xz=pos(n), uv=uv(pos(n)))

        def way(self, w):
            if w.id in labels:
                points = [pos(n) for n in w.nodes]
                ways[w.id] = dict(id=w.id, group=labels[w.id], tags=tags(w),
                                  onWay=[n.ref for n in w.nodes if n.ref in NODES],
                                  xz=points, uv=list(map(uv, points)))

    Survey().apply_file(str(pbf), locations=True)
    assert set(ways) == set(labels) and set(nodes) == set(NODES)
    assert nodes[6705051571]['tags']['highway'] == 'traffic_signals'
    assert 9695235908 in ways[93073607]['onWay'] and 9695235908 not in ways[95473824]['onWay']
    assert ways[1125775729]['tags']['crossing'] == 'uncontrolled'
    assert [ways[i]['tags']['highway'] for i in WAYS['stairs']] == ['steps', 'footway', 'steps']
    return dict(ways=[ways[i] for i in labels], nodes=[nodes[i] for i in NODES])


def build(source, pbf):
    base, table = BLOCK/'harbour-links.json', BLOCK/'sightseeing.json'
    if digest(source) != SHA256 or digest(pbf) != PBF_SHA or digest(table) != BUS_SHA:
        raise ValueError('Archive version differs from the documented survey')
    origin = json.loads(base.read_bytes())['design']
    stage = projection(origin)
    routes = survey(source, stage)
    main = routes['beach']
    assert len(main['xz']) == 29 and main['lengthM'] == 367.1021
    assert main['uv'][0] == [9.02, 5.05] and main['uv'][-1] == [-38.37, 48.35]
    return dict(
        sources=dict(
            pedestrian=dict(provider='Lands Department / CSDI', version='2026-09-16', sha256=SHA256,
                            url='https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265',
                            terms='https://portal.csdi.gov.hk/csdi-webpage/doc/TNC'),
            osm=dict(provider='Geofabrik Hong Kong, © OpenStreetMap contributors', licence='ODbL 1.0',
                     terms='https://www.openstreetmap.org/copyright',
                     snapshot='2026-12-25T21:21:35Z', sha256=PBF_SHA),
            bus=dict(provider='Transport Department / Citybus', generated=json.loads(table.read_bytes())['tdGenerated'],
                     terms='https://data.gov.hk/tc/terms-and-conditions'),
            localSHA256={p.relative_to(ROOT).as_posix(): digest(p) for p in
                         (table, base, HK/'reference/3DPN_DataDictionary_v2.2.pdf')}),
        axes='lonLatH: OGC:CRS84 + HKPD metres. enh: EPSG:2326 + EPSG:5738 metres. '
             'xz: harbour projection. uv: xz relative to H3 berth, positive forward and right. '
             'Height is not game Y. Bus locations and OSM are context only.',
        routes=routes, stops=transit(table, stage),
        design=dict(originEN=origin['originEN'], cantDegrees=origin['cantDegrees'],
                    scale=origin['scale'], h3XZYaw=H3_FRAME, osm=osm_context(pbf, stage)))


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
