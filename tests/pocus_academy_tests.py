#!/usr/bin/env python3
"""
Automated validation suite for KnockoutNotes Critical Care Ultrasound (POCUS) Academy.
Verifies:
  1. JS syntax across all POCUS Academy & modified Study Mode scripts
  2. Module/chapter inventory (10 modules, 80 chapters, unique IDs, no empty sections)
  3. Local CC-licensed media paths exist on disk
  4. Exhaustive 54-state Beaubien-Souligny (2020) VExUS grading validation
  5. Ultrasound calculators (PPF, DTF, LVOT VTI/SV/CO, IVC CI/DI) & invalid input handling
  6. Navigation placement: cc_pocus is FIRST subsection under Critical Care after 'all'
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(cmd):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)


def check_syntax():
    files = [
        "pocus-academy-media.js",
        "pocus-academy-data-1.js",
        "pocus-academy-data-2.js",
        "pocus-academy-data-3.js",
        "pocus-academy.js",
        "study-ron-design.js",
        "sw.js",
    ]
    for fn in files:
        r = run(["node", "--check", fn])
        assert r.returncode == 0, f"Syntax error in {fn}: {r.stderr}"
    print(f"[PASS] JS syntax OK for {len(files)} files")


def check_academy_runtime():
    node_script = r"""
const fs = require('fs');
const vm = require('vm');
const ctx = { window: {}, console, Math, Set, Map, JSON, Number, String, Array, Object, CustomEvent: function(n,o){this.type=n;this.detail=o&&o.detail;} };
ctx.globalThis = ctx.window;
ctx.window.dispatchEvent = () => {};
ctx.window.addEventListener = () => {};
ctx.localStorage = { getItem: () => null, setItem: () => {} };
vm.createContext(ctx);
for (const fn of ['study-data.js', 'pocus-academy-media.js', 'pocus-academy-data-1.js', 'pocus-academy-data-2.js', 'pocus-academy-data-3.js', 'pocus-academy.js']) {
  vm.runInContext(fs.readFileSync(fn, 'utf8'), ctx, { filename: fn });
}
const A = ctx.window.KN_POCUS_ACADEMY;
const M = ctx.window.KN_POCUS_MEDIA;
const S = ctx.window.KN_STUDY;

// Collect all 54 VExUS combos
const states = ['normal', 'mild', 'severe'];
const vexusCombos = [];
for (const ivcGe2 of [false, true]) {
  for (const hv of states) {
    for (const pv of states) {
      for (const irv of states) {
        const res = A.computeVExUS({ ivcGe2, hv, pv, irv });
        vexusCombos.push({ ivcGe2, hv, pv, irv, grade: res.grade, severeCount: res.severeCount, hasIsolatedWarn: !!res.isolatedWarning });
      }
    }
  }
}

// Verify idempotency of registerIntoStudyData
const countBefore = S.topics.length;
A.registerIntoStudyData();
const countAfter = S.topics.length;

// Verify chapter completeness
const badChapters = [];
for (const ch of A.CHAPTERS) {
  if (!ch.sections || ch.sections.length < 10) badChapters.push(`${ch.id}:sections=${ch.sections?.length}`);
  for (const sec of ch.sections || []) {
    const empty = sec.b == null || (typeof sec.b === 'string' && sec.b.trim().length < 5) || (Array.isArray(sec.b) && sec.b.length === 0);
    if (empty) badChapters.push(`${ch.id}:empty:${sec.h}`);
  }
  const mcqSec = (ch.sections || []).find(s => Array.isArray(s.pocusMcqs));
  const mcqCount = mcqSec ? mcqSec.pocusMcqs.length : 0;
  if (mcqCount < 5) badChapters.push(`${ch.id}:mcqs=${mcqCount}`);
  if (!ch.references || ch.references.length === 0) badChapters.push(`${ch.id}:no-refs`);
  if (!ch.quickReview || !ch.quickReview.keyConcepts || ch.quickReview.keyConcepts.length === 0) badChapters.push(`${ch.id}:no-qr`);
}

