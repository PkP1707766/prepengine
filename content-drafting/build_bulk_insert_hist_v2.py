# -*- coding: utf-8 -*-
"""
Chunked bulk-insert for the 76 fresh History questions (Ancient/Medieval/Modern
v2 batches) drafted for a second, moderate-to-tough full-length History test,
using the same jsonb_to_recordset pattern as build_bulk_insert_st02.py.
"""
import json, os

CD = os.path.dirname(__file__)
OUT_DIR = r"C:\Users\Pk\AppData\Local\Temp\claude\C--Users-Pk-prepengine\6baa815b-b2d6-44d3-b447-87ea666bc3d2\scratchpad"

FILES = [
    "history_batch_07_ancient_v2.json",
    "history_batch_08_medieval_v2.json",
    "history_batch_09_modern_v2.json",
]

payload = []
for fname in FILES:
    with open(os.path.join(CD, fname), encoding="utf-8") as f:
        data = json.load(f)
    for q in data["questions"]:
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
            "batch_tag": "hist-v2-fresh",
        })

assert len(payload) == 76, len(payload)

CHUNK_SIZE = 20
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
    chunk_path = os.path.join(OUT_DIR, f"hist_v2_bulk_insert_chunk_{idx:02d}.sql")
    with open(chunk_path, "w", encoding="utf-8") as f:
        f.write(chunk_sql)
    print(f"  chunk {idx}: {len(chunk)} rows, {len(chunk_sql)} bytes -> {chunk_path}")

print(f"\ntotal rows across chunks: {sum(len(c) for c in chunks)}")
print(f"total chunks: {len(chunks)}")
