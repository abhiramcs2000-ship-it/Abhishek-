import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Calendar, 
  Clock, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Download,
  Flame,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { QuizQuestion, StudyPlanDay } from '../types';

interface MockTestCenterProps {
  onAddXp: (amount: number) => void;
  onAddActivity: (title: string, xp: number, type: any) => void;
}

export default function MockTestCenter({ onAddXp, onAddActivity }: MockTestCenterProps) {
  const [activeSubTab, setActiveSubTab] = useState<'analyzer' | 'mock' | 'planner'>('analyzer');

  // ANALYZER STATE
  const [subject, setSubject] = useState('Physics Mechanics');
  const [paperYear, setPaperYear] = useState('2024');
  const [textSample, setTextSample] = useState('');
  const [analyzerLoading, setAnalyzerLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  // MOCK TEST STATE
  const [mockSubject, setMockSubject] = useState('Computer Science');
  const [mockQuestions, setMockQuestions] = useState<QuizQuestion[]>([]);
  const [currentMockIndex, setCurrentMockIndex] = useState(0);
  const [mockLoading, setMockLoading] = useState(false);
  const [mockActive, setMockActive] = useState(false);
  const [mockFinished, setMockFinished] = useState(false);
  const [mockTimer, setMockTimer] = useState(300); // 5 minutes mock
  const [mockTimerActive, setMockTimerActive] = useState(false);
  const [mockScore, setMockScore] = useState(0);
  const [mockSelectedAnswers, setMockSelectedAnswers] = useState<{ [key: string]: string }>({});

  // PLANNER STATE
  const [examType, setExamType] = useState('SAT Reasoning Test');
  const [examDate, setExamDate] = useState('2026-10-15');
  const [availableHours, setAvailableHours] = useState('4');
  const [syllabusFocus, setSyllabusFocus] = useState('Math, Data Analysis, and Critical Reading');
  const [plannerLoading, setPlannerLoading] = useState(false);
  const [plannerResult, setPlannerResult] = useState<StudyPlanDay[]>([]);

  // Mock Timer effect
  useEffect(() => {
    let interval: any;
    if (mockTimerActive && mockTimer > 0) {
      interval = setInterval(() => {
        setMockTimer((prev) => prev - 1);
      }, 1000);
    } else if (mockTimer === 0 && mockTimerActive) {
      handleFinishMock();
    }
    return () => clearInterval(interval);
  }, [mockTimerActive, mockTimer]);

  // Submit Analyzers
  const handleAnalyzePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzerLoading(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/gemini/analyze-paper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, paperYear, textSample })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setAnalysisResult(data.analysis);
      onAddActivity(`Analyzed Past Paper: ${subject} (${paperYear})`, 35, 'search');
      onAddXp(35);
    } catch (err: any) {
      alert(`Analyzer error: ${err.message}`);
    } finally {
      setAnalyzerLoading(false);
    }
  };

  // Submit Mock Start
  const handleStartMock = async () => {
    setMockLoading(true);
    setMockActive(false);
    setMockFinished(false);
    setMockQuestions([]);
    setCurrentMockIndex(0);
    setMockScore(0);
    setMockSelectedAnswers({});

    try {
      const res = await fetch('/api/gemini/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: `${mockSubject} Mock Exam`, subject: mockSubject, difficulty: 'Exam Level', numQuestions: 5 })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setMockQuestions(data.questions);
      setMockTimer(300); // 5 minutes
      setMockActive(true);
      setMockTimerActive(true);
    } catch (err: any) {
      alert(`Mock test creation failed: ${err.message}`);
    } finally {
      setMockLoading(false);
    }
  };

  const handleMockAnswerSelect = (option: string) => {
    const currentQ = mockQuestions[currentMockIndex];
    setMockSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: option
    }));
  };

  const handleFinishMock = () => {
    setMockTimerActive(false);
    setMockActive(false);
    setMockFinished(true);

    // Calculate score
    let score = 0;
    mockQuestions.forEach((q) => {
      const userAns = mockSelectedAnswers[q.id];
      if (userAns === q.correctAnswer) {
        score += 1;
      }
    });

    setMockScore(score);
    const xpPoints = score * 30;
    onAddXp(xpPoints);
    onAddActivity(`Completed Mock Test: ${mockSubject} (Score: ${score}/${mockQuestions.length})`, xpPoints, 'quiz');
  };

  // Submit Study Planner
  const handleGeneratePlanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlannerLoading(true);
    setPlannerResult([]);

    try {
      const res = await fetch('/api/gemini/generate-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examType, examDate, availableHours, syllabusFocus })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setPlannerResult(data.planner);
      onAddActivity(`Generated custom Study Calendar for: ${examType}`, 40, 'plan');
      onAddXp(40);
    } catch (err: any) {
      alert(`Failed to create Study Plan: ${err.message}`);
    } finally {
      setPlannerLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-800">
        <button
          onClick={() => setActiveSubTab('analyzer')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activeSubTab === 'analyzer'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="btn-sub-analyzer"
        >
          <FileText className="h-4.5 w-4.5" />
          <span>Paper Analyzer</span>
        </button>

        <button
          onClick={() => setActiveSubTab('mock')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activeSubTab === 'mock'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="btn-sub-mock"
        >
          <Clock className="h-4.5 w-4.5" />
          <span>Mock Test System</span>
        </button>

        <button
          onClick={() => setActiveSubTab('planner')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activeSubTab === 'planner'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="btn-sub-planner"
        >
          <Calendar className="h-4.5 w-4.5" />
          <span>AI Study Planner</span>
        </button>
      </div>

      {/* PAPER ANALYZER PANEL */}
      {activeSubTab === 'analyzer' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
            <form onSubmit={handleAnalyzePaper} className="space-y-4">
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Analyze Previous Year Papers</h3>
              <p className="text-xs text-gray-500">
                Paste transcripts or textbook index highlights. Gemini will detect repeated topics and predict high-probability exam items.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Exam Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white text-gray-950 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Paper Year Reference</label>
                  <input
                    type="text"
                    value={paperYear}
                    onChange={(e) => setPaperYear(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white text-gray-950 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Paper Questions/Topics Sample</label>
                <textarea
                  value={textSample}
                  onChange={(e) => setTextSample(e.target.value)}
                  rows={4}
                  placeholder="Paste past exam question snippets, key areas, or syllabus bullet points..."
                  className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white text-gray-950 dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={analyzerLoading}
                  className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                >
                  {analyzerLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Identifying Trends...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Analyze Exam Trends</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {analysisResult && (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-indigo-50/50 dark:bg-slate-800/40 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
                <span className="text-xs font-bold text-gray-800 dark:text-slate-200">AI Trends & Prediction Outcome</span>
                <button
                  onClick={() => {
                    const element = document.createElement("a");
                    const file = new Blob([analysisResult], {type: 'text/plain'});
                    element.href = URL.createObjectURL(file);
                    element.download = `ExamAI_${subject.replace(/\s+/g, '_')}_Analysis.md`;
                    document.body.appendChild(element);
                    element.click();
                  }}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-gray-500"
                  title="Download Report"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
              <div className="p-6 prose max-w-none text-gray-800 dark:text-gray-200 text-sm leading-relaxed max-h-[500px] overflow-auto whitespace-pre-wrap font-sans">
                {analysisResult}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MOCK TEST SYSTEM PANEL */}
      {activeSubTab === 'mock' && (
        <div className="space-y-6 animate-fade-in">
          {!mockActive && !mockFinished ? (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-8 rounded-2xl shadow-xs text-center space-y-6 max-w-xl mx-auto">
              <Clock className="h-14 w-14 text-indigo-600 mx-auto" />
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Chapter-Wise & Subject Mock Tests</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Start an authentic full-length practice mock test with strict countdown timers and automatic score reporting. Negative marking is simulated at -0.25 points per incorrect answer.
                </p>
              </div>

              <div className="space-y-3 max-w-xs mx-auto">
                <label className="block text-xs font-semibold text-gray-500 text-left">Target Subject Area</label>
                <select
                  value={mockSubject}
                  onChange={(e) => setMockSubject(e.target.value)}
                  className="w-full py-2.5 px-4 bg-gray-50 dark:bg-slate-800/60 rounded-xl border border-transparent dark:border-slate-700 text-sm focus:bg-white text-gray-800 dark:text-slate-200"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Physics Mechanics">Physics Mechanics</option>
                  <option value="Quantum Theory">Quantum Theory</option>
                  <option value="Cell Biology">Cell Biology</option>
                </select>
              </div>

              <button
                onClick={handleStartMock}
                disabled={mockLoading}
                className="w-full max-w-xs bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs py-3 rounded-xl transition shadow-xs flex items-center justify-center space-x-2 mx-auto cursor-pointer"
              >
                {mockLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading Mock Exam...</span>
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4" />
                    <span>Start Mock Exam Test</span>
                  </>
                )}
              </button>
            </div>
          ) : mockActive ? (
            /* Active Mock view */
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-slate-800">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Mock Exam Section: {currentMockIndex + 1} / {mockQuestions.length}</span>
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm">{mockSubject}</h4>
                </div>
                <div className="flex items-center space-x-1 text-red-600 font-extrabold bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-xl text-xs">
                  <Clock className="h-4 w-4 animate-pulse" />
                  <span>{Math.floor(mockTimer / 60)}:{(mockTimer % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>

              {/* Mock Question Body */}
              <div className="space-y-4">
                <p className="text-base font-bold text-gray-900 dark:text-white leading-relaxed">
                  {mockQuestions[currentMockIndex].question}
                </p>

                {mockQuestions[currentMockIndex].options && (
                  <div className="grid grid-cols-1 gap-3">
                    {mockQuestions[currentMockIndex].options.map((opt) => {
                      const isSelected = mockSelectedAnswers[mockQuestions[currentMockIndex].id] === opt;
                      return (
                        <button
                          key={opt}
                          onClick={() => handleMockAnswerSelect(opt)}
                          className={`w-full text-left px-5 py-3.5 text-sm rounded-xl border transition ${
                            isSelected
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300'
                              : 'bg-gray-50 border-transparent text-gray-800 hover:bg-gray-100/50 dark:bg-slate-800/50 dark:text-gray-200'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom Nav */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-slate-800">
                <button
                  onClick={() => setCurrentMockIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentMockIndex === 0}
                  className="px-4 py-2 text-xs font-bold text-gray-500 disabled:opacity-40"
                >
                  Previous
                </button>
                {currentMockIndex < mockQuestions.length - 1 ? (
                  <button
                    onClick={() => setCurrentMockIndex((prev) => prev + 1)}
                    className="px-5 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold rounded-xl transition"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    onClick={handleFinishMock}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs"
                  >
                    Submit Mock Exam
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Finished Mock Report */
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-8 rounded-2xl shadow-xs text-center space-y-6 max-w-xl mx-auto">
              <Award className="h-16 w-16 text-emerald-500 mx-auto" />
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Mock Exam Graded!</h3>
                <p className="text-sm text-gray-500">Subject Area: {mockSubject}</p>
              </div>

              <div className="bg-gray-50 dark:bg-slate-800/50 py-4 px-6 rounded-2xl flex justify-around text-xs">
                <div>
                  <span className="text-gray-400 block mb-0.5">Correct Answers</span>
                  <span className="text-xl font-extrabold text-gray-950 dark:text-white">{mockScore} / {mockQuestions.length}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5">Penalties (Negative)</span>
                  <span className="text-xl font-extrabold text-red-600">-{((mockQuestions.length - mockScore) * 0.25).toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5">XP Awarded</span>
                  <span className="text-xl font-extrabold text-emerald-600 font-bold">+{mockScore * 30} XP</span>
                </div>
              </div>

              <button
                onClick={() => setMockFinished(false)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition mx-auto block"
              >
                Start New Mock Test
              </button>
            </div>
          )}
        </div>
      )}

      {/* DYNAMIC STUDY PLANNER PANEL */}
      {activeSubTab === 'planner' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
            <form onSubmit={handleGeneratePlanner} className="space-y-4">
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Generate Personalized AI Study Planner</h3>
              <p className="text-xs text-gray-500">
                Provide your target exam date and hours. Gemini will construct a structured calendar study routine to ensure topic completion.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Exam Name/Type</label>
                  <input
                    type="text"
                    value={examType}
                    onChange={(e) => setExamType(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white text-gray-950 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Target Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white text-gray-950 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Daily Study Hours Available</label>
                  <input
                    type="number"
                    value={availableHours}
                    onChange={(e) => setAvailableHours(e.target.value)}
                    min={1}
                    max={12}
                    className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white text-gray-950 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Syllabus Focus Areas</label>
                <input
                  type="text"
                  value={syllabusFocus}
                  onChange={(e) => setSyllabusFocus(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white text-gray-950 dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={plannerLoading}
                  className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                >
                  {plannerLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Formulating Calendar plans...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="h-4 w-4" />
                      <span>Generate Study Calendar</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Planner Outcome */}
          {plannerResult.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-2xl shadow-xs p-6 space-y-6">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-slate-800">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Dynamic AI Calendar schedule</span>
                  <h4 className="font-extrabold text-gray-900 dark:text-white text-sm">{examType} Study Program</h4>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plannerResult.map((plan, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl space-y-3 border border-transparent hover:border-indigo-100 transition">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300 px-2.5 py-1 rounded-md">{plan.day}</span>
                      <span className="text-[10px] text-gray-400 font-semibold flex items-center space-x-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{plan.duration}</span>
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white">{plan.title}</h4>
                      <ul className="space-y-1 text-xs text-gray-500">
                        {plan.topics.map((t, tIdx) => (
                          <li key={tIdx}>&bull; {t}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-gray-100 dark:border-slate-800 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      Milestone: {plan.milestone}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
