import type { RefObject } from 'react';
import type { Fn } from '@/shared/types/fn';

/** ruby wiring 훅 params — 에딧 selection wrap용 surface만 */
export interface UseSheetRubyWiringParams {
  isEditing: Fn<boolean>;
  inputRef: RefObject<HTMLDivElement | null>;
  closeSearchPanel: Fn<void>;
}

/** ruby wiring 훅 결과 — shortkey·toolbar에 주입 */
export interface UseSheetRubyWiringResult {
  applyRuby: Fn<void>;
}
