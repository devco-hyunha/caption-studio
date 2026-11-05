import type { Fn } from '@/shared/types/fn';
import type { RefObject } from 'react';

/** SRT/VTT·포맷 전환 시 루비 변환 정책 */
export type RubyConvertMode = 'strip' | 'paren';

/** 변환 정책 스토어 상태 · persist partialize 결과 */
export interface RubyConvertState {
  mode: RubyConvertMode;
}

export interface RubyConvertStore extends RubyConvertState {
  setMode: (mode: RubyConvertMode) => void;
}

/** 설정 일반 섹션 — 루비 변환 라디오 */
export interface RubySettingsSectionProps {
  className?: string;
}

/** 루비 토글 훅 — wrap/unwrap (비에딧은 no-op) */
export interface UseSheetRubyActionsParams {
  isEditing: Fn<boolean>;
  inputRef: RefObject<HTMLDivElement | null>;
  closeSearchPanel: Fn<void>;
}

export interface UseSheetRubyActionsResult {
  /** 같은 에딧 루비 안이면 unwrap, 아니면 선택을 에딧 루비로 감쌈 */
  applyRuby: Fn<void>;
}
