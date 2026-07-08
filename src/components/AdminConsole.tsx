import React, { useState } from 'react';
import { 
  Users, 
  HelpCircle, 
  Settings, 
  TrendingUp, 
  ShieldAlert, 
  Plus, 
  Check, 
  Clock, 
  DollarSign, 
  Layers 
} from 'lucide-react';

export default function AdminConsole() {
  const [activeSubSection, setActiveSubSection] = useState<'users' | 'questions' | 'billing'>('users');
  const [mockUsers, setMockUsers] = useState([
    { uid: 'u1', name: 'Siddharth Mehta', email: 'sid.m@outlook.com', grade: 'Class 12', status: 'Premium', joinDate: '2026-05-12' },
    { uid: 'u2', name: 'Priya Sharma', email: 'priya.sharma@gmail.com', grade: 'Class 12', status: 'Premium', joinDate: '2026-06-01' },
    { uid: 'u3', name: 'Abhiram CS', email: 'abhiramcs2000@gmail.com', grade: 'Class 12', status: 'Free Tier', joinDate: '2026-07-01' },
    { uid: 'u4', name: 'Aditya Sen', email: 'aditya.sen@gmail.com', grade: 'Class 11', status: 'Free Tier', joinDate: '2026-07-04' }
  ]);

  const [questionsBank, setQuestionsBank] = useState([
    { qid: 'q1', topic: 'Thermodynamics', question: 'State the second law of thermodynamics.', difficulty: 'Medium', approved: true },
    { qid: 'q2', topic: 'Organic Chemistry', question: 'What is the nucleophilic substitution rate?', difficulty: 'Hard', approved: true },
    { qid: 'q3', topic: 'Calculus Integrations', question: 'Solve integral of sin(x)*cos(x) dx.', difficulty: 'Easy', approved: false },
    { qid: 'q4', topic: 'Quantum Physics', question: 'Explain uncertainty principle formulas.', difficulty: 'Hard', approved: false }
  ]);

  const toggleApproval = (qid: string) => {
    setQuestionsBank((prev) => prev.map((q) => {
      if (q.qid === qid) {
        return { ...q, approved: !q.approved };
      }
      return q;
    }));
  };

  const handleUpdateStatus = (uid: string) => {
    setMockUsers((prev) => prev.map((u) => {
      if (u.uid === uid) {
        return { ...u, status: u.status === 'Premium' ? 'Free Tier' : 'Premium' };
      }
      return u;
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2.5 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-xl">
          <Settings className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Admin Management Console
          </h2>
          <p className="text-sm text-gray-500" id="desc-admin">
            Simulated administrative oversight of user subscription logs, question repositories, and systems metrics.
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Total Enrolled</span>
            <Users className="h-5 w-5 text-indigo-600" />
          </div>
          <span className="text-2xl font-extrabold text-gray-950 dark:text-white mt-1 block">14,240</span>
          <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">&uarr; +12% growth this week</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Question Bank Size</span>
            <HelpCircle className="h-5 w-5 text-indigo-600" />
          </div>
          <span className="text-2xl font-extrabold text-gray-950 dark:text-white mt-1 block">3,450</span>
          <span className="text-[10px] text-indigo-500 font-semibold mt-1 block">94% automated AI generation approval rate</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Premium Users</span>
            <TrendingUp className="h-5 w-5 text-indigo-600" />
          </div>
          <span className="text-2xl font-extrabold text-gray-950 dark:text-white mt-1 block">4,120</span>
          <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">&uarr; 34% active conversion</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">API Health Status</span>
            <Clock className="h-5 w-5 text-emerald-600" />
          </div>
          <span className="text-2xl font-extrabold text-emerald-600 mt-1 block">99.98%</span>
          <span className="text-[10px] text-gray-400 mt-1 block">Latency: 120ms</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-800">
        <button
          onClick={() => setActiveSubSection('users')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition ${
            activeSubSection === 'users'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500'
          }`}
        >
          User Registry ({mockUsers.length})
        </button>
        <button
          onClick={() => setActiveSubSection('questions')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition ${
            activeSubSection === 'questions'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-gray-500'
          }`}
        >
          AI Question Management ({questionsBank.length})
        </button>
      </div>

      {/* Registry content */}
      {activeSubSection === 'users' && (
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-gray-300 font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Grade</th>
                  <th className="p-4">Subscription</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 text-gray-700 dark:text-gray-300">
                {mockUsers.map((user) => (
                  <tr key={user.uid} className="hover:bg-slate-50/50">
                    <td className="p-4 font-semibold">{user.name}</td>
                    <td className="p-4">{user.email}</td>
                    <td className="p-4">{user.grade}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-sm font-bold text-[10px] uppercase ${
                        user.status === 'Premium' 
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400' 
                          : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-gray-400'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleUpdateStatus(user.uid)}
                        className="text-indigo-600 font-semibold hover:underline"
                      >
                        Toggle Premium
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI Questions Management */}
      {activeSubSection === 'questions' && (
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-800/60 text-gray-500 dark:text-gray-300 font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4">Topic</th>
                  <th className="p-4">Question</th>
                  <th className="p-4">Difficulty</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-gray-700 dark:text-gray-300">
                {questionsBank.map((q) => (
                  <tr key={q.qid} className="hover:bg-slate-50/50">
                    <td className="p-4 font-semibold">{q.topic}</td>
                    <td className="p-4 truncate max-w-xs">{q.question}</td>
                    <td className="p-4 font-semibold text-indigo-600">{q.difficulty}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-sm font-bold text-[10px] uppercase ${
                        q.approved 
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400' 
                          : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'
                      }`}>
                        {q.approved ? 'Live' : 'Pending'}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => toggleApproval(q.qid)}
                        className="text-indigo-600 font-semibold hover:underline"
                      >
                        {q.approved ? 'Revoke Approval' : 'Approve Question'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
