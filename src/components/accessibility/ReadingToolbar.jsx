import { Contrast, Minus, Plus } from 'lucide-react';
import Button from '../ui/Button';

export default function ReadingToolbar({
  fontSize,
  onDecreaseFont,
  onIncreaseFont,
  lineSpacing,
  onLineSpacingChange,
  highContrast,
  onContrastToggle
}) {
  const spacingOptions = [
    { label: 'Compact', value: 1.4 },
    { label: 'Normal', value: 1.6 },
    { label: 'Relaxed', value: 1.8 },
    { label: 'Spacious', value: 2 }
  ];

  return (
    <div className="rounded-xl border border-[#D8CEBC] bg-[#F2EBE0] p-3" aria-label="Reading preferences" style={{ lineHeight: 1.4 }}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-full font-bold uppercase tracking-wide text-[#536466] sm:w-auto" style={{ fontSize }}>Text size</span>
        <Button
          variant="outline"
          size="sm"
          icon={Minus}
          onClick={onDecreaseFont}
          aria-label="Decrease text size"
          disabled={fontSize <= 14}
          style={{ fontSize }}
        >
          Smaller
        </Button>
        <output
          className="min-w-20 rounded-lg border border-[#D8CEBC] bg-white px-3 py-2 text-center text-sm font-bold"
          aria-live="polite"
          aria-label={`Text size ${fontSize} pixels`}
          style={{ fontSize }}
        >
          {fontSize}px
        </output>
        <Button
          variant="outline"
          size="sm"
          icon={Plus}
          onClick={onIncreaseFont}
          aria-label="Increase text size"
          disabled={fontSize >= 32}
          style={{ fontSize }}
        >
          Larger
        </Button>
      </div>

      <fieldset className="mt-3">
        <legend className="mb-2 font-bold uppercase tracking-wide text-[#536466]" style={{ fontSize }}>Line spacing</legend>
        <div className="flex flex-wrap gap-2">
          {spacingOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onLineSpacingChange(option.value)}
              aria-pressed={lineSpacing === option.value}
              style={{ fontSize, lineHeight: lineSpacing }}
              className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold ${
                lineSpacing === option.value
                  ? 'border-[#4D6A6D] bg-[#4D6A6D] text-white'
                  : 'border-[#798478]/50 bg-white text-[#30484a] hover:bg-[#C9ADA1]/20'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-3">
        <Button
          variant={highContrast ? 'primary' : 'outline'}
          icon={Contrast}
          onClick={onContrastToggle}
          aria-pressed={highContrast}
          style={{ fontSize }}
        >
          {highContrast ? 'High contrast on' : 'Use high contrast'}
        </Button>
      </div>
    </div>
  );
}
