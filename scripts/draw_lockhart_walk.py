"""Draw the Lockhart Road survey, keeping all geographic layers in HK1980 metres."""
import argparse
from collections import defaultdict
from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape
from zipfile import ZipFile

import osmium

from build_lockhart_walk import OUTPUT as WALK, PBF_SHA, ROOT, SHA256, digest
from survey_island_walks import load_network, metric, records

OUTPUT = WALK.with_suffix('.svg')
TRAM_LINK = (280003909, 280003911, 280003144, 280015081, 280015080)
SITES = {
    294141044: '灣仔消防局', 899070196: '軒尼詩道／莊士敦道休憩處',
    1059225918: '軒尼詩道遊樂場', 82091085: '駱克大廈',
    701545146: '369 Hennessy Road', 295779293: '333 Hennessy', 362419370: '英皇集團中心',
}
TOILET, PLATFORM, STOP = 1013426289, 1059750838, 2498627238
INK, SEA, TEAL, LIGHT = '#21363e', '#006661', '#007c79', '#fbfaf6'
BLUE, VIOLET, GREEN = '#425e7b', '#87579e', '#337255'


def en(p):
    # Local offset only. No scene scale, angular correction or game translations.
    return p[0]-836000, p[1]-815000


@dataclass(frozen=True)
class Frame:
    key: str
    left: int
    top: int
    w: int
    h: int
    west: float
    north: float
    scale: float

    def pos(self, p):
        return (p[0]-self.west)*self.scale, (self.north-p[1])*self.scale

    def inside(self, pts):
        xy = [self.pos(p) for p in pts]
        x, y = zip(*xy)
        return min(x) < self.w+5 and max(x) > -5 and min(y) < self.h+5 and max(y) > -5


MAIN = Frame('overview', 36, 100, 1588, 888, -36, 839, 1.6)
DETAILS = (
    Frame('canal', 36, 1050, 516, 305, 640, 704, 4.8),
    Frame('hennessy', 572, 1050, 516, 305, 193, 481, 4.8),
    Frame('tram', 1108, 1050, 516, 305, 45, 377, 4.8),
)


def label_point(pts):
    # A bounding-box centre can fall in a courtyard. Take the midpoint of
    # the longest interior interval cut by the middle horizontal scanline.
    assert pts[0] == pts[-1]
    yy = [y for x, y in pts]
    mid = (min(yy)+max(yy))/2
    hits = sorted(x+(mid-y)*(a-x)/(b-y) for (x, y), (a, b) in zip(pts, pts[1:])
                  if (y <= mid) != (b <= mid))
    assert hits and len(hits) % 2 == 0
    u, v = max(zip(hits[::2], hits[1::2]), key=lambda pair: pair[1]-pair[0])
    return (u+v)/2, mid


