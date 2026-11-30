# -*- coding: utf-8 -*-
"""
Batch validator for BPSC Geography Full Syllabus content-drafting JSON files.
Adapted from validate_polity_batch.py, generalized for Geography's 7
PYQ-derived sub-topics. Batch_ref convention: geo-<topic-abbrev>-NNN.

NEW this round (per explicit user instruction after the Polity length-gap
incident): the option-craft audit now runs and prints the length-gap
distribution (not just the aggregate correct-is-longest %) EVERY time this
validator runs, so gaps get caught during drafting, not after delivery.

Usage:  python validate_geography_batch.py <batch.json> [<batch2.json> ...]
Exit 0 on all-clean, non-zero on any issue.
"""
import json, re, sys, os, io
from collections import Counter, defaultdict

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

TOPICS = [
    "World Geography",
    "Physical Geography of India",
    "Economic Geography -- Minerals, Energy & Industry",
    "Physical Geography -- General Concepts",
    "Rivers, Lakes & Islands of India",
    "Human & Settlement Geography",
    "Economic Geography -- Agriculture",
]
TOPIC_KEYWORDS = {t: set(re.findall(r"[a-z]{4,}", t.lower())) for t in TOPICS}

REF_RE = re.compile(r"^(geo-[a-z]+-\d{3,4})")

ABSOLUTIST = {"always", "never", "only", "none", "every", "all", "entirely", "ever"}

