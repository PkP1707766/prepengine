# -*- coding: utf-8 -*-
"""
Batch validator for BPSC Aptitude & Reasoning Full Syllabus content-drafting
JSON files. Adapted from validate_polity_batch.py, generalized for
Aptitude & Reasoning's 24 PYQ-derived sub-topics and its own batch_ref
convention: apt-<topic-abbrev>-NNN (3-4 digits).

Skill-based-subject adaptation: absolutist-wording scan is advisory-only
here (numeric/logical answers aren't "absolutist" the way fact claims are),
and an extra ERROR-PATTERN DISTRACTOR self-audit replaces it as the
meaningful option-craft signal for this subject.

Usage:  python validate_aptitude_batch.py <batch.json> [<batch2.json> ...]
Exit 0 on all-clean, non-zero on any issue.
"""
import json, re, sys, os, io
from collections import Counter, defaultdict

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

SUBJECT = "Reasoning & Aptitude"

TOPICS = [
    "Coding-Decoding",
    "Direction Sense",
    "Clock Problems",
    "Number Series",
    "Number & Matrix Puzzles",
    "Odd One Out / Classification",
    "Percentage & Profit-Loss",
    "Blood Relations",
    "Ratio, Proportion & Mixture",
    "Mensuration",
    "Number System & Algebra",
    "Venn Diagram / Set Theory",
    "Statement & Argument-Based Logic",
    "Calendar",
    "Symbol/Number Substitution",
    "Figure Counting (Non-Verbal)",
    "Seating Arrangement & Ranking",
    "Time, Speed & Distance",
    "Time & Work",
    "Permutation & Combination",
    "Analogy",
    "Ages",
    "Logical Sequence of Words",
    "Alphabet/Dictionary Order",
]

REF_RE = re.compile(r"^(apt-[a-z]+-\d{3,4})")

ABSOLUTIST = {"always", "never", "only", "none", "every", "all", "entirely", "ever"}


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
            for ref_cited in re.findall(r"apt-[a-z]+-\d{3,4}", entry):
                if ref_cited not in by_ref:
                    issues.append(f"[SKIPPED CITES MISSING REF] '{ref_cited}' cited but not in questions[]: {entry[:80]}")

        if len(qs) != data.get("meta", {}).get("total_questions"):
            issues.append(f"[META COUNT] meta.total_questions={data['meta'].get('total_questions')} but questions[] has {len(qs)}")

        target = data.get("meta", {}).get("target_cells", {})
        cells = Counter((q["topic"], q["difficulty"], q["type"]) for q in qs)
        for cell_key, want in target.items():
            m2 = re.match(r"^Reasoning & Aptitude_(.+)_(easy|medium|hard)_(mcq|statement_based|match_the_following)$", cell_key)
            if not m2:
                issues.append(f"[CELL KEY UNPARSEABLE] {cell_key}")
                continue
            topic, diff, qtype = m2.group(1), m2.group(2), m2.group(3)
            got = cells.get((topic, diff, qtype), 0)
            if got != want:
                issues.append(f"[CELL COUNT] {cell_key}: target {want}, actual {got}")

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
                issues.append(f"[TOPIC] {r}: topic '{q.get('topic')}' not in the 24 approved sub-topics")
            if q.get("status") != "draft":
                issues.append(f"[STATUS] {r}: status is not 'draft'")
            if not q.get("explanation"):
                issues.append(f"[EMPTY EXPLANATION] {r}")
            elif len(q["explanation"]) < 40:
                issues.append(f"[THIN EXPLANATION] {r}: explanation is only {len(q['explanation'])} chars -- worked solution required")
            if not q.get("source_citation"):
                issues.append(f"[EMPTY SOURCE] {r}")
            if q.get("marks_correct") != 1 or q.get("marks_wrong") != 0.33:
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

        if issues:
            print(f"FAIL — {len(issues)} issues in {os.path.basename(path)}:")
            for i in issues:
                print(f"  - {i}")
        else:
            print(f"OK — {os.path.basename(path)}: all mechanical/flag checks pass ({len(qs)} questions, {verified} flag entries verified)")
        all_issues.extend(issues)
        all_qs.extend(qs)

    # ---- cross-file: batch_ref and concept_group_id must be unique across ALL files passed together ----
    ref_counts = Counter(q["batch_ref"] for q in all_qs)
    for r, n in ref_counts.items():
        if n > 1:
            all_issues.append(f"[CROSS-FILE DUPLICATE BATCH_REF] '{r}' used {n} times across files")
    slug_counts = Counter(q["concept_group_id"] for q in all_qs)
    for s, n in slug_counts.items():
        if n > 1:
            all_issues.append(f"[CROSS-FILE DUPLICATE SLUG] '{s}' used {n} times across files")

    # ---- option-craft + error-pattern-distractor self-audit (combined) ----
    n = len(all_qs)
    if n:
        longest_correct = 0
        shortest_correct = 0
        pos_dist = defaultdict(int)
        absolutist_hits = []
        no_error_note = []
        for q in all_qs:
            opts = q.get("options", [])
            lens = [len(o.get("body", "")) for o in opts]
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
            expl = q.get("explanation", "").lower()
            if q.get("type") == "mcq" and not any(kw in expl for kw in
                    ["mistak", "error", "forget", "confus", "wrongly", "instead of", "if one", "common trap", "misses", "ignor"]):
                no_error_note.append(q["batch_ref"])
        print(f"\n=== COMBINED OPTION-CRAFT SELF-AUDIT ({n} questions across {len(paths)} file(s)) ===")
        print(f"Correct answer is the STRICTLY longest option: {longest_correct}/{n} ({100*longest_correct/n:.1f}%)")
        print(f"Correct answer is the STRICTLY shortest option: {shortest_correct}/{n} ({100*shortest_correct/n:.1f}%)")
        print(f"Answer-position distribution (0=a,1=b,2=c,3=d): {dict(pos_dist)}")
        print(f"Absolutist-wording occurrences (advisory only for this subject): {len(absolutist_hits)}")
        for ref, i, correct, hit in absolutist_hits:
            print(f"  - {ref} option {chr(97+i)} (correct={correct}): {hit}")
        print(f"mcq questions whose explanation does NOT name the distractor error pattern: {len(no_error_note)}/{n}")
        for r in no_error_note:
            print(f"  - {r}")

    if all_issues:
        print(f"\nTOTAL ISSUES: {len(all_issues)}")
        return 1
    return 0

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("usage: python validate_aptitude_batch.py <batch.json> [<batch2.json> ...]")
        sys.exit(2)
    sys.exit(main(sys.argv[1:]))
