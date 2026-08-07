import React, { useState } from 'react';
import {
  Trophy,
  Zap,
  Sparkles,
  Heart,
  Globe,
  Atom,
  Laptop,
  Play,
  CheckCircle,
  BookOpen,
  Compass,
  Star,
  Coins,
  Flame,
} from 'lucide-react';

export interface MissionItem {
  id: string;
  title: string;
  subject?: string;
  concept?: string;
  ageGroup?: string;
  difficulty: string;
  story?: string;
  xpReward: number;
  coinsReward: number;
  starsReward?: number;
  requiredQuestions?: number;
  description: string;
}

export interface WorldItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  bgGradient: string;
  borderColor: string;
  accentColor: string;
  environment: string;
  missions: MissionItem[];
}

interface IslandNavigatorProps {
  worlds: WorldItem[];
  playerStats: {
    level: number;
    xp: number;
    coins: number;
    streak: number;
    gradeLevel: string;
  };
  onSelectGrade: (grade: string) => void;
  onSelectMission: (world: WorldItem, mission: MissionItem) => void;
  onOpenTeacherStudio: () => void;
  onOpenCurriculumBrowser?: () => void;
}

export function IslandNavigator({
  worlds,
  playerStats,
  onSelectMission,
  onOpenTeacherStudio,
  onOpenCurriculumBrowser,
}: IslandNavigatorProps) {
  const [activeWorldId, setActiveWorldId] = useState<string>(worlds[0]?.id || 'world_preschool_fruits');
  const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState<string>('All');

  const activeWorld = worlds.find((w) => w.id === activeWorldId) || worlds[0];

  const filteredMissions = activeWorld?.missions.filter((m) => {
    if (selectedDifficultyFilter === 'All') return true;
    return m.difficulty.toLowerCase() === selectedDifficultyFilter.toLowerCase();
  }) || [];

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Heart':
        return Heart;
      case 'Globe':
        return Globe;
      case 'BookOpen':
        return BookOpen;
      case 'Sparkles':
        return Sparkles;
      case 'Compass':
        return Compass;
      case 'Apple':
        return Heart;
      default:
        return Star;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 space-y-6">
      {/* PARENT & TEACHER PRESCHOOL MISSION STUDIO BANNER */}
      <div className="bg-gradient-to-r from-amber-100 via-rose-50 to-sky-100 border-2 border-amber-300 rounded-3xl p-5 shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-amber-400 text-slate-950 font-black text-[10px] rounded-md uppercase tracking-wider shadow-sm">
              9 Preschool Learning Worlds
            </span>
            <span className="text-xs font-black text-rose-700">Preschool Learning Subject Worlds</span>
          </div>
          <h3 className="text-base font-black text-slate-900">
            Select a Preschool Learning Subject World below to start exploring!
          </h3>
          <p className="text-xs text-slate-600 font-medium">
            Ages 3–6 Curriculum: Body, Animals, Family, Food, Math, Language, Environment, Transport & Space!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenCurriculumBrowser && (
            <button
              onClick={onOpenCurriculumBrowser}
              className="px-4 py-3 bg-white hover:bg-slate-50 border-2 border-sky-300 text-sky-800 font-black text-xs rounded-2xl shadow-md transition flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-sky-600" />
              <span>📚 Curriculum Explorer</span>
            </button>
          )}

          <button
            onClick={onOpenTeacherStudio}
            className="px-5 py-3 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 hover:from-amber-300 hover:to-sky-300 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-rose-300/40 transition flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 fill-slate-950" />
            <span>✨ AI Prompt Studio</span>
          </button>
        </div>
      </div>

      {/* WORLD SELECTION TABS */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-600 mb-3 flex items-center gap-2">
          <Compass className="w-4 h-4 text-sky-600" /> Select Preschool Learning Subject World
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {worlds.map((world) => {
            const IconComp = getIconComponent(world.icon);
            const isActive = world.id === activeWorldId;

            return (
              <button
                key={world.id}
                onClick={() => setActiveWorldId(world.id)}
                className={`p-4 rounded-2xl border-2 text-left transition-all duration-300 relative overflow-hidden group ${
                  isActive
                    ? `bg-amber-50 border-amber-400 shadow-xl shadow-amber-200/50 scale-[1.02]`
                    : 'bg-white border-sky-200 hover:border-amber-300 hover:bg-amber-50/50 shadow-sm'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${world.bgGradient} flex items-center justify-center mb-3 shadow-md`}>
                  <IconComp className="w-5 h-5 text-white" />
                </div>
                <h4 className="text-sm font-black text-slate-900 mb-0.5">{world.title}</h4>
                <p className="text-[11px] text-slate-600 font-medium truncate">{world.subtitle}</p>

                {isActive && (
                  <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* DIFFICULTY FILTER TABS & ACTIVE WORLD MISSIONS */}
      {activeWorld && (
        <div className="bg-white/95 border-2 border-sky-200 backdrop-blur-2xl rounded-3xl p-6 shadow-xl shadow-sky-100/50 space-y-4 text-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-sky-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" /> {activeWorld.title}
              </h3>
              <p className="text-xs text-slate-600 font-medium">Select a mission based on preschool difficulty</p>
            </div>

            {/* Difficulty Controls */}
            <div className="flex items-center gap-1.5 bg-sky-50 p-1.5 rounded-2xl border border-sky-200">
              {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficultyFilter(diff)}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition ${
                    selectedDifficultyFilter === diff
                      ? 'bg-amber-400 text-slate-950 shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMissions.map((mission) => (
              <div
                key={mission.id}
                className="bg-gradient-to-b from-white to-amber-50/30 border-2 border-sky-200 hover:border-amber-400 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between group shadow-sm hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-sky-100 border border-sky-300 text-sky-900 rounded-lg text-[10px] font-black">
                      {mission.subject || 'Preschool Subject'}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                        mission.difficulty === 'Easy'
                          ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                          : mission.difficulty === 'Medium'
                          ? 'bg-amber-100 border-amber-300 text-amber-900'
                          : 'bg-rose-100 border-rose-300 text-rose-900'
                      }`}
                    >
                      {mission.difficulty}
                    </span>
                  </div>

                  <h4 className="text-sm font-black text-slate-900 group-hover:text-amber-600 transition-colors mb-1">
                    {mission.title}
                  </h4>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed mb-4">{mission.story || mission.description}</p>
                </div>

                <div className="pt-3 border-t border-sky-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs font-mono font-black">
                    <span className="text-amber-600 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> +{mission.xpReward} XP
                    </span>
                    <span className="text-yellow-600 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-yellow-500" /> +{mission.coinsReward}
                    </span>
                  </div>

                  <button
                    onClick={() => onSelectMission(activeWorld, mission)}
                    className="px-4 py-2 bg-gradient-to-r from-amber-400 via-rose-400 to-amber-500 hover:from-amber-300 hover:to-rose-300 text-slate-950 font-black text-xs rounded-xl shadow-md shadow-amber-300/40 transition flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" /> Play Mission
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
