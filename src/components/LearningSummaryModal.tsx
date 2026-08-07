import React from 'react';
import {
  Trophy,
  Star,
  Sparkles,
  ArrowRight,
  Home,
  CheckCircle,
  Award,
  Zap,
} from 'lucide-react';

export interface LearningItem {
  name: string;
  icon?: string;
}

interface LearningSummaryModalProps {
  isOpen: boolean;
  missionTitle: string;
  subject: string;
  topic?: string;
  score: number;
  xpEarned: number;
  coinsEarned: number;
  starsEarned: number;
  accuracyPercentage?: number;
  mistakesCount?: number;
  learnedItems: string[];
  mimoMessage?: string;
  onNextMission: () => void;
  onReturnToWorlds: () => void;
}

export function LearningSummaryModal({
  isOpen,
  missionTitle,
  subject,
  topic,
  score,
  xpEarned,
  coinsEarned,
  starsEarned = 3,
  accuracyPercentage,
  mistakesCount,
  learnedItems = [],
  mimoMessage,
  onNextMission,
  onReturnToWorlds,
}: LearningSummaryModalProps) {
  if (!isOpen) return null;

  const defaultLearned = learnedItems.length > 0 ? learnedItems : ['🍎 Apple', '🍌 Banana', '🍇 Grapes'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-slate-900/70 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-3xl lg:max-w-4xl max-h-[92vh] bg-white border-4 border-amber-300 rounded-3xl p-6 md:p-10 shadow-2xl space-y-6 text-slate-800 text-center my-auto overflow-y-auto custom-scrollbar">
        {/* CELEBRATION TOP RAINBOW */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-3 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 rounded-b-full shadow-md" />

        {/* TOP HERO ROW: TROPHY & TITLE */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-2 text-center md:text-left">
          {/* TROPHY & CELEBRATION ICON */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-amber-400 via-rose-400 to-sky-400 p-1 shrink-0 shadow-2xl shadow-amber-300/50 animate-bounce">
            <div className="w-full h-full bg-amber-50 rounded-[22px] flex items-center justify-center text-5xl sm:text-6xl">
              🏆
            </div>
            <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-amber-500 animate-spin" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-amber-100 border border-amber-300 text-amber-900 text-xs sm:text-sm font-black rounded-full">
              <Award className="w-4 h-4 text-amber-600" /> MISSION COMPLETED!
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black bg-gradient-to-r from-amber-600 via-rose-600 to-sky-600 bg-clip-text text-transparent leading-tight">
              {missionTitle || 'Mission Accomplished!'}
            </h2>
            <p className="text-sm font-bold text-slate-600">
              {subject} {topic ? `• ${topic}` : ''}
            </p>

            {/* STAR RATING */}
            <div className="flex items-center justify-center md:justify-start gap-2 pt-1">
              {[1, 2, 3].map((starIndex) => (
                <Star
                  key={starIndex}
                  className={`w-9 h-9 sm:w-11 sm:h-11 ${
                    starIndex <= starsEarned
                      ? 'text-amber-400 fill-amber-400 drop-shadow-md'
                      : 'text-slate-200 fill-slate-100'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* LEARNING SUMMARY SECTION */}
        <div className="bg-sky-50/80 border-2 border-sky-200 rounded-3xl p-5 text-left space-y-3 shadow-inner">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-black uppercase tracking-wider text-sky-900">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <span>Today You Learned:</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-1">
            {defaultLearned.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border-2 border-emerald-300 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-black text-slate-800 flex items-center gap-2.5 shadow-sm hover:scale-105 transition-transform"
              >
                <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* REWARDS STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-emerald-50 border-2 border-emerald-200 p-3.5 rounded-2xl text-center">
            <span className="text-[11px] text-slate-500 block font-bold uppercase tracking-wider">
              Accuracy
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-600 font-mono">
              {accuracyPercentage !== undefined ? `${accuracyPercentage}%` : '100%'}
            </span>
          </div>
          <div className="bg-rose-50 border-2 border-rose-200 p-3.5 rounded-2xl text-center">
            <span className="text-[11px] text-slate-500 block font-bold uppercase tracking-wider">
              Mistakes
            </span>
            <span className="text-xl sm:text-2xl font-black text-rose-600 font-mono">
              {mistakesCount ?? 0}
            </span>
          </div>
          <div className="bg-amber-50 border-2 border-amber-200 p-3.5 rounded-2xl text-center">
            <span className="text-[11px] text-slate-500 block font-bold uppercase tracking-wider">
              XP Gained
            </span>
            <span className="text-xl sm:text-2xl font-black text-amber-600 font-mono">+{xpEarned || 150} XP</span>
          </div>
          <div className="bg-yellow-50 border-2 border-yellow-200 p-3.5 rounded-2xl text-center">
            <span className="text-[11px] text-slate-500 block font-bold uppercase tracking-wider">
              Coins Earned
            </span>
            <span className="text-xl sm:text-2xl font-black text-yellow-600 font-mono">+{coinsEarned || 50} 🪙</span>
          </div>
        </div>

        {/* MIMO PRAISE SPEECH */}
        {mimoMessage && (
          <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 text-xs sm:text-sm text-rose-950 text-left flex items-start gap-3 shadow-sm">
            <span className="text-3xl shrink-0">🐻</span>
            <p className="font-bold leading-relaxed pt-0.5">{mimoMessage}</p>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={onNextMission}
            className="flex-1 py-4 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 hover:from-amber-300 hover:to-sky-300 text-slate-950 font-black text-base rounded-2xl shadow-xl shadow-amber-300/50 transition flex items-center justify-center gap-2 uppercase tracking-wider group cursor-pointer"
          >
            <span>🎉 Next Mission</span>
            <ArrowRight className="w-5 h-5 text-slate-950 transition group-hover:translate-x-1" />
          </button>

          <button
            onClick={onReturnToWorlds}
            className="sm:w-1/3 py-4 bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-sm rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-5 h-5 text-sky-600" />
            <span>Return to Worlds</span>
          </button>
        </div>
      </div>
    </div>
  );
}
