import { test } from 'node:test';
import assert from 'node:assert/strict';
import { realCodeQualityEngine } from './services/RealCodeQualityEngine.js';

test('categorizeRule correctly maps rules', () => {
  assert.equal(realCodeQualityEngine.categorizeRule('security/detect-object-injection'), 'security');
  assert.equal(realCodeQualityEngine.categorizeRule('jsx-a11y/alt-text'), 'accessibility');
  assert.equal(realCodeQualityEngine.categorizeRule('import/no-unresolved'), 'performance');
  assert.equal(realCodeQualityEngine.categorizeRule('@typescript-eslint/no-unused-vars'), 'typescript');
});

test('synthesizeResults applies weighted scoring', () => {
  const eslint = {
    totalFiles: 1,
    totalErrors: 2,
    totalWarnings: 1,
    fixableIssues: 0,
    categories: {
      security: { errors: 1, warnings: 0 },
      accessibility: { errors: 0, warnings: 1 },
      performance: { errors: 1, warnings: 0 },
      typescript: { errors: 0, warnings: 0 }
    }
  };
  const empty = realCodeQualityEngine.getEmptyJSCPDResults();
  const score = realCodeQualityEngine.synthesizeResults(
    eslint,
    empty,
    realCodeQualityEngine.getEmptyMadgeResults(),
    realCodeQualityEngine.getEmptyTypeScriptResults(),
    realCodeQualityEngine.getEmptyFileResults()
  );
  assert.equal(score.overallScore, 90);
});
