import json
import sys
import re

ABSOLUTIST_WORDS = ["always", "never", "all of", "none of the above", "every single", "invariably", "completely impossible"]

def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def main(path):
    errors = []
    warnings = []
    d = load(path)
    meta = d.get("meta", {})
    qs = d.get("questions", [])

    batch_refs = set()
    concept_ids = set()
    correct_pos_counts = {0: 0, 1: 0, 2: 0, 3: 0}
    n = len(qs)

    for i, q in enumerate(qs):
        ref = q.get("batch_ref", f"<index {i}>")

        if q.get("batch_ref") in batch_refs:
            errors.append(f"{ref}: duplicate batch_ref")
        batch_refs.add(q.get("batch_ref"))

        cg = q.get("concept_group_id")
        if not cg:
            errors.append(f"{ref}: missing concept_group_id")
        elif cg in concept_ids:
            errors.append(f"{ref}: duplicate concept_group_id '{cg}'")
        concept_ids.add(cg)

        if q.get("subject") != meta.get("subject"):
            errors.append(f"{ref}: subject mismatch ({q.get('subject')} vs meta {meta.get('subject')})")

        qtype = q.get("type")
        if qtype not in ("mcq", "statement_based", "match_the_following"):
            errors.append(f"{ref}: unexpected type '{qtype}'")

        opts = q.get("options", [])
        if len(opts) != 4:
            errors.append(f"{ref}: expected 4 options, found {len(opts)}")

        correct = [o for o in opts if o.get("isCorrect")]
        if len(correct) != 1:
            errors.append(f"{ref}: expected exactly 1 correct option, found {len(correct)}")
        else:
            idx = opts.index(correct[0])
            correct_pos_counts[idx] = correct_pos_counts.get(idx, 0) + 1

        if q.get("marks_correct") != 1 or q.get("marks_wrong") != 0.33:
            errors.append(f"{ref}: marks not normalized (found {q.get('marks_correct')}/{q.get('marks_wrong')})")

        if q.get("status") != "draft":
            errors.append(f"{ref}: status is not 'draft' ({q.get('status')})")

        if not q.get("source_citation", "").strip():
            errors.append(f"{ref}: missing source_citation")
        elif not re.search(r"cross-verified", q["source_citation"], re.IGNORECASE):
            warnings.append(f"{ref}: source_citation does not mention cross-verification")

        if not q.get("explanation", "").strip():
            errors.append(f"{ref}: missing explanation")

        # question_data shape checks for structured types
        if qtype == "statement_based":
            qdata = q.get("question_data", {})
            if not isinstance(qdata.get("statements"), list) or len(qdata["statements"]) < 2:
                errors.append(f"{ref}: statement_based missing question_data.statements (>=2)")
            if not qdata.get("closing"):
                errors.append(f"{ref}: statement_based missing question_data.closing")
        if qtype == "match_the_following":
            qdata = q.get("question_data", {})
            if not isinstance(qdata.get("list_1"), list) or not isinstance(qdata.get("list_2"), list):
                errors.append(f"{ref}: match_the_following missing question_data.list_1/list_2")
            elif len(qdata["list_1"]) != len(qdata["list_2"]):
                errors.append(f"{ref}: match_the_following list_1/list_2 length mismatch")

        # option-craft: length balance (only for plain mcq -- statement/match options are short codes by design)
        if qtype == "mcq":
            lens = [len(o.get("body", "")) for o in opts]
            if lens and max(lens) > 2.5 * max(min(lens), 1):
                warnings.append(f"{ref}: option length imbalance (min={min(lens)}, max={max(lens)})")
            for o in opts:
                body_lower = o.get("body", "").lower()
                for w in ABSOLUTIST_WORDS:
                    if w in body_lower:
                        warnings.append(f"{ref}: possible absolutist wording '{w}' in option")

    # flagged_for_extra_review cross-check
    for flag in meta.get("flagged_for_extra_review", []):
        ref = flag.split(":")[0].strip()
        if ref not in batch_refs:
            errors.append(f"flagged_for_extra_review references unknown batch_ref '{ref}'")

    print(f"Total questions: {n}")
    print(f"Type breakdown: { {t: sum(1 for q in qs if q.get('type')==t) for t in ('mcq','statement_based','match_the_following')} }")
    print(f"Difficulty breakdown: { {diff: sum(1 for q in qs if q.get('difficulty')==diff) for diff in ('easy','medium','hard')} }")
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
        print("No errors. Batch is structurally clean.")

if __name__ == "__main__":
    main(sys.argv[1])
