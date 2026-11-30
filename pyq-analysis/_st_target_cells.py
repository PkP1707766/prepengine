"""BPSC Science & Technology full-syllabus test — mechanical 150-Q target-cell
computation. Same largest-remainder method as _polity_target_cells.py /
_geo_target_cells.py — no invented taxonomy; buckets come from the 175
real PYQ rows tagged in combined_dataset.csv.

Run: python _st_target_cells.py  (prints table + row-total / col-total checks).
"""
import io, sys, csv
from collections import Counter, defaultdict
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

CSV = 'combined_dataset.csv'
TARGET = 150
SUBJECT = 'Science & Technology'

# ---- Load real PYQ rows for the subject ----
with open(CSV, encoding='utf-8') as f:
    rows = [r for r in csv.DictReader(f) if r['subject'] == SUBJECT]
N = len(rows)
assert N == 175, f'expected 175 S&T rows, got {N}'

# ---- Largest-remainder helper ----
def largest_remainder(shares: dict, total: int) -> dict:
    floors = {k: int(v) for k, v in shares.items()}
    deficit = total - sum(floors.values())
    order = sorted(shares, key=lambda k: shares[k] - floors[k], reverse=True)
    for k in order[:deficit]:
        floors[k] += 1
    return floors

# ---- Step 1: sub-topic allocation ----
sub_counts = Counter(r['sub_topic'] for r in rows)
sub_shares = {s: (sub_counts[s] / N) * TARGET for s in sub_counts}
sub_alloc = largest_remainder(sub_shares, TARGET)

SUB_ORDER = ['Biology', 'Physics', 'Chemistry', 'Tech & Innovation']
assert set(sub_alloc) == set(SUB_ORDER), sub_alloc.keys()

# ---- Step 2: overall difficulty allocation (for cross-check only) ----
diff_counts = Counter(r['difficulty_guess'] for r in rows)
diff_shares_overall = {d: (diff_counts[d] / N) * TARGET for d in diff_counts}
overall_diff = largest_remainder(diff_shares_overall, TARGET)

# ---- Step 3: overall question_type allocation (for cross-check only) ----
qt_counts = Counter(r['question_type'] for r in rows)
qt_shares_overall = {q: (qt_counts[q] / N) * TARGET for q in qt_counts}
overall_qt = largest_remainder(qt_shares_overall, TARGET)

# ---- Step 4: per-subtopic difficulty allocation ----
# Use each subtopic's OWN observed difficulty mix, scaled to that subtopic's
# target size. This preserves the well-known S&T pattern that Chemistry
# runs harder than Biology/Physics.
per_sub_diff = {}
for s in SUB_ORDER:
    sub_rows = [r for r in rows if r['sub_topic'] == s]
    n_s = sub_alloc[s]
    d_counts = Counter(r['difficulty_guess'] for r in sub_rows)
    d_shares = {d: (d_counts.get(d, 0) / len(sub_rows)) * n_s
                for d in ('easy', 'medium', 'hard')}
    per_sub_diff[s] = largest_remainder(d_shares, n_s)

# ---- Step 5: per-subtopic question_type allocation ----
# Same approach: each subtopic's own observed format mix scaled to its target.
per_sub_qt = {}
for s in SUB_ORDER:
    sub_rows = [r for r in rows if r['sub_topic'] == s]
    n_s = sub_alloc[s]
    q_counts = Counter(r['question_type'] for r in sub_rows)
    q_shares = {q: (q_counts.get(q, 0) / len(sub_rows)) * n_s
                for q in ('simple_mcq', 'statement_based', 'match_the_following')}
    per_sub_qt[s] = largest_remainder(q_shares, n_s)

# ---- Step 6: place sparse formats within each subtopic's difficulty tiers ----
# Rule: sparse formats (statement_based, match_the_following) land in the
# MEDIUM tier by default; overflow first to HARD (matching the real PYQ
# pattern that sparse-format questions cluster in medium+ tier). MCQ fills
# whatever's left in each tier.
cells = defaultdict(int)  # (subtopic, difficulty, qtype) -> n

