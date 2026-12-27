"""Build the offline planning view from the survey and two walking audits."""
import hashlib
import json
import zipfile
from pathlib import Path
from survey_island_walks import ROOT, SHA256, PAIRS, load_network, metric, records, shortest

ARCHIVE = ROOT / '.local/bbi/3dpn.zip'
PLAN = ROOT / 'docs/06-production/island-walks.html'
BLOCK = ROOT / 'docs/08-blocks/tst-canton-demo'
BASELINE = BLOCK / 'map-expansion-validation/coverage.json'
CURRENT = BLOCK / 'lockhart-walk-validation/coverage.json'


def point(p):
    east, north, _ = metric(tuple(p))
    return (round(.4*(east-834050), 1), round(.4*(816270-north), 1))


def line(points):
    return 'M' + ' '.join(f'{x:g},{y:g}' for x, y in points)


def areas(report):
    assert not report['oneWay'] and not report['betweenGroups']
    groups = [set(p['name'] for p in group['places']) for group in report['groups']]
    assert sum(map(len, groups)) == report['current']['ports']
    return [next(g for g in groups if anchor in g)
            for anchor in ('波斯富街', '菲林明道', '添馬公園', '中環站 A')]


def coverage():
    baseline = json.loads(BASELINE.read_bytes())
    current = json.loads(CURRENT.read_bytes())
    before, now = baseline['current'], current['current']
    shared = current['shared']
    assert before == shared['before'] and not shared['ports']['removed']
    old, new = areas(baseline), areas(current)
    added = set(shared['ports']['added'])
    assert all(a.isdisjoint(b) for i, a in enumerate(old) for b in old[i+1:])
    assert old[0] | old[1] | added == new[0] == new[1]
    assert old[2:] == new[2:]
    counts = list(map(len, old))
    pairs = shared['after']['pairs'] - before['pairs']
    assert pairs == counts[0]*counts[1]
    # Only the first connection is observed. Later stages assume previously
    # merged groups remain walkable without adding any further destinations.
    stats = dict(original=before['ports'], current=now['ports'], added=len(added),
                 merged=len(new[0]), pairs=now['pairs']-before['pairs'])
    assert stats['merged'] == counts[0]+counts[1]+stats['added']
    return counts, stats


def build():
    if hashlib.sha256(ARCHIVE.read_bytes()).hexdigest() != SHA256:
        raise ValueError('3DPN version mismatch')
    with zipfile.ZipFile(ARCHIVE) as archive:
        graph, ends, attrs = load_network(archive)
        paths = {}
        for row in records(archive):
            key = row['properties']['PedestrianRouteID']
            if key in attrs:
                paths[key] = [point(p) for p in row['geometry']['coordinates']]
    context = ''.join(line(points) for points in paths.values()
                      if any(-5 < x < 1205 and -5 < y < 455 for x, y in points))
    counts, stats = coverage()
    details = []
    for k, i in enumerate([0, 2, 1]):
        _, a, b = PAIRS[i]
        length, ids = shortest(graph, ends[a][0], ends[b][0])
        pts = []
        for n in ids:
            part = paths[abs(n)][::1 if n > 0 else -1]
            assert not pts or pts[-1] == part[0]
            pts.extend(part[1:] if pts else part)
        left, right = sum(counts[:k+1]), counts[k+1]
        details.append(dict(d=line(pts), pins=[pts[0], pts[-1]], metres=round(length),
                            edges=len(ids), stairs=sum(attrs[abs(t)]['FeatureType'] == 12 for t in ids),
                            left=left, right=right))
    template = Path(__file__).with_name('island-walks.html.in').read_text()
    output = (template.replace('__CONTEXT__', context)
              .replace('__ROUTES__', json.dumps(details))
              .replace('__COVERAGE__', json.dumps(stats)))
    PLAN.write_text(output)
    print(PLAN.name, len(output.encode()), 'bytes')


if __name__ == '__main__':
    build()
