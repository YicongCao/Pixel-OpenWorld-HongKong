"""Build the playable section of KMB 2 from the archived TD full-table extract."""
from pathlib import Path
import argparse
import hashlib
import json
import math

ROOT = Path(__file__).resolve().parents[1]
REGION = ROOT / "data/hong-kong/transport/bus.json"
BLOCK = ROOT / "data/blocks/tst-canton-demo"
TARGET = BLOCK / "nathan-bus.json"
API = "https://data.etabus.gov.hk/v1/transport/kmb/"


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def build(snapshot):
    d = json.loads(REGION.read_bytes())
    assert d["stop_xy_crs"] == "EPSG:2326"
    origin = json.loads((BLOCK / "harbour-links.json").read_bytes())["design"]
    x0, y0 = origin["originEN"]
    t = math.radians(origin["cantDegrees"])
    assert origin["scale"] == 0.45
    stops = {s["STOP_ID"]: s for s in d["stops"]}
    line, = (r for r in d["routes_serving_region"] if r["ROUTE_ID"] == "1054")
    assert (line["ROUTE_NAMEC"], line["COMPANY_CODE"], line["SPECIAL_TYPE"]) == ("2", "KMB", "0")
    source = dict(archive="data/hong-kong/transport/bus.json", sha256=digest(REGION),
                  date=d["source_version"], crs=d["stop_xy_crs"], route=line["ROUTE_ID"],
                  publisher="Hong Kong Transport Department, KMB", operator=line["HYPERLINK_C"])
    reference, projected = {}, {}
    if snapshot:
        lookup = {p["stop"]: p for p in json.loads((snapshot / "stop.json").read_bytes())["data"]}
        source["stationIndex"] = dict(url=API+"stop", sha256=digest(snapshot / "stop.json"))
    else:
        saved = json.loads(TARGET.read_bytes())
        source["stationIndex"] = saved["source"]["stationIndex"]
    for direction, seq, begin, end in [("outbound", "1", 2, 8), ("inbound", "2", 11, 18)]:
        rows = sorted((r for r in d["route_stops_in_region"] if r["ROUTE_ID"] == line["ROUTE_ID"]
                       and r["ROUTE_SEQ"] == seq and begin <= int(r["STOP_SEQ"]) <= end),
                      key=lambda r: int(r["STOP_SEQ"]))
        assert [int(r["STOP_SEQ"]) for r in rows] == list(range(begin, end+1))
        if snapshot:
            file = snapshot / (direction + ".json")
            online = json.loads(file.read_bytes())
            source[direction] = dict(url=API+"route-stop/2/"+direction+"/1", sha256=digest(file),
                                     at=online["generated_timestamp"])
        else:
            source[direction] = saved["source"][direction]
        reference[direction], projected[direction] = [], []
        for j, row in enumerate(rows):
            assert row["STOP_PICK_DROP"] == "3"
            stop = stops[row["STOP_ID"]]
            e, n = int(stop["X"]), int(stop["Y"])
            if snapshot:
                op = online["data"][int(row["STOP_SEQ"])-1]
                assert op["seq"] == row["STOP_SEQ"] and op["route"] == "2"
                code = op["stop"]
                assert lookup[code]["name_tc"].replace(" ", "") == row["STOP_NAMEC"].replace(" ", "")
            else:
                code = saved["reference"][direction][j]["operatorId"]
            reference[direction].append(dict(td=stop["source_id"], operatorId=code, index=int(row["STOP_SEQ"]),
                                             name=row["STOP_NAMEC"], en=row["STOP_NAMEE"], e=e, n=n))
            projected[direction].append([
                round(.45 * (math.sin(t)*(e-x0)-math.cos(t)*(n-y0)), 2),
                round(-.45 * (math.cos(t)*(e-x0)+math.sin(t)*(n-y0))+1.7, 2)])
    return dict(source=source, reference=reference,
                design=dict(projection="harbour-links.json / game XZ only", projected=projected))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--snapshot", type=Path, help="folder with KMB stop.json and the two route-stop responses")
    args = parser.parse_args()
    if not args.check and not args.snapshot:
        parser.error("Provide the archived operator responses with --snapshot or use --check.")
    data = json.dumps(build(args.snapshot), indent=2, ensure_ascii=False)+"\n"
    if args.check:
        if TARGET.read_text() != data:
            raise SystemExit("Snapshot mismatch")
    else:
        TARGET.write_text(data)
    print(TARGET.relative_to(ROOT))
