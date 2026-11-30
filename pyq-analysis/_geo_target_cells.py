import io, sys
from collections import defaultdict
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

buckets_raw = {
    'World Geography': 20,
    'Physical Geography of India': 15,
    'Economic Geography -- Minerals, Energy & Industry': 14,
    'Physical Geography -- General Concepts': 13,
    'Rivers, Lakes & Islands of India': 12,
    'Human & Settlement Geography': 5,
    'Economic Geography -- Agriculture': 4,
}
assert sum(buckets_raw.values()) == 83

def largest_remainder(shares, total):
    floors = {k: int(v) for k, v in shares.items()}
    remainder = total - sum(floors.values())
    order = sorted(shares, key=lambda k: shares[k]-floors[k], reverse=True)
    for k in order[:max(remainder,0)]:
        floors[k] += 1
    return floors

bucket_shares = {k: v/83*150 for k,v in buckets_raw.items()}
buckets = largest_remainder(bucket_shares, 150)
print("=== bucket sizes (150) ===")
for k,v in sorted(buckets.items(), key=lambda x:-x[1]):
    print(f"  {k}: {v}  (raw share {bucket_shares[k]:.2f})")
print("sum:", sum(buckets.values()))

# real per-bucket difficulty rates (from _tag_geography_subtopics.py output)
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

tot_d = defaultdict(int)
for b,a in diff_alloc.items():
    for d,v in a.items():
        tot_d[d]+=v
print("\ndifficulty column totals (pre-adjustment):", dict(tot_d))
# target overall (from 22/49/12 of 83, scaled): easy 22/83*150=39.76, medium 49/83*150=88.55, hard 12/83*150=21.69
overall_shares = {'easy':22/83*150,'medium':49/83*150,'hard':12/83*150}
overall_target = largest_remainder(overall_shares, 150)
print("target overall difficulty:", overall_target)
