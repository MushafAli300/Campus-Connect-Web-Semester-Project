import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PageHeader, Tabs } from '../components/ui';
import { askQuestion, buildStudyPlan, generateQuiz, makeFlashcards, summarize } from '../services/aiService';
import { downloadText, readTextFile } from '../utils';

const tools = [['chat', 'Ask Questions'], ['summary', 'Summarize'], ['quiz', 'Quiz'], ['plan', 'Study Plan'], ['flashcards', 'Flashcards']];

// Lets the student paste text or upload a .txt / .md file as the source for the AI tools.
function TextSource({ text, setText }) {
  const { showToast } = useApp();
  const handleFile = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (/\.(pdf|docx?)$/i.test(file.name)) return showToast('PDF/Word text extraction will be added with the AI backend. For now upload a .txt file or paste the text.', 'error');
    setText(await readTextFile(file));
    showToast(`Loaded ${file.name}`);
  };
  return (
    <>
      <textarea rows="8" value={text} onChange={e => setText(e.target.value)} placeholder="Paste your notes here, or upload a .txt file below..." />
      <input type="file" accept=".txt,.md,.pdf,.doc,.docx" onChange={handleFile} />
    </>
  );
}

function Chat() {
  const [messages, setMessages] = useState([{ from: 'ai', text: 'Hi! Ask me about databases, networks, data structures, React or calculus.' }]);
  const [input, setInput] = useState('');
  const send = async (event) => {
    event.preventDefault();
    if (!input.trim()) return;
    const question = input.trim();
    setInput('');
    setMessages(prev => [...prev, { from: 'me', text: question }]);
    const answer = await askQuestion(question);
    setMessages(prev => [...prev, { from: 'ai', text: answer }]);
  };
  return (
    <div className="card">
      <div className="chat-box">{messages.map((m, i) => <div key={i} className={`chat-message ${m.from}`}>{m.text}</div>)}</div>
      <form className="chat-form" onSubmit={send}><input value={input} onChange={e => setInput(e.target.value)} placeholder="Explain 2NF in simple words..." /><button className="primary-btn" type="submit">Send</button></form>
    </div>
  );
}

function Summarizer() {
  const { showToast } = useApp();
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  return (
    <div className="card ai-panel">
      <TextSource text={text} setText={setText} />
      <button className="primary-btn" onClick={async () => setResult(await summarize(text))}>Summarize</button>
      {result && (<><pre className="ai-result">{result}</pre><button className="outline-btn small-btn" onClick={() => { downloadText('summary.txt', result); showToast('Summary downloaded.'); }}><i className="fa-solid fa-download" /> Download summary</button></>)}
    </div>
  );
}

function QuizTool() {
  const { showToast } = useApp();
  const [text, setText] = useState('');
  const [count, setCount] = useState(5);
  const [quiz, setQuiz] = useState([]);
  const [picked, setPicked] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const create = async () => {
    const questions = await generateQuiz(text, Number(count));
    if (!questions.length) return showToast('Please provide more text to generate questions.', 'error');
    setQuiz(questions); setPicked({}); setSubmitted(false);
  };
  const score = quiz.filter((q, i) => picked[i] === q.answer).length;

  const downloadQuiz = (asJson) => {
    if (asJson) return downloadText('quiz.json', JSON.stringify({ app: 'CampusConnect', questions: quiz }, null, 2), 'application/json');
    const lines = quiz.map((q, i) => `Q${i + 1}. ${q.question}\n${q.options.map((o, j) => `   ${'ABCD'[j]}) ${o}`).join('\n')}`);
    const answers = quiz.map((q, i) => `Q${i + 1}: ${'ABCD'[q.answer]}`).join('  ');
    downloadText('quiz.txt', `${lines.join('\n\n')}\n\nAnswers: ${answers}\n`);
  };
  const uploadQuiz = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await readTextFile(file));
      if (!Array.isArray(data.questions) || !data.questions.every(q => q.question && Array.isArray(q.options) && Number.isInteger(q.answer))) throw new Error();
      setQuiz(data.questions); setPicked({}); setSubmitted(false);
      showToast(`Loaded quiz with ${data.questions.length} questions.`);
    } catch { showToast('Invalid quiz file. Upload a quiz.json downloaded from CampusConnect.', 'error'); }
  };

  return (
    <div className="card ai-panel">
      <TextSource text={text} setText={setText} />
      <div className="toolbar inline-toolbar">
        <label className="my-listings-toggle">Questions <input type="number" min="1" max="20" value={count} onChange={e => setCount(e.target.value)} style={{ width: 70 }} /></label>
        <button className="primary-btn" onClick={create}>Generate Quiz</button>
        <label className="outline-btn small-btn center-btn file-label"><i className="fa-solid fa-upload" /> Upload quiz (.json)<input type="file" accept=".json" hidden onChange={uploadQuiz} /></label>
      </div>
      {quiz.length > 0 && (<>
        {quiz.map((q, i) => (
          <div key={i} className="quiz-question">
            <p><b>Q{i + 1}.</b> {q.question}</p>
            {q.options.map((o, j) => (
              <label key={j} className={`quiz-option ${submitted ? (j === q.answer ? 'correct' : picked[i] === j ? 'wrong' : '') : ''}`}>
                <input type="radio" name={`q${i}`} disabled={submitted} checked={picked[i] === j} onChange={() => setPicked({ ...picked, [i]: j })} /> {o}
              </label>
            ))}
          </div>
        ))}
        <div className="toolbar inline-toolbar">
          {!submitted ? <button className="primary-btn" onClick={() => setSubmitted(true)}>Submit Quiz</button> : <b className="quiz-score">Score: {score} / {quiz.length}</b>}
          <button className="outline-btn small-btn" onClick={() => downloadQuiz(false)}><i className="fa-solid fa-download" /> Download (.txt)</button>
          <button className="outline-btn small-btn" onClick={() => downloadQuiz(true)}><i className="fa-solid fa-download" /> Download (.json)</button>
        </div>
      </>)}
    </div>
  );
}

