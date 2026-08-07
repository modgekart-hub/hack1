import React from 'react';
import {
  Sparkles,
  Play,
  Compass,
  CheckCircle2,
  BookOpen,
  Volume2,
  ShieldAlert,
  ArrowRight,
  Star,
  Award,
} from 'lucide-react';

export interface MissionIntroInfo {
  id?: string;
  title: string;
  subject: string;
  topic?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard' | string;
  story: string;
  learningObjectives?: string[];
  goals?: string[];
  environment?: string;
  xpReward?: number;
  coinsReward?: number;
}

interface MissionIntroModalProps {
  isOpen: boolean;
  mission: MissionIntroInfo | null;
  onStartMission: () => void;
  onClose?: () => void;
}

export function MissionIntroModal({
  isOpen,
  mission,
  onStartMission,
  onClose,
}: MissionIntroModalProps) {
  if (!isOpen || !mission) return null;

  const difficultyColor =
    mission.difficulty === 'Hard'
      ? 'bg-rose-950/80 border-rose-500/40 text-rose-300'
      : mission.difficulty === 'Medium'
      ? 'bg-amber-950/80 border-amber-500/40 text-amber-300'
      : 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300';

  const defaultGoals = [
    'Explore the 3D scene environment',
    'Find & interact with target objects',
    'Complete the gesture or mouse placement goal',
  ];

  const goalsToDisplay = mission.goals && mission.goals.length > 0 ? mission.goals : defaultGoals;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white border-4 border-amber-300 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6 text-slate-800 overflow-hidden">
        {/* TOP RAINBOW ACCENT */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-2 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 rounded-b-full shadow-md" />

        {/* HEADER SECTION */}
        <div className="flex items-start justify-between gap-3 pt-2">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black rounded-full flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> MISSION INTRO STORY
              </span>
              <span className={`px-2.5 py-0.5 border text-[11px] font-black rounded-full ${difficultyColor}`}>
                {mission.difficulty || 'Easy'}
              </span>
              <span className="text-xs font-black text-slate-500">
                • {mission.subject}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-amber-600 via-rose-600 to-sky-600 bg-clip-text text-transparent">
              {mission.title}
            </h2>
          </div>

          {/* REWARDS BADGE */}
          <div className="shrink-0 bg-amber-50 border border-amber-200 p-2.5 rounded-2xl text-center shadow-sm">
            <div className="flex items-center gap-1 text-amber-600 font-black text-xs">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>+{mission.xpReward || 150} XP</span>
            </div>
            <span className="text-[10px] text-slate-500 font-bold block">Completion Reward</span>
          </div>
        </div>

        {/* MIMO STORY BOX */}
        <div className="bg-gradient-to-r from-amber-100 via-rose-50 to-sky-50 border-2 border-amber-300 rounded-2xl p-4 md:p-5 flex items-start gap-4 shadow-md">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-rose-400 p-0.5 shrink-0 shadow-md">
            <div className="w-full h-full bg-amber-50 rounded-[14px] flex items-center justify-center text-3xl">
              🐻
            </div>
          </div>
          <div className="space-y-1 text-slate-800">
            <div className="flex items-center gap-2 text-rose-700 text-xs font-black uppercase tracking-wider">
              <span>MIMO Bear's Story Message</span>
              <Volume2 className="w-3.5 h-3.5 text-rose-500 animate-bounce" />
            </div>
            <p className="text-xs md:text-sm font-bold leading-relaxed text-slate-900">
              "{mission.story}"
            </p>
          </div>
        </div>

        {/* GAMEPLAY PIPELINE ROADMAP */}
        <div className="space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-600 block">
            Mission Gameplay Pipeline
          </span>
          <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-black">
            <div className="bg-amber-100 border border-amber-300 text-amber-900 py-2 rounded-xl">
              1. Story
            </div>
            <div className="bg-sky-100 border border-sky-300 text-sky-900 py-2 rounded-xl">
              2. Explore
            </div>
            <div className="bg-indigo-100 border border-indigo-300 text-indigo-900 py-2 rounded-xl">
              3. Match & Drag
            </div>
            <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 py-2 rounded-xl">
              4. Celebrate
            </div>
          </div>
        </div>

        {/* MISSION GOALS CHECKLIST */}
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-sky-800 block flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
            <span>Mission Objective Checklist</span>
          </span>
          <ul className="space-y-1.5">
            {goalsToDisplay.map((goal, idx) => (
              <li key={idx} className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* START MISSION BUTTON */}
        <div className="pt-2 flex items-center justify-between gap-3">
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-2xl transition"
            >
              Back
            </button>
          )}

          <button
            onClick={onStartMission}
            className="flex-1 py-3.5 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 hover:from-amber-300 hover:to-sky-300 text-slate-950 font-black text-sm rounded-2xl shadow-xl shadow-amber-300/50 transition flex items-center justify-center gap-2 uppercase tracking-wider group"
          >
            <Play className="w-5 h-5 fill-slate-950 transition group-hover:scale-110" />
            <span>🚀 Start Story Mission!</span>
            <ArrowRight className="w-4 h-4 text-slate-950 transition group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
