import React, { useState } from 'react';
import { 
  Search, 
  BookOpen, 
  HelpCircle, 
  Sparkles, 
  FileText, 
  AlertCircle, 
  Loader2, 
  Download, 
  ArrowRight,
  Upload,
  Mic,
  Image,
  Volume2
} from 'lucide-react';

interface SmartSearchViewProps {
  onAddActivity: (title: string, xp: number, type: any) => void;
  onAddXp: (amount: number) => void;
}

export default function SmartSearchView({ onAddActivity, onAddXp }: SmartSearchViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'search' | 'notes' | 'doubt'>('search');

  // Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSubject, setSearchSubject] = useState('Physics');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<string | null>(null);

  // Notes States
  const [notesQuery, setNotesQuery] = useState('');
  const [noteType, setNoteType] = useState('Revision Notes');
  const [sourceText, setSourceText] = useState('');
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesResult, setNotesResult] = useState<string | null>(null);

  // Doubt States
  const [doubtText, setDoubtText] = useState('');
  const [doubtStyle, setDoubtStyle] = useState('beginner');
  const [doubtLoading, setDoubtLoading] = useState(false);
  const [doubtResult, setDoubtResult] = useState<string | null>(null);

  // File Upload State
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedFileName(file.name);
      setSourceText(`[Uploaded File Content from ${file.name}]: Simulated transcript of question sheets and class study items.`);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFileName(file.name);
      setSourceText(`[Uploaded File Content from ${file.name}]: Simulated transcript of question sheets and class study items.`);
    }
  };

  // Submit Handlers
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    setSearchLoading(true);
    setSearchResult(null);

    try {
      const res = await fetch('/api/gemini/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, subject: searchSubject })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setSearchResult(data.content);
      onAddActivity(`Searched: ${searchQuery}`, 20, 'search');
      onAddXp(20);
    } catch (err: any) {
      setSearchResult(`Error generating study guide: ${err.message}`);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleGenerateNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notesQuery && !sourceText) return;
    setNotesLoading(true);
    setNotesResult(null);

    try {
      const res = await fetch('/api/gemini/generate-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: notesQuery, noteType, sourceText })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setNotesResult(data.notes);
      onAddActivity(`Generated ${noteType}: ${notesQuery || 'Uploaded text'}`, 30, 'notes');
      onAddXp(30);
    } catch (err: any) {
      setNotesResult(`Error generating notes: ${err.message}`);
    } finally {
      setNotesLoading(false);
    }
  };

  const handleSolveDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtText) return;
    setDoubtLoading(true);
    setDoubtResult(null);

    try {
      const res = await fetch('/api/gemini/solve-doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doubtText, explanationStyle: doubtStyle })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setDoubtResult(data.answer);
      onAddActivity(`Solved doubt: ${doubtText.substring(0, 30)}...`, 25, 'doubt');
      onAddXp(25);
    } catch (err: any) {
      setDoubtResult(`Error solving doubt: ${err.message}`);
    } finally {
      setDoubtLoading(false);
    }
  };

  // Mock Voice Search Trigger
  const handleVoiceTrigger = () => {
    const questions = [
      "Explain Schrödinger's time-independent wave equation.",
      "Derive the formula for relativistic kinetic energy.",
      "What is the difference between Mitosis and Meiosis?",
      "Summarize the main factors of the French Revolution."
    ];
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
    if (activeSubTab === 'search') {
      setSearchQuery(randomQuestion);
    } else if (activeSubTab === 'doubt') {
      setDoubtText(randomQuestion);
    } else {
      setNotesQuery(randomQuestion);
    }
  };

  // Mock Text-to-Speech audio play
  const playAudioSimulation = (text: string) => {
    if ('speechSynthesis' in window) {
      const cleanText = text.replace(/[#*`_-]/g, ''); // strip markdown syntax
      const utterance = new SpeechSynthesisUtterance(cleanText.substring(0, 300));
      window.speechSynthesis.speak(utterance);
    } else {
      alert("TTS not natively supported in this iframe environment.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-800">
        <button
          onClick={() => setActiveSubTab('search')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activeSubTab === 'search'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="tab-smart-search"
        >
          <Search className="h-4.5 w-4.5" />
          <span>AI Smart Search</span>
        </button>

        <button
          onClick={() => setActiveSubTab('notes')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activeSubTab === 'notes'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="tab-notes-gen"
        >
          <BookOpen className="h-4.5 w-4.5" />
          <span>AI Notes Generator</span>
        </button>

        <button
          onClick={() => setActiveSubTab('doubt')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activeSubTab === 'doubt'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="tab-doubt-solver"
        >
          <HelpCircle className="h-4.5 w-4.5" />
          <span>AI Doubt Solver</span>
        </button>
      </div>

      {/* Smart Search Panel */}
      {activeSubTab === 'search' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any topic, subject, exam name, formula, or keyword..."
                    className="w-full pl-11 pr-24 py-3 bg-gray-50 dark:bg-slate-800/60 rounded-xl border border-transparent dark:border-slate-700/80 text-sm focus:bg-white dark:focus:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-gray-950 dark:text-white"
                    required
                  />
                  <button
                    type="button"
                    onClick={handleVoiceTrigger}
                    className="absolute right-12 top-2.5 p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-gray-400 hover:text-indigo-600"
                    title="Voice Search Simulation"
                  >
                    <Mic className="h-4.5 w-4.5" />
                  </button>
                </div>

                <div className="w-full md:w-48">
                  <select
                    value={searchSubject}
                    onChange={(e) => setSearchSubject(e.target.value)}
                    className="w-full py-3 px-4 bg-gray-50 dark:bg-slate-800/60 rounded-xl border border-transparent dark:border-slate-700/80 text-sm focus:bg-white dark:focus:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-gray-800 dark:text-slate-200"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="History">History</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-xs text-gray-400">Press enter or click Search to generate revision summaries and study resources.</span>
                <button
                  type="submit"
                  disabled={searchLoading}
                  className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-xs"
                >
                  {searchLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Generating Guide...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Search & Generate</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Search Result Section */}
          {searchResult && (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-indigo-50/50 dark:bg-slate-800/40 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <span className="text-xs font-bold text-gray-800 dark:text-slate-200">AI-Generated Revision Resources</span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => playAudioSimulation(searchResult)}
                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-gray-500"
                    title="Read Summary Out Loud"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      const element = document.createElement("a");
                      const file = new Blob([searchResult], {type: 'text/plain'});
                      element.href = URL.createObjectURL(file);
                      element.download = `${searchQuery.replace(/\s+/g, '_')}_study_guide.md`;
                      document.body.appendChild(element);
                      element.click();
                    }}
                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-gray-500"
                    title="Export Markdown"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="p-6 prose max-w-none text-gray-800 dark:text-gray-200 text-sm leading-relaxed max-h-[500px] overflow-auto whitespace-pre-wrap font-sans">
                {searchResult}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Notes Generator Panel */}
      {activeSubTab === 'notes' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs space-y-4">
              <form onSubmit={handleGenerateNotes} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Study Topic Name</label>
                  <input
                    type="text"
                    value={notesQuery}
                    onChange={(e) => setNotesQuery(e.target.value)}
                    placeholder="e.g., Photosynthesis Phase 1, Newton's Laws, Relational DB Design..."
                    className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Note Output Type</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {['Short Notes', 'Detailed Notes', 'Revision Notes', 'Last Minute Notes'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setNoteType(type)}
                        className={`py-2 text-xs font-medium rounded-xl border transition ${
                          noteType === type
                            ? 'bg-indigo-600 text-white border-transparent'
                            : 'bg-transparent text-gray-600 border-gray-200 hover:bg-gray-50 dark:text-gray-400 dark:border-slate-700 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Reference Material (Optional Paste)</label>
                  <textarea
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                    rows={4}
                    placeholder="Paste class syllabi, lecture slides transcript, or textbook chapters here..."
                    className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-2.5 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={notesLoading || (!notesQuery && !sourceText)}
                    className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-xs"
                  >
                    {notesLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Generating Notes...</span>
                      </>
                    ) : (
                      <>
                        <FileText className="h-4 w-4" />
                        <span>Generate Notes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Drag & Drop Side Panel */}
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">Smart Upload Engine</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Upload lecture slides, handwritten photo notes, or syllabus PDFs to compile instant exam notes.
                </p>
              </div>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition flex flex-col items-center justify-center space-y-3 ${
                  dragOver
                    ? 'border-indigo-500 bg-indigo-50/40'
                    : 'border-gray-200 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/20'
                }`}
              >
                <Upload className="h-8 w-8 text-indigo-500" />
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-gray-800 dark:text-gray-300 block">
                    {uploadedFileName || "Drag & Drop PDF or Images"}
                  </span>
                  <span className="text-[10px] text-gray-400 block">Support up to 10MB</span>
                </div>
                <label className="cursor-pointer bg-white dark:bg-slate-800 px-3 py-1.5 border border-gray-200 dark:border-slate-700 rounded-lg text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-gray-50">
                  Select File
                  <input
                    type="file"
                    accept="application/pdf, image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex items-center space-x-2 text-[10px] text-orange-500 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Uploaded files are converted to high-fidelity reference transcripts automatically.</span>
              </div>
            </div>
          </div>

          {/* Generated Notes Outcome */}
          {notesResult && (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-indigo-50/50 dark:bg-slate-800/40 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
                <span className="text-xs font-bold text-gray-800 dark:text-slate-200">{noteType} Outcome</span>
                <button
                  onClick={() => {
                    const element = document.createElement("a");
                    const file = new Blob([notesResult], {type: 'text/plain'});
                    element.href = URL.createObjectURL(file);
                    element.download = `ExamAI_${noteType.replace(/\s+/g, '_')}.md`;
                    document.body.appendChild(element);
                    element.click();
                  }}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-gray-500"
                  title="Download Notes Markdown"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
              <div className="p-6 prose max-w-none text-gray-800 dark:text-gray-200 text-sm leading-relaxed max-h-[500px] overflow-auto whitespace-pre-wrap font-sans">
                {notesResult}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Doubt Solver Panel */}
      {activeSubTab === 'doubt' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
            <form onSubmit={handleSolveDoubt} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Ask Your Exam Doubt</label>
                <textarea
                  value={doubtText}
                  onChange={(e) => setDoubtText(e.target.value)}
                  rows={4}
                  placeholder="Paste questions, copy/paste equation statements, or explain what concept feels confusing..."
                  className="w-full bg-gray-50 dark:bg-slate-800/60 text-sm px-4 py-3 rounded-xl border border-transparent dark:border-slate-700/80 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400">Explanation Rigor & Style</span>
                  <div className="flex space-x-2">
                    {[
                      { id: 'beginner', label: 'Beginner-Friendly' },
                      { id: 'rigorous', label: 'Meticulous/Detailed' },
                      { id: 'shortcut', label: 'Exam Traps & Short cuts' }
                    ].map((style) => (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => setDoubtStyle(style.id)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                          doubtStyle === style.id
                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300'
                            : 'bg-transparent border-gray-200 text-gray-500 dark:border-slate-700 hover:bg-gray-50'
                        }`}
                      >
                        {style.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end">
                  <button
                    type="button"
                    onClick={handleVoiceTrigger}
                    className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl text-gray-500 border border-gray-200 dark:border-slate-700 flex items-center justify-center"
                    title="Mock Voice Input"
                  >
                    <Mic className="h-4 w-4" />
                  </button>
                  <button
                    type="submit"
                    disabled={doubtLoading || !doubtText}
                    className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-xs"
                  >
                    {doubtLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Solving...</span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="h-4 w-4" />
                        <span>Get Step-By-Step Solution</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Doubt Outcome */}
          {doubtResult && (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-emerald-50/50 dark:bg-slate-800/40 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">AI Step-by-Step Explanation</span>
                <button
                  onClick={() => playAudioSimulation(doubtResult)}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-gray-500"
                  title="Read Solution Out Loud"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <div className="p-6 prose max-w-none text-gray-800 dark:text-gray-200 text-sm leading-relaxed max-h-[500px] overflow-auto whitespace-pre-wrap font-sans">
                {doubtResult}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
