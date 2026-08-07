import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  ShieldCheck,
  Compass,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from 'lucide-react';

export interface DraggableObjectConfig {
  id: string;
  type: string;
  label: string;
  spawnPosition: string;
  infoFact?: string;
}

export interface TargetSlotConfigData {
  id: string;
  label: string;
  spawnPosition: string;
  acceptsType: string;
}

export interface RequiredTaskData {
  step: number;
  objectId: string;
  targetSlotId?: string;
  instruction: string;
}

export interface DragTaskSpecification {
  questionId: string;
  taskTitle: string;
  questionText: string;
  concept: string;
  story?: string;
  draggableObjects: DraggableObjectConfig[];
  targetSlots: TargetSlotConfigData[];
  requiredTasks: RequiredTaskData[];
  hint: string;
  explanation: string;
}

interface DragTaskCardProps {
  taskSpec: DragTaskSpecification;
  currentStepIndex: number;
  completedSteps: number;
  totalSteps: number;
  isTaskComplete: boolean;
  feedbackMessage: string;
  hoveredObjectFact?: string;
  onNextActivity: () => void;
  onShowHint: () => void;
  compactMode?: boolean;
}

export function DragTaskCard({
  taskSpec,
  currentStepIndex,
  completedSteps,
  totalSteps,
  isTaskComplete,
  feedbackMessage,
  hoveredObjectFact,
  onNextActivity,
  onShowHint,
  compactMode = false,
}: DragTaskCardProps) {
  const [isStoryExpanded, setIsStoryExpanded] = useState<boolean>(false);
  const [isCardCollapsed, setIsCardCollapsed] = useState<boolean>(false);

  const currentTask = taskSpec.requiredTasks[currentStepIndex] || taskSpec.requiredTasks[0];
  const activeInstruction = isTaskComplete ? 'Goal Achieved!' : (currentTask?.instruction || feedbackMessage);

  if (isCardCollapsed) {
    return (
      <div className="bg-white/95 border-2 border-amber-300 backdrop-blur-xl rounded-2xl p-2 px-3 shadow-lg flex items-center justify-between gap-2 text-slate-800 animate-fadeIn">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 bg-sky-100 text-sky-900 font-black text-[10px] rounded-md shrink-0">
            {taskSpec.concept}
          </span>
          <span className="text-xs font-bold text-slate-900 truncate">
            {activeInstruction}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-mono font-black text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
            {Math.min(currentStepIndex + 1, totalSteps)}/{totalSteps}
          </span>
          <button
            onClick={() => setIsCardCollapsed(false)}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-600 transition"
            title="Expand task details"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/95 border-2 border-amber-300 backdrop-blur-2xl rounded-2xl p-3 shadow-xl space-y-2 text-slate-800">
      {/* CARD HEADER */}
      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-amber-200">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 bg-sky-100 border border-sky-300 text-sky-900 font-black text-[10px] rounded-md flex items-center gap-1 shrink-0">
            <Compass className="w-3 h-3 text-sky-600" /> {taskSpec.concept}
          </span>
          <span className="text-xs font-black text-slate-900 truncate">
            {taskSpec.taskTitle}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="px-2 py-0.5 bg-amber-50 border border-amber-200 rounded text-[10px] font-mono font-black text-amber-900">
            {Math.min(currentStepIndex + 1, totalSteps)} / {totalSteps}
          </span>
          <button
            onClick={() => setIsCardCollapsed(true)}
            className="p-1 hover:bg-amber-100 rounded text-slate-500 transition"
            title="Minimize card text"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* COMPACT ACTIVE GOAL INSTRUCTION */}
      <div
        className={`p-2.5 rounded-xl border transition-all ${
          isTaskComplete
            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
            : 'bg-sky-50 border-sky-300 text-sky-950'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {isTaskComplete ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />
            )}
            <span className="text-xs font-bold truncate">
              {activeInstruction}
            </span>
          </div>

          <span className="text-[9px] font-black text-sky-800 shrink-0 bg-sky-100/80 px-1.5 py-0.5 rounded border border-sky-200">
            Pinch or Drag
          </span>
        </div>
      </div>

      {/* COLLAPSIBLE STORY NARRATIVE */}
      {taskSpec.story && (
        <div>
          {!isStoryExpanded ? (
            <button
              onClick={() => setIsStoryExpanded(true)}
              className="text-[10px] font-bold text-amber-800 hover:text-amber-950 transition flex items-center gap-1 py-0.5"
            >
              <BookOpen className="w-3 h-3 text-amber-600" />
              <span>Show story context</span>
            </button>
          ) : (
            <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-2 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase text-amber-900 flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-amber-600" /> Mission Story
                </span>
                <button
                  onClick={() => setIsStoryExpanded(false)}
                  className="text-[9px] font-bold text-slate-500 hover:text-slate-800"
                >
                  Hide
                </button>
              </div>
              <p className="text-[11px] font-medium text-slate-700 leading-snug">
                {taskSpec.story}
              </p>
            </div>
          )}
        </div>
      )}

      {/* HOVERED OBJECT FUN FACT */}
      {hoveredObjectFact && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 text-xs text-amber-950 flex items-start gap-1.5 animate-fadeIn">
          <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
          <p className="font-bold text-[10px] leading-tight">{hoveredObjectFact}</p>
        </div>
      )}

      {/* CARD FOOTER */}
      <div className="pt-1 border-t border-amber-100 flex items-center justify-between">
        <button
          onClick={onShowHint}
          className="text-[10px] font-bold text-amber-900 hover:text-amber-700 transition flex items-center gap-1 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-lg"
        >
          <HelpCircle className="w-3 h-3 text-amber-600" />
          <span>Hint</span>
        </button>

        {isTaskComplete && (
          <button
            onClick={onNextActivity}
            className="px-3 py-1 bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400 text-slate-950 font-black text-xs rounded-lg shadow transition flex items-center gap-1"
          >
            <span>Next</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}

