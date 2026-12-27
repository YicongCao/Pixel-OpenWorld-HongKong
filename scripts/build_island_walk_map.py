"""Build the offline planning view from the same survey and coverage snapshot."""
import hashlib
import json
import zipfile
from pathlib import Path
from survey_island_walks import ROOT, SHA256, PAIRS, load_network, metric, records, shortest

ARCHIVE = ROOT / '.local/bbi/3dpn.zip'
PLAN = ROOT / 'docs/06-production/island-walks.html'
REPORT = ROOT / 'docs/08-blocks/tst-canton-demo/map-expansion-validation/coverage.json'


def point(p):
    east, north, _ = metric(tuple(p))
    return (round(.4*(east-834050), 1), round(.4*(816270-north), 1))


def line(points):
    return 'M' + ' '.join(f'{x:g},{y:g}' for x, y in points)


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
    report = json.loads(REPORT.read_bytes())
    assert not report['oneWay'] and not report['betweenGroups']
    by_name = {p['name']: g['id'] for g in report['groups'] for p in g['places']}
    groups = {g['id']: g['count'] for g in report['groups']}
    areas = [by_name[key] for key in ['波斯富街', '菲林明道', '添馬公園', '中環站 A']]
    assert len(set(areas)) == 4
    counts = [groups[i] for i in areas]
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
    output = template.replace('__CONTEXT__', context).replace('__ROUTES__', json.dumps(details))
    PLAN.write_text(output)
    print(PLAN.name, len(output.encode()), 'bytes')


if __name__ == '__main__':
    build()
