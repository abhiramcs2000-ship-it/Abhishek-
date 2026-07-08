import React, { useState } from 'react';
import { 
  Flame, 
  Calendar, 
  Trophy, 
  ChevronRight, 
  BookOpen, 
  ArrowUpRight, 
  Edit3, 
  User, 
  Save, 
  TrendingUp, 
  Sparkles, 
  AlertCircle 
} from 'lucide-react';
import { UserProfile, RecentActivity } from '../types';

interface DashboardViewProps {
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  recentActivities: RecentActivity[];
  onNavigate: (tab: string) => void;
}

export default function DashboardView({ 
  userProfile, 
  updateUserProfile, 
  recentActivities, 
  onNavigate 
}: DashboardViewProps) {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [formName, setFormName] = useState(userProfile.fullName);
  const [formGrade, setFormGrade] = useState(userProfile.classGrade);
  const [formExam, setFormExam] = useState(userProfile.examType);
  const [formGoals, setFormGoals] = useState(userProfile.studyGoals);
  const [formDate, setFormDate] = useState(userProfile.targetExamDate);

  // Calculate days left
  const calculateDaysLeft = (targetDateStr: string) => {
    const target = new Date(targetDateStr);
    const today = new Date();
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      fullName: formName,
      classGrade: formGrade,
      examType: formExam,
      studyGoals: formGoals,
      targetExamDate: formDate
    });
    setIsEditingProfile(false);
  };

  const daysLeft = calculateDaysLeft(userProfile.targetExamDate);

  // Recommendations based on exam type and goals
  const studyRecommendations = [
    { id: '1', title: `High-yield ${userProfile.examType} Revision`, desc: 'Based on last-year trend analysis, revise critical high-probability formulas.', action: 'Search Formula Pack', tab: 'search' },
    { id: '2', title: `Strengthen your weak topic: Mathematics/Mechanics`, desc: 'Take a medium difficulty custom MCQ quiz to boost your confidence and accuracy.', action: 'Start Practice Quiz', tab: 'practice' },
    { id: '3', title: `Unlock 'Streak Master' Badge`, desc: 'Study for at least 15 more minutes today to extend your streak and gain +50 XP.', action: 'Study Notes Now', tab: 'search' }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 text-white rounded-3xl p-6 shadow-md relative overflow-hidden" id="welcome-banner">
        <div className="absolute right-0 bottom-0 top-0 opacity-10 flex items-center justify-center pointer-events-none">
          <Sparkles className="h-48 w-48" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 bg-white/10 text-indigo-100 text-xs px-3 py-1 rounded-full w-fit">
              <Sparkles className="h-3 w-3" />
              <span className="font-medium tracking-wide">AI Recommendation Engine Online</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Ready to crush your exams, {userProfile.fullName}?
            </h1>
            <p className="text-indigo-100 text-sm max-w-xl">
              Target: <span className="font-semibold">{userProfile.examType}</span> &bull; Grade: <span className="font-semibold">{userProfile.classGrade}</span> &bull; Goal: <span className="italic">"{userProfile.studyGoals}"</span>
            </p>
          </div>
          <button 
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="flex items-center space-x-2 bg-white text-indigo-700 hover:bg-indigo-50 font-medium px-4 py-2.5 rounded-xl transition shadow-xs text-sm cursor-pointer"
            id="btn-edit-goals"
          >
            <Edit3 className="h-4 w-4" />
            <span>Customize Goals</span>
          </button>
        </div>
      </div>

      {/* Editing Form Overlay */}
      {isEditingProfile && (
        <div className="bg-slate-50 dark:bg-slate-900/60 p-6 rounded-3xl border border-indigo-100 dark:border-indigo-950/40 animate-fade-in">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <User className="h-5 w-5 text-indigo-600" />
              <span>Customize Your Exam Profile</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Full Name</label>
                <input 
                  type="text" 
                  value={formName} 
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 text-sm px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Grade/Class</label>
                <input 
                  type="text" 
                  value={formGrade} 
                  onChange={(e) => setFormGrade(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 text-sm px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Target Exam Name</label>
                <input 
                  type="text" 
                  value={formExam} 
                  onChange={(e) => setFormExam(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 text-sm px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Target Exam Date</label>
                <input 
                  type="date" 
                  value={formDate} 
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 text-sm px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Primary Study Goals</label>
                <textarea 
                  value={formGoals} 
                  onChange={(e) => setFormGoals(e.target.value)}
                  rows={2}
                  className="w-full bg-white dark:bg-slate-800 text-sm px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button 
                type="button" 
                onClick={() => setIsEditingProfile(false)}
                className="px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-800"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-medium transition"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Profile</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="bento-grid">
        {/* Streak card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block">Daily Study Streak</span>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-extrabold text-gray-950 dark:text-white">{userProfile.streak}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">days</span>
            </div>
            <span className="text-xs text-orange-500 dark:text-orange-400 font-medium flex items-center space-x-1">
              <span>Next goal: 7 days streak!</span>
            </span>
          </div>
          <div className="p-3 bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400 rounded-xl">
            <Flame className="h-6 w-6" />
          </div>
        </div>

        {/* Exam Countdown Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block">Days Untill Exam</span>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-extrabold text-gray-950 dark:text-white">{daysLeft}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">days left</span>
            </div>
            <span className="text-xs text-indigo-500 dark:text-indigo-400 font-medium flex items-center space-x-1">
              <span>Date: {userProfile.targetExamDate}</span>
            </span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-xl">
            <Calendar className="h-6 w-6" />
          </div>
        </div>

        {/* XP Points Score Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block">Experience Points</span>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-extrabold text-gray-950 dark:text-white">{userProfile.xpPoints}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">XP</span>
            </div>
            <span className="text-xs text-emerald-500 dark:text-emerald-400 font-medium flex items-center space-x-1">
              <span>Level: {Math.floor(userProfile.xpPoints / 250) + 1} &bull; Next Level: {250 - (userProfile.xpPoints % 250)} XP</span>
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 rounded-xl">
            <Trophy className="h-6 w-6" />
          </div>
        </div>

        {/* Modules completion Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 block">Smart Study Badges</span>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-extrabold text-gray-950 dark:text-white">{userProfile.badges.length}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">earned</span>
            </div>
            <span className="text-xs text-violet-500 dark:text-violet-400 font-medium flex items-center space-x-1">
              <span>Unlock cards to win more</span>
            </span>
          </div>
          <div className="p-3 bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400 rounded-xl">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Weak/Strong & AI recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: AI Recommendations */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800/80 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                <h3 className="font-bold text-gray-900 dark:text-white">Active AI Recommendations</h3>
              </div>
              <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-2 py-1 rounded-md">Realtime</span>
            </div>
            <div className="space-y-4">
              {studyRecommendations.map((rec) => (
                <div key={rec.id} className="flex items-start justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl hover:border-indigo-200 border border-transparent transition">
                  <div className="space-y-1 pr-4">
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white">{rec.title}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{rec.desc}</p>
                  </div>
                  <button 
                    onClick={() => onNavigate(rec.tab)}
                    className="flex items-center space-x-1 text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                  >
                    <span>Launch</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800/80 p-6 shadow-xs">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Quick Study Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <button 
                onClick={() => onNavigate('search')} 
                className="p-4 bg-gray-50 hover:bg-indigo-50 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 rounded-xl transition flex flex-col items-center justify-center space-y-2 text-center"
              >
                <div className="p-2.5 bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 rounded-xl">
                  <BookOpen className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">AI Notes Gen</span>
              </button>

              <button 
                onClick={() => onNavigate('practice')} 
                className="p-4 bg-gray-50 hover:bg-orange-50 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 rounded-xl transition flex flex-col items-center justify-center space-y-2 text-center"
              >
                <div className="p-2.5 bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400 rounded-xl">
                  <Trophy className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">AI Quiz Maker</span>
              </button>

              <button 
                onClick={() => onNavigate('practice')} 
                className="p-4 bg-gray-50 hover:bg-violet-50 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 rounded-xl transition flex flex-col items-center justify-center space-y-2 text-center"
              >
                <div className="p-2.5 bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400 rounded-xl">
                  <Sparkles className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">Flashcards</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Weak/Strong topics & Recent Feed */}
        <div className="space-y-6">
          {/* Weak / Strong Topics Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800/80 p-6 shadow-xs">
            <div className="flex items-center space-x-2 mb-4">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              <h3 className="font-bold text-gray-900 dark:text-white">Performance Analytics</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-sm block w-fit mb-2">Strong Topics</span>
                <ul className="space-y-1.5 text-xs text-gray-700 dark:text-gray-300">
                  <li className="flex items-center justify-between">
                    <span>&bull; Mechanics & Thermodynamics</span>
                    <span className="font-bold text-emerald-600">92%</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>&bull; Organic Chemistry Essentials</span>
                    <span className="font-bold text-emerald-600">88%</span>
                  </li>
                </ul>
              </div>

              <div className="pt-2 border-t border-gray-100 dark:border-slate-800">
                <span className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 px-2 py-0.5 rounded-sm block w-fit mb-2">Weak Topics (Needs Focus)</span>
                <ul className="space-y-1.5 text-xs text-gray-700 dark:text-gray-300">
                  <li className="flex items-center justify-between">
                    <span>&bull; Quantum Physics Definitions</span>
                    <span className="font-bold text-red-600">54%</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>&bull; Calculus Integrations</span>
                    <span className="font-bold text-red-600">61%</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Recent Activity Log */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800/80 p-6 shadow-xs">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Recent Activities</h3>
            <div className="space-y-3">
              {recentActivities.slice(0, 4).map((activity) => (
                <div key={activity.id} className="flex justify-between items-center text-xs">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-gray-900 dark:text-white block">{activity.title}</span>
                    <span className="text-[10px] text-gray-400">{activity.timestamp}</span>
                  </div>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">+{activity.xpEarned} XP</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