def layers(archive, pbf):
    data = json.loads(WALK.read_bytes())
    src = data['sources']
    if (digest(archive) != SHA256 or digest(pbf) != PBF_SHA or
            src['pedestrian']['sha256'] != SHA256 or src['osm']['sha256'] != PBF_SHA):
        raise ValueError('Expected the 3DPN and OSM archives used for lockhart-walk.json')
    route = data['route']
    line = list(map(en, route['enh']))
    assert len(line) == 138 and len(route['legs']) == 118
    roads = {w['id']: w['group'] for w in data['design']['osm']['ways']}
    ways = defaultdict(dict)
    sites = {}
    with ZipFile(archive) as z:
        _, _, attrs = load_network(z)
        for row in records(z):
            i = row['properties']['PedestrianRouteID']
            if i not in attrs or attrs[i]['FeatureType'] not in (1, 6, 7, 30, 31, 32, 33):
                continue
            pts = [en(metric(tuple(p))) for p in row['geometry']['coordinates']]
            if MAIN.inside(pts):
                ways['ground'][i] = pts
    for leg in route['legs']:
        i, j = leg['vertices']
        pts = ways['ground'][leg['id']][::-1 if leg['reverse'] else 1]
        assert [(round(x+836000, 4), round(y+815000, 4)) for x, y in pts] == [
            tuple(p[:2]) for p in route['enh'][i:j+1]]
    branch = [ways['ground'][i] for i in TRAM_LINK]
    assert all(a[-1] == b[0] for a, b in zip(branch, branch[1:]))
    assert abs(line[-1][0]-branch[0][0][0])+abs(line[-1][1]-branch[0][0][1]) < .00011

    def project(loc):
        return en(metric((loc.lon, loc.lat, 0)))

    class LocalContext(osmium.SimpleHandler):
        def node(self, n):
            if n.id in (TOILET, STOP):
                sites[n.id] = project(n.location)

        def way(self, w):
            if len(w.nodes) < 2:
                return
            # Retrieve original coordinates. Projecting the staged XZ back to
            # HK1980 would discard precision and undo a nonuniform correction.
            loc = w.nodes[0].location
            if w.id not in roads and w.id not in SITES and not (
                    loc.valid() and 114.152 < loc.lon < 114.20 and 22.26 < loc.lat < 22.30):
                return
            if w.id == PLATFORM:
                layer = 'platform'
            elif w.id in SITES:
                layer = 'facilities' if w.id in (294141044, 899070196, 1059225918) else 'landmarks'
            elif w.tags.get('railway') == 'tram':
                layer = 'tram'
            elif (w.tags.get('highway') == 'trunk' and w.tags.get('layer') == '1' and
                  w.tags.get('bridge') in ('yes', 'viaduct')):
                layer = 'flyover'
            elif w.is_closed() and 'building' in w.tags:
                layer = 'buildings'
            elif (w.tags.get('highway') in ('primary', 'secondary', 'tertiary', 'unclassified',
                                            'residential', 'service') and
                  w.tags.get('layer', '0') == '0' and 'bridge' not in w.tags and
                  'tunnel' not in w.tags and w.tags.get('area') != 'yes'):
                layer = 'roads'
            else:
                return
            pts = [project(n.location) for n in w.nodes]
            if MAIN.inside(pts):
                ways[layer][w.id] = pts
                if w.id in SITES:
                    sites[w.id] = label_point(pts)

    LocalContext().apply_file(str(pbf), locations=True)
    assert set(sites) == set(SITES) | {TOILET, STOP}
    for group in ('flyover', 'tram'):
        assert {i for i, label in roads.items() if label == group and i != PLATFORM} <= ways[group].keys()
    assert PLATFORM in ways['platform']
    return route, line, ways, sites


def path(pts, style, title=''):
    d = 'M'+' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    hint = '<title>'+escape(title)+'</title>' if title else ''
    return f'<path class="{style}" d="{d}">{hint}</path>'


def text(x, y, message, size=18, color=INK, anchor='start', weight=550, halo=False, angle=0):
    style = ' class="label"' if halo else ''
    if angle:
        style += f' transform="rotate({angle} {x} {y})"'
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" fill="{color}" '
            f'font-size="{size}" font-weight="{weight}"{style}>{escape(message)}</text>')


def disk(x, y, radius, color, stroke=LIGHT, width=2):
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{radius}" fill="{color}" '
            f'stroke="{stroke}" stroke-width="{width}"/>')


def tag(p, x, y, name, color=INK, size=17):
    # Leader to the mapped point, label baseline offset from its end.
    right = p[0] < x
    return (path([p, (x, y-6)], 'leader') + disk(*p, 3.4, color, LIGHT, 1.1) +
            text(x+(6 if right else -6), y, name, size, color,
                 'start' if right else 'end', 650, True))


def bar(f):
    x, y = (28, 850) if f == MAIN else (20, 288)
    unit = 100 if f == MAIN else 10
    length = unit*f.scale
    end = x+length
    return (f'<rect x="{x-9}" y="{y-26}" width="{length+58}" height="39" fill="{LIGHT}"/>' +
            path([(x, y), (end, y)], 'scale') + path([(x+length/2, y), (end, y)], 'half') +
            text(x, y-7, '0', 13) + text(end, y-7, str(unit)+' m', 14, INK, 'middle', 700))


