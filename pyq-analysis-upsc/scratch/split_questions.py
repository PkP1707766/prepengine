import re, sys, os, json

def split_questions(path, expected_max):
    text = open(path, encoding="utf-8", errors="replace").read()
    # candidate matches: number at start of a "word boundary" followed by '.' and whitespace then a letter/quote/digit
    pattern = re.compile(r'(?:(?<=\n)|(?<=\s{2}))(\d{1,3})\.\s+(?=[A-Z"‘“A-Za-z(])')
    candidates = [(m.start(), int(m.group(1))) for m in pattern.finditer(text)]
    accepted = []
    last = 0
    for pos, num in candidates:
        if num == last + 1:
            accepted.append((pos, num))
            last = num
        elif num > last and num <= last + 6 and num <= expected_max:
            # allow small forward jump (2-col interleave skip), but prefer sequential
            accepted.append((pos, num))
            last = num
    # Now slice text between consecutive accepted positions
    questions = {}
    for i, (pos, num) in enumerate(accepted):
        end = accepted[i+1][0] if i+1 < len(accepted) else len(text)
        questions[num] = text[pos:end].strip()
    return questions, [n for _, n in accepted]

if __name__ == "__main__":
    path = sys.argv[1]
    expected_max = int(sys.argv[2])
    questions, seq = split_questions(path, expected_max)
    found = sorted(questions.keys())
    missing = [n for n in range(1, expected_max+1) if n not in questions]
    print("file:", path)
    print("accepted seq len:", len(seq))
    print("unique questions found:", len(found))
    print("missing question numbers:", missing)
    print("max found:", max(found) if found else None)
    dupes = [n for n in found if seq.count(n) > 1]
