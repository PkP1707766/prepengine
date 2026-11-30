import csv
import io, sys
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# Manually derived sub-topic bucket per (year, question_number), from reading
# actual question_text_en for all 70 Polity rows in combined_dataset.csv.
BUCKET = {
    ('67th-reexam','126'): 'Panchayati Raj & Local Self-Government',
    ('67th-reexam','127'): 'Panchayati Raj & Local Self-Government',
    ('67th-reexam','129'): 'Union & State Executive',
    ('67th-reexam','130'): 'Parliament & State Legislature',
    ('67th-reexam','131'): 'Constitutional & Statutory Bodies',
    ('67th-reexam','132'): 'Parliament & State Legislature',
    ('67th-reexam','133'): 'Panchayati Raj & Local Self-Government',
    ('67th-reexam','134'): 'Parliament & State Legislature',
    ('67th-reexam','135'): 'Judiciary',
    ('68th','1'): 'Fundamental Rights, DPSP & Duties',
    ('68th','2'): 'Constitutional Framework & History',
    ('68th','3'): 'Union & State Executive',
    ('68th','4'): 'Panchayati Raj & Local Self-Government',
    ('68th','5'): 'Parliament & State Legislature',
    ('68th','6'): 'Judiciary',
    ('68th','7'): 'Panchayati Raj & Local Self-Government',
    ('68th','9'): 'Panchayati Raj & Local Self-Government',
    ('69th','57'): 'Fundamental Rights, DPSP & Duties',
    ('69th','58'): 'Constitutional Framework & History',
    ('69th','101'): 'Judiciary',
    ('69th','102'): 'Constitutional Amendments',
    ('69th','103'): 'Schedules & Special Provisions',
    ('69th','104'): 'Fundamental Rights, DPSP & Duties',
    ('69th','105'): 'Fundamental Rights, DPSP & Duties',
    ('69th','106'): 'Judiciary',
    ('69th','107'): 'Schedules & Special Provisions',
    ('69th','108'): 'Judiciary',
    ('69th','109'): 'Political Parties & Elections',
    ('69th','110'): 'Parliament & State Legislature',
    ('69th','119'): 'Centre-State Relations & Emergency Provisions',
    ('70th','3'): 'Parliament & State Legislature',
    ('70th','5'): 'Parliament & State Legislature',
    ('70th','16'): 'Parliament & State Legislature',
    ('70th','19'): 'Parliament & State Legislature',
    ('70th','28'): 'Constitutional Framework & History',
    ('70th','31'): 'Parliament & State Legislature',
    ('70th','36'): 'Panchayati Raj & Local Self-Government',
    ('70th','38'): 'Union & State Executive',
    ('70th','53'): 'Union & State Executive',
    ('70th','65'): 'Constitutional Framework & History',
    ('70th','113'): 'Constitutional Framework & History',
    ('70th','139'): 'Constitutional Amendments',
    ('70th-reexam','8'): 'Judiciary',
    ('70th-reexam','19'): 'Constitutional Amendments',
    ('70th-reexam','28'): 'Centre-State Relations & Emergency Provisions',
    ('70th-reexam','43'): 'Parliament & State Legislature',
    ('70th-reexam','59'): 'Constitutional & Statutory Bodies',
    ('70th-reexam','69'): 'Panchayati Raj & Local Self-Government',
    ('70th-reexam','73'): 'Schedules & Special Provisions',
    ('70th-reexam','75'): 'Parliament & State Legislature',
    ('70th-reexam','87'): 'Parliament & State Legislature',
    ('70th-reexam','95'): 'Union & State Executive',
    ('70th-reexam','99'): 'Centre-State Relations & Emergency Provisions',
    ('70th-reexam','118'): 'Fundamental Rights, DPSP & Duties',
    ('70th-reexam','135'): 'Union & State Executive',
    ('70th-reexam','142'): 'Constitutional & Statutory Bodies',
    ('71st','56'): 'Parliament & State Legislature',
    ('71st','57'): 'Union & State Executive',
    ('71st','58'): 'Centre-State Relations & Emergency Provisions',
    ('71st','59'): 'Fundamental Rights, DPSP & Duties',
    ('71st','60'): 'Schedules & Special Provisions',
    ('71st','61'): 'Union & State Executive',
    ('71st','62'): 'Parliament & State Legislature',
    ('71st','63'): 'Fundamental Rights, DPSP & Duties',
    ('71st','64'): 'Constitutional & Statutory Bodies',
    ('71st','65'): 'Parliament & State Legislature',
    ('71st','66'): 'Panchayati Raj & Local Self-Government',
    ('71st','68'): 'Panchayati Raj & Local Self-Government',
    ('71st','69'): 'Parliament & State Legislature',
    ('71st','70'): 'Judiciary',
}

with open('combined_dataset.csv', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    rows = [row for row in reader if row['subject'].strip() == 'Polity']

assert len(rows) == 70, len(rows)

missing = [(row['year'], row['question_number']) for row in rows if (row['year'], row['question_number']) not in BUCKET]
if missing:
    print("MISSING TAGS:", missing)
    sys.exit(1)

from collections import defaultdict
bucket_count = defaultdict(int)
bucket_diff = defaultdict(lambda: defaultdict(int))
bucket_type = defaultdict(lambda: defaultdict(int))

for row in rows:
    b = BUCKET[(row['year'], row['question_number'])]
    bucket_count[b] += 1
    bucket_diff[b][row['difficulty_guess']] += 1
    bucket_type[b][row['question_type']] += 1

total = sum(bucket_count.values())
print(f"TOTAL: {total}\n")
for b in sorted(bucket_count, key=lambda x: -bucket_count[x]):
    n = bucket_count[b]
    pct = 100*n/total
    print(f"{b}: {n} ({pct:.1f}%)  diff={dict(bucket_diff[b])}  type={dict(bucket_type[b])}")

print()
# overall difficulty and type distribution
overall_diff = defaultdict(int)
overall_type = defaultdict(int)
for row in rows:
    overall_diff[row['difficulty_guess']] += 1
    overall_type[row['question_type']] += 1
print("Overall difficulty:", dict(overall_diff), {k: f"{100*v/total:.1f}%" for k,v in overall_diff.items()})
print("Overall type:", dict(overall_type), {k: f"{100*v/total:.1f}%" for k,v in overall_type.items()})
