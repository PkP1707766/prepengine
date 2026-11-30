import io, sys
from collections import defaultdict
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# Bucket sizes already derived (largest-remainder allocation of the 70-row
# PYQ sample's sub-topic distribution, scaled to 150).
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

def largest_remainder(counts_dict, total):
    # counts_dict: label -> raw share (float). Returns integer allocation summing to total.
    floors = {k: int(v) for k, v in counts_dict.items()}
    remainder = total - sum(floors.values())
    order = sorted(counts_dict, key=lambda k: counts_dict[k]-floors[k], reverse=True)
    for k in order[:remainder]:
        floors[k] += 1
    return floors

# difficulty ratio from real 70-row sample: medium 48, easy 13, hard 9
diff_ratio = {'medium': 48/70, 'easy': 13/70, 'hard': 9/70}
result = {}
for b, n in buckets.items():
    shares = {d: diff_ratio[d]*n for d in diff_ratio}
    alloc = largest_remainder(shares, n)
    result[b] = alloc

print("=== per-bucket difficulty split (proportional, pre-adjustment) ===")
tot_d = defaultdict(int)
for b, alloc in result.items():
    print(f"{b}: {alloc}  (n={buckets[b]})")
    for d,v in alloc.items():
        tot_d[d]+=v
print("column totals:", dict(tot_d), "sum=", sum(tot_d.values()))
