# -*- coding: utf-8 -*-
"""
Same chunked bulk-insert pattern as build_bulk_insert_polity.py /
build_bulk_insert_geography.py, applied to the 8 Aptitude & Reasoning Full
Syllabus batch files. Reasoning & Aptitude already has 3 pre-existing
INACTIVE dev-fixture rows in the DB (confirmed at Step 0/pre-flight) --
those stay excluded by is_active=true at insert time and by is_active in
the test-build query, same as Geography's 1 stray inactive row.
"""
import json, os

CD = os.path.dirname(__file__)
OUT_DIR = r"C:\Users\Pk\AppData\Local\Temp\claude\C--Users-Pk-prepengine\e3743cc4-151c-40a8-aa37-fe43d0e89c16\scratchpad"

def load(name):
    with open(os.path.join(CD, name), encoding="utf-8") as f:
        return json.load(f)

FILES = [
    ("aptitude_batch_01_coding_decoding.json", "aptitude-batch-01"),
    ("aptitude_batch_02_direction_blood.json", "aptitude-batch-02"),
    ("aptitude_batch_03_clock_calendar.json", "aptitude-batch-03"),
    ("aptitude_batch_04_series_matrix.json", "aptitude-batch-04"),
    ("aptitude_batch_05_verbal_classification.json", "aptitude-batch-05"),
    ("aptitude_batch_06_percent_ratio_ages.json", "aptitude-batch-06"),
    ("aptitude_batch_07_mixed_quant.json", "aptitude-batch-07"),
    ("aptitude_batch_08_final.json", "aptitude-batch-08"),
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
    chunk_path = os.path.join(OUT_DIR, f"aptitude_bulk_insert_chunk_{idx:02d}.sql")
    with open(chunk_path, "w", encoding="utf-8") as f:
        f.write(chunk_sql)
    print(f"  chunk {idx}: {len(chunk)} rows, {len(chunk_sql)} bytes -> {chunk_path}")

print(f"\ntotal rows across chunks: {sum(len(c) for c in chunks)}")
print(f"total chunks: {len(chunks)}")
