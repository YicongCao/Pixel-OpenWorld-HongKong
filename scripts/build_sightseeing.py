"""Reconcile published sightseeing directions without merging temporary stops.

The archived output is small enough for review. Raw government XML and GIS,
and the unmodified CTB responses, can be supplied separately to reproduce it.
"""
import argparse
import collections
import hashlib
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / 'data/blocks/tst-canton-demo/sightseeing.json'
CSDI = ('https://portal.csdi.gov.hk/server/rest/services/common/'
        'td_rcd_1638844988873_41214/MapServer/0/query?'
        'where=ROUTE_NAMEE+IN+%28%27H1%27%2C%27H2K%27%2C%27H3%27%2C%27H4%27%29'
        '&outFields=%2A&returnGeometry=true&outSR=2326&f=json')
TD = 'https://static.data.gov.hk/td/routes-fares-xml/'
CTB = 'https://rt.data.gov.hk/v2/transport/citybus/'
ROUTES = {'H1': 8220, 'H2K': 1000437, 'H3': 1000608, 'H4': 1000609}
# Manually matched TD sequence numbers. Zero denotes an operator-only stop.
# Retain the two Statue Square records separately and never use a nearest
# neighbour to silently resolve the extra stop at Austin.
MATCH = {
    'H1-outbound': [*range(1, 10), 0, *range(10, 16), 0, *range(16, 21)],
    'H2K-outbound': [*range(1, 6), 0, 0, *range(6, 13)],
    'H2K-inbound': [0, 0, *range(6, 18)],
    'H3-outbound': list(range(1, 11)),
    'H4-outbound': list(range(1, 11)),
}
OPERATOR = {
    'H1-outbound': '001171 001032 001040 002741 002743 002745 001075 002707 001051 001025 '
                   '001136 002481 002467 002438 003789 001475 001399 003301 001589 003559 001588 003445',
    'H2K-outbound': '001171 003809 002559 003789 001475 001399 001483 001481 003533 003772 001570 001588 001587 003887',
    'H2K-inbound': '001399 001483 001481 003533 003772 001570 001588 001587 003887 001476 002570 001073 001033 001171',
    'H3-outbound': '003339 001139 003300 002225 002201 002252 002378 002281 002305 002275',
    'H4-outbound': '002275 002378 002241 002197 002225 002161 002227 001113 003883 003339',
}


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def build(src):
    files = {}
    def read(name, url):
        p = src / name
        files[name] = dict(url=url, sha256=digest(p))
        return p

    gis = json.loads(read('tags.json', CSDI).read_bytes())
    assert gis['spatialReference']['latestWkid'] == 2326
    paths = {e['attributes']['ROUTE_ID']: e for e in gis['features']}
    assert len(paths[1475]['geometry']['paths']) == 20
    gates = ET.parse(read('STOP_BUS.xml', TD+'STOP_BUS.xml')).getroot()
    rows = ET.parse(read('RSTOP_BUS.xml', TD+'RSTOP_BUS.xml')).getroot()
    loc = {int(e.findtext('STOP_ID')): [int(e.findtext('X')), int(e.findtext('Y'))] for e in gates}
    trips = collections.defaultdict(list)
    for e in rows:
        route = int(e.findtext('ROUTE_ID'))
        if route not in ROUTES.values():
            continue
        assert e.findtext('ROUTE_SEQ') == '1'
        stop = int(e.findtext('STOP_ID'))
        trips[route].append(dict(seq=int(e.findtext('STOP_SEQ')), td=stop, name=e.findtext('STOP_NAMEC'),
                                 use=int(e.findtext('STOP_PICK_DROP')), en2326=loc[stop]))
    services = {}
    for code, key in ROUTES.items():
        items = sorted(trips[key], key=lambda v: v['seq'])
        record = paths[key]
        feature = record['attributes']
        chains = record['geometry']['paths']
        assert (feature['ROUTE_NAMEE'], feature['ROUTE_SEQ']) == (code, 1)
        assert len(chains) == len(items)-1
        shape = []
        for i, line in enumerate(chains):
            start, end = items[i], items[i+1]
            a = math.dist(start['en2326'], line[0])
            b = math.dist(end['en2326'], line[-1])
            assert max(a, b) < 90, (code, i, a, b)
            # Preserve the orientation, full length and interior bends over
            # 35 metres apart for review. No route is drawn between stop pins.
            bends = [line[0]]
            for point in line[1:-1]:
                if math.dist(bends[-1], point) >= 35:
                    bends.append(point)
            bends.append(line[-1])
            shape.append(dict(pair=[i+1, i+2], lengthM=round(sum(math.dist(p, q) for p, q in zip(line, line[1:])), 2),
                              gapsM=[round(a, 2), round(b, 2)], vertices=len(line), samplesEN=bends))
        services[code] = dict(route=key, direction=1, feature=feature['OBJECTID'], stops=items, legs=shape)
    directions, stations = {}, {}
    for code in ROUTES:
        for direction in ['outbound', 'inbound']:
            key = code+'-'+direction
            data = json.loads(read('ctb/'+key+'.json', CTB+'route-stop/CTB/'+code+'/'+direction).read_bytes())
            stops = data['data']
            expected = OPERATOR.get(key, '').split()
            assert [r['stop'] for r in stops] == expected, 'Recheck CTB stop order before updating '+key
            listing = []
            for i, row in enumerate(stops):
                assert row['seq'] == i+1 and row['dir'] == direction[0].upper()
                station = row['stop']
                if station not in stations:
                    stop = json.loads(read('stops/'+station+'.json', CTB+'stop/'+station).read_bytes())['data']
                    assert stop['stop'] == station
                    stations[station] = dict(name=stop['name_tc'], en=stop['name_en'],
                                             lonLat=[float(stop['long']), float(stop['lat'])])
                listing.append([station, MATCH[key][i] or None])
            directions[key] = dict(at=data['generated_timestamp'], ctbToTdSeq=listing)
    return dict(tdGenerated=rows.attrib['generated'], spatialReference='EPSG:2326 metres',
                ctbCoordinates='EPSG:4326 longitude, latitude', services=services, directions=directions,
                stations=stations, files=files)