function StudyPlan() {
  const [form, setForm] = useState({ subject: '', days: 7, hoursPerDay: 3 });
  const [plan, setPlan] = useState([]);
  const set = (name, value) => setForm(prev => ({ ...prev, [name]: value }));
  const text = plan.map(d => `Day ${d.day} (${d.hours}h): ${d.tasks.join(' | ')}`).join('\n');
  return (
    <div className="card ai-panel">
      <div className="toolbar inline-toolbar">
        <input placeholder="Subject (e.g. Database Systems)" value={form.subject} onChange={e => set('subject', e.target.value)} />
        <label className="my-listings-toggle">Days <input type="number" min="1" max="30" value={form.days} onChange={e => set('days', e.target.value)} style={{ width: 70 }} /></label>
        <label className="my-listings-toggle">Hours/day <input type="number" min="1" max="12" value={form.hoursPerDay} onChange={e => set('hoursPerDay', e.target.value)} style={{ width: 70 }} /></label>
        <button className="primary-btn" onClick={() => form.subject.trim() && setPlan(buildStudyPlan({ subject: form.subject.trim(), days: Math.min(30, Math.max(1, Number(form.days))), hoursPerDay: form.hoursPerDay }))}>Create Plan</button>
      </div>
      {plan.map(d => <div key={d.day} className="answer"><b>Day {d.day}</b> <span className="item-meta">({d.hours} hours)</span><ul>{d.tasks.map(t => <li key={t}>{t}</li>)}</ul></div>)}
      {plan.length > 0 && <button className="outline-btn small-btn" onClick={() => downloadText('study-plan.txt', text)}><i className="fa-solid fa-download" /> Download plan</button>}
    </div>
  );
}

function Flashcards() {
  const { showToast } = useApp();
  const [text, setText] = useState('');
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState({});
  const create = () => {
    const made = makeFlashcards(text);
    if (!made.length) return showToast('No cards found. Use lines like "Term: definition" or sentences like "X is Y".', 'error');
    setCards(made); setFlipped({});
  };
  return (
    <div className="card ai-panel">
      <TextSource text={text} setText={setText} />
      <button className="primary-btn" onClick={create}>Create Flashcards</button>
      <div className="grid-cards">
        {cards.map((c, i) => <button key={i} className="flashcard" onClick={() => setFlipped({ ...flipped, [i]: !flipped[i] })}>{flipped[i] ? c.back : c.front}<small>{flipped[i] ? 'Answer' : 'Click to flip'}</small></button>)}
      </div>
      {cards.length > 0 && <button className="outline-btn small-btn" onClick={() => downloadText('flashcards.txt', cards.map(c => `Q: ${c.front}\nA: ${c.back}`).join('\n\n'))}><i className="fa-solid fa-download" /> Download flashcards</button>}
    </div>
  );
}

export default function AiAssistant() {
  const [params, setParams] = useSearchParams();
  const tool = params.get('tool') || 'chat';
  return (
    <div className="page">
      <PageHeader title="AI Study Assistant" subtitle="Demo mode: works offline with simple rules. The real AI will be connected with the backend." />
      <Tabs tabs={tools} active={tool} onChange={(t) => setParams({ tool: t })} />
      {tool === 'chat' && <Chat />}
      {tool === 'summary' && <Summarizer />}
      {tool === 'quiz' && <QuizTool />}
      {tool === 'plan' && <StudyPlan />}
      {tool === 'flashcards' && <Flashcards />}
    </div>
  );
}
