import json, glob, uuid, math
from collections import defaultdict

targets = {
    "International": 172, "National": 126, "Bihar Current Affairs": 108,
    "Awards & Appointments": 71, "Schemes & Indices": 67, "Sports": 63,
    "Science & Tech CA": 34, "Environment CA": 34,
}

by_topic = defaultdict(list)
for fn in sorted(glob.glob("ca_batch_*.json")):
    with open(fn, encoding="utf-8") as f:
        d = json.load(f)
    for q in d["questions"]:
        by_topic[q["topic"]].append(q)

# stable order within topic
for t in by_topic:
    by_topic[t].sort(key=lambda q: q["batch_ref"])

HALF_TESTS = ["BPSC Current Affairs I", "BPSC Current Affairs II", "BPSC Current Affairs III", "BPSC Current Affairs IV", "BPSC Current Affairs V"]
FULL_TESTS = ["BPSC Current Affairs Full I", "BPSC Current Affairs Full II"]
HALF_SIZE = 75
FULL_SIZE = 150

def fair_interleave(topic_lists):
    """Interleave items from multiple (topic, list) pairs so each topic's items
    are spread evenly across the combined sequence (proportional to its size),
    using the classic largest-remainder / Bresenham-style scheduling. Returns
    a single flat list preserving overall order-by-topic-share."""
    total = sum(len(v) for v in topic_lists.values())
    # each topic gets a "position schedule": item k of topic (0-indexed) goes at
    # fractional position (k + 0.5) / len(topic) * total
    scheduled = []
    for topic, items in topic_lists.items():
        n = len(items)
        if n == 0:
            continue
        for k, item in enumerate(items):
            pos = (k + 0.5) / n * total
            scheduled.append((pos, topic, item))
    scheduled.sort(key=lambda x: x[0])
    return [item for pos, topic, item in scheduled]

# Step 1: for each topic, split its pool into half-pool and full-pool
half_pool = defaultdict(list)   # topic -> list of questions destined for half tests
full_pool = defaultdict(list)   # topic -> list of questions destined for full tests
reserve = []                     # leftover questions not used in any test

total_target = sum(targets.values())  # 675
for topic, target_count in targets.items():
    avail = by_topic[topic]
    # only use up to target_count questions per topic (reserve overshoot)
    use = avail[:target_count]
    reserve.extend(avail[target_count:])
    half_share = round(target_count * (5*HALF_SIZE) / total_target)
    full_share = target_count - half_share
    half_pool[topic] = use[:half_share]
    full_pool[topic] = use[half_share:half_share+full_share]

# sanity check
for topic in targets:
    assert len(half_pool[topic]) + len(full_pool[topic]) == targets[topic], topic

print("Half pool sizes:", {t: len(v) for t,v in half_pool.items()}, "sum=", sum(len(v) for v in half_pool.values()))
print("Full pool sizes:", {t: len(v) for t,v in full_pool.items()}, "sum=", sum(len(v) for v in full_pool.values()))
print("Reserve:", len(reserve))

# Step 2: interleave each pool (spreading every topic evenly across the sequence),
# then slice into equal chunks -- guarantees exact per-test totals while keeping
# each test's topic mix close to the overall proportional taxonomy.
half_sequence = fair_interleave(half_pool)   # length 375
full_sequence = fair_interleave(full_pool)   # length 300

half_test_qs = {}
for i, name in enumerate(HALF_TESTS):
    half_test_qs[name] = half_sequence[i*HALF_SIZE:(i+1)*HALF_SIZE]

full_test_qs = {}
for i, name in enumerate(FULL_TESTS):
    full_test_qs[name] = full_sequence[i*FULL_SIZE:(i+1)*FULL_SIZE]

# verify sizes and print topic mix per test
for name in HALF_TESTS:
    mix = defaultdict(int)
    for q in half_test_qs[name]:
        mix[q["topic"]] += 1
    print(name, len(half_test_qs[name]), dict(mix))
for name in FULL_TESTS:
    mix = defaultdict(int)
    for q in full_test_qs[name]:
        mix[q["topic"]] += 1
    print(name, len(full_test_qs[name]), dict(mix))

# Step 3: assign UUIDs, prepare final combined question list + test->questionIds mapping
all_questions_for_insert = []
qid_map = {}  # batch_ref -> uuid

def prep_question(q):
    qid = str(uuid.uuid4())
    qid_map[q["batch_ref"]] = qid
    opts = []
    for o in q["options"]:
        opts.append({"id": str(uuid.uuid4()), "body": o["body"], "isCorrect": o["isCorrect"]})
    return {
        "id": qid,
        "subject": q["subject"],
        "topic": q["topic"],
        "type": q["type"],
        "difficulty": q["difficulty"],
        "body": q["body"],
        "options": opts,
        "question_data": q.get("question_data", {}),
        "explanation": q["explanation"],
        "marks_correct": q["marks_correct"],
        "marks_wrong": q["marks_wrong"],
        "source_citation": q.get("source_citation"),
        "status": "draft",
        "tags": [q["batch_ref"]],
    }

# insert ALL 679 questions (including reserve) so nothing is lost
for topic in targets:
    for q in half_pool[topic] + full_pool[topic]:
        all_questions_for_insert.append(prep_question(q))
for q in reserve:
    all_questions_for_insert.append(prep_question(q))

print("Total questions prepped:", len(all_questions_for_insert))

test_defs = []
for name in HALF_TESTS:
    qids = [qid_map[q["batch_ref"]] for q in half_test_qs[name]]
    test_defs.append({"title": name, "duration_min": 60, "size": HALF_SIZE, "questionIds": qids})
for name in FULL_TESTS:
    qids = [qid_map[q["batch_ref"]] for q in full_test_qs[name]]
    test_defs.append({"title": name, "duration_min": 120, "size": FULL_SIZE, "questionIds": qids})

for t in test_defs:
    assert len(t["questionIds"]) == t["size"], (t["title"], len(t["questionIds"]), t["size"])

# save outputs
with open("scratchpad_all_questions.json", "w", encoding="utf-8") as f:
    json.dump(all_questions_for_insert, f, ensure_ascii=False)
with open("scratchpad_test_defs.json", "w", encoding="utf-8") as f:
    json.dump(test_defs, f, ensure_ascii=False)

print("DONE. Saved scratchpad_all_questions.json and scratchpad_test_defs.json")
