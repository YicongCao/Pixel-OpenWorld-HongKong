"""Rebuild the continuous Sha Tin Park – Tai Wai A footpath via the verified subway.

Reads two archived surveys and writes only taiwai-walk.json. --check is read-only.
"""
import argparse
from collections import defaultdict
import json
import math
from zipfile import ZipFile
from pathlib import Path

import osmium

from build_sha_river import (BLOCK, ROOT, PBF_SHA, SHA256, PREFIX, network, metric, projection,
                             shortest, rounded, length, digest)

OUTPUT = BLOCK / 'taiwai-walk.json'
SUBWAY = 150031089
# Use the survey's exact XYZ entrance nodes for both directions, never an XY snap.
# OSM references are independent checks, not additional edges of the graph.
WAYS = [693943247, 953329440, 75861932, 539655924, 48745009, 48745523, 859119425,
        149908116, 136991405, 281480470, 390465978, 261065205, 261065206, 37518439]


def crossing(archive):
    """Only licence the explicitly verified, 2-way covered pedestrian subway."""
    with archive.open(PREFIX+'PedestrianRoute.geojson') as f:
        carry = b''
        while True:
            chunk = f.read(1 << 20)
            if not chunk:
                raise ValueError('Missing subway')
            rows = (carry+chunk).split(b'\n    },\n    {')
            carry = rows.pop()
            for row in rows:
                if b'"PedestrianRouteID": 150031089,' in row:
                    data = json.loads(b'{'+row+b'}')
                    a, geo = data['properties'], data['geometry']
                    assert (a['Enabled'], a['Direction'], a['Location'], a['FeatureType']) == (1, 0, 2, 4)
                    assert a['AliasNameTC'] == '隧道' and not a.get('AccessTimeID')
                    assert geo['type'] == 'LineString'
                    return a, list(map(tuple, geo['coordinates']))


def context(pbf, uv):
    ways, station = {}, {}

    class Markers(osmium.SimpleHandler):
        def node(self, n):
            if n.id == 3035882934:
                assert n.tags['railway'] == 'subway_entrance' and n.tags['ref'] == 'A'
                pos = (n.location.lon, n.location.lat, 0)
                station.update(id=n.id, lonLat=pos[:2], uv=uv(pos)[:2], name=n.tags['name'], ref='A')

        def way(self, w):
            if w.id in WAYS:
                tags = {k:w.tags[k] for k in ('name','highway','tunnel','bridge','layer','building') if k in w.tags}
                ways[w.id] = dict(id=w.id, tags=tags, uv=[uv((n.location.lon, n.location.lat, 0))[:2] for n in w.nodes])

    Markers().apply_file(str(pbf), locations=True)
    assert len(ways) == len(WAYS) and station
    assert ways[75861932]['tags']['tunnel'] == 'yes' and ways[75861932]['tags']['highway'] == 'footway'
    assert ways[953329440]['tags']['bridge'] == 'yes'
    return station, [ways[k] for k in WAYS]


def build(archive, pbf):
    if digest(archive) != SHA256 or digest(pbf) != PBF_SHA:
        raise ValueError('Check the fixed Sha Tin source versions before rebuilding.')
    base = BLOCK / 'harbour-links.json'
    stage = projection(json.loads(base.read_bytes())['design'])
    c, s = math.cos(.703), math.sin(.703)

    def uv(p):
        x, z = stage(metric(p))
        x, z = x+3960.78, z+1542.84
        return [round(c*x-s*z, 2), round(s*x+c*z, 2), p[2]]

    station, ways = context(pbf, uv)
    with ZipFile(archive) as data:
        routes, lines = network(data)
        a, pts = crossing(data)
    graph = defaultdict(list)
    for p, out in routes.items():
        graph[p] = [e for e in out if not lines[abs(e[2])][0].get('AccessTimeID')]
    start, end = lines[150014338][1][-1], lines[150032271][1][0]
    before = shortest(graph, start, end)[0]
    assert SUBWAY not in lines and pts[0] in graph and pts[-1] in graph
    lines[SUBWAY] = a, pts
    for i in [1,-1]:
        chain = pts[::i]
        graph[chain[0]].append((chain[-1], length(list(map(metric, chain))), SUBWAY*i))
    d, path = shortest(graph, start, end)
    assert math.isclose(shortest(graph, end, start)[0], d)
    assert len(path) == 64 and path[23] == -SUBWAY
    assert path[19] == 150031088 and path[-1] == -150032271
    assert [j for j,q in enumerate(path) if lines[abs(q)][0]['FeatureType'] == 32] == [31,53,54,55,58,59]
    xyz, legs = [], []
    for i in path:
        row, pts = lines[abs(i)]
        ps = pts[::1 if i>0 else -1]
        assert not xyz or xyz[-1] == ps[0]
        start_at = max(0, len(xyz)-1)
        xyz.extend(ps[bool(xyz):])
        legs.append(dict(id=i, name=row.get('AliasNameTC'), kind=row['FeatureType'], location=row['Location'],
                         span=[start_at,len(xyz)-1], metres=round(length(list(map(metric,ps))),4)))
    err = math.dist(metric((*station['lonLat'],0))[:2], metric(end)[:2])
    assert err < 2.03
    return dict(sources=dict(pedestrian='Lands Department / CSDI 2026-09-16',pedestrianSHA256=SHA256,
                             osm='Geofabrik HK 2026-12-25T21:21:35Z © OpenStreetMap contributors, ODbL',
                             osmSHA256=PBF_SHA, projectionSHA256=digest(base)),
                axes='lonLatH: CRS84, HKPD. enh: EPSG:2326, 5738. uvh: local Sha Tin stage UV with unscaled HKPD.',
                selection='Untimed outdoor Sha Tin graph plus bidirectional pedestrian subway 150031089 only.',
                beforeMetres=round(before,4),metres=round(d,4),gapToExitA=round(err,4),
                legs=legs,lonLatH=xyz,enh=[rounded(metric(p)) for p in xyz],uvh=list(map(uv,xyz)),
                osm=dict(station=station,ways=ways))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ROOT/'.local/bbi/3dpn.zip')
    parser.add_argument('--pbf', type=Path, default=ROOT/'.local/island-rail/hk.pbf')
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    raw = (json.dumps(build(args.archive,args.pbf), ensure_ascii=False, indent=1, allow_nan=False)+'\n').encode()
    if args.check:
        if OUTPUT.read_bytes() != raw:
            parser.error('taiwai-walk.json differs from the archived inputs')
    else:
        OUTPUT.write_bytes(raw)
    print(OUTPUT.name,digest(OUTPUT))