// Verify unique IDs across ENTIRE study dataset
const allIds = [...S.topics.map(t => t.id), ...S.drugs.map(d => d.id)];
const dupes = allIds.filter((id, i) => allIds.indexOf(id) !== i);

// Media local paths
const reg = M.IMAGE_SOURCE_REGISTRY || M.LOCAL_MEDIA;
const localMedia = Object.entries(reg).map(([k, v]) => ({ key: k, src: v.src }));

// Calculator tests
const calcs = {
  ppf_norm: A.calcPPF(25, 20),
  ppf_mild: A.calcPPF(25, 15),
  ppf_sev: A.calcPPF(28, 12),
  ppf_rev: A.calcPPF(20, -5),
  ppf_bad: A.calcPPF(0, 5),
  dtf_good: A.calcDTF(3.0, 2.0),
  dtf_low: A.calcDTF(2.2, 2.0),
  dtf_bad: A.calcDTF(1.5, 2.0),
  lvot_std: A.calcLVOT(2.0, 15, 100),
  lvot_bad: A.calcLVOT(0.2, 15, 80),
  ivc_spont_high: A.calcIVC(2.4, 2.0, 'spont'),
  ivc_spont_low: A.calcIVC(1.5, 0.5, 'spont'),
  ivc_cmv_pos: A.calcIVC(2.4, 1.8, 'cmv'),
  ivc_cmv_neg: A.calcIVC(2.2, 2.0, 'cmv'),
};

// Landing HTML smoke test
const landingHtml = A.renderLandingHTML();
const vexusHtml = A.renderVExUSTrainerHTML();

