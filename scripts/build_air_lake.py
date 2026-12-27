"""Build public paths at Arrivals B and Inspiration Drive from two fixed data sources."""
import argparse
import json
import math
import re
from pathlib import Path
from zipfile import ZipFile

import osmium

from build_lockhart_walk import PBF_SHA, digest
from build_mody_walk import BLOCK, ROOT, length, projection, rounded
from survey_island_walks import PREFIX, SHA256, metric

OUTPUT = BLOCK / 'air-lake.json'
WAYS = [1526069492, 1526069520, 1526039010, 1526069518, 355625290, 164315230,
        1076789512, 1076789513, 1076789517, 1076789518, 1337696149, 1337696150]
# These chains stop at the outer fork. Neither an absent AccessTimeID
# nor the shape of the forecourt establishes the centre's opening hours.
CHAINS = {
    'transportCentre': [110007671, 290030471, 290030584, 110007661, 290030588],
    'underpassToOuterFork': [290035126, 290035130, 290035136, 290035131, 290035135, 290035132],
    'drive': [290035133],
    'inside': [-290035069, -290035134],
}


def extract(archive, ids):
    pattern = re.compile(rb'"PedestrianRouteID": (' + b'|'.join(str(i).encode() for i in ids) + rb'),')
    with archive.open(PREFIX + 'PedestrianRoute.geojson') as stream:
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
                if pattern.search(row):
                    yield json.loads(b'{'+row+b'}')
            if not chunk:
                break
        assert count == 465892


def build(zipped, pbf):
    if digest(zipped) != SHA256 or digest(pbf) != PBF_SHA:
        raise ValueError('Snapshot changed. Check the original reference before re-projecting.')
    base = BLOCK/'harbour-links.json'
    stage = projection(json.loads(base.read_bytes())['design'])

    def plan(p):
        x, z = stage(metric(p))
        if p[0] < 114:  # The separate airport scene predates the harbour seam.
            c, s = math.cos(.16), math.sin(.16)
            x, z = x+5.4+2539.79, z-11.09-10492.17
            x, z = x*c-z*s, x*s+z*c
        return [round(x, 2), round(z, 2)]

    ways, nodes = {}, {}

    class Survey(osmium.SimpleHandler):
        def node(self, n):
            if n.id in (13909377246, 3814130827, 7764813831, 7764813832):
                ll = [n.location.lon, n.location.lat]
                nodes[n.id] = dict(id=n.id, name=n.tags.get('name'), ref=n.tags.get('ref'),
                                   highway=n.tags.get('highway'), lonLat=ll, plan=plan((*ll, 0)))

        def way(self, w):
            if w.id in WAYS:
                tags = {k: w.tags[k] for k in ('name', 'highway', 'indoor', 'access', 'oneway',
                                              'level:ref', 'layer', 'natural', 'building') if k in w.tags}
                ways[w.id] = dict(id=w.id, tags=tags, refs=[n.ref for n in w.nodes],
                                  plan=[plan((n.lon, n.lat, 0)) for n in w.nodes])

    Survey().apply_file(str(pbf), locations=True)
    assert set(ways) == set(WAYS) and len(nodes) == 4
    hall, link, front, exit_only = [ways[i]['refs'] for i in WAYS[:4]]
    assert link[-1] in hall and link[0] in front and set(hall) & set(front)
    assert exit_only[0] == 13909377246 and exit_only[-1] == link[0] and nodes[13909377246]['ref'] == 'B'
    assert ways[1526069518]['tags']['access'] == 'no' and ways[1526069518]['tags']['oneway'] == 'yes'
    assert all(ways[i]['tags']['level:ref'] == '5' for i in WAYS[:4])

    selected = {abs(i) for steps in CHAINS.values() for i in steps}
    legs = {}
    with ZipFile(zipped) as archive:
        for row in extract(archive, selected):
            a, g = row['properties'], row['geometry']
            assert (a['Enabled'], a['Direction'], a['Location']) == (1, 0, 1)
            assert g['type'] == 'LineString' and not a.get('AccessTimeID')
            i = a['PedestrianRouteID']
            ps = list(map(tuple, g['coordinates']))
            assert i not in legs
            legs[i] = dict(id=i, name=a['AliasNameTC'], type=a['FeatureType'], lonLatH=ps,
                           enh=[rounded(metric(p)) for p in ps], plan=[plan(p) for p in ps])
    assert set(legs) == selected

    def chain(ids):
        points = []
        for i in ids:
            line = legs[abs(i)]['lonLatH'][::1 if i > 0 else -1]
            assert not points or line[0] == points[-1]
            points.extend(line[1:] if points else line)
        return dict(ids=ids, metres=round(length(list(map(metric, points))), 4))

    chains = {name: chain(ids) for name, ids in CHAINS.items()}
    assert legs[290035132]['lonLatH'][-1] == legs[290035133]['lonLatH'][0] == legs[290035069]['lonLatH'][-1]
    return dict(sources=dict(pedestrian='Lands Department / CSDI 2026-09-16', archiveSHA256=SHA256,
                             osm='Geofabrik HK 2026-12-25T21:21:35Z © OpenStreetMap contributors, ODbL',
                             pbfSHA256=PBF_SHA, projectionSHA256=digest(base)),
                axes='lonLatH: CRS84 + HKPD. enh: EPSG:2326 + 5738. plan: airport local UV or resort world XZ.',
                ways=[ways[i] for i in WAYS], nodes=[nodes[i] for i in sorted(nodes)],
                walks=chains, legs=[legs[i] for i in sorted(legs)])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ROOT/'.local/bbi/3dpn.zip')
    parser.add_argument('--pbf', type=Path, default=ROOT/'.local/island-rail/hk.pbf')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    raw = (json.dumps(build(args.archive, args.pbf), ensure_ascii=False, indent=1, allow_nan=False)+'\n').encode()
    if args.check:
        if OUTPUT.read_bytes() != raw:
            parser.error(f'{OUTPUT.name} differs from archive')
    else:
        OUTPUT.write_bytes(raw)
    print(OUTPUT.name, digest(OUTPUT))
