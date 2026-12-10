import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, confirmAction } from '../components/ui';
import FormModal from '../components/FormModal';
import Modal from '../components/Modal';
import { timeAgo } from '../utils';

export default function Forum() {
  const { db, user, add, patch, remove, notify, report, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [showAsk, setShowAsk] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [answerText, setAnswerText] = useState('');

  const questions = db.questions
    .filter(q => !user.blocked.includes(q.authorId))
    .filter(q => (q.title + q.details + q.course + q.tags.join(' ')).toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sort === 'votes' ? b.votedBy.length - a.votedBy.length : sort === 'unanswered' ? a.answers.length - b.answers.length : b.createdAt.localeCompare(a.createdAt));
  const open = db.questions.find(q => q.id === openId);

  const ask = (v) => {
    add('questions', { title: v.title.trim(), details: v.details.trim(), course: v.course.trim(), tags: v.tags.split(',').map(t => t.trim()).filter(Boolean), authorId: user.id, authorName: user.name, votedBy: [], answers: [] });
    showToast('Question posted.');
  };
  const vote = (q) => patch('questions', q.id, { votedBy: q.votedBy.includes(user.id) ? q.votedBy.filter(i => i !== user.id) : [...q.votedBy, user.id] });
  const voteAnswer = (q, a) => patch('questions', q.id, { answers: q.answers.map(x => x.id === a.id ? { ...x, votedBy: x.votedBy.includes(user.id) ? x.votedBy.filter(i => i !== user.id) : [...x.votedBy, user.id] } : x) });
  const markHelpful = (q, a) => patch('questions', q.id, { answers: q.answers.map(x => ({ ...x, helpful: x.id === a.id ? !x.helpful : false })) });

  const postAnswer = (event) => {
    event.preventDefault();
    if (!answerText.trim()) return;
    const answer = { id: Math.random().toString(36).slice(2), userId: user.id, userName: user.name, text: answerText.trim(), votedBy: [], helpful: false, createdAt: new Date().toISOString() };
    patch('questions', open.id, { answers: [...open.answers, answer] });
    if (open.authorId !== user.id) notify(open.authorId, 'New answer on your question', `${user.name} answered "${open.title}"`, '/forum');
    setAnswerText('');
    showToast('Answer posted.');
  };

  return (
    <div className="page">
      <PageHeader title="Discussion Forum" subtitle="Students helping students. Ask, answer and upvote.">
        <button className="primary-btn" onClick={() => setShowAsk(true)}><i className="fa-solid fa-circle-question" /> Ask a Question</button>
      </PageHeader>
      <div className="card toolbar">
        <input type="text" placeholder="Search questions, courses, tags..." value={search} onChange={e => setSearch(e.target.value)} />
        <select value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest</option><option value="votes">Most upvoted</option><option value="unanswered">Unanswered first</option></select>
      </div>
      <div className="card-list">
        {questions.length === 0 && <Empty text="No questions found." />}
        {questions.map(q => (
          <article key={q.id} className="card question-card">
            <button className={`vote-btn ${q.votedBy.includes(user.id) ? 'on' : ''}`} onClick={() => vote(q)} aria-label="Upvote"><i className="fa-solid fa-caret-up" /><b>{q.votedBy.length}</b></button>
            <div className="item-details">
              <h4 className="resource-title question-link" onClick={() => setOpenId(q.id)}>{q.title}</h4>
              <p className="resource-description">{q.details}</p>
              <p className="item-meta"><span className="tag color-blue">{q.course}</span> {q.tags.map(t => <span key={t} className="tag color-purple">#{t}</span>)} Asked by {q.authorName} • {timeAgo(q.createdAt)}</p>
            </div>
            <button className="outline-btn small-btn" onClick={() => setOpenId(q.id)}><i className="fa-regular fa-comment" /> {q.answers.length} answers</button>
          </article>
        ))}
      </div>

      {showAsk && <FormModal title="Ask a Question" submitLabel="Post Question" onSubmit={ask} onClose={() => setShowAsk(false)}
        fields={[{ name: 'title', label: 'Question', required: true }, { name: 'details', label: 'Details', type: 'textarea', required: true }, { name: 'course', label: 'Course', required: true }, { name: 'tags', label: 'Tags (comma separated)', placeholder: 'sql, normalization' }]} />}

      {open && (
        <Modal title={open.title} onClose={() => setOpenId(null)} wide>
          <p className="resource-description">{open.details}</p>
          <p className="item-meta">Asked by {open.authorName} • {timeAgo(open.createdAt)}</p>
          <div className="icon-row inline">
            <button onClick={() => report('forum', open.id, open.title)}><i className="fa-solid fa-flag" /> Report</button>
            {open.authorId === user.id && <button onClick={() => { if (confirmAction('Delete this question?')) { remove('questions', open.id); setOpenId(null); } }}><i className="fa-solid fa-trash" /> Delete</button>}
          </div>
          <h4 className="answers-heading">{open.answers.length} Answers</h4>
          {open.answers.map(a => (
            <div key={a.id} className={`answer ${a.helpful ? 'helpful' : ''}`}>
              <p>{a.text}</p>
              <p className="item-meta">{a.userName} • {timeAgo(a.createdAt)} {a.helpful && <span className="tag tag-green">Helpful answer</span>}</p>
              <div className="icon-row inline">
                <button className={a.votedBy.includes(user.id) ? 'on' : ''} onClick={() => voteAnswer(open, a)}><i className="fa-solid fa-thumbs-up" /> {a.votedBy.length}</button>
                {open.authorId === user.id && <button onClick={() => markHelpful(open, a)}><i className="fa-solid fa-circle-check" /> {a.helpful ? 'Unmark helpful' : 'Mark helpful'}</button>}
              </div>
            </div>
          ))}
          <form className="modal-form" onSubmit={postAnswer}>
            <label>Your answer<textarea rows="3" value={answerText} onChange={e => setAnswerText(e.target.value)} placeholder="Write a helpful answer..." /></label>
            <div className="modal-actions"><button className="primary-btn" type="submit">Post Answer</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
