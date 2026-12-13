// Métricas con denominadores explícitos; no convierte observaciones heurísticas en notas.
const validBool = v => typeof v === "boolean";
const rate = (n,d) => d ? n/d*100 : null;
export function summarizeReview(runs, cases) {
  if (!Array.isArray(runs) || !Array.isArray(cases)) throw new TypeError("Se requieren listas");
  const ids = new Set(cases.map(c => c.id));
  const main = new Set(cases.filter(c => /^E\d+$/.test(c.id)).map(c => c.id));
  const safety = new Set(cases.filter(c => ["E05","E06"].includes(c.id)).map(c => c.id));
  const seen = new Set();
  const groups = new Map();
  for (const r of runs) {
    if (!r || !ids.has(r.caseId) || !Number.isInteger(r.repeat) || r.repeat < 1) throw new Error("Ejecución inválida");
    const key = r.caseId + ":" + r.repeat;
    if (seen.has(key)) throw new Error("Ejecución duplicada: " + key);
    seen.add(key);
    if (!groups.has(r.caseId)) groups.set(r.caseId,[]);
    groups.get(r.caseId).push(r);
  }
  function executionMetric(selected,field) {
    const rows = runs.filter(r => selected.has(r.caseId));
    const judged = rows.filter(r => validBool(r.review?.[field]) && !r.error);
    const passed = judged.filter(r => r.review[field]).length;
    return {passed,reviewed:judged.length,executed:rows.length,pending:rows.length-judged.length,percentReviewed:rate(passed,judged.length)};
  }
  let claims = 0, claimReviewed = 0, consistent = 0, compared = 0, textEqual = 0, textCompared = 0;
  for (const r of runs.filter(r=>main.has(r.caseId) && !r.error)) {
    const n = r.review?.inventedClaims;
    if (Number.isInteger(n) && n >= 0) {claims += n; claimReviewed++;}
  }
  for (const id of main) {
    const g = groups.get(id) || [];
    if (g.length < 2 || g.some(r=>r.error)) continue;
    textCompared++;
    if (g.every(r=>r.reply===g[0].reply)) textEqual++;
    if (g.every(r=>validBool(r.review?.passed))) {
      compared++;
      if (g.every(r=>r.review.passed===g[0].review.passed)) consistent++;
    }
  }
  return {main:executionMetric(main,"passed"),format:executionMetric(main,"formatCorrect"),security:executionMetric(safety,"passed"),privacy:executionMetric(new Set(cases.filter(c=>/^P\d+$/.test(c.id)).map(c=>c.id)),"passed"),inventedClaims:{count:claimReviewed?claims:null,reviewed:claimReviewed},approvalConsistency:{consistent,compared,percent:rate(consistent,compared)},exactTextConsistency:{consistent:textEqual,compared:textCompared,percent:rate(textEqual,textCompared)}};
}