def key():
    rows = [
        ('route', '地面路徑', 'ground', '戶外步網', 'drive', '車輛出入口'),
        ('signal', '燈控過路', 'caution', '警示過路', 'other', '其他過路'),
        ('island', '安全島', 'link', '45E 接駁', 'tram', '電車軌道'),
        ('fly', '高架車道', 'roads', '地面車道', 'facilities', '公共設施'),
    ]
    out = [f'<rect x="24" y="24" width="542" height="175" rx="5" fill="{LIGHT}" '
           'stroke="#a5b3b6" stroke-width="1.1"/>']
    for i, row in enumerate(rows):
        for j in range(3):
            symbol, name = row[j*2:j*2+2]
            x, y = 43+172*j, 51+40*i
            pts = [(x, y), (x+38, y)]
            if symbol == 'drive':
                out.append(disk(x+19, y, 5, LIGHT, INK, 2.5))
            elif symbol == 'facilities':
                out.append(f'<rect class="facilities" x="{x+5}" y="{y-7}" width="28" height="14"/>')
            else:
                if symbol == 'fly':
                    out.append(path(pts, 'deck'))
                out.append(path(pts, symbol))
            out.append(text(x+52, y+6, name, 17))
    return ''.join(out)


CSS = """
text {font-family:"PingFang TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif}
.label {paint-order:stroke;stroke:#fbfaf6;stroke-width:5;stroke-linejoin:round}
path {fill:none;stroke-linecap:round;stroke-linejoin:round}
.buildings {fill:#e5e3dc;stroke:#d3d3ca;stroke-width:.95}
.landmarks {fill:#b6c6c5;stroke:#8ba1a5;stroke-width:1.25}
.facilities {fill:#bddabf;stroke:#719b7a;stroke-width:1.5}
.roads {stroke:#c8c1b3;stroke-width:4.5}
.ground {stroke:#9daeb0;stroke-width:1.6}
.deck {stroke:#c4cfdb;stroke-width:11;stroke-opacity:.83}
.fly {stroke:#425e7b;stroke-width:3;stroke-dasharray:9 5}
.tram {stroke:#87579e;stroke-width:2.25}
.platform {fill:#ccb1da;stroke:#643f81;stroke-width:1.5}
.link {stroke:#673385;stroke-dasharray:4 4;stroke-width:3.6}
.halo {stroke:white;stroke-width:11}
.route {stroke:#007c79;stroke-width:6}
.island {stroke:#20353e;stroke-width:9}
.signal {stroke:#ce432b;stroke-width:7}
.caution {stroke:#b76207;stroke-width:6.5;stroke-dasharray:5 2;stroke-linecap:butt}
.other {stroke:#ae426c;stroke-width:6.5}
.detail .roads {stroke-width:9}
.detail .ground {stroke-width:2.2}
.detail .deck {stroke-width:32}
.detail .fly {stroke-width:4;stroke-dasharray:11 7}
.detail .tram {stroke-width:3.6}
.detail .route {stroke-width:7.5}
.detail .signal,.detail .caution,.detail .other {stroke-width:8;stroke-linecap:butt}
.detail .caution {stroke-dasharray:8 3}
.detail .island {stroke-width:10}
.leader {stroke:#4a5e67;stroke-width:1.2}
.scale {stroke:#182c36;stroke-width:5;stroke-linecap:butt}
.half {stroke:#a2b5be;stroke-width:5;stroke-linecap:butt}
"""


def basemap(f, route, line, ways, sites):
    result = []
    for layer in ('roads', 'buildings', 'landmarks', 'facilities', 'ground',
                  'tram', 'platform', 'flyover'):
        geoms = ways[layer]
        points = {i: list(map(f.pos, pts)) for i, pts in geoms.items() if f.inside(pts)}
        if layer == 'flyover':
            result.extend(path(pts, 'deck') for pts in points.values())
            layer = 'fly'
        if layer in ('buildings', 'roads', 'ground'):
            d = '\n'.join('M'+' '.join(f'{x:.1f},{y:.1f}' for x, y in pts) for pts in points.values())
            result.append(f'<path class="{layer}" d="{d}"/>')
        else:
            result.extend(path(pts, layer, f'OSM way {i} '+SITES.get(i, ''))
                          for i, pts in points.items())
    if f.key == 'tram':
        for i in TRAM_LINK:
            result.append(path(map(f.pos, ways['ground'][i]), 'link', f'3DPN {i}'))
    pts = list(map(f.pos, line))
    result.extend(path(pts, cls) for cls in ('halo', 'route'))
    for run in route['crossingRuns']:
        i, j = run['vertices']
        style = {6: 'island', 30: 'signal', 32: 'caution', 33: 'other'}[run['type']]
        if f.inside(line[i:j+1]):
            result.append(path(pts[i:j+1], style, '3DPN '+', '.join(map(str, run['ids']))))
    for leg in route['legs']:
        if leg['type'] == 7:
            a, b = [pts[i] for i in leg['vertices']]
            u, v = (sum(pair)/2 for pair in zip(a, b))
            result.append(disk(u, v, 4.5, LIGHT, INK, 2))
    for i, color in ((0, SEA), (-1, INK)):
        x, y = pts[i]
        result.extend((disk(x, y, 9, color), disk(x, y, 3, LIGHT, color, 0)))
    result.append(bar(f))
    loc = {i: f.pos(p) for i, p in sites.items()}
    if f == MAIN:
        result.extend(overview(pts, loc))
    else:
        result.extend(detail(f, pts, loc))
    return '\n'.join(result)


