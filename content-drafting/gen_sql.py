import json, math

with open("scratchpad_all_questions.json", encoding="utf-8") as f:
    questions = json.load(f)

def esc(s):
    if s is None:
        return "NULL"
    return "'" + str(s).replace("'", "''") + "'"

def esc_jsonb(obj):
    return "'" + json.dumps(obj, ensure_ascii=False).replace("'", "''") + "'::jsonb"

def esc_text_array(arr):
    inner = ",".join('"' + str(x).replace('"', '\\"').replace("'", "''") + '"' for x in arr)
    return "'{" + inner.replace("'", "''") + "}'"

CHUNK = 40
n_chunks = math.ceil(len(questions) / CHUNK)
for c in range(n_chunks):
    chunk = questions[c*CHUNK:(c+1)*CHUNK]
    lines = []
    lines.append("INSERT INTO questions (id, subject, topic, type, difficulty, body, options, question_data, explanation, marks_correct, marks_wrong, source_citation, status, tags) VALUES")
    row_strs = []
    for q in chunk:
        row = "({id}, {subject}, {topic}, {type}, {difficulty}, {body}, {options}, {question_data}, {explanation}, {marks_correct}, {marks_wrong}, {source_citation}, {status}, {tags})".format(
            id=esc(q["id"]),
            subject=esc(q["subject"]),
            topic=esc(q["topic"]),
            type=esc(q["type"]),
            difficulty=esc(q["difficulty"]),
            body=esc(q["body"]),
            options=esc_jsonb(q["options"]),
            question_data=esc_jsonb(q["question_data"]),
            explanation=esc(q["explanation"]),
            marks_correct=q["marks_correct"],
            marks_wrong=q["marks_wrong"],
            source_citation=esc(q["source_citation"]),
            status=esc(q["status"]),
            tags=esc_text_array(q["tags"]),
        )
        row_strs.append(row)
    lines.append(",\n".join(row_strs) + ";")
    sql = "\n".join(lines)
    with open(f"scratchpad_insert_q_{c:03d}.sql", "w", encoding="utf-8") as f:
        f.write(sql)

print(f"Wrote {n_chunks} chunk files, {CHUNK} questions each (last chunk may be smaller).")
print(f"Total questions: {len(questions)}")
