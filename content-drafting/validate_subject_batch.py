import json
import sys
import re

ABSOLUTIST_WORDS = ["always", "never", "all of", "none of the above", "every single", "invariably", "completely impossible"]

def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def main(existing_ids_path, difficulty_targets, *batch_paths):
    """difficulty_targets like 'easy=0,medium=60,hard=40' (percent, informational) or 'easy=20,medium=60,hard=20'"""
    with open(existing_ids_path, encoding="utf-8") as f:
        existing_ids = set(json.load(f))

    errors = []
    warnings = []
    all_qs = []
    batch_refs = set()
    concept_ids = set()
    correct_pos_counts = {0: 0, 1: 0, 2: 0, 3: 0}
    body_seen = {}

    for path in batch_paths:
        d = load(path)
        qs = d.get("questions", [])
        for q in qs:
            q["_file"] = path
            all_qs.append(q)

    n = len(all_qs)

    for q in all_qs:
        ref = q.get("batch_ref", "<no-ref>")
        src = q.get("_file")

        if q.get("batch_ref") in batch_refs:
            errors.append(f"{ref} ({src}): duplicate batch_ref")
        batch_refs.add(q.get("batch_ref"))

        cg = q.get("concept_group_id")
        if not cg:
            errors.append(f"{ref} ({src}): missing concept_group_id")
        else:
            if cg in existing_ids:
                errors.append(f"{ref} ({src}): concept_group_id '{cg}' COLLIDES with existing bank")
            if cg in concept_ids:
                errors.append(f"{ref} ({src}): duplicate concept_group_id '{cg}' within new batches")
            concept_ids.add(cg)

        qtype = q.get("type")
        if qtype not in ("mcq", "statement_based", "match_the_following"):
            errors.append(f"{ref} ({src}): unexpected type '{qtype}'")

        opts = q.get("options", [])
        if len(opts) != 4:
            errors.append(f"{ref} ({src}): expected 4 options, found {len(opts)}")

        correct = [o for o in opts if o.get("isCorrect")]
        if len(correct) != 1:
            errors.append(f"{ref} ({src}): expected exactly 1 correct option, found {len(correct)}")
        else:
            idx = opts.index(correct[0])
            correct_pos_counts[idx] = correct_pos_counts.get(idx, 0) + 1

        if q.get("marks_correct") != 1 or q.get("marks_wrong") != 0.33:
            errors.append(f"{ref} ({src}): marks not normalized (found {q.get('marks_correct')}/{q.get('marks_wrong')})")

        if q.get("status") != "draft":
            errors.append(f"{ref} ({src}): status is not 'draft' ({q.get('status')})")

        if not q.get("source_citation", "").strip():
            errors.append(f"{ref} ({src}): missing source_citation")

        if not q.get("explanation", "").strip():
            errors.append(f"{ref} ({src}): missing explanation")

        if qtype == "statement_based":
            qdata = q.get("question_data", {})
            if not isinstance(qdata.get("statements"), list) or len(qdata["statements"]) < 2:
                errors.append(f"{ref} ({src}): statement_based missing question_data.statements (>=2)")
            if not qdata.get("closing"):
                errors.append(f"{ref} ({src}): statement_based missing question_data.closing")
        if qtype == "match_the_following":
            qdata = q.get("question_data", {})
            if not isinstance(qdata.get("list_1"), list) or not isinstance(qdata.get("list_2"), list):
                errors.append(f"{ref} ({src}): match_the_following missing question_data.list_1/list_2")
            elif len(qdata["list_1"]) != len(qdata["list_2"]):
                errors.append(f"{ref} ({src}): match_the_following list_1/list_2 length mismatch")

        if qtype == "mcq":
            lens = [len(o.get("body", "")) for o in opts]
            if lens and max(lens) > 2.5 * max(min(lens), 1):
                warnings.append(f"{ref} ({src}): option length imbalance (min={min(lens)}, max={max(lens)})")
            for o in opts:
                body_lower = o.get("body", "").lower()
                for w in ABSOLUTIST_WORDS:
                    if w in body_lower:
                        warnings.append(f"{ref} ({src}): possible absolutist wording '{w}' in option")

        # crude near-duplicate body heuristic (word-set overlap) within the new batch itself
        body_words = set(re.findall(r"[a-z]{4,}", q.get("body", "").lower()))
        for other_ref, other_words in body_seen.items():
            if not body_words or not other_words:
                continue
            overlap = len(body_words & other_words) / max(1, min(len(body_words), len(other_words)))
            if overlap > 0.75:
                warnings.append(f"{ref} ({src}): body word-overlap {overlap:.0%} with {other_ref} -- check for near-duplicate")
        body_seen[ref] = body_words

    print(f"Total questions across {len(batch_paths)} file(s): {n}")
    print(f"Difficulty breakdown: { {diff: sum(1 for q in all_qs if q.get('difficulty')==diff) for diff in ('easy','medium','hard')} }  (target: {difficulty_targets})")
    print(f"Topic breakdown: { {t: sum(1 for q in all_qs if q.get('topic')==t) for t in set(q.get('topic') for q in all_qs)} }")
    print(f"Correct-answer position distribution (0=A,1=B,2=C,3=D): {correct_pos_counts}")
    print()

    if warnings:
        print(f"WARNINGS ({len(warnings)}):")
        for w in warnings:
            print("  -", w)
        print()

    if errors:
        print(f"ERRORS ({len(errors)}):")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    else:
        print("No errors. Batch is structurally clean and has zero concept_group_id collisions with the existing bank.")

if __name__ == "__main__":
    # usage: python validate_subject_batch.py existing_ids.json "easy=0,medium=60,hard=40" file1.json file2.json ...
    main(sys.argv[1], sys.argv[2], *sys.argv[3:])
