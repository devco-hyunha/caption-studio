import { useSheetRubyActions } from '@/features/sheet-ruby';
import type { UseSheetRubyWiringParams, UseSheetRubyWiringResult } from '../../types';

/**
 * ruby wiring adapter — feature ruby action에 시트 surface·검색 게이트만 주입.
 * 에딧 selection wrap만 (비에딧 no-op).
 */
const useSheetRubyWiring = ({
  isEditing,
  inputRef,
  closeSearchPanel,
}: UseSheetRubyWiringParams): UseSheetRubyWiringResult => {
  const { applyRuby } = useSheetRubyActions({
    isEditing,
    inputRef,
    closeSearchPanel,
  });

  return { applyRuby };
};

export { useSheetRubyWiring };
