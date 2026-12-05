/** Score a quiz from selected option indices. Returns a normalized result. */
export function scoreQuiz(questions, answers) {
  if (!Array.isArray(questions) || questions.length === 0) throw new Error('Quiz must contain at least one question.');
  const correct = questions.reduce((total, question, index) => total + (answers[index] === question.a ? 1 : 0), 0);
  const missed = questions.filter((question, index) => answers[index] !== question.a);
  return {
    correct,
    total: questions.length,
    score: Math.round((correct / questions.length) * 100),
    missed: missed.map(question => question.q),
  };
}

export function nextStepForScore(score, missedCount) {
  if (score === 100) return 'Try a harder concept or explain this topic in your own words.';
  if (missedCount <= 2) return `Review ${missedCount} concept${missedCount === 1 ? '' : 's'} you missed, then retake this quiz.`;
  return 'Revisit the topic basics, study each explanation, and retake this quiz before moving forward.';
}