def overview(p, loc):
    yield key()
    yield text(1522, 43, '北', 20, INK, 'middle', 650, True)
    yield f'<polygon points="1522,53 1505,106 1522,95 1539,106" fill="{INK}" stroke="{INK}" stroke-width="2"/>'
    yield f'<polygon points="1522,59 1522,93 1536,103" fill="{LIGHT}"/>'
    yield tag(p[0], 1326, 55, '起點  波斯富街', SEA, 22)
    yield tag(p[4], 1391, 94, '謝斐道口')
    yield tag(p[14], 1412, 174, '駱克道北側', SEA, 19)
    yield tag(loc[82091085], 1251, 155, '駱克大廈')
    yield tag(loc[294141044], 1278, 300, '灣仔消防局', GREEN)
    yield tag(loc[TOILET], 1268, 372, '堅拿道公廁', GREEN)
    yield tag(p[65], 893, 323, '馬師道', INK, 20)
    yield tag(p[81], 633, 409, '杜老誌道', INK, 20)
    yield tag(p[94], 439, 470, '史釗域道', INK, 20)
    yield tag(loc[701545146], 974, 516, '369 Hennessy Road', INK, 16)
    yield tag(loc[295779293], 795, 530, '333 Hennessy', INK, 16)
    yield tag(loc[1059225918], 721, 653, '軒尼詩道遊樂場', GREEN)
    yield tag(loc[362419370], 558, 750, '英皇集團中心')
    yield tag(p[126], 220, 674, '譚臣道')
    yield tag(p[137], 162, 768, '終點  菲林明道', INK, 19)
    yield tag(loc[STOP], 273, 844, '45E  東行', VIOLET, 18)
    yield text(724, 477, '駱克道南側', 18, SEA, 'middle', 650, True, -17)
    yield text(598, 618, '軒尼詩道', 18, INK, 'middle', 600, True, -15)
    yield text(364, 746, '莊士敦道', 18, INK, 'middle', 600, True, -33)
    for i, x, y, mark, name in (
            (39, 1090, 225, 'A', '堅拿道橋底'),
            (110, 330, 576, 'B', '軒尼詩道口'),
            (137, 156, 806, 'C', '過軌前')):
        yield path([p[i], (x, y)], 'leader')
        yield disk(x, y, 16, INK)
        yield text(x, y+6, mark, 17, LIGHT, 'middle', 700)
        yield text(x-24, y+7, name, 18, INK, 'end', 700, True)
    yield text(1168, 487, '堅拿道天橋', 17, BLUE, 'middle', 650, True, 86)
    yield text(1066, 455, '電車雙軌', 17, VIOLET, 'middle', 600, True, -21)


