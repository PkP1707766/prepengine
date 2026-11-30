import csv
import io, sys
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# Manually derived sub-topic bucket per (year, question_number), from reading
# actual question_text_en for all 83 Geography rows in combined_dataset.csv.
# The existing coarse tag (Physical/Economic/World/Human) lumps 41/83 (49.4%)
# into "Physical" alone -- too broad to draft 150 organized questions from,
# same issue as Polity's "Constitutional provisions" bucket. Split into:
#   - general physical-geography THEORY (applies anywhere, not India-specific)
#   - India-specific physiography/climate
#   - India's rivers/lakes/islands (large enough for its own bucket)
#   - World regional geography (named places/features abroad)
#   - Economic geography split into minerals/industry vs agriculture
#   - Human/settlement geography (small, kept as one bucket)
BUCKET = {
    ('67th-reexam','112'): 'Physical Geography -- General Concepts',
    ('67th-reexam','113'): 'Physical Geography -- General Concepts',
    ('67th-reexam','114'): 'Physical Geography -- General Concepts',
    ('67th-reexam','115'): 'World Geography',
    ('67th-reexam','116'): 'World Geography',
    ('67th-reexam','117'): 'Physical Geography of India',
    ('67th-reexam','118'): 'Physical Geography of India',
    ('67th-reexam','120'): 'Economic Geography -- Agriculture',
    ('67th-reexam','121'): 'Economic Geography -- Minerals, Energy & Industry',
    ('67th-reexam','122'): 'Economic Geography -- Minerals, Energy & Industry',
    ('67th-reexam','123'): 'Economic Geography -- Minerals, Energy & Industry',
    ('67th-reexam','124'): 'Human & Settlement Geography',
    ('68th','91'): 'Rivers, Lakes & Islands of India',
    ('68th','93'): 'Physical Geography -- General Concepts',
    ('68th','94'): 'Physical Geography -- General Concepts',
    ('68th','95'): 'Physical Geography -- General Concepts',
    ('68th','96'): 'Physical Geography of India',
    ('68th','98'): 'Physical Geography of India',
    ('68th','99'): 'Physical Geography of India',
    ('68th','100'): 'Economic Geography -- Minerals, Energy & Industry',
    ('68th','101'): 'Economic Geography -- Minerals, Energy & Industry',
    ('68th','102'): 'Physical Geography of India',
    ('68th','103'): 'Physical Geography -- General Concepts',
    ('69th','3'): 'Economic Geography -- Minerals, Energy & Industry',
    ('69th','23'): 'Physical Geography -- General Concepts',
    ('69th','24'): 'Physical Geography -- General Concepts',
    ('69th','81'): 'World Geography',
    ('69th','82'): 'Physical Geography of India',
    ('69th','83'): 'World Geography',
    ('69th','84'): 'World Geography',
    ('69th','85'): 'Rivers, Lakes & Islands of India',
    ('69th','88'): 'Rivers, Lakes & Islands of India',
    ('69th','91'): 'Physical Geography -- General Concepts',
    ('69th','94'): 'Physical Geography -- General Concepts',
    ('69th','95'): 'Economic Geography -- Minerals, Energy & Industry',
    ('69th','96'): 'Physical Geography -- General Concepts',
    ('69th','98'): 'Physical Geography of India',
    ('69th','99'): 'Physical Geography of India',
    ('69th','100'): 'World Geography',
    ('70th','1'): 'Economic Geography -- Minerals, Energy & Industry',
    ('70th','2'): 'Physical Geography -- General Concepts',
    ('70th','18'): 'Physical Geography of India',
    ('70th','40'): 'Rivers, Lakes & Islands of India',
    ('70th','41'): 'Human & Settlement Geography',
    ('70th','56'): 'World Geography',
    ('70th','62'): 'Economic Geography -- Minerals, Energy & Industry',
    ('70th','63'): 'Human & Settlement Geography',
    ('70th','71'): 'Economic Geography -- Minerals, Energy & Industry',
    ('70th','79'): 'Economic Geography -- Agriculture',
    ('70th','86'): 'World Geography',
    ('70th','94'): 'Human & Settlement Geography',
    ('70th','110'): 'Economic Geography -- Minerals, Energy & Industry',
    ('70th','136'): 'World Geography',
    ('70th','145'): 'Economic Geography -- Minerals, Energy & Industry',
    ('70th-reexam','5'): 'Rivers, Lakes & Islands of India',
    ('70th-reexam','11'): 'Physical Geography of India',
    ('70th-reexam','13'): 'Physical Geography of India',
    ('70th-reexam','18'): 'World Geography',
    ('70th-reexam','27'): 'Economic Geography -- Agriculture',
    ('70th-reexam','47'): 'World Geography',
    ('70th-reexam','52'): 'World Geography',
    ('70th-reexam','65'): 'World Geography',
    ('70th-reexam','68'): 'Economic Geography -- Minerals, Energy & Industry',
    ('70th-reexam','72'): 'Physical Geography of India',
    ('70th-reexam','79'): 'Physical Geography of India',
    ('70th-reexam','83'): 'World Geography',
    ('70th-reexam','103'): 'Physical Geography of India',
    ('70th-reexam','109'): 'World Geography',
    ('70th-reexam','124'): 'World Geography',
    ('70th-reexam','133'): 'Economic Geography -- Minerals, Energy & Industry',
    ('70th-reexam','138'): 'Rivers, Lakes & Islands of India',
    ('71st','35'): 'Rivers, Lakes & Islands of India',
    ('71st','101'): 'World Geography',
    ('71st','102'): 'World Geography',
    ('71st','103'): 'World Geography',
    ('71st','104'): 'World Geography',
    ('71st','105'): 'Human & Settlement Geography',
    ('71st','106'): 'Rivers, Lakes & Islands of India',
    ('71st','107'): 'Rivers, Lakes & Islands of India',
    ('71st','108'): 'Rivers, Lakes & Islands of India',
    ('71st','109'): 'Rivers, Lakes & Islands of India',
    ('71st','113'): 'Rivers, Lakes & Islands of India',
    ('71st','145'): 'Economic Geography -- Agriculture',
}

with open('combined_dataset.csv', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    rows = [row for row in reader if row['subject'].strip() == 'Geography']

assert len(rows) == 83, len(rows)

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
overall_diff = defaultdict(int)
overall_type = defaultdict(int)
for row in rows:
    overall_diff[row['difficulty_guess']] += 1
    overall_type[row['question_type']] += 1
print("Overall difficulty:", dict(overall_diff), {k: f"{100*v/total:.1f}%" for k,v in overall_diff.items()})
print("Overall type:", dict(overall_type), {k: f"{100*v/total:.1f}%" for k,v in overall_type.items()})
