import type { RubyConvertMode, RubyConvertState } from '../types';

const STORAGE_KEY_RUBY = 'sheetRubyConvert';

const DEFAULT_MODE: RubyConvertMode = 'strip';

const isRubyConvertMode = (value: unknown): value is RubyConvertMode =>
  value === 'strip' || value === 'paren';

/** localStorage 읽기 — 없거나 corrupt면 strip */
const loadRubyMode = (): RubyConvertMode => {
  if (typeof window === 'undefined') return DEFAULT_MODE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RUBY);
    if (raw == null) return DEFAULT_MODE;
    const parsed = JSON.parse(raw) as { state?: { mode?: unknown } } | RubyConvertMode;
    if (typeof parsed === 'string' && isRubyConvertMode(parsed)) return parsed;
    if (parsed && typeof parsed === 'object' && 'state' in parsed) {
      const mode = (parsed as { state?: { mode?: unknown } }).state?.mode;
      if (isRubyConvertMode(mode)) return mode;
    }
    if (parsed && typeof parsed === 'object' && 'mode' in parsed) {
      const mode = (parsed as { mode?: unknown }).mode;
      if (isRubyConvertMode(mode)) return mode;
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_MODE;
};

const mergeRubyState = (persisted: unknown, current: RubyConvertState): RubyConvertState => {
  if (!persisted || typeof persisted !== 'object') return current;
  const mode = (persisted as RubyConvertState).mode;
  return isRubyConvertMode(mode) ? { mode } : current;
};

export { STORAGE_KEY_RUBY, DEFAULT_MODE, loadRubyMode, mergeRubyState, isRubyConvertMode };
