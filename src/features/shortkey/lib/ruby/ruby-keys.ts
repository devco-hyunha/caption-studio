import type { ShortcutsApi } from '@/shared/types/shortkey';
import type { SheetShortkeyActions } from '../../types';
import { SHORTKEY_IDS, SHORTKEY_TYPES } from '../../model/keys/ids';
import { defineSheetKey, registerSheetKeys } from '../engine/shortkey-keys';

/**
 * 루비 커스텀 키 (기본 Ctrl+Alt+R) — 에딧 selection wrap은 actions.applyRuby.
 */
const registerSheetRubyKeys = (shortcuts: ShortcutsApi, getActions: () => SheetShortkeyActions) => {
  registerSheetKeys(shortcuts, [
    defineSheetKey(
      SHORTKEY_IDS.RUBY,
      () => {
        getActions().applyRuby();
      },
      {
        placeholder: 'ruby',
        type: SHORTKEY_TYPES.DOWN,
        preventDefault: true,
      },
    ),
  ]);
};

export { registerSheetRubyKeys };
