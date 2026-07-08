import React, { useState } from 'react';
import { 
  FolderTree, 
  Database, 
  ShieldCheck, 
  Rocket, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronRight, 
  Layers 
} from 'lucide-react';

export default function ArchitectureView() {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<string>('folders');

  const handleCopy = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const flutterStructure = `lib/
├── main.dart                  # Application entry point & service initialization
├── app.dart                   # Root MaterialApp with Material 3 routing & theme configuration
├── constants/
│   ├── app_colors.dart        # Custom palette for light and dark modes
│   └── app_styles.dart        # Font pairings, tracking, and custom spacing definitions
├── core/
│   ├── errors/
│   │   └── exceptions.dart    # Custom exception classes for Firebase & Gemini
│   ├── theme/
│   │   └── theme_provider.dart# Dynamic Material 3 light/dark mode state controller
│   └── utils/
│       └── validator.dart     # Form input verification and regex-guards
├── data/
│   ├── models/
│   │   ├── user_model.dart    # Serializers for User profile metadata
│   │   ├── note_model.dart    # Notes serialization & export schemas
│   │   ├── quiz_model.dart    # MCQs, T/F, subjective question adapters
│   │   └── plan_model.dart    # Study plan event calendar structures
│   └── services/
│       ├── auth_service.dart  # Integration wrapper for Google Sign In & Email-Auth
│       ├── gemini_service.dart# Client wrapper routing to backend API endpoints
│       └── db_service.dart    # Firebase Firestore CRUD methods
├── providers/
│   ├── user_provider.dart     # Dynamic user session state provider
│   ├── study_provider.dart    # Handles active study timers and streak logic
│   └── gamification_provider.dart # Manages local/cloud XP gains & badge unlocking
└── views/
    ├── auth/
    │   ├── login_view.dart
    │   └── signup_view.dart
    ├── dashboard/
    │   └── dashboard_view.dart# Bento-style primary navigation center
    ├── notes/
    │   └── notes_generator_view.dart
    ├── practice/
    │   ├── quiz_view.dart
    │   ├── flashcard_view.dart
    │   └── mindmap_view.dart
    └── planner/
        └── custom_planner_view.dart`;

  const firestoreSchema = `{
  "users": {
    "collection": "users",
    "documentId": "uid",
    "fields": {
      "fullName": "string",
      "email": "string",
      "mobileNumber": "string",
      "classGrade": "string",
      "examType": "string",
      "profilePhoto": "string (URL)",
      "studyGoals": "string",
      "targetExamDate": "timestamp",
      "xpPoints": "number",
      "streak": "number",
      "badges": "array of strings",
      "createdAt": "timestamp",
      "updatedAt": "timestamp"
    }
  },
  "notes": {
    "collection": "users/{uid}/notes",
    "documentId": "noteId",
    "fields": {
      "id": "string",
      "topic": "string",
      "noteType": "string (Revision | Detailed | Short)",
      "content": "string (Markdown)",
      "createdAt": "timestamp"
    }
  },
  "flashcards": {
    "collection": "users/{uid}/flashcards",
    "documentId": "cardId",
    "fields": {
      "id": "string",
      "front": "string",
      "back": "string",
      "bookmarked": "boolean",
      "streakCount": "number",
      "nextReviewDate": "timestamp",
      "createdAt": "timestamp"
    }
  },
  "quizzes": {
    "collection": "users/{uid}/quizzes",
    "documentId": "quizId",
    "fields": {
      "id": "string",
      "topic": "string",
      "difficulty": "string",
      "questions": "array of QuizQuestion objects",
      "scoreEarned": "number",
      "totalQuestions": "number",
      "takenAt": "timestamp"
    }
  },
  "studyPlans": {
    "collection": "users/{uid}/studyPlans",
    "documentId": "planId",
    "fields": {
      "id": "string",
      "examType": "string",
      "examDate": "timestamp",
      "dailyHours": "number",
      "schedule": "array of StudyPlanDay objects",
      "createdAt": "timestamp"
    }
  }
}`;

  const securityRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Global default-deny safety net
    match /{document=**} {
      allow read, write: if false;
    }

    // Global standard primitive helpers
    function isSignedIn() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }

    function isValidId(id) {
      return id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function isEmailVerified() {
      return request.auth.token.email_verified == true;
    }

    // USER REGISTRATION & PROFILE METADATA RULES
    match /users/{userId} {
      allow get: if isSignedIn() && isOwner(userId);
      allow create: if isSignedIn() && isOwner(userId) 
        && request.resource.data.keys().hasAll(['fullName', 'email', 'xpPoints', 'streak'])
        && request.resource.data.xpPoints == 0
        && request.resource.data.streak == 0;
      
      allow update: if isSignedIn() && isOwner(userId)
        && request.resource.data.email == resource.data.email // Immutable email
        && request.resource.data.xpPoints >= resource.data.xpPoints; // No retroactive loss of XP
    }

    // NOTES COLLECTION RULES
    match /users/{userId}/notes/{noteId} {
      allow list, get: if isSignedIn() && isOwner(userId);
      allow create: if isSignedIn() && isOwner(userId) && isValidId(noteId)
        && request.resource.data.topic.size() <= 200
        && request.resource.data.content.size() <= 500000;
      allow update: if isSignedIn() && isOwner(userId)
        && request.resource.data.topic == resource.data.topic;
      allow delete: if isSignedIn() && isOwner(userId);
    }

    // FLASHCARDS COLLECTION RULES
    match /users/{userId}/flashcards/{cardId} {
      allow list, get: if isSignedIn() && isOwner(userId);
      allow create, update, delete: if isSignedIn() && isOwner(userId) && isValidId(cardId);
    }

    // QUIZZES PERFORMANCE COLLECTION RULES
    match /users/{userId}/quizzes/{quizId} {
      allow list, get: if isSignedIn() && isOwner(userId);
      allow create: if isSignedIn() && isOwner(userId) && isValidId(quizId);
      allow update: if false; // Quizzes are immutable test entries
    }
    
    // STUDY PLANS RULES
    match /users/{userId}/studyPlans/{planId} {
      allow list, get, create, delete: if isSignedIn() && isOwner(userId) && isValidId(planId);
      allow update: if false;
    }
  }
}`;

  const deploymentPlan = `== STAGE 1: LOCAL SETUP & FLUTTER PROJECT BOOTSTRAPPING ==
