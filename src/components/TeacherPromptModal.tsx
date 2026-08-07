import React, { useState } from 'react';
import { Sparkles, Wand2, Play, X, CheckCircle2, Rocket, Zap, BookOpen } from 'lucide-react';

interface TeacherPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchMission: (customMission: any) => void;
}

export function TeacherPromptModal({ isOpen, onClose, onLaunchMission }: TeacherPromptModalProps) {
  const [prompt, setPrompt] = useState('Feed hungry Mimo Bear red apples and yellow bananas');
  const [subject, setSubject] = useState('Fruits');
  const [archetype, setArchetype] = useState('drag');
  const [difficulty, setDifficulty] = useState('Easy');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [generatedMission, setGeneratedMission] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'game' | 'narrative'>('game');

  if (!isOpen) return null;

  const executeMissionGeneration = async (topicText: string, autoLaunch: boolean = false) => {
    if (!topicText.trim()) return;
    setIsGenerating(true);
    setGenerationStep('Analyzing Topic & Subject...');

    try {
      setTimeout(() => setGenerationStep('Compiling 3D Interactive Objects & Scene...'), 150);

      const res = await fetch('/api/generate-mission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicText,
          subject,
          archetype,
          difficulty,
          ageGroup: '3-6 Years',
        }),
      });

      const data = await res.json();
      if (data.success && data.mission) {
        setGeneratedMission(data.mission);
        if (autoLaunch) {
          onLaunchMission(data.mission);
          onClose();
        }
      }
    } catch (err) {
      console.error('Failed to generate AI mission:', err);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const handleGenerate = () => executeMissionGeneration(prompt, false);
  const handleGenerateAndLaunch = () => executeMissionGeneration(prompt, true);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white border-4 border-amber-300 rounded-3xl p-5 md:p-7 max-w-2xl w-full shadow-2xl space-y-4 text-slate-800 relative max-h-[92vh] overflow-y-auto">
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 hover:text-slate-900 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HEADER */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 bg-amber-100 border border-amber-300 text-amber-900 font-black text-xs rounded-full flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5 text-amber-600" /> AI Prompt Studio (Preschool Ages 3–6)
            </span>
            <span className="text-xs text-slate-500 font-bold">• Instant Generation</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black bg-gradient-to-r from-amber-600 via-rose-600 to-sky-600 bg-clip-text text-transparent">
            Prompt to Preschool MR Mission
          </h2>
          <p className="text-xs text-slate-600 mt-1 font-medium">
            Type any topic or prompt (e.g. "Dinosaur adventure", "Space rocket", "Feed Mimo apples"). MissionForge instantly builds a full 3D interactive stage with story dialogue and pinch gesture slots!
          </p>
        </div>

        {/* PROMPT INPUT & CONTROLS */}
        <div className="space-y-3 border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
              Custom Topic / Activity Prompt
            </label>
            <div className="flex items-center gap-2">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="bg-amber-50 border border-amber-300 rounded-lg text-xs font-black text-amber-900 px-2 py-1"
              >
                {['Fruits', 'Math', 'Shapes', 'Colors', 'Animals', 'Art', 'Logic', 'Body Parts', 'Science', 'Transportation'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="bg-sky-50 border border-sky-300 rounded-lg text-xs font-black text-sky-900 px-2 py-1"
              >
                {['Easy', 'Medium', 'Hard'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            placeholder="Type any topic, e.g. Dinosaurs, Space Rockets, Pizza Party, Count 1 to 5..."
            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-amber-400 rounded-2xl p-3 text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none transition resize-none leading-relaxed"
          />

          {isGenerating && (
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-center gap-3 animate-pulse">
              <Zap className="w-5 h-5 text-amber-600 animate-spin" />
              <div className="text-xs font-black text-amber-950">
                {generationStep || 'Compiling Mission Objects & Narrative...'}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="py-3 bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 disabled:opacity-50 text-slate-900 font-black text-xs rounded-2xl shadow-sm transition flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>✨ Compile Preview</span>
            </button>

            <button
              onClick={handleGenerateAndLaunch}
              disabled={isGenerating || !prompt.trim()}
              className="py-3 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 hover:from-amber-300 hover:to-sky-300 disabled:opacity-50 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-amber-300/40 transition flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <Rocket className="w-4 h-4 fill-slate-950 text-slate-950" />
              <span>🚀 Instant Generate & Play</span>
            </button>
          </div>
        </div>

        {/* GENERATED MISSION PACKAGE DISPLAY */}
        {generatedMission && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-amber-200 pb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-black text-emerald-800">Mission Compiled & Ready!</span>
              </div>
              <span className="text-[10px] font-black px-2 py-0.5 bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-lg uppercase">
                Difficulty: {generatedMission.difficulty || difficulty}
              </span>
            </div>

            {/* TAB SELECTOR */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-amber-200 text-[11px] font-black">
              <button
                onClick={() => setActiveTab('game')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  activeTab === 'game' ? 'bg-amber-300 text-slate-950 shadow' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🎮 Interactive Objects
              </button>
              <button
                onClick={() => setActiveTab('narrative')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  activeTab === 'narrative' ? 'bg-rose-300 text-slate-950 shadow' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                📖 Preschool Story
              </button>
            </div>

            {/* TAB CONTENT 1: GAMEPLAY STAGE */}
            {activeTab === 'game' && (
              <div className="space-y-2">
                <div>
                  <h4 className="text-xs md:text-sm font-black text-amber-900">{generatedMission.missionTitle || generatedMission.title}</h4>
                  <p className="text-xs text-slate-700 font-medium mt-0.5">{generatedMission.story || generatedMission.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-white p-2 rounded-xl border border-sky-200 space-y-0.5">
                    <span className="text-slate-500 block text-[9px] font-bold uppercase">INTERACTIVE OBJECTS</span>
                    <div className="text-amber-700 font-bold">
                      {(generatedMission.interactiveObjects || generatedMission.objects)?.map((o: any) => o.label || o.name).join(', ')}
                    </div>
                  </div>
                  <div className="bg-white p-2 rounded-xl border border-sky-200 space-y-0.5">
                    <span className="text-slate-500 block text-[9px] font-bold uppercase">TARGET SLOTS</span>
                    <div className="text-sky-700 font-bold">
                      {generatedMission.targetSlots?.map((s: any) => s.label).join(', ')}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT 2: NARRATIVE */}
            {activeTab === 'narrative' && (
              <div className="space-y-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-rose-200">
                  <span className="text-rose-800 font-black text-[10px] uppercase block">PRESCHOOL STORY:</span>
                  <p className="text-slate-800 mt-0.5 font-bold italic">"{generatedMission.story || 'Help Mimo Bear on his fun preschool adventure!'}"</p>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                onLaunchMission(generatedMission);
                onClose();
              }}
              className="w-full py-3 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <Play className="w-4 h-4 fill-slate-950" /> Play Story Mission Now →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


