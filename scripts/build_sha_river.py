"""Verify Sha Tin river walks, the vertically separated trail and a Tai Wai candidate.

Builds data/blocks/tst-canton-demo/sha-river.json only. --check is read-only.
"""
import argparse
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path
from zipfile import ZipFile

import osmium

from build_lockhart_walk import PBF_SHA, digest
from build_mody_walk import BLOCK, HK, ROOT, length, projection, rounded
from survey_island_walks import PREFIX, SHA256, metric, shortest

OUTPUT = BLOCK / 'sha-river.json'
BRIDGE = [-150014338, -150013039, -150013342, 150014495, 150014408]
EAST = [-150014654, -150013399, -150013421, 150013950, -150013727, -150013878, -150013838]
WEST = [-150014338, 150013370, 150013764, 150014403, 150014404]
# Context only; no inferred connections to any 3DPN route.
WAYS = [32559120, 777093045, 777093046, 159044468, 667422111, 1317487488, 750663022,
        1080295497, 1080295500, 1080295501, 1080295502, 1080295503, 209941293,
        299581564, 299581565, 299581567, 299581568, 390602074]


def network(archive):
    """Read fixed, hash-checked GeoJSON in bounded chunks. Do not round XYZ keys."""
    graph, lines = defaultdict(list), {}
    with archive.open(PREFIX+'PedestrianRoute.geojson') as stream:
        header, carry = stream.read(1 << 20).split(b'"features": [\n    {', 1)
        assert b'CRS84' in header
        count = 0
        while True:
            chunk = stream.read(1 << 20)
            parts = (carry+chunk).split(b'\n    },\n    {')
            carry = parts.pop()
            if not chunk:
                parts.append(carry.rsplit(b'\n    }', 1)[0])
            for data in parts:
                count += 1
                if not re.search(rb'114\.1[789]\d*,\s+22\.3[678]', data):
                    continue
                row = json.loads(b'{'+data+b'}')
                a, shape = row['properties'], row['geometry']
                if (a['Enabled'], a['Direction'], a['Location']) != (1, 0, 1):
                    continue
                if shape['type'] != 'LineString' or a['FeatureType'] == 10:
                    continue
                points = list(map(tuple, shape['coordinates']))
                lon, lat, _ = points[0]
                if not (114.17 < lon < 114.2 and 22.36 < lat < 22.39):
                    continue
                i = a['PedestrianRouteID']
                assert i not in lines
                d = length(list(map(metric, points)))
                lines[i] = a, points
                graph[points[0]].append((points[-1], d, i))
                graph[points[-1]].append((points[0], d, -i))
            if not chunk:
                break
        assert count == 465892
    return graph, lines


def context(path, uv):
    ways, entrance = {}, {}

    class ShaTin(osmium.SimpleHandler):
        def node(self, n):
            if n.id == 3035882934:
                assert n.tags.get('ref') == 'A' and n.tags.get('railway') == 'subway_entrance'
                entrance.update(id=n.id, name=n.tags.get('name'), ref='A', lonLat=[n.location.lon, n.location.lat])

        def way(self, w):
            if w.id in WAYS:
                coords = [(n.location.lon, n.location.lat, 0) for n in w.nodes]
                tags = {k: w.tags[k] for k in ('name','highway','bridge','building','layer') if k in w.tags}
                ways[w.id] = dict(id=w.id, tags=tags, uv=[uv(p)[:2] for p in coords])

    ShaTin().apply_file(str(path), locations=True)
    assert entrance and set(ways) == set(WAYS)
    return dict(ways=[ways[k] for k in WAYS], taiWai=entrance)