1. Set up Flutter SDK (v3.19+) on Mac/Windows. Create new Flutter project: "flutter create exam_ai --platforms=android,ios,web".
2. Configure dynamic themes utilizing Material 3 ColorScheme.fromSeed in light and dark parameters.
3. Integrate packages in pubspec.yaml: firebase_core, firebase_auth, cloud_firestore, google_sign_in, google_generative_ai, flutter_markdown, provider.

== STAGE 2: FIREBASE INTEGRATION & CONSOLE REGISTRATION ==
1. Create a Firebase Project named "ExamAI" on console.firebase.google.com.
2. Register Android app (with SHA-1 fingerprints for Google Sign-In support) and iOS bundle ID.
3. Initialize flutterfire configure command to generate firebase_options.dart.
4. Enable Email/Password Provider and Google Sign-In Provider in Firebase Auth.
5. Create Firestore Database in production mode in preferred regional zone.

== STAGE 3: SECURITY COMPLIANCE ==
1. Deploy firestore.rules to prevent identity spoofing, value poisoning, and orphan document writes.
2. Set up database indices for composite queries (such as sorted quiz logs or spaced-repetition card dates).

== STAGE 4: PRODUCTION BUILD & SECURE DEPLOYMENT ==
1. Setup continuous integration (CI) with GitHub Actions to run flutter build appbundle and deploy rules.
2. Deploy the server-side proxy route on Google Cloud Run to safely mask Gemini API keys.
3. Sign app bundle using secure keystore variables and submit to Google Play Console and Apple App Store.`;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-xl">
          <Layers className="h-6 w-6" id="layers-icon-arch" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white" id="title-arch">
            Application Architecture & Database
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400" id="desc-arch">
            Complete technical schemas, folder tree, and cloud deployment guides for ExamAI.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navigation panel */}
        <div className="lg:col-span-1 space-y-2">
          <button
            onClick={() => setExpandedSection('folders')}
            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left text-sm font-medium ${
              expandedSection === 'folders'
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300'
                : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-slate-800/50'
            }`}
            id="btn-folder-tree"
          >
            <div className="flex items-center space-x-2.5">
              <FolderTree className="h-4.5 w-4.5" />
              <span>Flutter Project Structure</span>
            </div>
            <ChevronRight className={`h-4 w-4 transition-transform ${expandedSection === 'folders' ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={() => setExpandedSection('schema')}
            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left text-sm font-medium ${
              expandedSection === 'schema'
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300'
                : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-slate-800/50'
            }`}
            id="btn-schema"
          >
            <div className="flex items-center space-x-2.5">
              <Database className="h-4.5 w-4.5" />
              <span>Firestore Database Schema</span>
            </div>
            <ChevronRight className={`h-4 w-4 transition-transform ${expandedSection === 'schema' ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={() => setExpandedSection('rules')}
            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left text-sm font-medium ${
              expandedSection === 'rules'
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300'
                : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-slate-800/50'
            }`}
            id="btn-rules"
          >
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="h-4.5 w-4.5" />
              <span>Hardened Security Rules</span>
            </div>
            <ChevronRight className={`h-4 w-4 transition-transform ${expandedSection === 'rules' ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={() => setExpandedSection('roadmap')}
            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left text-sm font-medium ${
              expandedSection === 'roadmap'
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300'
                : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-slate-800/50'
            }`}
            id="btn-roadmap"
          >
            <div className="flex items-center space-x-2.5">
              <Rocket className="h-4.5 w-4.5" />
              <span>Production Deployment</span>
            </div>
            <ChevronRight className={`h-4 w-4 transition-transform ${expandedSection === 'roadmap' ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {/* Content Viewer */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-xs flex flex-col min-h-[480px]">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800/80 flex justify-between items-center bg-gray-50/50 dark:bg-slate-900/50 rounded-t-2xl">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">
              {expandedSection === 'folders' && "Flutter Folder Architecture"}
              {expandedSection === 'schema' && "NoSQL Firestore Document Modeling"}
              {expandedSection === 'rules' && "Zero-Trust Attribute-Based Security Rules"}
              {expandedSection === 'roadmap' && "App Release & Production Deployment Strategy"}
            </h3>
            <button
              onClick={() => {
                const text = 
                  expandedSection === 'folders' ? flutterStructure :
                  expandedSection === 'schema' ? firestoreSchema :
                  expandedSection === 'rules' ? securityRules : deploymentPlan;
                handleCopy(text, expandedSection);
              }}
              className="flex items-center space-x-1.5 text-xs px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700/80 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition"
              id="btn-copy-code"
            >
              {copiedSection === expandedSection ? (
                <>
                  <Check className="h-3.5 w-3.5 text-green-500" />
                  <span className="text-green-500 font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          <div className="p-6 flex-1 overflow-auto max-h-[500px] font-mono text-xs text-gray-700 dark:text-gray-300">
            {expandedSection === 'folders' && (
              <pre className="whitespace-pre overflow-x-auto text-emerald-600 dark:text-emerald-400 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl leading-relaxed">
                {flutterStructure}
              </pre>
            )}

            {expandedSection === 'schema' && (
              <pre className="whitespace-pre overflow-x-auto text-amber-600 dark:text-amber-400 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl leading-relaxed">
                {firestoreSchema}
              </pre>
            )}

            {expandedSection === 'rules' && (
              <pre className="whitespace-pre overflow-x-auto text-blue-600 dark:text-blue-400 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl leading-relaxed">
                {securityRules}
              </pre>
            )}

            {expandedSection === 'roadmap' && (
              <div className="font-sans text-sm space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
                {deploymentPlan.split('\n\n').map((block, idx) => {
                  const [title, ...items] = block.split('\n');
                  return (
                    <div key={idx} className="border-l-2 border-indigo-500 pl-4 space-y-2">
                      <h4 className="font-semibold text-gray-900 dark:text-white text-xs tracking-wider uppercase">
                        {title.replace('== ', '').replace(' ==', '')}
                      </h4>
                      <ul className="space-y-1.5 text-xs text-gray-600 dark:text-gray-400 list-disc list-inside">
                        {items.map((item, iIdx) => (
                          <li key={iIdx}>{item.replace(/^\d+\.\s+/, '')}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