for s in SUB_ORDER:
    n_stmt = per_sub_qt[s]['statement_based']
    n_match = per_sub_qt[s]['match_the_following']
    n_mcq = per_sub_qt[s]['simple_mcq']

    diff_remaining = dict(per_sub_diff[s])  # copy: easy/medium/hard

    # Place sparse formats first: medium first, then hard, then easy.
    tier_order = ['medium', 'hard', 'easy']
    for tag, count in (('statement_based', n_stmt), ('match_the_following', n_match)):
        left = count
        for tier in tier_order:
            take = min(left, diff_remaining[tier])
            if take > 0:
                cells[(s, tier, tag)] += take
                diff_remaining[tier] -= take
                left -= take
            if left == 0:
                break
        assert left == 0, f'{s} {tag}: could not place {left}'

    # MCQ fills the rest of each tier.
    for tier, remaining in diff_remaining.items():
        if remaining > 0:
            cells[(s, tier, 'simple_mcq')] += remaining

# ---- Print & verify ----
print('=== raw counts (from 175 real PYQ rows) ===')
print(f'  sub_topic:  {dict(sub_counts)}')
print(f'  difficulty: {dict(diff_counts)}')
print(f'  qtype:      {dict(qt_counts)}')
print()
print('=== allocation targets ===')
print(f'  sub_topic  -> {sub_alloc}    sum={sum(sub_alloc.values())}')
print(f'  difficulty -> {overall_diff}    sum={sum(overall_diff.values())}')
print(f'  qtype      -> {overall_qt}    sum={sum(overall_qt.values())}')
print()

print('=== per-subtopic difficulty split ===')
print(f'{"sub_topic":<20} | {"easy":>6} | {"medium":>6} | {"hard":>6} | {"sum":>6}')
for s in SUB_ORDER:
    d = per_sub_diff[s]
    print(f'{s:<20} | {d["easy"]:>6} | {d["medium"]:>6} | {d["hard"]:>6} | {sum(d.values()):>6}')
print()

print('=== per-subtopic qtype split ===')
print(f'{"sub_topic":<20} | {"simple_mcq":>12} | {"statement":>12} | {"match":>8} | {"sum":>6}')
for s in SUB_ORDER:
    q = per_sub_qt[s]
    print(f'{s:<20} | {q["simple_mcq"]:>12} | {q["statement_based"]:>12} | {q["match_the_following"]:>8} | {sum(q.values()):>6}')
print()

print('=== FINAL target_cells (subtopic × difficulty × qtype) ===')
print(f'{"sub_topic":<20} | {"difficulty":<7} | {"question_type":<22} | count')
print('-' * 72)
grand = 0
for s in SUB_ORDER:
    sub_total = 0
    for d in ('easy', 'medium', 'hard'):
        for q in ('simple_mcq', 'statement_based', 'match_the_following'):
            n = cells[(s, d, q)]
            if n > 0:
                print(f'{s:<20} | {d:<7} | {q:<22} | {n}')
                sub_total += n
    print(f'{s:<20} | {"":7} | {"SUB TOTAL":<22} | {sub_total}')
    grand += sub_total
    print()
print(f'{"":<20} | {"":7} | {"GRAND TOTAL":<22} | {grand}')

# ---- Verification asserts ----
assert grand == TARGET, f'cells sum to {grand}, expected {TARGET}'

# Row totals per (sub, diff) should equal per_sub_diff
for s in SUB_ORDER:
    for d in ('easy', 'medium', 'hard'):
        got = sum(cells[(s, d, q)] for q in
                  ('simple_mcq', 'statement_based', 'match_the_following'))
        assert got == per_sub_diff[s][d], (s, d, got, per_sub_diff[s][d])

# Row totals per (sub, qtype) should equal per_sub_qt
for s in SUB_ORDER:
    for q in ('simple_mcq', 'statement_based', 'match_the_following'):
        got = sum(cells[(s, d, q)] for d in ('easy', 'medium', 'hard'))
        assert got == per_sub_qt[s][q], (s, q, got, per_sub_qt[s][q])

print()
print('[OK] all cross-sum assertions passed (row totals match subtopic-difficulty and subtopic-qtype allocations).')
