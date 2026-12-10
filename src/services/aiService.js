/*
  MOCK AI SERVICE
  These functions work offline with simple text rules so the front end is fully usable now.
  When the backend is ready, replace each function body with a fetch() call, e.g.
      const res = await fetch('/api/ai/summarize', { method: 'POST', body: JSON.stringify({ text }) });
  and keep the same inputs/outputs so no page needs to change.
*/
const STOP = new Set('the a an and or of to in is are was were be been it this that for on with as by at from which can has have had not but if then than so such into also their there these those'.split(' '));
const sentencesOf = (text) => (text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || []).map(s => s.trim()).filter(s => s.split(' ').length >= 5);
const wordsOf = (s) => (s.toLowerCase().match(/[a-z][a-z-]{3,}/g) || []).filter(w => !STOP.has(w));
const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

export async function summarize(text) {
  const sentences = sentencesOf(text);
  if (!sentences.length) return 'Please provide more text (at least a few full sentences).';
  const frequency = {};
  sentences.forEach(s => wordsOf(s).forEach(w => { frequency[w] = (frequency[w] || 0) + 1; }));
  const scored = sentences.map((s, index) => ({ s, index, score: wordsOf(s).reduce((t, w) => t + frequency[w], 0) / Math.sqrt(wordsOf(s).length || 1) }));
  const top = scored.sort((a, b) => b.score - a.score).slice(0, Math.min(6, Math.max(1, Math.ceil(sentences.length / 3)))).sort((a, b) => a.index - b.index);
  return top.map((t, i) => `${i + 1}. ${t.s}`).join('\n');
}

export async function generateQuiz(text, count = 5) {
  const sentences = sentencesOf(text);
  const pool = [...new Set(sentences.flatMap(wordsOf))];
  if (pool.length < 4) return [];
  const questions = [];
  for (const sentence of sentences) {
    if (questions.length >= count) break;
    const answer = wordsOf(sentence).sort((a, b) => b.length - a.length)[0];
    if (!answer) continue;
    const options = shuffle([answer, ...shuffle(pool.filter(w => w !== answer)).slice(0, 3)]);
    questions.push({ question: sentence.replace(new RegExp(answer, 'i'), '_____'), options, answer: options.indexOf(answer) });
  }
  return questions;
}

const knowledge = [
  [/normali[sz]ation|1nf|2nf|3nf/, 'Normalization organizes data into tables to reduce redundancy. 1NF removes repeating groups, 2NF removes partial dependencies, and 3NF removes transitive dependencies.'],
  [/primary key/, 'A primary key uniquely identifies each row in a table. It must be unique and cannot be NULL.'],
  [/foreign key/, 'A foreign key is a column that references the primary key of another table to link the two tables.'],
  [/sql/, 'SQL is the language used to query relational databases: SELECT reads data, INSERT adds, UPDATE changes and DELETE removes rows.'],
  [/osi|tcp|network/, 'The OSI model has 7 layers: Physical, Data Link, Network, Transport, Session, Presentation and Application. TCP/IP groups them into 4 layers.'],
  [/stack|queue/, 'A stack is Last-In-First-Out (LIFO); a queue is First-In-First-Out (FIFO).'],
  [/react/, 'React is a JavaScript library for building user interfaces from reusable components that re-render when their state changes.'],
  [/derivative|calculus|integral/, 'A derivative measures the rate of change of a function; an integral measures accumulated area under a curve. They are inverse operations.']
];
export async function askQuestion(question) {
  const hit = knowledge.find(([pattern]) => pattern.test(question.toLowerCase()));
  return hit ? hit[1] : 'This is the demo assistant, so it only knows a few topics (databases, networks, data structures, React, calculus). The real AI will be connected with the backend and can answer anything from your notes.';
}

export function buildStudyPlan({ subject, days, hoursPerDay }) {
  const steps = ['Read lecture notes and slides', 'Make short notes and highlight key terms', 'Solve exercises and examples', 'Practice past papers', 'Revise weak topics', 'Attempt a timed mock test'];
  return Array.from({ length: days }, (_, i) => {
    const last = i === days - 1;
    return { day: i + 1, hours: hoursPerDay, tasks: last ? [`Final revision of ${subject}`, 'Quick formula / concept review', 'Rest well before the exam'] : [steps[i % steps.length], `${subject}: topic ${i + 1}`, i % 2 ? 'Quiz yourself for 20 minutes' : 'Review yesterday\'s notes'] };
  });
}

export function makeFlashcards(text, count = 8) {
  const cards = [];
  text.split('\n').forEach(line => { const m = line.match(/^(.{2,60}?)\s*[:\-–]\s+(.{5,})$/); if (m) cards.push({ front: m[1].trim(), back: m[2].trim() }); });
  sentencesOf(text).forEach(s => { const m = s.match(/^(.{3,60}?)\s+(?:is|are|means|refers to)\s+(.+)$/i); if (m) cards.push({ front: `What ${/ are /i.test(s) ? 'are' : 'is'} ${m[1].toLowerCase()}?`, back: m[2].replace(/[.!?]$/, '') + '.' }); });
  return cards.slice(0, count);
}
