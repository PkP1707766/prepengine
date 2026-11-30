# -*- coding: utf-8 -*-
"""
Same chunked bulk-insert pattern as build_bulk_insert_polity.py /
build_bulk_insert_geography.py, applied to the 6 Economy Full Syllabus batch
files (topically grouped, not one-file-per-topic, since several sub-topics
were small enough to share a file after Step 1's target_cells sizing).

Tags: 'economy-batch-01' through 'economy-batch-06', one per file, so the
150 rows can be filtered/audited per file in the Question Bank even though
the actual test-build query (build_economy_full_syllabus_test.sql) selects
by subject='Economy' + is_active alone -- there is exactly 1 pre-existing
row for subject='Economy' (an inactive dev-fixture, type='multiple'), which
is correctly excluded by the is_active filter.
"""
import json, os

CD = r"C:\Users\Pk\prepengine\content-drafting"
OUT_DIR = os.path.dirname(__file__)

def load(name):
    with open(os.path.join(CD, name), encoding="utf-8") as f:
        return json.load(f)

FILES = [
    ("economy_batch_01_external_sector.json", "economy-batch-01"),
    ("economy_batch_02_banking_monetary.json", "economy-batch-02"),
    ("economy_batch_03_poverty_income.json", "economy-batch-03"),
    ("economy_batch_04_industry_schemes.json", "economy-batch-04"),
    ("economy_batch_05_agriculture_fiscal.json", "economy-batch-05"),
    ("economy_batch_06_plans_budget.json", "economy-batch-06"),
]

rows = []
for fname, tag in FILES:
    data = load(fname)
    assert len(data["questions"]) == data["meta"]["total_questions"], fname
    for q in data["questions"]:
        rows.append((q, tag))

payload = []
for q, tag in rows:
    payload.append({
        "subject": q["subject"],
        "topic": q["topic"],
        "type": q["type"],
        "difficulty": q["difficulty"],
        "body": q["body"],
        "question_data": q.get("question_data", {}),
        "options": q["options"],
        "marks_correct": q["marks_correct"],
        "marks_wrong": q["marks_wrong"],
        "explanation": q["explanation"],
        "concept_group_id": q["concept_group_id"],
        "source_citation": q["source_citation"],
        "batch_tag": tag,
    })

assert len(payload) == 150, len(payload)

CHUNK_SIZE = 25
chunks = [payload[i:i+CHUNK_SIZE] for i in range(0, len(payload), CHUNK_SIZE)]

os.makedirs(OUT_DIR, exist_ok=True)
for idx, chunk in enumerate(chunks, start=1):
    json_chunk = json.dumps(chunk, ensure_ascii=False)
    chunk_sql = f"""insert into public.questions
  (subject, topic, type, difficulty, body, question_data, options,
   marks_correct, marks_wrong, explanation, concept_group_id, source_citation,
   status, tags, is_active)
select
  x.subject, x.topic, x.type, x.difficulty, x.body, x.question_data,
  (
    select jsonb_agg(
      jsonb_set(opt, '{{id}}', to_jsonb(gen_random_uuid()::text))
    )
    from jsonb_array_elements(x.options) as opt
  ) as options_with_ids,
  x.marks_correct, x.marks_wrong, x.explanation, x.concept_group_id, x.source_citation,
  'draft'::text as status,
  ARRAY[x.batch_tag]::text[] as tags,
  true as is_active
from jsonb_to_recordset($JN${json_chunk}$JN$::jsonb) as x(
  subject text, topic text, type text, difficulty text, body text,
  question_data jsonb, options jsonb,
  marks_correct numeric, marks_wrong numeric,
  explanation text, concept_group_id text, source_citation text,
  batch_tag text
)
returning id;
"""
    chunk_path = os.path.join(OUT_DIR, f"economy_bulk_insert_chunk_{idx:02d}.sql")
    with open(chunk_path, "w", encoding="utf-8") as f:
        f.write(chunk_sql)
    print(f"  chunk {idx}: {len(chunk)} rows, {len(chunk_sql)} bytes -> {chunk_path}")

print(f"\ntotal rows across chunks: {sum(len(c) for c in chunks)}")
print(f"total chunks: {len(chunks)}")
