# -*- coding: utf-8 -*-
"""
Batch validator for BPSC Environment, Ecology and Ecosystem Full Syllabus
content-drafting JSON files. Adapted from validate_st_batch.py -- same
mechanical checks, same option-craft self-audit, same cross-file dedup,
retargeted to the 3-sub-topic Environment & Ecology taxonomy and env-*
batch_ref convention.

Usage:  python validate_env_batch.py <batch.json> [<batch2.json> ...]
Exit 0 on all-clean, non-zero on any issue.
"""
import json, re, sys, os, io
from collections import Counter, defaultdict

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

SUBJECT = "Environment & Ecology"

TOPICS = [
    "Biodiversity",
    "Climate & Pollution",
    "Conservation & Policy",
]

REF_RE = re.compile(r"^(env-[a-z]+-\d{3,4})")

ABSOLUTIST = {"always", "never", "only", "none", "every", "all", "entirely", "ever"}

CELL_KEY_RE = re.compile(
    r"^Environment & Ecology_(.+)_(easy|medium|hard)_(mcq|statement_based|match_the_following)$"
)


def main(paths):
    all_issues = []
    all_qs = []
    for path in paths:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        issues = []
        qs = data.get("questions", [])
        by_ref = {q["batch_ref"]: q for q in qs}

        flags = data.get("meta", {}).get("flagged_for_extra_review", [])
        verified = 0
        for entry in flags:
            m = REF_RE.match(entry)
            if not m:
                issues.append(f"[FLAG PARSE] no batch_ref at start of: {entry[:80]}")
                continue
            ref = m.group(1)
            q = by_ref.get(ref)
            if not q:
                issues.append(f"[FLAG MISSING REF] {ref} in flag list but not in questions[]: {entry[:80]}")
                continue
            verified += 1

        skipped = data.get("meta", {}).get("skipped_topics_worth_considering_for_future_batches", [])
        for entry in skipped:
            for ref_cited in re.findall(r"env-[a-z]+-\d{3,4}", entry):
                if ref_cited not in by_ref:
                    issues.append(f"[SKIPPED CITES MISSING REF] '{ref_cited}' cited but not in questions[]: {entry[:80]}")

        if len(qs) != data.get("meta", {}).get("total_questions"):
            issues.append(f"[META COUNT] meta.total_questions={data['meta'].get('total_questions')} but questions[] has {len(qs)}")

        target = data.get("meta", {}).get("target_cells", {})
        cells = Counter((q["topic"], q["difficulty"], q["type"]) for q in qs)
        for cell_key, want in target.items():
            m2 = CELL_KEY_RE.match(cell_key)
            if not m2:
                issues.append(f"[CELL KEY UNPARSEABLE] {cell_key}")
                continue
            topic, diff, qtype = m2.group(1), m2.group(2), m2.group(3)
            got = cells.get((topic, diff, qtype), 0)
            if got != want:
                issues.append(f"[CELL COUNT] {cell_key}: target {want}, actual {got}")

        # Reverse check: any actual cell not represented in target at all, or over/under vs target
        target_parsed = {}
        for cell_key, want in target.items():
            m2 = CELL_KEY_RE.match(cell_key)
            if m2:
                target_parsed[(m2.group(1), m2.group(2), m2.group(3))] = want
        for cell, got in cells.items():
            if cell not in target_parsed:
                issues.append(f"[UNEXPECTED CELL] {cell} has {got} questions but no target_cells entry")

        slugs = Counter(q["concept_group_id"] for q in qs)
        for s, n in slugs.items():
            if n > 1:
                issues.append(f"[DUPLICATE SLUG] '{s}' used {n} times")

        refs = Counter(q["batch_ref"] for q in qs)
        for r, n in refs.items():
            if n > 1:
                issues.append(f"[DUPLICATE BATCH_REF] '{r}' used {n} times")

        for q in qs:
            r = q["batch_ref"]
            if q.get("subject") != SUBJECT:
                issues.append(f"[SUBJECT] {r}: subject is '{q.get('subject')}', expected '{SUBJECT}'")
            if q.get("topic") not in TOPICS:
                issues.append(f"[TOPIC] {r}: topic '{q.get('topic')}' not in the 3 approved sub-topics")
            if q.get("status") not in (None, "draft"):
                issues.append(f"[STATUS] {r}: status is not 'draft'")
            if not q.get("explanation"):
                issues.append(f"[EMPTY EXPLANATION] {r}")
            if not q.get("source_citation"):
                issues.append(f"[EMPTY SOURCE] {r}")
            if q.get("marks_correct") not in (None, 1) or q.get("marks_wrong") not in (None, 0.33):
                issues.append(f"[MARKS SCALE] {r}: marks_correct={q.get('marks_correct')}, marks_wrong={q.get('marks_wrong')}")
            opts = q.get("options", [])
            if len(opts) != 4:
                issues.append(f"[OPTIONS COUNT] {r}: expected 4, got {len(opts)}")
            if q.get("type") in ("mcq", "statement_based", "match_the_following"):
                n_correct = sum(1 for o in opts if o.get("isCorrect"))
                if n_correct != 1:
                    issues.append(f"[CORRECT COUNT] {r}: expected exactly 1 correct, got {n_correct}")
            texts = [o.get("body", "") for o in opts]
            if len(set(texts)) != len(texts):
                issues.append(f"[DUPLICATE OPTION TEXT] {r}")
            for o in opts:
                if "isCorrect" not in o:
                    issues.append(f"[OPTION MISSING isCorrect KEY] {r}: option body={o.get('body','')[:50]!r}")
            if q.get("type") == "match_the_following" and not q.get("question_data"):
                issues.append(f"[MISSING question_data] {r}: type={q.get('type')} needs question_data")
            if q.get("type") == "match_the_following":
                qd = q.get("question_data") or {}
                l1, l2 = qd.get("list_1", []), qd.get("list_2", [])
                if len(l1) != 4 or len(l2) != 4:
                    issues.append(f"[MATCH LIST LEN] {r}: list_1={len(l1)}, list_2={len(l2)} (need 4/4)")

        if issues:
            print(f"FAIL - {len(issues)} issues in {os.path.basename(path)}:")
            for i in issues:
                print(f"  - {i}")
        else:
            print(f"OK - {os.path.basename(path)}: all mechanical/flag checks pass ({len(qs)} questions, {verified} flag entries verified)")
        all_issues.extend(issues)
        all_qs.extend(qs)

    # ---- cross-file dedup ----
    ref_counts = Counter(q["batch_ref"] for q in all_qs)
    for r, n in ref_counts.items():
        if n > 1:
            all_issues.append(f"[CROSS-FILE DUPLICATE BATCH_REF] '{r}' used {n} times across files")
    slug_counts = Counter(q["concept_group_id"] for q in all_qs)
    for s, n in slug_counts.items():
        if n > 1:
            all_issues.append(f"[CROSS-FILE DUPLICATE SLUG] '{s}' used {n} times across files")

    # ---- option-craft self-audit (combined) ----
    n = len(all_qs)
    if n:
        longest_correct = 0
        shortest_correct = 0
        pos_dist = defaultdict(int)
        absolutist_hits = []
        length_gaps = []
        for q in all_qs:
            opts = q.get("options", [])
            lens = [len(o.get("body", "")) for o in opts]
            if lens:
                length_gaps.append((max(lens) - min(lens), q["batch_ref"]))
            correct_idx = next((i for i, o in enumerate(opts) if o.get("isCorrect")), None)
            if correct_idx is not None:
                pos_dist[correct_idx] += 1
                if lens and lens[correct_idx] == max(lens) and lens.count(max(lens)) == 1:
                    longest_correct += 1
                if lens and lens[correct_idx] == min(lens) and lens.count(min(lens)) == 1:
                    shortest_correct += 1
            for i, o in enumerate(opts):
                words = re.findall(r"[a-z']+", o.get("body", "").lower())
                hit = [w for w in words if w in ABSOLUTIST]
                if hit:
                    absolutist_hits.append((q["batch_ref"], i, o.get("isCorrect"), hit))
        print(f"\n=== COMBINED OPTION-CRAFT SELF-AUDIT ({n} questions across {len(paths)} file(s)) ===")
        print(f"Correct answer is the STRICTLY longest option: {longest_correct}/{n} ({100*longest_correct/n:.1f}%)")
        print(f"Correct answer is the STRICTLY shortest option: {shortest_correct}/{n} ({100*shortest_correct/n:.1f}%)")
        print(f"Answer-position distribution (0=a,1=b,2=c,3=d): {dict(pos_dist)}")
        print(f"Absolutist-wording occurrences (always/never/only/none/every/all/entirely/ever) in ANY option: {len(absolutist_hits)}")
        for ref, i, correct, hit in absolutist_hits:
            print(f"  - {ref} option {chr(97+i)} (correct={correct}): {hit}")
        length_gaps.sort(reverse=True)
        print(f"\nTop 10 largest option-length gaps (max-min chars):")
        for gap, ref in length_gaps[:10]:
            print(f"  {ref}: gap={gap}")
        avg_gap = sum(g for g, _ in length_gaps) / len(length_gaps)
        print(f"Average length gap: {avg_gap:.1f} chars")

    if all_issues:
        print(f"\nTOTAL ISSUES: {len(all_issues)}")
        return 1
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("usage: python validate_env_batch.py <batch.json> [<batch2.json> ...]")
        sys.exit(2)
    sys.exit(main(sys.argv[1:]))
