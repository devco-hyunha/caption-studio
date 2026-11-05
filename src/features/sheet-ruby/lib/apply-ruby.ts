import type { UseSheetRubyActionsParams, UseSheetRubyActionsResult } from '../types';
import { wrapSelectionWithRuby } from './wrap-selection-ruby';

/**
 * 루비 토글 API — 같은 ruby 안이면 unwrap, 아니면 비축소 selection wrap.
 * 비에딧·ruby 밖 축소 캐럿은 no-op.
 */
const useSheetRubyActions = ({
  isEditing,
  inputRef,
  closeSearchPanel,
}: UseSheetRubyActionsParams): UseSheetRubyActionsResult => {
  const applyRuby = () => {
    closeSearchPanel();
    if (!isEditing()) return;

    const input = inputRef.current;
    if (!input) return;

    input.focus();
    wrapSelectionWithRuby(input);
  };

  return { applyRuby };
};

export { useSheetRubyActions };
