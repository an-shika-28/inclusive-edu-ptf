import { Eye, Headphones, Accessibility } from 'lucide-react';

const modes = [
  {
    id: 'visual',
    label: 'Visual Mode',
    description: 'Reading and visual accessibility',
    icon: Eye
  },
  {
    id: 'hearing',
    label: 'Hearing Mode',
    description: 'Transcripts and captions',
    icon: Headphones
  },
  {
    id: 'learning',
    label: 'Learning Support',
    description: 'Reading assistance and simplification',
    icon: Accessibility
  }
];

export default function ModeSelector({ activeMode, onModeChange }) {
  return (
    <div
      className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3"
      role="group"
      aria-label="Accessibility modes"
    >
      {modes.map((mode) => {
        const Icon = mode.icon;
        const isActive = activeMode === mode.id;
        return (
          <button
            key={mode.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onModeChange(mode.id)}
            className={`flex min-h-[148px] min-w-0 w-full flex-col items-center gap-2 rounded-xl border p-3 text-center transition-colors focus-visible:outline-3 focus-visible:outline-[#E0A11B] focus-visible:outline-offset-2 ${
              isActive
                ? 'border-[#0D3B66] bg-[#0D3B66] text-white shadow-sm ring-2 ring-[#E0A11B] ring-offset-2 ring-offset-white'
                : 'border-[#CBD7E3] bg-[#EDF1F5] text-[#2B1D16] hover:border-[#8DA9C4] hover:bg-white'
            }`}
          >
            <Icon size={22} className="shrink-0" aria-hidden="true" />
            <span className="flex min-h-10 w-full min-w-0 items-center justify-center break-words text-sm font-bold leading-tight">
              {mode.label}
            </span>
            <span className={`w-full min-w-0 flex-1 break-words text-xs leading-snug ${isActive ? 'text-white/90' : 'text-[#565B64]'}`}>
              {mode.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
