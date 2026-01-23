import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Brain, Play, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';

export const Quizzes = () => {
  const { quizzes, submitQuizAttempt, currentUser, workspaces, loading } = useApp();
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const channel = supabase
      .channel('quizzes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'quizzes' }, () => {})
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleStartQuiz = (quizId: string) => {
    const quiz = quizzes.find(q => q.id === quizId);
    if (quiz) {
      setActiveQuiz(quizId);
      setAnswers(new Array(quiz.questions.length).fill(-1));
      setShowResults(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!currentUser || !activeQuiz) return;
    
    const quiz = quizzes.find(q => q.id === activeQuiz);
    if (!quiz) return;

    setSubmitting(true);
    try {
      let correct = 0;
      quiz.questions.forEach((q, i) => {
        if (answers[i] === q.correctAnswer) correct++;
      });

      const scorePercent = (correct / quiz.questions.length) * 100;
      setScore(scorePercent);
      setShowResults(true);

      await submitQuizAttempt({
        quizId: quiz.id,
        userId: currentUser.id,
        answers,
        score: scorePercent,
        completedAt: new Date(),
        timeSpent: 0,
      });

      toast.success(`Quiz completed! Score: ${scorePercent.toFixed(0)}%`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading quizzes...</div>;

  const myQuizzes = quizzes.filter(q => {
    const workspace = workspaces.find(w => w.id === q.workspaceId);
    return workspace?.members.includes(currentUser?.id || '');
  });

  const activeQuizData = quizzes.find(q => q.id === activeQuiz);

  if (activeQuizData && !showResults) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{activeQuizData.title}</h1>
          <p className="text-gray-600 mb-6">{activeQuizData.description}</p>

          <div className="space-y-6">
            {activeQuizData.questions.map((question, qIdx) => (
              <div key={question.id} className="p-6 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4">
                  {qIdx + 1}. {question.question}
                </h3>
                <div className="space-y-2">
                  {question.options.map((option, oIdx) => (
                    <label
                      key={oIdx}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                        answers[qIdx] === oIdx
                          ? 'bg-purple-100 border-2 border-purple-500'
                          : 'bg-white border-2 border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${qIdx}`}
                        checked={answers[qIdx] === oIdx}
                        onChange={() => {
                          const newAnswers = [...answers];
                          newAnswers[qIdx] = oIdx;
                          setAnswers(newAnswers);
                        }}
                        className="w-4 h-4 text-purple-600"
                      />
                      <span className="text-gray-900">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-8">
            <button
              onClick={handleSubmitQuiz}
              disabled={answers.some(a => a === -1) || submitting}
              className="flex-1 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Submitting...' : 'Submit Quiz'}
            </button>
            <button
              onClick={() => setActiveQuiz(null)}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showResults && activeQuizData) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <div className="text-center mb-8">
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
              score >= 70 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <span className="text-4xl">{score >= 70 ? '🎉' : '📚'}</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Results</h2>
            <p className="text-3xl font-bold text-purple-600">{score.toFixed(0)}%</p>
            <p className="text-gray-600 mt-2">
              {score >= 90 ? 'Excellent work!' : score >= 70 ? 'Good job!' : 'Keep practicing!'}
            </p>
          </div>

          <div className="space-y-4 mb-8">
            {activeQuizData.questions.map((question, qIdx) => {
              const isCorrect = answers[qIdx] === question.correctAnswer;
              return (
                <div key={question.id} className={`p-4 rounded-lg border-2 ${
                  isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 mt-1" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">{question.question}</p>
                      <p className="text-sm text-gray-600">
                        Your answer: <span className={isCorrect ? 'text-green-700' : 'text-red-700'}>
                          {question.options[answers[qIdx]]}
                        </span>
                      </p>
                      {!isCorrect && (
                        <p className="text-sm text-green-700 mt-1">
                          Correct answer: {question.options[question.correctAnswer]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              setActiveQuiz(null);
              setShowResults(false);
            }}
            className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">MCQ Quizzes</h1>
        <p className="text-gray-600 mt-1">Test your knowledge and earn points</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {myQuizzes.map((quiz) => {
          const workspace = workspaces.find(w => w.id === quiz.workspaceId);
          return (
            <div key={quiz.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  <h3 className="font-semibold text-gray-900">{quiz.title}</h3>
                </div>
                <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                  {quiz.points} pts
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-4">{quiz.description}</p>
              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <p>{quiz.questions.length} questions</p>
                <p>Workspace: {workspace?.name}</p>
                {quiz.timeLimit && <p>Time limit: {quiz.timeLimit} minutes</p>}
              </div>
              <button
                onClick={() => handleStartQuiz(quiz.id)}
                className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start Quiz
              </button>
            </div>
          );
        })}
      </div>

      {myQuizzes.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Brain className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No quizzes available</p>
        </div>
      )}
    </div>
  );
};
