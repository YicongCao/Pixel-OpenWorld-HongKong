"""Index directions, stop aliases and MTR/Light Rail patterns for offline lookup."""
import argparse
from collections import defaultdict
import csv
import hashlib
import json
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'data/blocks/tst-canton-demo/network-index.json'
SOURCES = {k + '_BUS.xml': 'https://static.data.gov.hk/td/routes-fares-xml/' + k + '_BUS.xml'
           for k in ('ROUTE', 'STOP', 'RSTOP')}
SOURCES.update({'mtr.csv': 'https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv',
                'lrt.csv': 'https://opendata.mtr.com.hk/data/light_rail_routes_and_stops.csv'})


def ordered(entries):
    seq = sorted(entries)
    assert [i for i, _ in seq] == list(range(1, len(seq)+1))
    return [row for _, row in seq]


def build(folder):
    files = {name: dict(url=url, sha256=hashlib.sha256((folder/name).read_bytes()).hexdigest())
             for name, url in SOURCES.items()}

    def rows(name):
        root = ET.parse(folder/name).getroot()
        files[name]['generated'] = root.attrib['generated']
        for node in root:
            yield {e.tag: e.text for e in node}

    names = {}
    for r in rows('ROUTE_BUS.xml'):
        names[int(r['ROUTE_ID'])] = [r['COMPANY_CODE'], r['ROUTE_NAMEE']]
    xy = {int(r['STOP_ID']): [int(r['X']), int(r['Y'])] for r in rows('STOP_BUS.xml')}
    bus, points = defaultdict(list), {}
    for r in rows('RSTOP_BUS.xml'):
        sid = int(r['STOP_ID'])
        alias = (sid, r['STOP_NAMEC'], r['STOP_NAMES'], r['STOP_NAMEE'])
        name = points.setdefault(alias, len(points))
        key = int(r['ROUTE_ID']), int(r['ROUTE_SEQ'])
        # Pack alias index plus original pick/drop digit. A name belongs to a
        # route-stop entry. Many stop ids have more than one operator name.
        bus[key].append((int(r['STOP_SEQ']), name*10+int(r['STOP_PICK_DROP'])))
    assert set(xy) == {row[0] for row in points}
    assert set(names) == {key[0] for key in bus}
    result = dict(provenance=files, coordinates='EPSG:2326 easting northing metres',
                  busPoles=xy, aliases=list(map(list, points)),
                  bus=[[n, d, *names[n], ordered(chain)] for (n, d), chain in sorted(bus.items())])
    for code in ('mtr', 'lrt'):
        chains, stops = defaultdict(list), {}
        with (folder/(code + '.csv')).open(encoding='utf-8-sig', newline='') as f:
            table = csv.reader(f)
            next(table)
            for row in table:
                if not any(row):
                    continue
                line, direction, sid, num, tc, en, order = row
                assert float(order).is_integer()
                # The Airport Express and Tung Chung Line share station codes
                # but not station ids. Preserve both, including branch labels.
                place = (sid, num, tc, en)
                chains[line, direction].append((int(float(order)), stops.setdefault(place, len(stops))))
        result[code] = dict(stops=list(map(list, stops)),
                            routes=[[key, direction, ordered(chain)] for (key, direction), chain in chains.items()])
    return result


def check(data):
    assert set(data['provenance']) == set(SOURCES)
    assert all(d['url'] == SOURCES[k] and len(d['sha256']) == 64 for k, d in data['provenance'].items())
    assert len({d['generated'][:10] for d in data['provenance'].values() if 'generated' in d}) == 1
    entries = data['aliases']
    assert all(str(d[0]) in data['busPoles'] and d[1] and d[3] for d in entries)
    assert len(data['bus']) == len({(i, d) for i, d, *_ in data['bus']})
    assert all(seq and all(0 <= v//10 < len(entries) and v%10 in (1, 2, 3) for v in seq)
               for *_, seq in data['bus'])
    assert {v//10 for *_, seq in data['bus'] for v in seq} == set(range(len(entries)))
    directions = {(i, d): len(seq) for i, d, _, _, seq in data['bus']}
    for n, count in [(8221, 13), (8220, 20), (1000437, 17), (1000608, 10), (1000609, 10)]:
        assert directions[n, 1] == count
    for code in ['mtr', 'lrt']:
        station, routes = data[code]['stops'], data[code]['routes']
        assert {i for _, _, seq in routes for i in seq} == set(range(len(station)))
        print(code, len({row[0] for row in routes}), 'lines,', len(routes), 'directions,',
              len(station), 'station IDs,', len({row[0] for row in station}), 'codes')
    print(len(data['busPoles']), 'bus stops,', len(directions), 'directions,', len(entries), 'aliases')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    if not args.source and not args.check:
        parser.error('use --check for offline validation or provide a source folder')
    blob = (json.dumps(build(args.source), ensure_ascii=False, separators=(',', ':'))+'\n').encode() \
        if args.source else OUT.read_bytes()
    check(json.loads(blob))
    if args.check:
        assert blob == OUT.read_bytes()
    else:
        OUT.write_bytes(blob)
