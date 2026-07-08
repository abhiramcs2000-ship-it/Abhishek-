import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Flame, 
  Sparkles, 
  BookOpen, 
  Search, 
  HelpCircle, 
  Trophy as BadgeIcon, 
  Activity, 
  Users, 
  Clock, 
  Calendar, 
  Lock, 
  User, 
  LogOut, 
  Shield, 
  Settings, 
  Database,
  Moon,
  Sun
} from 'lucide-react';

import DashboardView from './components/DashboardView';
import SmartSearchView from './components/SmartSearchView';
import PracticeView from './components/PracticeView';
import MockTestCenter from './components/MockTestCenter';
import GamificationVoice from './components/GamificationVoice';
import ArchitectureView from './components/ArchitectureView';
import AdminConsole from './components/AdminConsole';
import { UserProfile, RecentActivity } from './types';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Authenticated User State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    uid: 'u3',
    fullName: 'Abhiram CS',
    email: 'abhiramcs2000@gmail.com',
    mobileNumber: '9876543210',
    classGrade: 'Class 12',
    examType: 'JEE Advanced',
    profilePhoto: '',
    studyGoals: 'Score 99.8 Percentile in IIT JEE Prep',
    targetExamDate: '2026-10-15',
    streak: 4,
    xpPoints: 350,
    badges: ['First Steps', 'Accuracy Guru']
  });

  // Navigation state
  const [currentView, setCurrentView] = useState<'dashboard' | 'tools' | 'practice' | 'mocks' | 'xp' | 'db' | 'admin'>('dashboard');

  // Interactive local states (Streak, XP, Activity log)
  const [activities, setActivities] = useState<RecentActivity[]>([
    { id: 'a1', title: 'Calculated Relativistic Momentum formulas', timestamp: '12 mins ago', xpEarned: 20, type: 'search' },
    { id: 'a2', title: 'Finished Spaced Repetition Chemistry cards', timestamp: '1 hour ago', xpEarned: 40, type: 'flashcard' },
    { id: 'a3', title: 'Completed Electrostatics Practice mock quiz', timestamp: '3 hours ago', xpEarned: 100, type: 'quiz' }
  ]);

  // Auth form states
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot' | 'otp'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authGrade, setAuthGrade] = useState('Class 12');
  const [authExam, setAuthExam] = useState('JEE Advanced');
  const [authGoals, setAuthGoals] = useState('');
  const [authDate, setAuthDate] = useState('2026-10-15');
  const [otpCode, setOtpCode] = useState('');

  // Apply dark class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleAddXp = (amount: number) => {
    setUserProfile((prev) => ({
      ...prev,
      xpPoints: prev.xpPoints + amount
    }));
  };

  const handleAddActivity = (title: string, xp: number, type: any) => {
    const newActivity: RecentActivity = {
      id: Math.random().toString(),
      title,
      timestamp: 'Just Now',
      xpEarned: xp,
      type
    };
    setActivities((prev) => [newActivity, ...prev]);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'login') {
      if (authEmail && authPassword) {
        setUserProfile((prev) => ({
          ...prev,
          email: authEmail,
          fullName: authEmail.split('@')[0].toUpperCase()
        }));
        setIsLoggedIn(true);
      }
    } else if (authMode === 'signup') {
      setUserProfile({
        uid: Math.random().toString(),
        fullName: authName || 'New Student',
        email: authEmail || 'student@examai.com',
        mobileNumber: authPhone || '9999999999',
        classGrade: authGrade,
        examType: authExam,
        profilePhoto: '',
        studyGoals: authGoals || 'Score Top Rank',
        targetExamDate: authDate || '2026-10-15',
        streak: 1,
        xpPoints: 100
      });
      setAuthMode('otp');
    } else if (authMode === 'otp') {
      setIsLoggedIn(true);
    }
  };

  // Calculate days left to target exam
  const getDaysLeft = () => {
    const target = new Date(userProfile.targetExamDate);
    const today = new Date();
    const diff = target.getTime() - today.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  // Profile Edit Modal
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState(userProfile.fullName);
  const [editGoals, setEditGoals] = useState(userProfile.studyGoals);
  const [editExam, setEditExam] = useState(userProfile.examType);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfile((prev) => ({
      ...prev,
      fullName: editName,
      studyGoals: editGoals,
      examType: editExam
    }));
    setShowProfileModal(false);
  };

  if (!isLoggedIn) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 p-6 font-sans transition ${theme === 'dark' ? 'dark' : ''}`}>
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-8 rounded-3xl shadow-xs space-y-6">
          <div className="text-center space-y-2">
            <div className="h-12 w-12 rounded-2xl bg-indigo-600 text-white font-extrabold flex items-center justify-center text-xl mx-auto shadow-xs">
              E
            </div>
            <h1 className="text-2xl font-extrabold text-gray-950 dark:text-white">Welcome to ExamAI</h1>
            <p className="text-xs text-gray-400">Your AI-powered study assistant & exam simulator</p>
          </div>

          {authMode === 'login' && (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Email Address</label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="e.g., student@outlook.com"
                  className="w-full text-xs px-4 py-2.5 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Secret Password</label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full text-xs px-4 py-2.5 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl border border-transparent dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setAuthMode('forgot')}
                  className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Log In
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-gray-100 dark:border-slate-800"></div>
                <span className="flex-shrink mx-4 text-[10px] text-gray-400 font-semibold uppercase">Or</span>
                <div className="flex-grow border-t border-gray-100 dark:border-slate-800"></div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setUserProfile((prev) => ({
                    ...prev,
                    fullName: 'Google User',
                    email: 'google.student@gmail.com'
                  }));
                  setIsLoggedIn(true);
                }}
                className="w-full py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white font-bold text-xs rounded-xl transition flex items-center justify-center space-x-2"
              >
                <span>Sign in with Google</span>
              </button>

              <p className="text-[11px] text-center text-gray-400">
                New to ExamAI?{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                >
                  Create Account
                </button>
              </p>
            </form>
          )}

          {authMode === 'signup' && (
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Abhiram CS"
                    className="w-full text-xs px-4 py-2 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Mobile</label>
                  <input
                    type="tel"
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full text-xs px-4 py-2 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Email</label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="student@outlook.com"
                  className="w-full text-xs px-4 py-2 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Class</label>
                  <select
                    value={authGrade}
                    onChange={(e) => setAuthGrade(e.target.value)}
                    className="w-full text-xs px-4 py-2 bg-gray-50 dark:bg-slate-850 text-gray-800 dark:text-slate-200 rounded-xl"
                  >
                    <option value="Class 12">Class 12</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 10">Class 10</option>
                    <option value="College Undergraduate">College UG</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Target Exam</label>
                  <select
                    value={authExam}
                    onChange={(e) => setAuthExam(e.target.value)}
                    className="w-full text-xs px-4 py-2 bg-gray-50 dark:bg-slate-850 text-gray-800 dark:text-slate-200 rounded-xl"
                  >
                    <option value="JEE Advanced">JEE Advanced</option>
                    <option value="JEE Main">JEE Main</option>
                    <option value="NEET Prep">NEET Prep</option>
                    <option value="SAT Reasoning">SAT Reasoning</option>
                    <option value="UPSC Civil Services">UPSC Exam</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Study Goals</label>
                <input
                  type="text"
                  value={authGoals}
                  onChange={(e) => setAuthGoals(e.target.value)}
                  placeholder="e.g., Score 99.8 percentile"
                  className="w-full text-xs px-4 py-2 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Target Exam Date</label>
                <input
                  type="date"
                  value={authDate}
                  onChange={(e) => setAuthDate(e.target.value)}
                  className="w-full text-xs px-4 py-2 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Sign Up & Generate OTP Verification
              </button>

              <p className="text-[11px] text-center text-gray-400 pt-1">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                >
                  Log In
                </button>
              </p>
            </form>
          )}

          {authMode === 'forgot' && (
            <div className="space-y-4">
              <p className="text-xs text-gray-400">Enter your email and we'll transmit a premium reset link.</p>
              <input
                type="email"
                placeholder="student@outlook.com"
                className="w-full text-xs px-4 py-2.5 bg-gray-50 rounded-xl"
              />
              <button
                onClick={() => setAuthMode('login')}
                className="w-full py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl"
              >
                Transmit Reset Link
              </button>
            </div>
          )}

          {authMode === 'otp' && (
            <div className="space-y-4 text-center">
              <span className="text-xs font-bold text-indigo-600">OTP Code Transmitted to registered mobile number</span>
              <input
                type="text"
                placeholder="4-digit PIN (e.g., 1234)"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full text-center tracking-widest text-lg font-bold py-3 bg-gray-50 rounded-xl"
              />
              <button
                onClick={() => setIsLoggedIn(true)}
                className="w-full py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl"
              >
                Verify & Enter ExamAI
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans bg-gray-50/50 dark:bg-slate-950 text-gray-950 dark:text-gray-100 transition ${theme === 'dark' ? 'dark' : ''}`}>
      {/* HEADER LOGO & STATS TRACKER BAR */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800/80 px-6 py-3.5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 bg-indigo-600 text-white font-extrabold flex items-center justify-center rounded-xl text-base shadow-xs">
            E
          </div>
          <div className="space-y-0.5">
            <span className="font-extrabold text-sm tracking-tight block">ExamAI Studio</span>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">JEE / NEET Prep Assistant</span>
          </div>
        </div>

        {/* User live performance indicators */}
        <div className="hidden lg:flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-indigo-600 dark:text-indigo-400">
              <Trophy className="h-4 w-4" />
            </div>
            <div className="text-left">
              <span className="text-[9px] text-gray-400 block font-bold uppercase">Study Level</span>
              <span className="text-xs font-extrabold block">Level {Math.floor(userProfile.xpPoints / 200) + 1} ({userProfile.xpPoints} XP)</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-orange-50 dark:bg-orange-950/40 rounded-lg text-orange-500">
              <Flame className="h-4 w-4 animate-bounce" />
            </div>
            <div className="text-left">
              <span className="text-[9px] text-gray-400 block font-bold uppercase">Daily Streak</span>
              <span className="text-xs font-extrabold block">{userProfile.streak} Days Streak</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg text-emerald-600 dark:text-emerald-400">
              <Calendar className="h-4 w-4" />
            </div>
            <div className="text-left">
              <span className="text-[9px] text-gray-400 block font-bold uppercase">Target Exam</span>
              <span className="text-xs font-extrabold block">{getDaysLeft()} Days Left</span>
            </div>
          </div>
        </div>

        {/* Profile & Dark Toggle controls */}
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl text-gray-500"
            title="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <div className="h-8 w-px bg-gray-100 dark:bg-slate-800" />

          {/* User profile details drop menu */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setEditName(userProfile.fullName);
                setEditGoals(userProfile.studyGoals);
                setEditExam(userProfile.examType);
                setShowProfileModal(true);
              }}
              className="flex items-center space-x-2 hover:bg-gray-50 dark:hover:bg-slate-800 p-1.5 rounded-xl text-left transition"
              title="Edit Profile"
            >
              <div className="h-7 w-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                {userProfile.fullName.charAt(0)}
              </div>
              <div className="hidden md:block">
                <span className="text-xs font-bold text-gray-900 dark:text-white block">{userProfile.fullName}</span>
                <span className="text-[10px] text-gray-400 block">{userProfile.classGrade}</span>
              </div>
            </button>

            <button
              onClick={() => setIsLoggedIn(false)}
              className="p-2 text-gray-400 hover:text-red-500 rounded-xl"
              title="Logout session"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* VIEW LAYOUT & SIDEBAR NAVIGATION */}
      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-64 shrink-0 space-y-2">
          {[
            { id: 'dashboard', label: 'Student Dashboard', icon: Trophy },
            { id: 'tools', label: 'AI Study Suite', icon: Search },
            { id: 'practice', label: 'Practice Suite', icon: BookOpen },
            { id: 'mocks', label: 'Mock Test Center', icon: Clock },
            { id: 'xp', label: 'Leaderboard & XP', icon: Trophy },
            { id: 'db', label: 'Firestore Schema & Rules', icon: Database },
            { id: 'admin', label: 'Admin Oversight', icon: Shield }
          ].map((nav) => {
            const Icon = nav.icon;
            const isActive = currentView === nav.id;
            return (
              <button
                key={nav.id}
                onClick={() => setCurrentView(nav.id as any)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition text-left cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{nav.label}</span>
              </button>
            );
          })}

          <div className="pt-6">
            <div className="p-4 bg-indigo-50/50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl space-y-2 text-center">
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">Daily Study Goal</span>
              <p className="text-xs text-gray-500 leading-normal font-medium">Complete at least 1 mock test & quiz today to keep streak active.</p>
              <div className="pt-1.5 flex justify-center">
                <span className="text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 px-2.5 py-0.5 rounded-sm font-bold uppercase">Active Challenge</span>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN BODY WINDOW */}
        <main className="flex-1 min-w-0">
          {currentView === 'dashboard' && (
            <DashboardView 
              userProfile={userProfile} 
              updateUserProfile={(updated) => setUserProfile((p) => ({ ...p, ...updated }))}
              recentActivities={activities}
              onNavigate={(view: any) => setCurrentView(view as any)} 
            />
          )}

          {currentView === 'tools' && (
            <SmartSearchView 
              onAddXp={handleAddXp} 
              onAddActivity={handleAddActivity} 
            />
          )}

          {currentView === 'practice' && (
            <PracticeView 
              onAddXp={handleAddXp} 
              onAddActivity={handleAddActivity} 
            />
          )}

          {currentView === 'mocks' && (
            <MockTestCenter 
              onAddXp={handleAddXp} 
              onAddActivity={handleAddActivity} 
            />
          )}

          {currentView === 'xp' && (
            <GamificationVoice 
              userProfile={userProfile} 
            />
          )}

          {currentView === 'db' && (
            <div className="space-y-4">
              <div className="bg-amber-50 dark:bg-slate-900 border border-amber-100 dark:border-slate-800/80 p-5 rounded-2xl flex items-start space-x-3">
                <Shield className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-amber-800 dark:text-amber-400">Database & Rule Compliance Active</h4>
                  <p className="text-xs text-gray-500 leading-normal">
                    This system leverages real Google Cloud Run Firestore instance parameters. Review schemas, indexes, and full production-ready hardened rules below.
                  </p>
                </div>
              </div>
              <ArchitectureView />
            </div>
          )}

          {currentView === 'admin' && (
            <AdminConsole />
          )}
        </main>
      </div>

      {/* PROFILE EDIT MODAL */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 animate-fade-in text-left">
            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">Modify Student Profile</h3>
            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-transparent dark:border-slate-700 text-gray-950 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Study Focus Goals</label>
                <input
                  type="text"
                  value={editGoals}
                  onChange={(e) => setEditGoals(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-transparent dark:border-slate-700 text-gray-950 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Target Exam Type</label>
                <input
                  type="text"
                  value={editExam}
                  onChange={(e) => setEditExam(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-transparent dark:border-slate-700 text-gray-950 dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 hover:bg-gray-100 rounded-lg text-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold"
                >
                  Save Profile changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
