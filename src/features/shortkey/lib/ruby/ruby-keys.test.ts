import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createShortcuts } from '@/shared/lib/shortcuts';
import type { SheetShortkeyActions } from '../../types';
import { useShortkeyStore } from '../../model/store/use-shortkey-store';
import { registerSheetRubyKeys } from './ruby-keys';

const baseActions = (overrides: Partial<SheetShortkeyActions> = {}): SheetShortkeyActions => ({
  moveTabNext: vi.fn(),
  moveTabPrev: vi.fn(),
  moveRowPrev: vi.fn(),
  moveRowNext: vi.fn(),
  moveColPrev: vi.fn(),
  moveColNext: vi.fn(),
  movePagePrev: vi.fn(),
  movePageNext: vi.fn(),
  isEditing: () => false,
  isTextTarget: () => false,
  hasFocus: () => true,
  isMultiple: () => false,
  beginEdit: vi.fn(),
  cancelEdit: vi.fn(),
  beginEditFromTyping: vi.fn(),
  insertEditorLineBreak: vi.fn(),
  toggleMultiple: vi.fn(),
  toggleRowSelect: vi.fn(),
  insertRow: vi.fn(),
  removeRow: vi.fn(),
  applyTextFormat: vi.fn(),
  applyColor: vi.fn(),
  applyRuby: vi.fn(),
  clearCell: vi.fn(),
  clipCut: vi.fn(),
  clipCopy: vi.fn(),
  clipPaste: vi.fn(),
  isTimeTarget: () => true,
  timePlus: vi.fn(),
  timeMinus: vi.fn(),
  timeCarve: vi.fn(),
  videoJump: vi.fn(),
  sheetJump: vi.fn(),
  videoPlayToggle: vi.fn(),
  videoSeekPrev: vi.fn(),
  videoSeekNext: vi.fn(),
  volumeUp: vi.fn(),
  volumeDown: vi.fn(),
  cuePrev: vi.fn(),
  cueNext: vi.fn(),
  focusSearch: vi.fn(),
  closeSearchPanel: vi.fn(),
  isSearchPanelOpen: () => false,
  undo: vi.fn(),
  redo: vi.fn(),
  ...overrides,
});

const dispatch = (init: KeyboardEventInit & { code: string }) => {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  document.dispatchEvent(event);
  return event;
};

describe('registerSheetRubyKeys', () => {
  beforeEach(() => {
    useShortkeyStore.getState().resetMasks();
  });

  it('Ctrl+Alt+R는 applyRuby, preventDefault', () => {
    const applyRuby = vi.fn();
    const actions = baseActions({ applyRuby });
    const shortcuts = createShortcuts();
    registerSheetRubyKeys(shortcuts, () => actions);
    shortcuts.start();

    const event = dispatch({ code: 'KeyR', key: 'r', ctrlKey: true, altKey: true });
    expect(applyRuby).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);

    shortcuts.stop();
    shortcuts.removeAll();
  });

  it('Meta+Alt+R dual은 applyRuby, preventDefault', () => {
    const applyRuby = vi.fn();
    const actions = baseActions({ applyRuby });
    const shortcuts = createShortcuts();
    registerSheetRubyKeys(shortcuts, () => actions);
    shortcuts.start();

    const event = dispatch({ code: 'KeyR', key: 'r', metaKey: true, altKey: true });
    expect(applyRuby).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);

    shortcuts.stop();
    shortcuts.removeAll();
  });
});
