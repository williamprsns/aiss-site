"""Measures what the agents work from, for the figures on the site.

Run it in a Claude session, where the skills and plugins are on disk. It prints JSON:
  plugins: {name: {agents, words}}   every installed plugin with at least one skill
  skills:  {id: extra_words}         William's own and built-in skills: words beyond SKILL.md itself
           (skill_docs holds SKILL.md for his own; built-in ones have no row there, so theirs counts in full)
  bodies:  {id: words}               words in each SKILL.md
Words are those in .md and .txt files. Licence, notice and changelog files don't count, nor does the same file twice.
"""
import glob, hashlib, json, os, re, sys

HOME = os.path.expanduser("~/.claude")
SKIP = re.compile(r"(licen[cs]e|notice|changelog|third.party)", re.I)
seen = set()

def words(path):
    with open(path, errors="ignore") as f:
        text = f.read()
    key = hashlib.md5(text.encode()).hexdigest()
    if key in seen:
        return 0
    seen.add(key)
    return len(text.split())

def folder(d):
    """Words in SKILL.md, and in everything else beside it."""
    body = extra = 0
    for here, _, files in sorted(os.walk(d)):
        for f in sorted(files):
            if not f.lower().endswith((".md", ".txt")) or SKIP.search(f):
                continue
            n = words(os.path.join(here, f))
            if f == "SKILL.md" and here == d:
                body += n
            else:
                extra += n
    return body, extra

out = {"plugins": {}, "skills": {}, "bodies": {}}
for d in sorted(glob.glob(f"{HOME}/skills/synced/*/*/")):
    d = d.rstrip("/")
    if os.path.exists(f"{d}/SKILL.md"):
        name = os.path.basename(d)
        out["bodies"][name], out["skills"][name] = folder(d)
for d in sorted(glob.glob(f"{HOME}/plugins/synced/*/*/")):
    d = d.rstrip("/")
    try:
        name = json.load(open(f"{d}/.claude-plugin/plugin.json"))["name"]
    except (OSError, KeyError, ValueError):
        name = os.path.basename(d)
    # Some plugins ship skills switched off, under inactive-skills. Those aren't working agents.
    skills = [h for h, _, fs in sorted(os.walk(d)) if "SKILL.md" in fs and "inactive" not in os.path.relpath(h, d)]
    if skills:
        # Two plugins can share a name, so add up; one skill packed twice in a plugin is one agent.
        p = out["plugins"].setdefault(name, {"agents": 0, "words": 0})
        p["agents"] += len({os.path.basename(s) for s in skills})
        p["words"] += sum(sum(folder(s)) for s in skills)
if not out["plugins"] or not out["skills"]:
    sys.exit("No skills or plugins on disk here, so nothing was measured.")
print(json.dumps(out, sort_keys=True))
