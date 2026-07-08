import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  HelpCircle, 
  RefreshCw, 
  Bookmark, 
  ChevronRight, 
  Sparkles, 
  Timer, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  FolderTree, 
  BookMarked,
  Eye,
  Star
} from 'lucide-react';
import { QuizQuestion, Flashcard, MindMapNode } from '../types';

interface PracticeViewProps {
  onAddXp: (amount: number) => void;
  onAddActivity: (title: string, xp: number, type: any) => void;
}

export default function PracticeView({ onAddXp, onAddActivity }: PracticeViewProps) {
  const [activePracticeSubTab, setActivePracticeSubTab] = useState<'quiz' | 'flashcards' | 'mindmap'>('quiz');

  // QUIZ STATE
  const [quizQuery, setQuizQuery] = useState('Physics Mechanics');
  const [quizDiff, setQuizDiff] = useState('Medium');
  const [quizCount, setQuizCount] = useState(5);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [timerActive, setTimerActive] = useState(false);

  // FLASHCARDS STATE
  const [fcQuery, setFcQuery] = useState('Organic Chemistry');
  const [fcCount, setFcCount] = useState(6);
  const [fcLoading, setFcLoading] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [bookmarkedCards, setBookmarkedCards] = useState<string[]>([]);
  const [cardProgress, setCardProgress] = useState({ easy: 0, medium: 0, hard: 0 });

  // MIND MAP STATE
  const [mmQuery, setMmQuery] = useState('Cell Structure');
  const [mmLoading, setMmLoading] = useState(false);
  const [mindmap, setMindmap] = useState<MindMapNode | null>(null);

  // Quiz Timer Effects
  useEffect(() => {
    let timer: any;
    if (timerActive && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && timerActive) {
      setQuizFinished(true);
      setTimerActive(false);
    }
    return () => clearInterval(timer);
  }, [timerActive, secondsLeft]);

  // Generate Quiz
  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuizLoading(true);
    setQuizQuestions([]);
    setQuizFinished(false);
    setCurrentQuizIndex(0);
    setQuizScore(0);
    setSelectedAnswer(null);
    setShowExplanation(false);

    try {
      const res = await fetch('/api/gemini/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: quizQuery, subject: 'General', difficulty: quizDiff, numQuestions: quizCount })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setQuizQuestions(data.questions);
      setSecondsLeft(quizCount * 30); // 30 seconds per question
      setTimerActive(true);
    } catch (err: any) {
      alert(`Failed to create Quiz: ${err.message}`);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleAnswerSelect = (option: string) => {
    if (selectedAnswer !== null) return; // already answered
    setSelectedAnswer(option);
    const currentQ = quizQuestions[currentQuizIndex];
    const isCorrect = option === currentQ.correctAnswer;
    
    if (isCorrect) {
      setQuizScore((prev) => prev + 1);
    }

    setQuizQuestions((prev) => prev.map((q, idx) => {
      if (idx === currentQuizIndex) {
        return { ...q, userAnswer: option, isCorrect };
      }
      return q;
    }));
    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setShowExplanation(false);
    if (currentQuizIndex < quizQuestions.length - 1) {
      setCurrentQuizIndex((prev) => prev + 1);
    } else {
      setQuizFinished(true);
      setTimerActive(false);
      const pointsEarned = quizScore * 20;
      onAddXp(pointsEarned);
      onAddActivity(`Completed Quiz: ${quizQuery} (${quizScore}/${quizQuestions.length})`, pointsEarned, 'quiz');
    }
  };

  // Generate Flashcards
  const handleGenerateFlashcards = async (e: React.FormEvent) => {
    e.preventDefault();
    setFcLoading(true);
    setFlashcards([]);
    setCurrentCardIndex(0);
    setCardFlipped(false);

    try {
      const res = await fetch('/api/gemini/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: fcQuery, count: fcCount })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setFlashcards(data.flashcards);
      setCardProgress({ easy: 0, medium: 0, hard: 0 });
    } catch (err: any) {
      alert(`Failed to generate Flashcards: ${err.message}`);
    } finally {
      setFcLoading(false);
    }
  };

  const handleCardSpacedRepetition = (level: 'easy' | 'medium' | 'hard') => {
    setCardProgress((prev) => ({
      ...prev,
      [level]: prev[level] + 1
    }));
    onAddXp(10);
    
    if (currentCardIndex < flashcards.length - 1) {
      setCardFlipped(false);
      setTimeout(() => {
        setCurrentCardIndex((prev) => prev + 1);
      }, 200);
    } else {
      onAddActivity(`Finished Flashcard Deck: ${fcQuery}`, 40, 'flashcard');
      onAddXp(40);
      alert("Deck study complete! Keep reviewing to maintain high recall.");
    }
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedCards((prev) => 
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  // Generate Mind Map
  const handleGenerateMindmap = async (e: React.FormEvent) => {
    e.preventDefault();
    setMmLoading(true);
    setMindmap(null);

    try {
      const res = await fetch('/api/gemini/generate-mindmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: mmQuery })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setMindmap(data.mindmap);
      onAddActivity(`Visualized Concept Mindmap: ${mmQuery}`, 25, 'plan');
      onAddXp(25);
    } catch (err: any) {
      alert(`Failed to create Mind Map: ${err.message}`);
    } finally {
      setMmLoading(false);
    }
  };

  // Helper recursive mind map node renderer
  const renderMindMapNode = (node: MindMapNode, depth = 0) => {
    const depthColors = [
      'bg-indigo-600 text-white shadow-md font-bold text-sm',
      'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-slate-800 dark:border-indigo-950/60 dark:text-indigo-300 font-semibold text-xs',
      'bg-gray-50 border-gray-100 text-gray-700 dark:bg-slate-800/40 dark:border-slate-800 dark:text-gray-400 text-xs'
    ];

    return (
      <div key={node.id} className="flex flex-col items-center space-y-4 w-full">
        <div className={`px-4 py-2.5 rounded-xl border max-w-sm text-center ${depthColors[Math.min(depth, 2)]}`}>
          <span className="block">{node.label}</span>
          {node.description && (
            <span className="block text-[10px] opacity-75 mt-0.5 leading-tight">{node.description}</span>
          )}
        </div>
        {node.children && node.children.length > 0 && (
          <div className="w-full relative">
            {/* Visual connector lines */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-indigo-200 dark:bg-indigo-950/60" />
            <div className="pt-4 flex flex-col sm:flex-row justify-center gap-6 w-full">
              {node.children.map((child) => renderMindMapNode(child, depth + 1))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Sub tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-800">
        <button
          onClick={() => setActivePracticeSubTab('quiz')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activePracticeSubTab === 'quiz'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="btn-practice-quiz"
        >
          <Trophy className="h-4.5 w-4.5" />
          <span>AI Exam Quizzes</span>
        </button>

        <button
          onClick={() => setActivePracticeSubTab('flashcards')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activePracticeSubTab === 'flashcards'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="btn-practice-fc"
        >
          <BookMarked className="h-4.5 w-4.5" />
          <span>Active Flashcards</span>
        </button>

        <button
          onClick={() => setActivePracticeSubTab('mindmap')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activePracticeSubTab === 'mindmap'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="btn-practice-mm"
        >
          <FolderTree className="h-4.5 w-4.5" />
          <span>AI Concept Mindmaps</span>
        </button>
      </div>

      {/* QUIZ INTERACTION PANEL */}
      {activePracticeSubTab === 'quiz' && (
        <div className="space-y-6 animate-fade-in">
          {quizQuestions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
              <form onSubmit={handleGenerateQuiz} className="space-y-4">
                <h3 className="font-bold text-gray-900 dark:text-white text-base">Generate Live Exam Quiz</h3>
                <p className="text-xs text-gray-500">
                  Select your topic and parameters. Gemini AI will create a comprehensive quiz containing multiple choice and standard formats.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Quiz Topic</label>
                    <input
                      type="text"
                      value={quizQuery}
                      onChange={(e) => setQuizQuery(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Rigor/Difficulty</label>
                    <select
                      value={quizDiff}
                      onChange={(e) => setQuizDiff(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                    >
                      <option value="Easy">Easy Level</option>
                      <option value="Medium">Medium Prep</option>
                      <option value="Hard">Advanced Hard</option>
                      <option value="Exam Level">Full Exam Mock Standard</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Questions Count</label>
                    <select
                      value={quizCount}
                      onChange={(e) => setQuizCount(Number(e.target.value))}
                      className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                    >
                      <option value={3}>3 Questions</option>
                      <option value={5}>5 Questions</option>
                      <option value={10}>10 Questions</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={quizLoading}
                    className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                  >
                    {quizLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Compiling Quiz questions...</span>
                      </>
                    ) : (
                      <>
                        <Trophy className="h-4 w-4" />
                        <span>Generate Quiz</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : !quizFinished ? (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs space-y-6">
              {/* Quiz active bar */}
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-slate-800">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Question {currentQuizIndex + 1} of {quizQuestions.length}</span>
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm">{quizQuery} Quiz</h4>
                </div>

                <div className="flex items-center space-x-1.5 text-xs text-orange-600 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-950/30 px-3 py-1.5 rounded-xl">
                  <Timer className="h-4 w-4 animate-pulse" />
                  <span>{Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>

              {/* Quiz Body */}
              <div className="space-y-4">
                <p className="text-base font-bold text-gray-900 dark:text-white leading-relaxed">
                  {quizQuestions[currentQuizIndex].question}
                </p>

                {quizQuestions[currentQuizIndex].type === 'mcq' && quizQuestions[currentQuizIndex].options && (
                  <div className="grid grid-cols-1 gap-3">
                    {quizQuestions[currentQuizIndex].options.map((opt, oIdx) => {
                      const isSelected = selectedAnswer === opt;
                      const isCorrectAnswer = opt === quizQuestions[currentQuizIndex].correctAnswer;
                      const hasAnswered = selectedAnswer !== null;

                      let btnStyle = "bg-gray-50 hover:bg-gray-100/80 border-transparent dark:bg-slate-800/50 dark:hover:bg-slate-800 text-gray-800 dark:text-gray-200";
                      if (hasAnswered) {
                        if (isCorrectAnswer) {
                          btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300";
                        } else if (isSelected) {
                          btnStyle = "bg-red-50 border-red-500 text-red-800 dark:bg-red-950/40 dark:text-red-300";
                        } else {
                          btnStyle = "bg-gray-50 border-transparent opacity-60 dark:bg-slate-800/40";
                        }
                      } else if (isSelected) {
                        btnStyle = "bg-indigo-50 border-indigo-500 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300";
                      }

                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleAnswerSelect(opt)}
                          disabled={hasAnswered}
                          className={`w-full text-left px-5 py-3.5 text-sm rounded-xl border transition flex justify-between items-center ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {hasAnswered && isCorrectAnswer && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                          {hasAnswered && isSelected && !isCorrectAnswer && <XCircle className="h-5 w-5 text-red-600" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* True / False Layout */}
                {quizQuestions[currentQuizIndex].type === 'boolean' && (
                  <div className="grid grid-cols-2 gap-4">
                    {['True', 'False'].map((opt) => {
                      const isSelected = selectedAnswer === opt;
                      const isCorrectAnswer = opt === quizQuestions[currentQuizIndex].correctAnswer;
                      const hasAnswered = selectedAnswer !== null;

                      let btnStyle = "bg-gray-50 hover:bg-gray-100 border-transparent text-gray-800 dark:bg-slate-800/50 dark:text-gray-200";
                      if (hasAnswered) {
                        if (isCorrectAnswer) {
                          btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300";
                        } else if (isSelected) {
                          btnStyle = "bg-red-50 border-red-500 text-red-800 dark:bg-red-950/40 dark:text-red-300";
                        } else {
                          btnStyle = "bg-gray-50 border-transparent opacity-60 dark:bg-slate-800/40";
                        }
                      }

                      return (
                        <button
                          key={opt}
                          onClick={() => handleAnswerSelect(opt)}
                          disabled={hasAnswered}
                          className={`text-center py-4 text-sm font-bold rounded-xl border transition ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Fill in the Blanks Layout */}
                {quizQuestions[currentQuizIndex].type === 'blank' && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Type your brief answer..."
                      disabled={selectedAnswer !== null}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleAnswerSelect(e.currentTarget.value);
                        }
                      }}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 text-sm rounded-xl border border-transparent dark:border-slate-700/80 text-gray-950 dark:text-white focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                    {selectedAnswer === null && (
                      <span className="text-[10px] text-gray-400">Type your answer and press Enter to lock.</span>
                    )}
                  </div>
                )}
              </div>

              {/* Show Explanation block */}
              {showExplanation && (
                <div className="p-5 bg-indigo-50/50 dark:bg-slate-800/40 rounded-2xl space-y-2 border border-indigo-50 dark:border-indigo-950/40">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                    <HelpCircle className="h-4 w-4" />
                    <span>Answer Rationale</span>
                  </div>
                  <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                    <span className="font-semibold block mb-1">Correct Answer: {quizQuestions[currentQuizIndex].correctAnswer}</span>
                    {quizQuestions[currentQuizIndex].explanation}
                  </p>
                </div>
              )}

              {/* Quiz navigation */}
              {selectedAnswer !== null && (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleNextQuestion}
                    className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-xs"
                  >
                    <span>{currentQuizIndex < quizQuestions.length - 1 ? "Next Question" : "Finish Test"}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Finished Report */
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-8 rounded-2xl shadow-xs text-center space-y-6 max-w-xl mx-auto">
              <Trophy className="h-16 w-16 text-yellow-500 mx-auto" />
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Exam Quiz Complete!</h3>
                <p className="text-sm text-gray-500">Subject: <span className="font-semibold">{quizQuery}</span> &bull; Difficulty: <span className="font-semibold">{quizDiff}</span></p>
              </div>

              <div className="bg-gray-50 dark:bg-slate-800/50 py-4 px-6 rounded-2xl flex justify-around">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Your Score</span>
                  <span className="text-2xl font-extrabold text-gray-950 dark:text-white">{quizScore} / {quizQuestions.length}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">XP Awarded</span>
                  <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">+{quizScore * 20} XP</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Accuracy</span>
                  <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">{Math.round((quizScore / quizQuestions.length) * 100)}%</span>
                </div>
              </div>

              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setQuizQuestions([])}
                  className="flex items-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Generate New Quiz</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FLASHCARD INTERACTION */}
      {activePracticeSubTab === 'flashcards' && (
        <div className="space-y-6 animate-fade-in">
          {flashcards.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
              <form onSubmit={handleGenerateFlashcards} className="space-y-4">
                <h3 className="font-bold text-gray-900 dark:text-white text-base">Generate Active Flashcard Deck</h3>
                <p className="text-xs text-gray-500">
                  Compile flashcard study decks using Gemini AI. Each card is formulated around recall formulas, exam-specific terms, and concepts.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Flashcard Topic</label>
                    <input
                      type="text"
                      value={fcQuery}
                      onChange={(e) => setFcQuery(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Deck Size</label>
                    <select
                      value={fcCount}
                      onChange={(e) => setFcCount(Number(e.target.value))}
                      className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                    >
                      <option value={4}>4 Cards</option>
                      <option value={6}>6 Cards</option>
                      <option value={10}>10 Cards</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={fcLoading}
                    className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                  >
                    {fcLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Compiling Spaced Repetition Cards...</span>
                      </>
                    ) : (
                      <>
                        <BookMarked className="h-4 w-4" />
                        <span>Create Deck</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Flashcard Deck Active Display */
            <div className="space-y-6 max-w-lg mx-auto">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Card {currentCardIndex + 1} of {flashcards.length}</span>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => toggleBookmark(flashcards[currentCardIndex].id)}
                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg"
                  >
                    <Star className={`h-5 w-5 ${bookmarkedCards.includes(flashcards[currentCardIndex].id) ? 'fill-yellow-400 text-yellow-500' : 'text-gray-400'}`} />
                  </button>
                </div>
              </div>

              {/* Flip Card Container */}
              <div 
                onClick={() => setCardFlipped(!cardFlipped)}
                className="relative h-64 w-full rounded-3xl cursor-pointer select-none transition-all duration-500 shadow-md transform hover:scale-[1.01] border border-gray-100 dark:border-slate-800/80"
              >
                {!cardFlipped ? (
                  /* FRONT */
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-white dark:from-slate-900 dark:to-slate-900 p-8 flex flex-col justify-between rounded-3xl">
                    <span className="text-[10px] font-bold text-indigo-600 tracking-wider uppercase">Active Recall Prompt</span>
                    <p className="text-center text-lg font-bold text-gray-900 dark:text-white leading-relaxed my-auto">
                      {flashcards[currentCardIndex].front}
                    </p>
                    <span className="text-center text-[10px] text-gray-400">Click card to Flip & Reveal Answer</span>
                  </div>
                ) : (
                  /* BACK */
                  <div className="absolute inset-0 bg-slate-900 dark:bg-slate-950 p-8 flex flex-col justify-between rounded-3xl text-white">
                    <span className="text-[10px] font-bold text-emerald-400 tracking-wider uppercase">Pedagogical Answer</span>
                    <p className="text-center text-sm leading-relaxed my-auto">
                      {flashcards[currentCardIndex].back}
                    </p>
                    <span className="text-center text-[10px] text-gray-500">Click to flip back</span>
                  </div>
                )}
              </div>

              {/* Spaced repetition scoring buttons */}
              {cardFlipped && (
                <div className="space-y-2 text-center animate-fade-in">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Self-Evaluate Recall Level</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleCardSpacedRepetition('hard')}
                      className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-transparent rounded-xl text-xs font-bold transition"
                    >
                      Hard (Review soon)
                    </button>
                    <button
                      onClick={() => handleCardSpacedRepetition('medium')}
                      className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-transparent rounded-xl text-xs font-bold transition"
                    >
                      Medium (Got it)
                    </button>
                    <button
                      onClick={() => handleCardSpacedRepetition('easy')}
                      className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-transparent rounded-xl text-xs font-bold transition"
                    >
                      Easy (Mastered)
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center pt-4">
                <button
                  onClick={() => setFlashcards([])}
                  className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                >
                  Generate New Deck
                </button>
                <div className="flex space-x-1.5 text-xs text-gray-400">
                  <span>Easy: {cardProgress.easy}</span> &bull; <span>Got it: {cardProgress.medium}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MIND MAP HIERARCHY */}
      {activePracticeSubTab === 'mindmap' && (
        <div className="space-y-6 animate-fade-in">
          {mindmap === null ? (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
              <form onSubmit={handleGenerateMindmap} className="space-y-4">
                <h3 className="font-bold text-gray-900 dark:text-white text-base">Generate Visual Concept Mindmap</h3>
                <p className="text-xs text-gray-500">
                  Enter a concept query. Gemini AI will build a visual multi-level hierarchy layout for streamlined comprehension.
                </p>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={mmQuery}
                      onChange={(e) => setMmQuery(e.target.value)}
                      placeholder="e.g., Photosynthesis Cycle, Database Normalization, Electromagnetic Waves..."
                      className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-3 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={mmLoading}
                    className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-xl transition shadow-xs cursor-pointer"
                  >
                    {mmLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Structuring Mindmap...</span>
                      </>
                    ) : (
                      <>
                        <FolderTree className="h-4 w-4" />
                        <span>Map Concept</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Structured Mindmap rendering */
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-8 rounded-2xl shadow-xs space-y-8 overflow-auto">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-slate-800">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Interactive Concept Connections</span>
                  <h4 className="font-extrabold text-gray-900 dark:text-white text-sm">{mmQuery} Tree</h4>
                </div>
                <button
                  onClick={() => setMindmap(null)}
                  className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                >
                  Create New Mindmap
                </button>
              </div>

              {/* Recursive Tree Viewer */}
              <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl flex flex-col items-center">
                {renderMindMapNode(mindmap)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