console.log(JSON.stringify({
  modules: A.MODULES.length,
  chapters: A.CHAPTERS.length,
  studyTopicsTotal: S.topics.length,
  studyDrugsTotal: S.drugs.length,
  idempotent: countBefore === countAfter,
  dupes,
  badChapters,
  vexusCombos,
  localMedia,
  calcs,
  landingLen: landingHtml.length,
  vexusLen: vexusHtml.length,
  quizCount: A.IMAGE_QUIZ.length,
  caseCount: A.CASES.length,
  firstModId: A.MODULES[0].id,
  vexusModChapters: A.MODULES.find(m => m.id === 'm05').chapterIds.length
}));
"""
    r = run(["node", "-e", node_script])
    assert r.returncode == 0, f"Runtime eval failed: {r.stderr}"
    d = json.loads(r.stdout)

    assert d["modules"] == 10, f"Expected 10 modules, got {d['modules']}"
    assert d["chapters"] == 80, f"Expected 80 chapters, got {d['chapters']}"
    assert d["vexusModChapters"] == 8, f"Expected 8 VExUS chapters, got {d['vexusModChapters']}"
    assert d["idempotent"], "registerIntoStudyData was NOT idempotent!"
    assert not d["dupes"], f"Duplicate IDs found: {d['dupes']}"
    assert not d["badChapters"], f"Incomplete chapters: {d['badChapters'][:10]}"
    assert d["landingLen"] > 2000 and d["vexusLen"] > 1000, "HTML renderers returned unexpectedly short output"
    print(f"[PASS] Inventory: {d['modules']} modules, {d['chapters']} chapters (total KN_STUDY topics={d['studyTopicsTotal']}, drugs={d['studyDrugsTotal']}), 0 dupes, 0 empty sections")

    # Verify all local media exist on disk
    missing = [m for m in d["localMedia"] if not os.path.exists(os.path.join(ROOT, m["src"]))]
    assert not missing, f"Missing local media files: {missing}"
    print(f"[PASS] Verified all {len(d['localMedia'])} local CC-licensed media files exist on disk")

    # Exhaustive 54-state Beaubien-Souligny (2020) VExUS verification
    assert len(d["vexusCombos"]) == 54
    for c in d["vexusCombos"]:
        sev = sum(1 for x in (c["hv"], c["pv"], c["irv"]) if x == "severe")
        mild = sum(1 for x in (c["hv"], c["pv"], c["irv"]) if x == "mild")
        if not c["ivcGe2"]:
            exp = 0
            assert c["hasIsolatedWarn"] == ((sev + mild) > 0), f"Isolated warning mismatch: {c}"
        elif sev == 0:
            exp = 1
        elif sev == 1:
            exp = 2
        else:
            exp = 3
        assert c["grade"] == exp, f"VExUS mismatch for {c}: got {c['grade']}, expected {exp}"
    print("[PASS] Exhaustive 54/54 VExUS-C (Beaubien-Souligny 2020) combinations validated")

    # Calculator assertions
    c = d["calcs"]
    assert abs(c["ppf_norm"]["ppf"] - 20.0) < 0.1 and c["ppf_norm"]["grade"] == "normal"
    assert abs(c["ppf_mild"]["ppf"] - 40.0) < 0.1 and c["ppf_mild"]["grade"] == "mild"
    assert abs(c["ppf_sev"]["ppf"] - 57.1) < 0.1 and c["ppf_sev"]["grade"] == "severe"
    assert abs(c["ppf_rev"]["ppf"] - 125.0) < 0.1 and c["ppf_rev"]["grade"] == "severe"
    assert "error" in c["ppf_bad"]
    assert abs(c["dtf_good"]["dtf"] - 50.0) < 0.1
    assert abs(c["dtf_low"]["dtf"] - 10.0) < 0.1
    assert "error" in c["dtf_bad"]
    assert abs(c["lvot_std"]["sv"] - 47.1) < 0.2 and abs(c["lvot_std"]["co"] - 4.71) < 0.05
    assert "error" in c["lvot_bad"]
    assert abs(c["ivc_spont_high"]["primaryVal"] - 16.7) < 0.1 and "15 mmHg" in c["ivc_spont_high"]["rapEstimate"]
    assert abs(c["ivc_spont_low"]["primaryVal"] - 66.7) < 0.1 and "3 mmHg" in c["ivc_spont_low"]["rapEstimate"]
    assert abs(c["ivc_cmv_pos"]["primaryVal"] - 33.3) < 0.1 and abs(c["ivc_cmv_pos"]["secondaryVal"] - 28.6) < 0.1
    assert abs(c["ivc_cmv_neg"]["primaryVal"] - 10.0) < 0.1
    print("[PASS] All calculators (PPF, DTF, LVOT SV/CO, IVC CI/DI/Feissel) and error guards validated")


def check_critical_care_ordering():
    with open(os.path.join(ROOT, "study-ron-design.js"), "r", encoding="utf-8") as f:
        src = f.read()
    m = re.search(r"critical:\s*\{[\s\S]*?cats:\s*\[([\s\S]*?)\n\s*\]\s*\n\s*\},", src)
    assert m, "Could not locate DOMAIN_DEFS.critical.cats"
    ids = re.findall(r'\{\s*id:\s*"([^"]+)"', m.group(1))
    assert ids[0] == "all", f"Expected 'all' first, got {ids[0]}"
    assert ids[1] == "cc_pocus", f"Expected 'cc_pocus' FIRST subsection after 'all', got {ids[1]}"
    expected_existing = [
        "cc_principles", "cc_airway", "cc_respiratory", "cc_hemodynamics", "cc_sepsis",
        "cc_neuro", "cc_cardio", "cc_renal", "cc_gi", "cc_trauma", "cc_tox", "cc_heme",
        "cc_obs", "cc_peds", "cc_pharm", "cc_advances", "pain"
    ]
    for ex in expected_existing:
        assert ex in ids, f"Existing Critical Care subsection missing: {ex}"
    assert ids.index("cc_pocus") < ids.index("cc_principles"), "cc_pocus must appear before cc_principles!"
    print(f"[PASS] Critical Care ordering verified: all → cc_pocus → {len(expected_existing)} existing subsections intact")


if __name__ == "__main__":
    check_syntax()
    check_academy_runtime()
    check_critical_care_ordering()
    print("\nALL POCUS ACADEMY CHECKS PASSED.")
