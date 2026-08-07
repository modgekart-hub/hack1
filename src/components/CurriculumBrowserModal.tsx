import React, { useState } from 'react';
import {
  PRESCHOOL_CURRICULUM,
  CurriculumSubject,
  CurriculumTopic,
  MissionArchetype,
  getSubjectById,
} from '../data/curriculumData';
import { compileMissionFromCurriculum, getFeaturedMissionsForTopic } from '../engine/compiler/missionGenerator';
import {
  Wand2,
  X,
  Play,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Layers,
  Search,
  ChevronRight,
  GraduationCap,
  Award,
  Trophy,
} from 'lucide-react';

interface CurriculumBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchMission: (mission: any) => void;
}

export function CurriculumBrowserModal({
  isOpen,
  onClose,
  onLaunchMission,
}: CurriculumBrowserModalProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('me_and_my_body');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('body_parts');
  const [selectedArchetype, setSelectedArchetype] = useState<string>('drag');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMission, setGeneratedMission] = useState<any | null>(null);

  if (!isOpen) return null;

  const currentSubject = getSubjectById(selectedSubjectId) || PRESCHOOL_CURRICULUM[0];
  const currentTopic = currentSubject.topics.find((t) => t.id === selectedTopicId) || currentSubject.topics[0];

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedMission(null);

    try {
      // Call AI endpoint first
      const res = await fetch('/api/generate-mission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: currentSubject.name,
          topic: currentTopic.name,
          archetype: selectedArchetype,
          difficulty,
        }),
      });

      const data = await res.json();
      if (data.success && data.mission) {
        setGeneratedMission(data.mission);
      } else {
        // Dynamic compiler fallback
        const compiled = compileMissionFromCurriculum(selectedSubjectId, selectedTopicId, selectedArchetype, difficulty);
        setGeneratedMission(compiled);
      }
    } catch (e) {
      const compiled = compileMissionFromCurriculum(selectedSubjectId, selectedTopicId, selectedArchetype, difficulty);
      setGeneratedMission(compiled);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-3 md:p-6">
      <div className="bg-white border-4 border-sky-300 rounded-3xl p-5 md:p-7 max-w-4xl w-full shadow-2xl space-y-5 text-slate-800 relative max-h-[92vh] overflow-y-auto">
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HEADER */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 bg-amber-100 border border-amber-300 text-amber-900 font-black text-xs rounded-full flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-amber-600" /> Preschool Curriculum Explorer
            </span>
            <span className="text-xs text-slate-500 font-bold">• 9 Topics • 45 Missions Total (5 Missions per Topic)</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-amber-600 via-rose-600 to-sky-600 bg-clip-text text-transparent">
            Preschool Learning Curriculum (Ages 3–6)
          </h2>
          <p className="text-xs text-slate-600 mt-1 font-medium">
            Select a Subject, choose a Topic, pick 1 of 15 Activity Styles, and launch the interactive 3D scene!
          </p>
        </div>

        {/* STEP 1: SUBJECT SELECTOR */}
        <div className="space-y-2">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
            1. Select Subject ({PRESCHOOL_CURRICULUM.length} Subjects)
          </label>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {PRESCHOOL_CURRICULUM.map((subj) => (
              <button
                key={subj.id}
                onClick={() => {
                  setSelectedSubjectId(subj.id);
                  setSelectedTopicId(subj.topics[0]?.id || '');
                }}
                className={`px-3.5 py-2.5 rounded-2xl border-2 text-xs font-black transition flex items-center gap-2 whitespace-nowrap ${
                  selectedSubjectId === subj.id
                    ? 'bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-200/50'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-300 hover:bg-amber-50'
                }`}
              >
                <span>{subj.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* STEP 2: TOPIC SELECTOR */}
        <div className="space-y-2">
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
            2. Select Topic inside "{currentSubject.name}"
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {currentSubject.topics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => setSelectedTopicId(topic.id)}
                className={`p-3 rounded-2xl border-2 text-left transition space-y-1 ${
                  selectedTopicId === topic.id
                    ? 'bg-amber-50 border-amber-400 text-amber-950 shadow-md'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-xs text-amber-800">{topic.name}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <div className="text-[11px] text-slate-600 font-medium line-clamp-1">{topic.description}</div>
                <div className="flex items-center gap-1.5 pt-1 text-[10px] text-slate-500 font-bold">
                  <span className="font-black text-sky-700">Vocab:</span>
                  <span>{topic.vocabulary.join(', ')}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* STEP 3: 5 FEATURED MISSIONS FOR THIS TOPIC */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-amber-900 uppercase tracking-wider block flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
              3. Featured 5 Missions for "{currentTopic.name}"
            </label>
            <span className="text-[10px] font-black px-2.5 py-0.5 bg-amber-100 border border-amber-300 text-amber-900 rounded-full">
              5 Missions Available
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2">
            {getFeaturedMissionsForTopic(selectedSubjectId, selectedTopicId, difficulty).map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setSelectedArchetype(m.type);
                  setGeneratedMission(m.compiled);
                }}
                className={`p-2.5 rounded-2xl border-2 text-left transition flex flex-col justify-between ${
                  selectedArchetype === m.type
                    ? 'bg-gradient-to-br from-amber-100 via-rose-50 to-sky-100 border-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-amber-300 hover:bg-amber-50/50'
                }`}
              >
                <div>
                  <div className="text-[11px] font-black text-amber-900 line-clamp-2">{m.title}</div>
                  <div className="text-[10px] text-slate-500 font-medium mt-0.5 line-clamp-2">{m.desc}</div>
                </div>
                <span className="text-[9px] font-black px-1.5 py-0.5 bg-sky-100 border border-sky-300 text-sky-900 rounded-lg self-start mt-2">
                  {m.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* STEP 4: ALL 16 ACTIVITY FORMAT SELECTOR */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
              4. Or Select From All Activity Formats (16 Formats)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-600 font-bold">Difficulty:</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="bg-sky-50 border border-sky-300 rounded-lg text-xs font-black text-sky-900 px-2.5 py-1"
              >
                <option value="Easy">Easy (Ages 3-4)</option>
                <option value="Medium">Medium (Ages 4-5)</option>
                <option value="Hard">Hard (Ages 5-6)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 max-h-40 overflow-y-auto p-1 scrollbar-thin bg-sky-50/50 rounded-2xl border border-sky-200">
            {currentTopic.missionTemplates.map((archetype) => (
              <button
                key={archetype.id}
                onClick={() => setSelectedArchetype(archetype.type)}
                className={`p-2.5 rounded-xl border-2 text-left transition flex flex-col justify-between ${
                  selectedArchetype === archetype.type
                    ? 'bg-amber-100 border-amber-400 text-amber-950 shadow'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <div>
                  <div className="text-xs font-black text-amber-900">{archetype.title}</div>
                  <div className="text-[10px] text-slate-600 font-medium line-clamp-2 mt-0.5">{archetype.description}</div>
                </div>
                <span className="text-[9px] font-black px-1.5 py-0.5 bg-sky-100 border border-sky-300 text-sky-900 rounded self-start mt-1.5">
                  {archetype.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ACTION BUTTON */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full py-3.5 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 hover:from-amber-300 hover:to-sky-300 disabled:opacity-50 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-amber-300/40 transition flex items-center justify-center gap-2 uppercase tracking-wider"
        >
          {isGenerating ? (
            <>
              <Wand2 className="w-4 h-4 animate-spin text-slate-950" />
              <span>Compiling Mission JSON from Template...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4 text-slate-950" />
              <span>✨ Generate Mission ({currentTopic.name} • {selectedArchetype.toUpperCase()})</span>
            </>
          )}
        </button>

        {/* GENERATED MISSION PREVIEW */}
        {generatedMission && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-amber-200 pb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-black text-emerald-800">Mission Ready to Launch</span>
              </div>
              <span className="text-[10px] font-black px-2 py-0.5 bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-lg uppercase">
                {generatedMission.difficulty || difficulty}
              </span>
            </div>

            <div>
              <h4 className="text-sm font-black text-amber-900">{generatedMission.missionTitle || generatedMission.title}</h4>
              <p className="text-xs text-slate-700 font-medium mt-0.5">{generatedMission.story || generatedMission.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-white p-2.5 rounded-xl border border-sky-200 space-y-1">
                <span className="text-slate-500 block text-[9px] font-bold uppercase">INTERACTIVE OBJECTS</span>
                <div className="text-amber-700 font-bold">
                  {(generatedMission.interactiveObjects || generatedMission.objects)?.map((o: any) => o.label || o.name || o.id).join(', ')}
                </div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-sky-200 space-y-1">
                <span className="text-slate-500 block text-[9px] font-bold uppercase">TARGET SLOTS</span>
                <div className="text-sky-700 font-bold">
                  {generatedMission.targetSlots?.map((s: any) => s.label).join(', ')}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                onLaunchMission(generatedMission);
                onClose();
              }}
              className="w-full py-3 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <Play className="w-4 h-4 fill-slate-950" /> Launch Playable Mission →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
