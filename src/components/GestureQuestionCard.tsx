import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Volume2,
  CheckCircle2,
  XCircle,
  Mic,
  MicOff,
  Hand,
  Zap,
  HelpCircle,
  Coins,
} from 'lucide-react';
import { voiceRecognizer } from '../lib/voiceRecognizer';

export interface QuestionOption {
  index: number; // 1, 2, 3, or 4
  text: string;
  gestureSymbol: string; // ☝️, ✌️, 👍, ✋
  gestureLabel: string; // Index, Peace, Thumbs Up, Palm
}

export interface QuestionVariant {
  questionId: string;
  questionText: string;
  concept: string;
  mrObjectType?: string;
  options: QuestionOption[];
  correctOptionIndex: number;
  hint: string;
  explanation: string;
}

interface GestureQuestionCardProps {
  question: QuestionVariant;
  activeHandGesture?: 1 | 2 | 3 | 4 | null;
  activeGestureSymbol?: string;
  onAnswerSubmit: (selectedOptionIndex: number, isCorrect: boolean) => void;
  onNextQuestion: () => void;
  soundEnabled?: boolean;
}

export function GestureQuestionCard({
  question,
  activeHandGesture,
  activeGestureSymbol,
  onAnswerSubmit,
  onNextQuestion,
  soundEnabled = true,
}: GestureQuestionCardProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [gestureHoldTimer, setGestureHoldTimer] = useState<number>(0);

  // Reset state when question changes
  useEffect(() => {
    setSelectedOption(null);
    setIsAnswered(false);
    setIsCorrect(false);
    setGestureHoldTimer(0);
  }, [question.questionId]);

  // Handle Hand Gesture Auto-Submit on 1.2s Hold
  useEffect(() => {
    if (isAnswered) return;

    if (activeHandGesture) {
      setGestureHoldTimer((prev) => {
        if (prev >= 100) {
          submitAnswer(activeHandGesture);
          return 0;
        }
        return prev + 25;
      });
    } else {
      setGestureHoldTimer(0);
    }
  }, [activeHandGesture, isAnswered]);

  // Initialize Voice Recognition
  const toggleVoice = () => {
    if (!voiceRecognizer.isSupported()) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      voiceRecognizer.stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      voiceRecognizer.startListening((transcript) => {
        const text = transcript.toLowerCase();
        console.log('Spoken transcript:', text);

        question.options.forEach((opt) => {
          if (
            text.includes(`option ${opt.index}`) ||
            text.includes(opt.text.toLowerCase()) ||
            (opt.index === 1 && (text.includes('one') || text.includes('index') || text.includes('first'))) ||
            (opt.index === 2 && (text.includes('two') || text.includes('peace') || text.includes('second'))) ||
            (opt.index === 3 && (text.includes('three') || text.includes('thumbs') || text.includes('third'))) ||
            (opt.index === 4 && (text.includes('four') || text.includes('palm') || text.includes('fourth')))
          ) {
            submitAnswer(opt.index);
          }
        });
      });
    }
  };

  const submitAnswer = (optionIndex: number) => {
    if (isAnswered) return;

    const correct = optionIndex === question.correctOptionIndex;
    setSelectedOption(optionIndex);
    setIsAnswered(true);
    setIsCorrect(correct);

    onAnswerSubmit(optionIndex, correct);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-700/80 backdrop-blur-2xl rounded-3xl p-5 md:p-6 shadow-2xl space-y-4">
      {/* CARD HEADER */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-cyan-950 border border-cyan-500/30 text-cyan-300 font-bold text-xs rounded-xl">
            {question.concept}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">Hold Gesture or Speak Answer</span>
        </div>

        {/* Voice Recognition Control */}
        <button
          onClick={toggleVoice}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
            isListening
              ? 'bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse'
              : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-cyan-300'
          }`}
        >
          {isListening ? <Mic className="w-3.5 h-3.5 text-rose-400" /> : <MicOff className="w-3.5 h-3.5 text-slate-400" />}
          <span>{isListening ? 'Listening...' : 'Voice Input'}</span>
        </button>
      </div>

      {/* QUESTION TEXT */}
      <h3 className="text-base md:text-lg font-black text-slate-100 leading-snug">{question.questionText}</h3>

      {/* ACTIVE GESTURE PROGRESS INDICATOR */}
      {activeHandGesture && !isAnswered && (
        <div className="bg-slate-950/80 border border-cyan-500/50 rounded-2xl p-3 flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <span className="text-xl">{activeGestureSymbol}</span>
            <span className="text-xs font-bold text-cyan-300">
              Holding Gesture for Option {activeHandGesture}...
            </span>
          </div>

          <div className="w-24 bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-cyan-400 h-full transition-all duration-100" style={{ width: `${gestureHoldTimer}%` }} />
          </div>
        </div>
      )}

      {/* 4 GESTURE OPTIONS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {question.options.map((opt) => {
          const isSelected = selectedOption === opt.index;
          const isTargetCorrect = isAnswered && opt.index === question.correctOptionIndex;
          const isTargetWrong = isAnswered && isSelected && !isCorrect;

          let btnClass = 'bg-slate-950/80 border-slate-800 hover:border-cyan-500/50 text-slate-200';
          if (isTargetCorrect) {
            btnClass = 'bg-emerald-950/90 border-emerald-400 text-emerald-200 shadow-lg shadow-emerald-500/20';
          } else if (isTargetWrong) {
            btnClass = 'bg-rose-950/90 border-rose-500 text-rose-200';
          } else if (activeHandGesture === opt.index && !isAnswered) {
            btnClass = 'bg-cyan-950/80 border-cyan-400 text-cyan-200';
          }

          return (
            <button
              key={opt.index}
              onClick={() => submitAnswer(opt.index)}
              disabled={isAnswered}
              className={`p-4 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between gap-3 ${btnClass}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                  <span className="text-lg select-none">{opt.gestureSymbol}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">
                    Option {opt.index} ({opt.gestureLabel})
                  </span>
                  <span className="text-sm font-bold">{opt.text}</span>
                </div>
              </div>

              {isAnswered && (
                <div>
                  {isTargetCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                  {isTargetWrong && <XCircle className="w-5 h-5 text-rose-400" />}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* NEXT QUESTION BUTTON WHEN ANSWERED */}
      {isAnswered && (
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isCorrect ? (
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Correct! +25 XP +10 Coins
              </span>
            ) : (
              <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                <XCircle className="w-4 h-4" /> Not quite! Listen to MIMO's hint below.
              </span>
            )}
          </div>

          <button
            onClick={onNextQuestion}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/25 transition"
          >
            Next Activity →
          </button>
        </div>
      )}
    </div>
  );
}
