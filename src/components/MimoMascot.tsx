import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Sparkles, MessageCircle, Lightbulb } from 'lucide-react';

export type MimoEmotion = 'happy' | 'explaining' | 'thinking' | 'celebrating' | 'surprised';

interface MimoMascotProps {
  emotion?: MimoEmotion;
  speechText?: string;
  hintText?: string;
  autoSpeak?: boolean;
  compactText?: boolean;
}

export function MimoMascot({
  emotion = 'happy',
  speechText = "Hi! I'm MIMO! Let's explore science together!",
  hintText,
  autoSpeak = true,
  compactText = false,
}: MimoMascotProps) {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [voiceMuted, setVoiceMuted] = useState<boolean>(false);
  const [isBubbleCollapsed, setIsBubbleCollapsed] = useState<boolean>(compactText);

  useEffect(() => {
    if (autoSpeak && speechText && !voiceMuted && 'speechSynthesis' in window) {
      speakText(speechText);
    }
  }, [speechText, autoSpeak, voiceMuted]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.2; // Cheerful, slightly higher pitch for mascot

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleMute = () => {
    if (!voiceMuted) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setVoiceMuted(!voiceMuted);
  };

  // Avatar color themes based on emotion
  let mascotBg = 'from-cyan-400 to-blue-600';
  let eyeShape = '👀';
  let emojiBadge = '✨';

  switch (emotion) {
    case 'celebrating':
      mascotBg = 'from-amber-400 via-rose-500 to-purple-600';
      eyeShape = '🤩';
      emojiBadge = '🎉';
      break;
    case 'explaining':
      mascotBg = 'from-emerald-400 to-teal-600';
      eyeShape = '🧐';
      emojiBadge = '💡';
      break;
    case 'thinking':
      mascotBg = 'from-indigo-400 to-purple-600';
      eyeShape = '🤔';
      emojiBadge = '💭';
      break;
    case 'surprised':
      mascotBg = 'from-pink-400 to-rose-600';
      eyeShape = '😲';
      emojiBadge = '⚡';
      break;
    default:
      mascotBg = 'from-cyan-400 to-blue-600';
      eyeShape = '😄';
      emojiBadge = '✨';
      break;
  }

  return (
    <div className="relative flex items-center gap-3">
      {/* Animated MIMO Mascot Sphere */}
      <div className="relative group">
        <div
          className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${mascotBg} p-0.5 shadow-xl shadow-cyan-500/20 transform transition-all duration-300 hover:scale-110 flex items-center justify-center animate-bounce-slow`}
        >
          <div className="w-full h-full bg-slate-950/80 backdrop-blur-md rounded-[14px] flex flex-col items-center justify-center relative overflow-hidden">
            {/* Glow Ring when speaking */}
            {isSpeaking && (
              <div className="absolute inset-0 border-2 border-cyan-400 rounded-[14px] animate-ping opacity-75" />
            )}

            <span className="text-2xl select-none leading-none">{eyeShape}</span>
            <span className="text-[10px] font-black tracking-widest text-cyan-300 uppercase mt-0.5">MIMO</span>
          </div>

          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] flex items-center justify-center border border-slate-900 shadow">
            {emojiBadge}
          </div>
        </div>

        {/* Voice Toggle Button */}
        <button
          onClick={toggleMute}
          className="absolute -bottom-1 -right-1 p-1 bg-slate-900 border border-slate-700 rounded-full text-slate-300 hover:text-cyan-300 transition shadow"
          title={voiceMuted ? 'Unmute MIMO Voice' : 'Mute MIMO Voice'}
        >
          {voiceMuted ? <VolumeX className="w-3 h-3 text-rose-400" /> : <Volume2 className="w-3 h-3 text-cyan-400" />}
        </button>
      </div>

      {/* Speech / Hint Bubble */}
      {isBubbleCollapsed ? (
        <button
          onClick={() => setIsBubbleCollapsed(false)}
          className="bg-slate-900/90 border border-slate-700/80 backdrop-blur-xl rounded-xl px-2.5 py-1.5 shadow-lg text-[11px] font-bold text-cyan-300 flex items-center gap-1.5 hover:bg-slate-800 transition"
          title="Expand MIMO speech text"
        >
          <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />
          <span className="truncate max-w-[180px] text-slate-200">{speechText}</span>
        </button>
      ) : (
        <div className="flex-1 bg-slate-900/90 border border-slate-700/80 backdrop-blur-xl rounded-2xl p-2.5 shadow-2xl relative">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> MIMO
            </span>
            <div className="flex items-center gap-1.5">
              {isSpeaking && (
                <span className="text-[9px] font-bold text-emerald-400 animate-pulse flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Speaking...
                </span>
              )}
              <button
                onClick={() => setIsBubbleCollapsed(true)}
                className="text-[9px] font-bold text-slate-400 hover:text-slate-200 px-1"
                title="Minimize speech text"
              >
                Hide
              </button>
            </div>
          </div>

          <p className="text-xs font-medium text-slate-200 leading-snug font-sans">{speechText}</p>

          {/* Optional Hint Line */}
          {hintText && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-800 flex items-center gap-1 text-[10px] font-semibold text-amber-300">
              <Lightbulb className="w-3 h-3 text-amber-400 shrink-0" />
              <span>Hint: {hintText}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
