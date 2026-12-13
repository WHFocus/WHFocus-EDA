"""Rank prechecked PCB placements by the distances between actual pad anchors."""

import argparse
import json
import math
from pathlib import Path


def number(value):
    if type(value) not in (int, float) or not math.isfinite(value):
        raise ValueError("Expected a finite number")
    return value


def point(value):
    x, y = value
    return number(x), number(y)


def rank(data):
    revision = data["revision"]
    if not isinstance(revision, str) or not revision.strip():
        raise ValueError("A baseline revision is required")

    links = {}
    for link in data["links"]:
        link_id = link["id"]
        weight = number(link.get("weight", 1))
        limit = number(link["max_mm"]) if "max_mm" in link else None
        if link_id in links or weight <= 0 or (limit is not None and limit < 0):
            raise ValueError(f"Invalid or duplicate link: {link_id}")
        links[link_id] = (weight, limit)
    if not links:
        raise ValueError("At least one measured link is required")

    eligible, rejected = [], []
    seen = set()
    for candidate in data["candidates"]:
        candidate_id = candidate["id"]
        if not isinstance(candidate_id, str) or not candidate_id or candidate_id in seen:
            raise ValueError("Candidate IDs must be unique nonempty strings")
        seen.add(candidate_id)
        checks = candidate["checks"]
        reasons = []
        for check in data["required_checks"]:
            result = checks.get(check)
            if result is not True:
                reasons.append(f"{check}: {'failed' if result is False else 'unverified'}")

        distances = {}
        score = 0
        for link_id, (weight, limit) in links.items():
            endpoints = candidate["endpoints_mm"].get(link_id)
            if endpoints is None:
                reasons.append(f"{link_id}: unmeasured")
                continue
            start, end = endpoints
            distance = number(math.dist(point(start), point(end)))
            distances[link_id] = distance
            score += weight * distance
            if limit is not None and distance > limit:
                reasons.append(f"{link_id}: exceeds {limit} mm")

        measurement = {
            "id": candidate_id,
            "placements": candidate["placements"],
            "distances_mm": distances,
        }
        if reasons:
            rejected.append({**measurement, "reasons": reasons})
        else:
            eligible.append({**measurement, "weighted_distance": number(score)})

    eligible.sort(key=lambda row: (row["weighted_distance"], row["id"]))
    return {"revision": revision, "eligible": eligible, "rejected": rejected}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("candidates", type=Path)
    args = parser.parse_args()
    try:
        data = json.loads(args.candidates.read_text(encoding="utf-8-sig"))
        print(json.dumps(rank(data), indent=2, allow_nan=False))
    except (KeyError, TypeError, ValueError, OverflowError, OSError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