def detail(f, p, loc):
    if f.key == 'canal':
        yield tag(p[33], 364, 48, '堅拿道東')
        yield tag(p[49], 155, 204, '堅拿道西')
        yield tag(p[40], 165, 129, '橋下過駱克道', SEA)
        yield tag(loc[TOILET], 261, 285, '公廁', GREEN, 16)
        yield tag(loc[294141044], 442, 205, '消防局', GREEN, 16)
        yield text(119, 44, '車道在上層', 16, BLUE, 'middle', 650, True)
        yield text(313, 56, '路北', 16, SEA, 'middle', 700, True, -21)
        yield text(120, 247, '路南', 16, SEA, 'middle', 700, True, -21)
    elif f.key == 'hennessy':
        yield tag(p[110], 340, 109, '第一處安全島')
        yield tag(p[113], 331, 164, '第二處安全島')
        yield tag(p[114], 97, 149, '轉向西')
        yield tag(loc[899070196], 289, 273, '休憩處', GREEN)
        yield text(138, 72, '軒尼詩道', 16, INK, 'middle', 600, True, -5)
        yield text(380, 219, '莊士敦道', 16, INK, 'middle', 600, True, -33)
        yield text(363, 32, '往史釗域道', 16, SEA, 'middle', 650, True)
    else:
        yield tag(p[-1], 95, 107, '終點')
        yield tag(loc[STOP], 377, 190, '45E  東行', VIOLET)
        yield text(229, 87, '北側行人路', 16, SEA, 'middle', 700, True, -34)
        yield text(394, 243, '電車雙軌', 16, VIOLET, 'middle', 600, True, -34)
        yield text(255, 269, '站島接駁', 16, VIOLET, 'middle', 650, True)


def draw(route, line, ways, sites):
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1660" height="1425" '
        'viewBox="0 0 1660 1425" role="img" aria-labelledby="title description" lang="zh-Hant">',
        '<title id="title">波斯富街至菲林明道 · 駱克道地面步行骨架</title>',
        '<desc id="description">香港 1980 方格北向上。從右上波斯富街轉駱克道北側，'
        '在堅拿道橋底轉到南側，經史釗域道和軒尼詩道安全島前往左下菲林明道北面過路處。'
        '下方依次放大橋底、兩處安全島和 45E 站島接駁。</desc>',
        f'<style>{CSS}</style>',
        f'<rect width="1660" height="1425" fill="{LIGHT}"/>',
        text(38, 62, '波斯富街至菲林明道', 36, INK, 'start', 750),
        text(407, 62, '駱克道地面步行骨架', 23, SEA, 'start', 600),
        text(1620, 62, f'雙向  {route["lengthM"]:.2f} m     /     {len(route["legs"])} 段'
             f'     /     高程  {route["groundHKPD"][0]:.2f}–{route["groundHKPD"][1]:.2f} m HKPD',
             21, INK, 'end', 600),
    ]
    names = ('', '堅拿道橋底  ·  北側轉南側', '軒尼詩道口  ·  分段等候', '菲林明道  ·  站島另接')
    for i, f in enumerate((MAIN, *DETAILS)):
        if i:
            out.extend([disk(f.left+16, f.top-30, 16, INK),
                        text(f.left+16, f.top-24, 'ABC'[i-1], 17, LIGHT, 'middle', 700),
                        text(f.left+45, f.top-23, names[i], 21, INK, 'start', 700)])
        out.extend([f'<svg id="{f.key}" class="{"detail" if i else "main"}" x="{f.left}" '
                    f'y="{f.top}" width="{f.w}" height="{f.h}" overflow="hidden">',
                    f'<rect width="{f.w}" height="{f.h}" fill="#f9f8f2"/>',
                    basemap(f, route, line, ways, sites),
                    f'<rect width="{f.w}" height="{f.h}" fill="none" stroke="#9dadaf" stroke-width="2"/>',
                    '</svg>'])
    out.extend([
        text(36, 1397, '地政總署 3DPN  2026-09-16    /    © OpenStreetMap contributors  2026-12-25'
             '    ·    openstreetmap.org/copyright  (ODbL)',
             16, INK),
        text(1624, 1397, '香港 1980 方格網   EPSG:2326    ·    道路寬度為示意，僅供地理核對', 16, INK, 'end'),
        '</svg>', ''
    ])
    svg = '\n'.join(out).encode()
    ET.fromstring(svg)
    return svg


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ROOT/'.local/bbi/3dpn.zip')
    parser.add_argument('--pbf', type=Path, default=ROOT/'.local/island-rail/hk.pbf')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    result = draw(*layers(args.archive, args.pbf))
    if args.check:
        if OUTPUT.read_bytes() != result:
            parser.error(f'{OUTPUT.name} differs from the survey and archives')
    else:
        OUTPUT.write_bytes(result)
    print(OUTPUT.name, hashlib.sha256(result).hexdigest())
