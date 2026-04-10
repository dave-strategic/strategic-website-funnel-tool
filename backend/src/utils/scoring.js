// Weighted scoring per category
const WEIGHTS = {
  performance: 25,
  seo: 15,
  tracking: 15,
  forms: 20,
  assets: 10,
  legal: 5,
  mobile: 10,
};

// Tests per category (for normalisation)
const CATEGORY_TESTS = {
  performance: 5,
  seo: 3,
  tracking: 3,
  forms: 4,
  assets: 1,
  legal: 2,
  mobile: 2,
};

function calculateScore(tests) {
  const byCategory = {};

  for (const test of tests) {
    if (!byCategory[test.category]) byCategory[test.category] = { pass: 0, warning: 0, error: 0, total: 0 };
    byCategory[test.category].total++;
    if (test.status === 'pass') byCategory[test.category].pass++;
    else if (test.status === 'warning') byCategory[test.category].warning++;
    else byCategory[test.category].error++;
  }

  let totalScore = 0;

  for (const [cat, weight] of Object.entries(WEIGHTS)) {
    const data = byCategory[cat] || { pass: 0, warning: 0, error: 0, total: 1 };
    const maxTests = data.total || 1;
    const catScore = ((data.pass * 1.0 + data.warning * 0.5) / maxTests) * weight;
    totalScore += catScore;
  }

  const score = Math.round(totalScore);
  const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';

  return { score, grade, byCategory };
}

module.exports = { calculateScore };
