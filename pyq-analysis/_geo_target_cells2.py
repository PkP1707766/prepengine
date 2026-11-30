import io, sys, json
from collections import defaultdict
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

buckets = {
    'World Geography': 36,
    'Physical Geography of India': 27,
    'Economic Geography -- Minerals, Energy & Industry': 25,
    'Physical Geography -- General Concepts': 24,
    'Rivers, Lakes & Islands of India': 22,
    'Human & Settlement Geography': 9,
    'Economic Geography -- Agriculture': 7,
}
assert sum(buckets.values()) == 150

def largest_remainder(shares, total):
    floors = {k: int(v) for k, v in shares.items()}
    remainder = total - sum(floors.values())
    order = sorted(shares, key=lambda k: shares[k]-floors[k], reverse=True)
    for k in order[:max(remainder,0)]:
        floors[k] += 1
    if remainder < 0:
        order2 = sorted(shares, key=lambda k: shares[k]-floors[k])
        for k in order2[:(-remainder)]:
            floors[k] -= 1
    return floors

diff_raw = {
    'World Geography': {'easy':7,'medium':8,'hard':5},
    'Physical Geography of India': {'easy':3,'medium':9,'hard':3},
    'Economic Geography -- Minerals, Energy & Industry': {'easy':2,'medium':11,'hard':1},
    'Physical Geography -- General Concepts': {'easy':4,'medium':8,'hard':1},
    'Rivers, Lakes & Islands of India': {'easy':2,'medium':8,'hard':2},
    'Human & Settlement Geography': {'easy':3,'medium':2,'hard':0},
    'Economic Geography -- Agriculture': {'easy':1,'medium':3,'hard':0},
}
diff_alloc = {}
for b, n in buckets.items():
    raw = diff_raw[b]
    rawn = sum(raw.values())
    shares = {d: raw[d]/rawn*n for d in raw}
    diff_alloc[b] = largest_remainder(shares, n)

# match_the_following (2 real -> 4): World (1/20) + Minerals (1/14)
mtf_alloc = {b: 0 for b in buckets}
mtf_shares = {'World Geography': 1/20*36, 'Economic Geography -- Minerals, Energy & Industry': 1/14*25}
mtf_alloc.update(largest_remainder(mtf_shares, 4))

# assertion_reason (1 real -> 2): General Concepts (1/13)
# only 1 kept as assertion_reason -- 2 would consume the bucket's entire
# hard tier, leaving zero hard_mcq variety there
ar_alloc = {b: 0 for b in buckets}
ar_alloc['Physical Geography -- General Concepts'] = 1

# statement_based (3 real -> 5): World (1/20) + Physical-India (2/15)
sb_shares = {'World Geography': 1/20*36, 'Physical Geography of India': 2/15*27}
sb_alloc = {b: 0 for b in buckets}
sb_alloc.update(largest_remainder(sb_shares, 5))

mcq_alloc = {b: buckets[b]-mtf_alloc[b]-ar_alloc[b]-sb_alloc[b] for b in buckets}

print("=== FINAL type totals ===")
print("mcq:", sum(mcq_alloc.values()), " stmt:", sum(sb_alloc.values()), " match:", sum(mtf_alloc.values()), " assertion:", sum(ar_alloc.values()))
total_all = sum(mcq_alloc.values())+sum(sb_alloc.values())+sum(mtf_alloc.values())+sum(ar_alloc.values())
print("grand total:", total_all)

print("\n=== per-bucket table ===")
for b in buckets:
    d = diff_alloc[b]
    print(f"{b:52s} n={buckets[b]:3d}  E{d.get('easy',0):2d}/M{d.get('medium',0):2d}/H{d.get('hard',0):2d}   mcq={mcq_alloc[b]:2d} stmt={sb_alloc[b]:2d} match={mtf_alloc[b]:2d} assertion={ar_alloc[b]:2d}")

# Build target_cells dict: Geography_<topic>_<difficulty>_<type>
# allocate non-mcq types to hard/medium first (mirrors Polity's approach:
# easy PYQ rows were essentially all simple_mcq in the raw sample)
target_cells = {}
for b in buckets:
    n = buckets[b]
    e,m,h = diff_alloc[b].get('easy',0), diff_alloc[b].get('medium',0), diff_alloc[b].get('hard',0)
    mtf, sb, ar = mtf_alloc[b], sb_alloc[b], ar_alloc[b]
    cells = defaultdict(int)
    remaining = {'hard':h,'medium':m,'easy':e}
    for typ, cnt in [('match_the_following', mtf), ('assertion_reason', ar), ('statement_based', sb)]:
        rem = cnt
        for diff in ['hard','medium','easy']:
            take = min(rem, remaining[diff])
            cells[(diff,typ)] += take
            remaining[diff] -= take
            rem -= take
        assert rem == 0, (b, typ, cnt)
    for diff in ['easy','medium','hard']:
        cells[(diff,'mcq')] = remaining[diff]
    for (diff,typ), cnt in cells.items():
        if cnt>0:
            target_cells[f"Geography_{b}_{diff}_{typ}"] = cnt

print("\nsum of all cells:", sum(target_cells.values()))
print(json.dumps(target_cells, indent=2, ensure_ascii=False))
