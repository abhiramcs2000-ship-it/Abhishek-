import React, { useState } from 'react';
import { 
  Trophy, 
  Flame, 
  Award, 
  User, 
  Volume2, 
  Mic, 
  Play, 
  Square, 
  Compass, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { Achievement, UserProfile } from '../types';

interface GamificationVoiceProps {
  userProfile: UserProfile;
}

export default function GamificationVoice({ userProfile }: GamificationVoiceProps) {
  const [activeTab, setActiveTab] = useState<'gamification' | 'voice'>('gamification');
  const [voiceQuery, setVoiceQuery] = useState('');
  const [voiceExplanation, setVoiceExplanation] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Gamification Data
  const achievements: Achievement[] = [
    { id: '1', title: 'First Steps', description: 'Generated your first custom study notes.', icon: 'BookOpen', unlocked: true, xpAwarded: 100 },
    { id: '2', title: 'Streak Master', description: 'Maintained a study streak of 3 days.', icon: 'Flame', unlocked: userProfile.streak >= 3, xpAwarded: 150 },
    { id: '3', title: 'Accuracy Guru', description: 'Scored 100% on any practice exam quiz.', icon: 'Trophy', unlocked: true, xpAwarded: 200 },
    { id: '4', title: 'Doubt Crusher', description: 'Solved a complex question using AI Doubt Solver.', icon: 'HelpCircle', unlocked: true, xpAwarded: 120 },
    { id: '5', title: 'Mind Mapper', description: 'Mapped out a full subject outline hierarchy.', icon: 'FolderTree', unlocked: false, xpAwarded: 180 }
  ];

  const leaderboard = [
    { rank: 1, name: 'Siddharth M.', grade: 'Class 12', xp: 2450, streak: 12, avatar: 'SM' },
    { rank: 2, name: 'Priya Sharma', grade: 'Class 12', xp: 2120, streak: 8, avatar: 'PS' },
    { rank: 3, name: userProfile.fullName + " (You)", grade: userProfile.classGrade, xp: userProfile.xpPoints, streak: userProfile.streak, avatar: 'U', isCurrent: true },
    { rank: 4, name: 'Aditya Sen', grade: 'Class 11', xp: 1340, streak: 4, avatar: 'AS' },
    { rank: 5, name: 'Neha Gupta', grade: 'Class 12', xp: 980, streak: 2, avatar: 'NG' }
  ];

  const dailyChallenges = [
    { id: 'c1', title: 'Formulas Sprint', desc: 'Read study formulas for 10 minutes.', reward: '50 XP', completed: true },
    { id: 'c2', title: 'Quiz Whiz', desc: 'Score at least 80% on a Science Quiz.', reward: '100 XP', completed: false },
    { id: 'c3', title: 'Doubt Solver', desc: 'Ask 1 detailed concept doubt today.', reward: '40 XP', completed: true }
  ];

  // Voice Speech simulation
  const handleVoiceListen = () => {
    setIsListening(true);
    setVoiceQuery("Listening...");
    setTimeout(() => {
      const simulatedVoicePhrases = [
        "Explain the law of conservation of momentum.",
        "Derive the quadratic formula step by step.",
        "Explain photosynthesis phase 1.",
        "What is the difference between TCP and UDP?"
      ];
      const randomPhrase = simulatedVoicePhrases[Math.floor(Math.random() * simulatedVoicePhrases.length)];
      setVoiceQuery(randomPhrase);
      setIsListening(false);
      handleVoiceExplain(randomPhrase);
    }, 2500);
  };

  const handleVoiceExplain = async (phrase: string) => {
    setVoiceExplanation(null);
    try {
      const res = await fetch('/api/gemini/solve-doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doubtText: phrase, explanationStyle: 'beginner' })
      });
      const data = await res.json();
      setVoiceExplanation(data.answer);
    } catch (err: any) {
      setVoiceExplanation("Voice explanation error: " + err.message);
    }
  };

  const handleSpeakText = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const cleanText = text.replace(/[#*`_-]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText.substring(0, 300));
        utterance.onend = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      }
    } else {
      alert("Text to speech not supported in this iframe environment.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('gamification')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activeTab === 'gamification'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="btn-sub-gamification"
        >
          <Trophy className="h-4.5 w-4.5" />
          <span>XP & Gamification</span>
        </button>

        <button
          onClick={() => setActiveTab('voice')}
          className={`flex items-center space-x-2 pb-3 px-4 font-bold text-sm border-b-2 transition ${
            activeTab === 'voice'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
          }`}
          id="btn-sub-voice"
        >
          <Volume2 className="h-4.5 w-4.5" />
          <span>AI Voice Tutor</span>
        </button>
      </div>

      {/* GAMIFICATION MODE */}
      {activeTab === 'gamification' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Unlocked Achievements List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
                <Award className="h-5 w-5 text-indigo-600" />
                <span>Unlocked Achievements & Badges</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {achievements.map((ach) => (
                  <div key={ach.id} className={`p-4 rounded-xl border flex items-start space-x-3 transition ${
                    ach.unlocked 
                      ? 'bg-indigo-50/40 border-indigo-100 dark:bg-indigo-950/20 dark:border-indigo-950' 
                      : 'bg-gray-50 border-gray-100 opacity-60 dark:bg-slate-800/40 dark:border-slate-800'
                  }`}>
                    <div className={`p-2.5 rounded-xl ${ach.unlocked ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-400 dark:bg-slate-700'}`}>
                      <Trophy className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-gray-900 dark:text-white">{ach.title}</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{ach.description}</p>
                      <span className="text-[10px] text-emerald-600 font-bold block pt-1">+{ach.xpAwarded} XP</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Daily Challenges */}
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
                <Compass className="h-5 w-5 text-indigo-600" />
                <span>Daily Challenge Quest Board</span>
              </h3>

              <div className="space-y-3">
                {dailyChallenges.map((challenge) => (
                  <div key={challenge.id} className="p-3.5 bg-gray-50 dark:bg-slate-800/40 rounded-xl flex items-center justify-between border border-transparent hover:border-gray-100">
                    <div className="space-y-0.5">
                      <span className="font-bold text-sm text-gray-900 dark:text-white flex items-center space-x-2">
                        <span>{challenge.title}</span>
                        {challenge.completed && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-sm">Done</span>
                        )}
                      </span>
                      <p className="text-xs text-gray-400">{challenge.desc}</p>
                    </div>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{challenge.reward}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Leaderboards */}
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-xs space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <Flame className="h-5 w-5 text-orange-500" />
              <span>National Leaderboard</span>
            </h3>

            <div className="space-y-3">
              {leaderboard.map((student) => (
                <div key={student.rank} className={`flex items-center justify-between p-3 rounded-xl border ${
                  student.isCurrent 
                    ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950/30 dark:border-indigo-900/60' 
                    : 'border-transparent bg-gray-50/50 dark:bg-slate-800/30'
                }`}>
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold text-gray-400 w-4">#{student.rank}</span>
                    <div className="h-8 w-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                      {student.avatar}
                    </div>
                    <div className="space-y-0.5">
                      <span className="font-bold text-xs text-gray-950 dark:text-white block">{student.name}</span>
                      <span className="text-[10px] text-gray-400 block">{student.grade}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-xs text-gray-900 dark:text-white block">{student.xp} XP</span>
                    <span className="text-[9px] text-orange-500 font-bold block">{student.streak} Days streak</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AI VOICE TUTOR MODE */}
      {activeTab === 'voice' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-8 rounded-2xl shadow-xs text-center space-y-6 max-w-xl mx-auto">
            <Volume2 className="h-14 w-14 text-indigo-600 mx-auto" />
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">AI Voice-Based Tutoring & Search</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Experience voice-to-text querying and read summaries out loud. Tap the mic below to simulate voice-search inputs.
              </p>
            </div>

            {/* Voice query display */}
            <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl font-mono text-xs text-gray-600 dark:text-gray-300 min-h-[48px] flex items-center justify-center">
              {voiceQuery || "Your voice input transcript will appear here..."}
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={handleVoiceListen}
                disabled={isListening}
                className={`p-4 rounded-full flex items-center justify-center transition ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                <Mic className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Voice explanation response */}
          {voiceExplanation && (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-indigo-50/50 dark:bg-slate-800/40 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
                <span className="text-xs font-bold text-gray-800 dark:text-slate-200">AI Voice Explanation</span>
                <button
                  onClick={() => handleSpeakText(voiceExplanation)}
                  className={`flex items-center space-x-1 text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                    isSpeaking 
                      ? 'bg-red-50 text-red-600 border-red-200' 
                      : 'bg-white text-indigo-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <Square className="h-3.5 w-3.5" />
                      <span>Stop Voice</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Listen Explanation</span>
                    </>
                  )}
                </button>
              </div>
              <div className="p-6 prose max-w-none text-gray-800 dark:text-gray-200 text-sm leading-relaxed max-h-[500px] overflow-auto whitespace-pre-wrap font-sans">
                {voiceExplanation}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
