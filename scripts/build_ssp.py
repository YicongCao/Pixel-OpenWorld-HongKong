"""Rebuild the Prince Edward B2 to Sham Shui Po C2 outdoor walking reference."""
import argparse
from collections import defaultdict
import json
import math
from pathlib import Path
import re
from zipfile import ZipFile

import osmium

from build_lockhart_walk import PBF_SHA, digest
from build_mody_walk import BLOCK, ROOT, length, projection
from build_north_walk import route
from build_prince_walk import PRINCE
from survey_island_walks import PREFIX, SHA256, metric, shortest

OUTPUT = BLOCK / 'ssp.json'
ENTRANCES = [3607107712, 3606657776, 3606657766]
WAYS = [710583146, 903370557, 903378757, 817872404, 817872392,
        151355548, 903397849, 85988272, 85988275, 103239095,
        1203105151, 1203105139, 103274858, 103274856, 102279009, 996069440]


def survey(archive, stage):
    graph, coords, attrs = defaultdict(list), {}, {}
    pattern = re.compile(rb'114\.1[56]\d*,\s+22\.3[23]')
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
                if not pattern.search(row):
                    continue
                f = json.loads(b'{'+row+b'}')
                a, g = f['properties'], f['geometry']
                if a['Enabled'] != 1 or g['type'] != 'LineString':
                    continue
                i = a['PedestrianRouteID']
                pts = g['coordinates']
                lon, lat, _ = pts[0]
                if not (114.152 < lon < 114.172 and 22.321 < lat < 22.337):
                    continue
                assert i not in coords
                coords[i], attrs[i] = pts, a
                if (a['Location'] != 1 or a['Direction'] != 0 or
                        a['FeatureType'] == 10 or a.get('AccessTimeID')):
                    continue
                u, v = tuple(pts[0]), tuple(pts[-1])
                d = length([metric(tuple(p)) for p in pts])
                graph[u].append((v, d, i))
                graph[v].append((u, d, -i))
            if not chunk:
                break
    assert count == 465892 and len(coords) == 14192
    stops = [tuple(coords[i][0]) for i in [PRINCE, 220013256, 220013168]]

    def path(points):
        return [i for a, b in zip(points, points[1:]) for i in shortest(graph, a, b)[1]]

    ids = path(stops)
    assert len(ids) == 143 and ids == [-i for i in path(stops[::-1])[::-1]]
    result = route(ids, coords, attrs, stage)
    assert len(result['xz']) == 169
    assert result['legs'][123]['vertices'][1] == 149
    assert result['lonLatH'][149] == list(stops[1])
    assert result['legs'][123]['name'] == '北河街'
    return result


def osm(pbf, stage):
    nodes, ways = {}, {}

    class Survey(osmium.SimpleHandler):
        def node(self, n):
            if n.id in ENTRANCES:
                lon, lat = n.location.lon, n.location.lat
                assert n.tags['railway'] == 'subway_entrance'
                nodes[n.id] = dict(id=n.id, ref=n.tags['ref'], lonLat=[lon, lat],
                                   xz=stage(metric((lon, lat, 0))))

        def way(self, w):
            if w.id in WAYS:
                tags = {k: w.tags[k] for k in ('highway', 'name', 'building', 'oneway', 'footway')
                        if k in w.tags}
                ways[w.id] = dict(id=w.id, tags=tags, refs=[n.ref for n in w.nodes],
                                  xz=[stage(metric((n.lon, n.lat, 0))) for n in w.nodes])

    Survey().apply_file(str(pbf), locations=True)
    assert set(ways) == set(WAYS)
    assert [nodes[i]['ref'] for i in ENTRANCES] == ['B2', 'A2', 'C2']
    for i, n in zip(WAYS[:3], ENTRANCES):
        assert n in ways[i]['refs']
    return dict(nodes=[nodes[i] for i in ENTRANCES], ways=[ways[i] for i in WAYS])


def build(source, pbf):
    if digest(source) != SHA256 or digest(pbf) != PBF_SHA:
        raise ValueError('Survey archives have changed')
    geo = BLOCK/'harbour-links.json'
    stage = projection(json.loads(geo.read_bytes())['design'])
    with ZipFile(source) as archive:
        walk = survey(archive, stage)
    features = osm(pbf, stage)
    for k, n in zip([0, 149, 168], features['nodes']):
        n['vertex'] = k
        n['offset'] = round(math.dist(walk['xz'][k], n['xz']), 4)
        assert n['offset'] < 4
    return dict(
        sources=dict(pedestrian='Lands Department / CSDI 2026-09-16', archiveSHA256=SHA256,
                     osm='Geofabrik HK 2026-12-25T21:21:35Z © OpenStreetMap contributors, ODbL',
                     pbfSHA256=PBF_SHA, projectionSHA256=digest(geo)),
        axes='lonLatH: CRS84 + HKPD. enh: EPSG:2326 + 5738. xz: before local game adjustments.',
        walk=walk, osm=features)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ROOT/'.local/bbi/3dpn.zip')
    parser.add_argument('--pbf', type=Path, default=ROOT/'.local/island-rail/hk.pbf')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    raw = (json.dumps(build(args.archive, args.pbf), ensure_ascii=False, indent=1)+'\n').encode()
    if args.check:
        if raw != OUTPUT.read_bytes():
            parser.error('ssp.json does not match the survey')
    else:
        OUTPUT.write_bytes(raw)
    print(OUTPUT.name, digest(OUTPUT))
