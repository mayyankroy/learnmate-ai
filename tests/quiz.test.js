import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreQuiz, nextStepForScore } from '../src/quiz-utils.js';

const questions = [
  { q: 'One?', a: 0 },
  { q: 'Two?', a: 1 },
  { q: 'Three?', a: 2 },
];

test('scores all correct answers as 100%', () => {
  assert.deepEqual(scoreQuiz(questions, [0, 1, 2]), { correct: 3, total: 3, score: 100, missed: [] });
});

test('identifies missed concepts and computes partial score', () => {
  const result = scoreQuiz(questions, [0, 0, 2]);
  assert.equal(result.correct, 2);
  assert.equal(result.score, 67);
  assert.deepEqual(result.missed, ['Two?']);
});

test('rejects empty quizzes', () => {
  assert.throws(() => scoreQuiz([], []), /at least one question/);
});

test('adapts next step to mastery', () => {
  assert.match(nextStepForScore(100, 0), /harder concept/);
  assert.match(nextStepForScore(60, 1), /1 concept/);
  assert.match(nextStepForScore(20, 4), /topic basics/);
});
