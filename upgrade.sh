#!/data/data/com.termux/files/usr/bin/bash
set -e
echo "BANKING STUDY OS — UPGRADE"
echo "Checking project..."
test -f index.html
test -f js/app.js
test -f content/daily.json
test -f backups/pre-learning-engine/app.js

python3 - <<'PY'
import json
from pathlib import Path

p = Path("content/daily.json")
data = json.loads(p.read_text())

required = ["daily", "subjects", "practice", "pyq"]
for key in required:
    if not isinstance(data.get(key), list):
        raise SystemExit("Invalid content structure: " + key)

ids = set()
for group in ("daily", "practice"):
    for item in data[group]:
        if not item.get("id") or item["id"] in ids:
            raise SystemExit("Missing or duplicate question ID")
        ids.add(item["id"])
        if len(item.get("options", [])) < 2:
            raise SystemExit("Invalid options: " + item["id"])
        if not isinstance(item.get("answer"), int) or not 0 <= item["answer"] < len(item["options"]):
            raise SystemExit("Invalid answer index: " + item["id"])

print("Content structure validated.")
print("Subjects:", len(data["subjects"]))
print("Daily lessons currently available:", len(data["daily"]))
print("Practice questions currently available:", len(data["practice"]))
print("Note: this validates existing content; it does not invent missing lessons.")
PY

echo "Project checks passed."
echo "Upgrade script is ready for the next implementation step."
