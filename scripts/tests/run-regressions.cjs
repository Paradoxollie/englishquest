// Offline checks only: mocks never write scores or send e-mails.
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
for (const script of [
  'scripts/test-game-backend.cjs',
  'scripts/tests/reliable-progress-postgres.cjs',
  'scripts/tests/falling-games-regression.cjs',
  'scripts/tests/round-games-regression.cjs',
  'scripts/tests/game-audio-regression.cjs',
  'scripts/tests/score-plausibility-regression.cjs',
  'scripts/tests/word-run-scores.mjs',
  'scripts/tests/inkbound-mistakes.mjs',
  'scripts/tests/quiz-interaction-regression.cjs',
  'scripts/tests/course-question-invariants.cjs',
  'scripts/tests/lesson-videos.cjs',
  'scripts/tests/advanced-courses-postgres.cjs',
  'scripts/tests/atlas-regression.cjs',
  'scripts/tests/exercise-invariants.cjs',
  'scripts/tests/auth-pagination-regression.cjs',
  'scripts/tests/auth-session-regression.cjs',
  'scripts/tests/contact-followups-postgres.cjs',
  'scripts/tests/rewards-regression.cjs',
  'scripts/tests/collection-shop-postgres.cjs',
  'scripts/tests/character-roster-postgres.cjs',
  'scripts/tests/classes-regression.cjs',
  'scripts/tests/class-visibility-postgres.cjs',
  'scripts/tests/learning-report-postgres.cjs',
  'scripts/tests/live-class-postgres.cjs',
  'scripts/tests/guest-retention-postgres.cjs',
  'scripts/tests/live-ceremony.cjs',
]) {
  const result = spawnSync(process.execPath, [script], { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