def check(data):
    assert set(data['services']) == set(ROUTES)
    for code, count in zip(ROUTES, [20, 17, 10, 10]):
        line = data['services'][code]
        stops = line['stops']
        assert line['route'] == ROUTES[code] and len(line['legs']) == count-1
        assert [s['seq'] for s in stops] == list(range(1, count+1))
        assert [s['use'] for s in stops] == [2]+[3]*(count-2)+[1]
        for i, leg in enumerate(line['legs']):
            assert leg['pair'] == [i+1, i+2]
            assert leg['lengthM']+.06 >= math.dist(*[leg['samplesEN'][j] for j in [0,-1]])
    for key, match in MATCH.items():
        rows = data['directions'][key]['ctbToTdSeq']
        assert [v or 0 for _, v in rows] == match
        assert [u for u, _ in rows] == OPERATOR[key].split()
        assert all(u in data['stations'] for u, _ in rows)
    assert data['services']['H1']['legs'][13]['lengthM'] > 7000
    assert all(len(f['sha256']) == 64 for f in data['files'].values())


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    if args.source is None and not args.check:
        parser.error('use --check to validate the archive or --source to rebuild')
    payload = build(args.source) if args.source else json.loads(TARGET.read_bytes())
    check(payload)
    if args.check:
        assert json.loads(TARGET.read_bytes()) == payload
    else:
        TARGET.write_text(json.dumps(payload, ensure_ascii=False, indent=1)+'\n')
    print('Checked', len(payload['stations']), 'CTB stops, 4 TD directions and 8 operator responses')