def build(zipped, pbf):
    if digest(zipped) != SHA256 or digest(pbf) != PBF_SHA:
        raise ValueError('Input changed. Check snapshot provenance before changing SHA-256.')
    base = BLOCK/'harbour-links.json'
    stage = projection(json.loads(base.read_bytes())['design'])
    c, s = math.cos(.703), math.sin(.703)

    def uv(p):
        x, z = stage(metric(p))
        x, z = x+3960.78, z+1542.84
        return [round(c*x-s*z, 2), round(s*x+c*z, 2), p[2]]

    osm = context(pbf, uv)
    with ZipFile(zipped) as data:
        graph, lines = network(data)
        rules = json.loads(data.read(PREFIX+'AccessTimeDetails.geojson'))['features']
    park = [(r['properties']['DayCode'], r['properties']['FromTime'], r['properties']['ToTime'])
            for r in rules if r['properties']['AcsTimeID'] == 150000022]
    assert park == [('ED', 630, 2300)]
    unrestricted = {p: [e for e in out if not lines[abs(e[2])][0].get('AccessTimeID')]
                    for p, out in graph.items()}
    start = lines[150014338][1][-1]

    def survey(graph, end):
        d, steps = shortest(graph, start, end)
        assert math.isclose(shortest(graph, end, start)[0], d)
        rows = [lines[abs(i)][0] for i in steps]
        access = sorted({r['AccessTimeID'] for r in rows if r.get('AccessTimeID')})
        return dict(metres=round(d, 4), ids=steps, access=access,
                    types=sorted(Counter(a['FeatureType'] for a in rows).items()))

    walks = {}
    for name, end, expected in [('near',lines[150014404][1][-1],WEST),
                                ('across',lines[150014408][1][-1],BRIDGE),
                                ('east',lines[150013838][1][0],BRIDGE+EAST)]:
        path = survey(unrestricted, end)
        assert path['ids'] == expected
        walks[name] = path

    # Same XY (when rounded) is not the same place. Underpass and stairs
    # belong to separate routes even where their plan views intersect.
    steps = lines[150013342][1][1]
    below = lines[150013889][1][1]
    assert uv(steps)[:2] == uv(below)[:2] and steps[2]-below[2] > 2
    underpass = survey(graph, lines[150013889][1][0])
    assert underpass['access'] == [150000022]
    entrance = metric((*osm['taiWai']['lonLat'],0))[:2]
    error, target = min((math.dist(entrance, metric(p)[:2]),p) for p in graph)
    assert target == lines[150032271][1][0] and error < 2.1
    tai_wai = dict(nearFirstVertexOf=150032271, offsetM=round(error,4),
                   withPark=survey(graph, target), withoutTimedLinks=survey(unrestricted,target))
    selected = sorted(set(abs(i) for i in WEST+BRIDGE+EAST+[150013889,150013308,150014339]))
    legs = []
    for i in selected:
        a, ps = lines[i]
        legs.append(dict(id=i, name=a.get('AliasNameTC'), type=a['FeatureType'],
                         wheelchairBarrier=a['WheelchairBarrier'], access=a.get('AccessTimeID'),
                         lonLatH=ps, enh=[rounded(metric(p)) for p in ps], uvH=[uv(p) for p in ps]))
    return dict(
        sources=dict(
            pedestrian=dict(provider='Lands Department / CSDI', version='2026-09-16', sha256=SHA256,
                            url='https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265',
                            terms='https://portal.csdi.gov.hk/csdi-webpage/doc/TNC'),
            osm=dict(provider='Geofabrik Hong Kong, © OpenStreetMap contributors', licence='ODbL 1.0',
                     terms='https://www.openstreetmap.org/copyright', snapshot='2026-12-25T21:21:35Z',
                     sha256=PBF_SHA),
            localSHA256={p.relative_to(ROOT).as_posix(): digest(p) for p in
                         (base,HK/'reference/3DPN_DataDictionary_v2.2.pdf')}),
        selection='First vertex in 114.17..114.20 E, 22.36..22.39 N. Outdoor, enabled, two-way lines '
                  'excluding lifts. Exact lonLatH endpoints; shortest 3D length in both directions.',
        axes='lonLatH: CRS84 + HKPD. enh: EPSG:2326 + 5738. uvH: Sha Tin game plan + unscaled HKPD (not game Y).',
        edges=len(lines), walks=walks, legs=legs,
        investigate=dict(park150000022=park, underpass=underpass, taiWai=tai_wai),
        design=dict(stationXZ=[-3960.78,-1542.84], yaw=.703, osm=osm))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive',type=Path,default=ROOT/'.local/bbi/3dpn.zip')
    parser.add_argument('--pbf',type=Path,default=ROOT/'.local/island-rail/hk.pbf')
    parser.add_argument('--check',action='store_true')
    args = parser.parse_args()
    raw = (json.dumps(build(args.archive,args.pbf), ensure_ascii=False, indent=1, allow_nan=False)+'\n').encode()
    if args.check:
        if OUTPUT.read_bytes() != raw:
            parser.error(f'{OUTPUT.name} differs from archive')
    else:
        OUTPUT.write_bytes(raw)
    print(OUTPUT.name,digest(OUTPUT))
