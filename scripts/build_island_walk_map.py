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
REPORTS = [BLOCK / (name+'-validation/coverage.json') for name in ('lockhart-walk', 'north-walk', 'chater-walk')]
SURVEY = ROOT / 'data/blocks/tst-canton-demo/north-walk.json'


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
    original = areas(baseline)
    counts = list(map(len, original))
    before, old = baseline['current'], original
    stages = []
    for k, report in enumerate(REPORTS, 1):
        current = json.loads(report.read_bytes())
        now, shared, new = current['current'], current['shared'], areas(current)
        assert before == shared['before'] and not shared['ports']['removed']
        assert not old[0] & old[k]
        added = set(shared['ports']['added'])
        assert old[0] | old[k] | added == new[0] == new[k]
        assert old[k+1:] == new[k+1:]
        assert shared['after']['pairs']-before['pairs'] == len(old[0])*len(old[k])
        stages.append(dict(ports=now['ports'], pairs=now['pairs']-before['pairs'],
                           merged=len(new[0]), added=len(added)))
        before, old = now, new
    n = baseline['current']['ports']
    return counts, dict(original=n, current=before['ports'], added=before['ports']-n,
                        merged=len(old[0]), stages=stages)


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
    routes = json.loads(SURVEY.read_bytes())['routes']
    details = []
    for k, i in enumerate([0, 2, 1]):
        _, a, b = PAIRS[i]
        if k == 0:
            length, ids = shortest(graph, ends[a][0], ends[b][0])
        else:
            # The platform goes round the steep edge. The west link ends
            # on Harcourt Road, outside the time-limited office lobby.
            legs = (routes['expo']['legs'][:61] + routes['platform']['legs'] if k == 1
                    else routes['harcourt']['legs'] + routes['admiraltyBridge']['legs'])
            ids = [(-1 if p['reverse'] else 1)*p['id'] for p in legs]
            length = sum(p['lengthM'] for p in legs)
        pts = []
        for n in ids:
            part = paths[abs(n)][::1 if n > 0 else -1]
            assert not pts or pts[-1] == part[0]
            pts.extend(part[1:] if pts else part)
        left, right = sum(counts[:k+1]), counts[k+1]
        draw = line(pts)
        if k == 1:
            for route in ['promenade', 'expoBridge']:
                draw += line([point(p) for p in routes[route]['lonLatH']])
        details.append(dict(d=draw, pins=[pts[0], pts[-1]], metres=round(length),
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
