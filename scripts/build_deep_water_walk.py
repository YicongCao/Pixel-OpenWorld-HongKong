"""Verify Island Road's signed pedestrian chains from the archived CSDI GeoJSON.

Only source facts are saved. The playable shoreline and kerbs are separate.
"""
import argparse
import hashlib
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BLOCK = ROOT / 'data/blocks/tst-canton-demo'
TARGET = BLOCK / 'deep-water-walk.json'
SOURCE = 'https://static.csdi.gov.hk/csdi-webpage/download/common/4f1f5cadaaf4a1a7464fb71086f2a7395a0feda3f373003cb2fb4ac38d39032a'
DIGEST = '3aea6f3a393475c83386150ce5834eeb714b1d8ac834e8bcabff241741fc70e1'
MEMBER = '3DPN_P2_GeoJSON/PedestrianRoute.geojson'

# Signed in walk order. Only 270012834 is a signalised crossing. Two other
# nearby crossings (type 33) are retained as context, never as graph edges.
CHAINS = {
    'H3ToBeachSide': [-270012759, -270012845, -270012846, -270012844,
                      -270012847, 270012832, 270012834, 270012833],
    'beachSideToH4': [-270012807, -270012806, -270012800, -270012790, -290058766,
                      -270012755, -290058768, 290058765, -270012733, -270012767],
    'beachEntrance': [270012811, 270012812, 270012724, 270012778],
    'westSteps': [-270012775, 270012774],
}
OMITTED = [270012831, 270012839]


def collect(path):
    with path.open('rb') as src:
        if hashlib.file_digest(src, 'sha256').hexdigest() != DIGEST:
            raise ValueError('3DPN archive changed. Review the revision and schema first.')
    wanted = {abs(i) for chain in CHAINS.values() for i in chain} | set(OMITTED)
    pattern = re.compile(rb'"PedestrianRouteID"\s*:\s*(\d+)')
    found = {}
    # Stream the pinned pretty-printed archive, not the Kowloon-only crop.
    with zipfile.ZipFile(path) as archive, archive.open(MEMBER) as rows:
        buf = []
        for line in rows:
            if line == b'    {\n':
                buf = []
            elif line in (b'    },\n', b'    }\n'):
                row = b''.join(buf)
                match = pattern.search(row)
                if not match or int(match[1]) not in wanted:
                    continue
                f = json.loads(b'{' + row + b'}')
                p = f['properties']
                points = f['geometry']['coordinates']
                if isinstance(points[0][0], list):
                    assert len(points) == 1
                    points = points[0]
                assert p['Enabled'] == 1 and p['Direction'] == 0
                found[p['PedestrianRouteID']] = {
                    'name':p['AliasNameTC'], 'type':p['FeatureType'],
                    'start':points[0], 'end':points[-1], 'lengthXY':round(p['Shape_Length'], 4)}
            else:
                buf.append(line)
    assert set(found) == wanted, wanted - set(found)
    assert found[270012834]['type'] == 30 and all(found[i]['type'] == 33 for i in OMITTED)
    for chain in [CHAINS['H3ToBeachSide'] + CHAINS['beachSideToH4'],
                  CHAINS['H3ToBeachSide'] + CHAINS['beachEntrance'],
                  CHAINS['beachSideToH4'][:-1] + CHAINS['westSteps']]:
        for a, b in zip(chain, chain[1:]):
            # Compare unrounded longitude, latitude and HKPD, never just plan X/Z.
            assert found[abs(a)]['end' if a > 0 else 'start'] == found[abs(b)]['start' if b > 0 else 'end'], (a,b)
    return dict(source=SOURCE, sha256=DIGEST, member=MEMBER,
                coordinates='longitude, latitude in degrees, HKPD in metres',
                rules='Enabled=1 Direction=0. Signed IDs, negative for reverse. lengthXY in metres.',
                chains=CHAINS, excluded=OMITTED, routes=dict(sorted(found.items())))


def main():
    args = argparse.ArgumentParser()
    args.add_argument('--archive', type=Path, default=ROOT/'.local/bbi/3dpn.zip')
    args.add_argument('--check', action='store_true')
    opts = args.parse_args()
    data = (json.dumps(collect(opts.archive), ensure_ascii=False, indent=2) + '\n').encode()
    if opts.check:
        if TARGET.read_bytes() != data:
            raise ValueError('Derived record differs from the verified archive')
    else:
        TARGET.write_bytes(data)
    print(hashlib.sha256(data).hexdigest(), TARGET.name)


if __name__ == '__main__':
    main()
