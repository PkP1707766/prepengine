import io, sys
from collections import defaultdict
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

buckets = {
    'Parliament & State Legislature': 36,
    'Panchayati Raj & Local Self-Government': 21,
    'Union & State Executive': 17,
    'Judiciary': 15,
    'Fundamental Rights, DPSP & Duties': 15,
    'Constitutional Framework & History': 11,
    'Constitutional & Statutory Bodies': 9,
    'Schedules & Special Provisions': 9,
    'Centre-State Relations & Emergency Provisions': 9,
    'Constitutional Amendments': 6,
    'Political Parties & Elections': 2,
}
assert sum(buckets.values()) == 150

def largest_remainder(shares, total):
    floors = {k: int(v) for k, v in shares.items()}
    remainder = total - sum(floors.values())
    order = sorted(shares, key=lambda k: shares[k]-floors[k], reverse=True)
    for k in order[:max(remainder,0)]:
        floors[k] += 1
    if remainder < 0:
        # shouldn't happen here, but guard
        order2 = sorted(shares, key=lambda k: shares[k]-floors[k])
        for k in order2[:(-remainder)]:
            floors[k] -= 1
    return floors

# ---- difficulty: global largest-remainder using each bucket's own share of
# the overall 48:13:9 ratio, then hand-adjust 1 cell (easy->hard in
# Centre-State/Emergency) to match that bucket's own hard-skewed real sample
# (2 hard / 4 rows) and true up the global column totals to 103/28/19.
diff_ratio = {'medium': 48/70, 'easy': 13/70, 'hard': 9/70}
diff_alloc = {}
for b, n in buckets.items():
    shares = {d: diff_ratio[d]*n for d in diff_ratio}
    diff_alloc[b] = largest_remainder(shares, n)
diff_alloc['Centre-State Relations & Emergency Provisions'] = {'medium':6,'easy':1,'hard':2}

tot_d = defaultdict(int)
for b,a in diff_alloc.items():
    for d,v in a.items():
        tot_d[d]+=v
print("difficulty column totals (target 103/28/19):", dict(tot_d))
assert tot_d['medium']==103 and tot_d['easy']==28 and tot_d['hard']==19

# ---- type: match_the_following placed by real-sample fit (2 total):
#   Political Parties & Elections (its one real PYQ hit WAS match_the_following)
#   Schedules & Special Provisions (natural List-I/List-II fit, matches the
#   Bihar-Special precedent of Schedule/Article-matching questions)
mtf_alloc = {b: 0 for b in buckets}
mtf_alloc['Political Parties & Elections'] = 1
mtf_alloc['Schedules & Special Provisions'] = 1

# statement_based: each bucket's own real statement_based rate x bucket size,
# global largest-remainder to hit exactly 24, on the REMAINING pool after mtf.
sb_raw = {
    'Parliament & State Legislature': 1/17,
    'Panchayati Raj & Local Self-Government': 1/10,
    'Union & State Executive': 1/8,
    'Judiciary': 1/7,
    'Fundamental Rights, DPSP & Duties': 2/7,
    'Constitutional Framework & History': 0/5,
    'Constitutional & Statutory Bodies': 0/4,
    'Schedules & Special Provisions': 1/4,
    'Centre-State Relations & Emergency Provisions': 2/4,
    'Constitutional Amendments': 2/3,
    'Political Parties & Elections': 0/1,
}
remaining = {b: buckets[b]-mtf_alloc[b] for b in buckets}
sb_shares = {b: sb_raw[b]*remaining[b] for b in buckets}
sb_alloc = largest_remainder(sb_shares, 24)
# guard: statement_based can't exceed remaining pool in any bucket
for b in buckets:
    assert sb_alloc[b] <= remaining[b], (b, sb_alloc[b], remaining[b])

mcq_alloc = {b: buckets[b]-mtf_alloc[b]-sb_alloc[b] for b in buckets}

print("\n=== FINAL type totals ===")
print("mcq:", sum(mcq_alloc.values()), " statement_based:", sum(sb_alloc.values()), " match_the_following:", sum(mtf_alloc.values()))

print("\n=== FINAL per-bucket table (topic | total | easy/medium/hard | mcq/stmt/match) ===")
grand_total = 0
for b in buckets:
    d = diff_alloc[b]
    print(f"{b:52s} n={buckets[b]:3d}  E{d['easy']:2d}/M{d['medium']:2d}/H{d['hard']:2d}   mcq={mcq_alloc[b]:2d} stmt={sb_alloc[b]:2d} match={mtf_alloc[b]:2d}")
    grand_total += buckets[b]
print("\ngrand total:", grand_total)

# ---- build the target_cells dict in the History-file key convention:
# Polity_<topic>_<difficulty>_<type>
# Need per-bucket joint (difficulty x type) split too -- approximate by
# proportionally slicing the difficulty split across the type split,
# largest-remainder within each bucket, keeping easy skewed toward mcq
# (matches the real sample: every easy-tagged Polity PYQ row was simple_mcq)
# and hard skewed toward statement_based/match where the bucket has any.
target_cells = {}
for b in buckets:
    n = buckets[b]
    e,m,h = diff_alloc[b]['easy'], diff_alloc[b]['medium'], diff_alloc[b]['hard']
    mcq, stmt, match = mcq_alloc[b], sb_alloc[b], mtf_alloc[b]
    # allocate match_the_following to hard first, then medium (never easy --
    # no easy match_the_following existed in the real sample)
    cells = defaultdict(int)
    rem_match = match
    for diff in ['hard','medium']:
        take = min(rem_match, {'hard':h,'medium':m}[diff])
        cells[(diff,'match_the_following')] += take
        rem_match -= take
    assert rem_match == 0, b
    # allocate statement_based next, preferring medium/hard (matches real
    # sample: only 1 of 11 real statement_based rows was easy-difficulty)
    rem_stmt = stmt
    used = {'easy':cells[('easy','match_the_following')], 'medium':cells[('medium','match_the_following')], 'hard':cells[('hard','match_the_following')]}
    avail = {'medium': m-used['medium'], 'hard': h-used['hard'], 'easy': e-used['easy']}
    for diff in ['medium','hard','easy']:
        take = min(rem_stmt, avail[diff])
        cells[(diff,'statement_based')] += take
        rem_stmt -= take
    assert rem_stmt == 0, (b, stmt, avail)
    # rest is mcq
    for diff in ['easy','medium','hard']:
        used_d = sum(cells[(diff,t)] for t in ['statement_based','match_the_following'])
        total_d = {'easy':e,'medium':m,'hard':h}[diff]
        cells[(diff,'mcq')] = total_d - used_d
    for (diff,typ), cnt in cells.items():
        if cnt>0:
            target_cells[f"Polity_{b}_{diff}_{typ}"] = cnt

print("\n=== target_cells dict ===")
import json
print(json.dumps(target_cells, indent=2, ensure_ascii=False))
print("\nsum of all cells:", sum(target_cells.values()))
