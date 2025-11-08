import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';

const CourseViewer = () => {
  const { courseId } = useParams();
  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState(null);
  const [answers, setAnswers] = useState({}); // questionId -> Set(indexes)
  const exerciseCards = useMemo(() => (course?.cards || []).filter(c => c.type === 'exercise'), [course]);

  const fetchCourse = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/course/${courseId}`);
      setCourse(res.data?.data || null);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) fetchCourse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const toggleAnswer = (questionId, index) => {
    setAnswers(prev => {
      const current = new Set(prev[questionId] || []);
      if (current.has(index)) current.delete(index); else current.add(index);
      return { ...prev, [questionId]: Array.from(current).sort((a,b)=>a-b) };
    });
  };

  const submitExercise = async (card) => {
    const submittedAnswers = (card.questions || []).map(q => ({
      questionId: q._id,
      selectedOptionIndexes: answers[q._id] || [],
    }));
    setLoading(true);
    try {
      const res = await api.post('/course/exercise/evaluate', { cardId: card._id, submittedAnswers });
      const data = res.data?.data;
      alert(`Score: ${data.totalMarks}. Correct: ${data.correctCount}. Wrong: ${data.wrongCount}.`);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to evaluate');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !course) return <div style={{ padding: 16 }}>Loading...</div>;
  if (!course) return <div style={{ padding: 16 }}>No course found.</div>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 16 }}>
      <h2>{course.title}</h2>
      {course.description && <p style={{ color: '#555' }}>{course.description}</p>}

      <div style={{ marginTop: 16 }}>
        {(course.cards || []).map((card) => (
          <div key={card._id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, marginBottom: 12 }}>
            <h3 style={{ marginTop: 0 }}>{card.title} <small style={{ color: '#666' }}>({card.type})</small></h3>

            {card.type === 'text' && (
              <p style={{ whiteSpace: 'pre-wrap' }}>{card.content}</p>
            )}

            {card.type === 'image' && card.fileUrl && (
              <img src={card.fileUrl} alt={card.title} style={{ maxWidth: '100%', borderRadius: 6 }} />
            )}

            {['pdf', 'docx', 'ppt', 'video', 'audio'].includes(card.type) && card.fileUrl && (
              <div style={{ marginTop: 6 }}>
                <a href={card.fileUrl} target="_blank" rel="noreferrer">Open file</a>
              </div>
            )}

            {card.type === 'exercise' && (
              <div>
                <ol>
                  {(card.questions || []).map((q) => (
                    <li key={q._id} style={{ marginBottom: 8 }}>
                      <div style={{ fontWeight: 600 }}>{q.questionText} <span style={{ color: '#777' }}>(Marks: {q.marks})</span></div>
                      <div style={{ marginTop: 4, display: 'grid', gap: 6 }}>
                        {q.options.map((opt, idx) => {
                          const selected = (answers[q._id] || []).includes(idx);
                          return (
                            <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => toggleAnswer(q._id, idx)}
                              />
                              {opt.text}
                            </label>
                          );
                        })}
                      </div>
                    </li>
                  ))}
                </ol>
                <button disabled={loading} onClick={() => submitExercise(card)}>Submit Exercise</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseViewer;
