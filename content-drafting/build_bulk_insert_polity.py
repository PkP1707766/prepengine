# -*- coding: utf-8 -*-
"""
Same chunked bulk-insert pattern as build_bulk_insert_bihar3.py, applied to
the 11 Polity Full Syllabus batch files (one file per PYQ-derived sub-topic,
no main+topup split needed this time since each topic was sized correctly
from Step 1's target_cells on the first draft).

Tags: 'polity-batch-01' through 'polity-batch-11', one per topic/file, so the
150 rows can be filtered/audited per sub-topic in the Question Bank even
though the actual test-build query (build_polity_full_syllabus_test.sql)
selects by subject='Polity' + is_active alone -- Polity has no prior batches
sharing that subject, so no tag filter is needed there (unlike Bihar-Specific,
which already had 300 live rows from Papers I-II before Paper III's insert).
"""
import json, os

CD = os.path.dirname(__file__)
OUT_DIR = r"C:\Users\Pk\AppData\Local\Temp\claude\C--Users-Pk-prepengine\e3743cc4-151c-40a8-aa37-fe43d0e89c16\scratchpad"

def load(name):
    with open(os.path.join(CD, name), encoding="utf-8") as f:
        return json.load(f)

FILES = [
    ("polity_batch_01_parliament_legislature.json", "polity-batch-01"),
    ("polity_batch_02_panchayati_raj.json", "polity-batch-02"),
    ("polity_batch_03_union_state_executive.json", "polity-batch-03"),
    ("polity_batch_04_judiciary.json", "polity-batch-04"),
    ("polity_batch_05_fundamental_rights_dpsp.json", "polity-batch-05"),
    ("polity_batch_06_constitutional_framework_history.json", "polity-batch-06"),
    ("polity_batch_07_constitutional_statutory_bodies.json", "polity-batch-07"),
    ("polity_batch_08_schedules_special_provisions.json", "polity-batch-08"),
    ("polity_batch_09_centre_state_emergency.json", "polity-batch-09"),
    ("polity_batch_10_amendments.json", "polity-batch-10"),
    ("polity_batch_11_political_parties_elections.json", "polity-batch-11"),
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
    chunk_path = os.path.join(OUT_DIR, f"polity_bulk_insert_chunk_{idx:02d}.sql")
    with open(chunk_path, "w", encoding="utf-8") as f:
        f.write(chunk_sql)
    print(f"  chunk {idx}: {len(chunk)} rows, {len(chunk_sql)} bytes -> {chunk_path}")

print(f"\ntotal rows across chunks: {sum(len(c) for c in chunks)}")
print(f"total chunks: {len(chunks)}")