GAP_WARN_THRESHOLD = 40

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
            entry_l = entry.lower()
            actual_topic = q["topic"].lower()
            actual_diff = q["difficulty"].lower()
            for label in TOPICS:
                ll = label.lower()
                if ll in entry_l and ll != actual_topic:
                    issues.append(f"[FLAG TOPIC MISMATCH] {ref}: entry mentions '{label}' but actual topic is '{q['topic']}'")
            for label in ["easy", "medium", "hard"]:
                if re.search(rf"\b{label}\b", entry_l) and label != actual_diff:
                    issues.append(f"[FLAG DIFFICULTY MISMATCH] {ref}: entry mentions '{label}' but actual difficulty is '{actual_diff}'")
            head_and_body = (q["body"] + " " + q["explanation"]).lower()
            stopwords = set("the a an of in on to for and or by is was are were be been being with this that these those which what if smart sme entry claim actual test rewrite kept per its it as at from but not only into over under about above below".split())
            tag_words = {"easy", "medium", "hard"} | {w for kw in TOPIC_KEYWORDS.values() for w in kw}
            entry_tail = REF_RE.sub("", entry).lower()
            entry_tokens = [t for t in re.findall(r"[a-z']+", entry_tail) if t not in stopwords and t not in tag_words]
            distinctive = [t for t in entry_tokens if len(t) >= 5]
            if distinctive:
                hits = [t for t in distinctive if t in head_and_body]
                if not hits:
                    issues.append(f"[FLAG CONTENT MISMATCH] {ref}: none of the entry's distinctive words {distinctive[:6]} appear in the referenced question's body/explanation")
            verified += 1

        skipped = data.get("meta", {}).get("skipped_topics_worth_considering_for_future_batches", [])
        for entry in skipped:
            for ref_cited in re.findall(r"geo-[a-z]+-\d{3,4}", entry):
                if ref_cited not in by_ref:
                    issues.append(f"[SKIPPED CITES MISSING REF] '{ref_cited}' cited but not in questions[]: {entry[:80]}")

        if len(qs) != data.get("meta", {}).get("total_questions"):
            issues.append(f"[META COUNT] meta.total_questions={data['meta'].get('total_questions')} but questions[] has {len(qs)}")

        target = data.get("meta", {}).get("target_cells", {})
        cells = Counter((q["topic"], q["difficulty"], q["type"]) for q in qs)
        for cell_key, want in target.items():
            m2 = re.match(r"^Geography_(.+)_(easy|medium|hard)_(mcq|statement_based|match_the_following|assertion_reason)$", cell_key)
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
            if q.get("subject") != "Geography":
                issues.append(f"[SUBJECT] {r}: subject is '{q.get('subject')}', expected 'Geography'")
            if q.get("topic") not in TOPICS:
                issues.append(f"[TOPIC] {r}: topic '{q.get('topic')}' not in the 7 approved sub-topics")
            if q.get("status") != "draft":
                issues.append(f"[STATUS] {r}: status is not 'draft'")
            if not q.get("explanation"):
                issues.append(f"[EMPTY EXPLANATION] {r}")
            if not q.get("source_citation"):
                issues.append(f"[EMPTY SOURCE] {r}")
            if q.get("marks_correct") != 1 or q.get("marks_wrong") != 0.33:
                issues.append(f"[MARKS SCALE] {r}: marks_correct={q.get('marks_correct')}, marks_wrong={q.get('marks_wrong')}")
            opts = q.get("options", [])
            if len(opts) != 4:
                issues.append(f"[OPTIONS COUNT] {r}: expected 4, got {len(opts)}")
            if q.get("type") in ("mcq", "statement_based", "match_the_following", "assertion_reason"):
                n_correct = sum(1 for o in opts if o.get("isCorrect"))
                if n_correct != 1:
                    issues.append(f"[CORRECT COUNT] {r}: expected exactly 1 correct, got {n_correct}")
            texts = [o.get("body", "") for o in opts]
            if len(set(texts)) != len(texts):
                issues.append(f"[DUPLICATE OPTION TEXT] {r}")
            if q.get("type") in ("match_the_following",) and not q.get("question_data"):
                issues.append(f"[MISSING question_data] {r}: type={q.get('type')} needs question_data")

        if issues:
            print(f"FAIL — {len(issues)} issues in {os.path.basename(path)}:")
            for i in issues:
                print(f"  - {i}")
        else:
            print(f"OK — {os.path.basename(path)}: all mechanical/flag checks pass ({len(qs)} questions, {verified} flag entries verified)")
        all_issues.extend(issues)
        all_qs.extend(qs)

    ref_counts = Counter(q["batch_ref"] for q in all_qs)
    for r, n in ref_counts.items():
        if n > 1:
            all_issues.append(f"[CROSS-FILE DUPLICATE BATCH_REF] '{r}' used {n} times across files")
    slug_counts = Counter(q["concept_group_id"] for q in all_qs)
    for s, n in slug_counts.items():
        if n > 1:
            all_issues.append(f"[CROSS-FILE DUPLICATE SLUG] '{s}' used {n} times across files")

    n = len(all_qs)
    if n:
        longest_correct = 0
        shortest_correct = 0
        pos_dist = defaultdict(int)
        absolutist_hits = []
        gaps = []
        for q in all_qs:
            opts = q.get("options", [])
            lens = [len(o.get("body", "")) for o in opts]
            correct_idx = next((i for i, o in enumerate(opts) if o.get("isCorrect")), None)
            if correct_idx is not None:
                pos_dist[correct_idx] += 1
                correct_len = lens[correct_idx]
                distractor_lens = [l for i, l in enumerate(lens) if i != correct_idx]
                longest_distractor = max(distractor_lens) if distractor_lens else 0
                gap = correct_len - longest_distractor
                gaps.append((q["batch_ref"], gap))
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

        gaps.sort(key=lambda g: -g[1])
        over_thresh = [g for g in gaps if g[1] > GAP_WARN_THRESHOLD]
        print(f"\n=== LENGTH-GAP DISTRIBUTION (correct len - longest distractor len) ===")
        print(f"Max gap: {gaps[0] if gaps else 'n/a'}   Min gap: {gaps[-1] if gaps else 'n/a'}")
        print(f"Gaps > {GAP_WARN_THRESHOLD} chars: {len(over_thresh)}")
        if over_thresh:
            print("  OUTLIERS (must fix before reporting):")
            for ref, gap in over_thresh:
                print(f"    {ref}: gap={gap:+d}")
        print("Top 10 gaps overall:", gaps[:10])

        print(f"\nAbsolutist-wording occurrences (always/never/only/none/every/all/entirely/ever) in ANY option: {len(absolutist_hits)}")
        for ref, i, correct, hit in absolutist_hits:
            print(f"  - {ref} option {chr(97+i)} (correct={correct}): {hit}")

        if over_thresh:
            all_issues.append(f"[LENGTH GAP] {len(over_thresh)} question(s) exceed the {GAP_WARN_THRESHOLD}-char gap threshold")

    if all_issues:
        print(f"\nTOTAL ISSUES: {len(all_issues)}")
        return 1
    return 0

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("usage: python validate_geography_batch.py <batch.json> [<batch2.json> ...]")
        sys.exit(2)
    sys.exit(main(sys.argv[1:]))
