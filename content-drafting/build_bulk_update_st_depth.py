# -*- coding: utf-8 -*-
"""
Generates chunked UPDATE SQL to push the v2 (depth-revised) question content
over the 150 S&T rows already live in the DB, matched by their exact original
insertion-order id (see scratchpad/ordered_ids.py) rather than by
concept_group_id (which changed for many rows during the depth revision).

Verified against the live DB before running: position 0 -> bio-001,
position 50 -> phy-002, position 75 -> phy-027, position 125 -> chm-031,
position 149 -> tec-016. All five sanity-check positions matched exactly.

Only body / options / explanation / concept_group_id / source_citation /
question_data are updated -- subject/topic/difficulty/type/marks are
unchanged from the original insert (confirmed unchanged in the v2 files),
so status/tags/is_active/times_used/last_used_* fields need no touching.
"""
import json, os, sys, importlib.util

CD = os.path.dirname(__file__)
SCRATCHPAD = r"C:\Users\Pk\AppData\Local\Temp\claude\C--Users-Pk-prepengine\e3743cc4-151c-40a8-aa37-fe43d0e89c16\scratchpad"

spec = importlib.util.spec_from_file_location("ordered_ids", os.path.join(SCRATCHPAD, "ordered_ids.py"))
ordered_ids_mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ordered_ids_mod)
ORDERED_IDS = ordered_ids_mod.ORDERED_IDS

def load(name):
    with open(os.path.join(CD, name), encoding="utf-8") as f:
        return json.load(f)["questions"]

FILES_IN_ORDER = [
    "st_batch_01_biology.json",
    "st_batch_02_physics.json",
    "st_batch_03_chemistry.json",
    "st_batch_04_tech_innovation.json",
]

all_questions = []
for fname in FILES_IN_ORDER:
    all_questions.extend(load(fname))

assert len(all_questions) == 150, len(all_questions)
assert len(ORDERED_IDS) == 150

payload = []
for db_id, q in zip(ORDERED_IDS, all_questions):
    payload.append({
        "id": db_id,
        "body": q["body"],
        "options": q["options"],
        "question_data": q.get("question_data", {}),
        "explanation": q["explanation"],
        "concept_group_id": q["concept_group_id"],
        "source_citation": q["source_citation"],
    })

CHUNK_SIZE = 25
chunks = [payload[i:i+CHUNK_SIZE] for i in range(0, len(payload), CHUNK_SIZE)]

os.makedirs(SCRATCHPAD, exist_ok=True)
for idx, chunk in enumerate(chunks, start=1):
    json_chunk = json.dumps(chunk, ensure_ascii=False)
    chunk_sql = f"""update public.questions q
set body = x.body,
    options = (
      select jsonb_agg(jsonb_set(opt, '{{id}}', to_jsonb(gen_random_uuid()::text)))
      from jsonb_array_elements(x.options) as opt
    ),
    question_data = x.question_data,
    explanation = x.explanation,
    concept_group_id = x.concept_group_id,
    source_citation = x.source_citation
from jsonb_to_recordset($JN${json_chunk}$JN$::jsonb) as x(
  id uuid, body text, options jsonb, question_data jsonb,
  explanation text, concept_group_id text, source_citation text
)
where q.id = x.id
returning q.id, q.concept_group_id;
"""
    chunk_path = os.path.join(SCRATCHPAD, f"st_bulk_update_depth_chunk_{idx:02d}.sql")
    with open(chunk_path, "w", encoding="utf-8") as f:
        f.write(chunk_sql)
    print(f"  chunk {idx}: {len(chunk)} rows, {len(chunk_sql)} bytes -> {chunk_path}")

print(f"\ntotal rows across chunks: {sum(len(c) for c in chunks)}")
