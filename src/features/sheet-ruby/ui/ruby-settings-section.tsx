import { useT } from '@/shared/lib/i18n';
import { cn } from '@/shared/lib/utils';
import { useRubyStore } from '../model/use-ruby-store';
import type { RubyConvertMode, RubySettingsSectionProps } from '../types';

/** 설정 Dialog 일반 섹션 — 루비 변환(제거|괄호) */
const RubySettingsSection = ({ className }: RubySettingsSectionProps) => {
  const title = useT('ruby.settingsTitle');
  const stripLabel = useT('ruby.strip');
  const parenLabel = useT('ruby.paren');
  const mode = useRubyStore((state) => state.mode);
  const setMode = useRubyStore((state) => state.setMode);

  const handleChange = (next: RubyConvertMode) => {
    setMode(next);
  };

  return (
    <section aria-label={title} className={cn('flex flex-col gap-2', className)}>
      <h2 className="text-md font-bold">{title}</h2>
      <div role="radiogroup" aria-label={title} className="flex flex-col gap-1 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="ruby-convert-mode"
            value="strip"
            checked={mode === 'strip'}
            aria-label={stripLabel}
            onChange={() => handleChange('strip')}
          />
          <span>{stripLabel}</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="ruby-convert-mode"
            value="paren"
            checked={mode === 'paren'}
            aria-label={parenLabel}
            onChange={() => handleChange('paren')}
          />
          <span>{parenLabel}</span>
        </label>
      </div>
    </section>
  );
};

export { RubySettingsSection };
