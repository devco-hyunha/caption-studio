import { renderHook, act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSheetStore } from '@/entities/subtitle-sheet';
import { useSheetHistoryStore } from '@/features/sheet-history';
import { useSheetClipActions } from './use-sheet-clip-actions';

const resetStore = () => {
  useSheetStore.setState({
    active: 0,
    sheets: [
      {
        name: 'sheet1',
        timelines: [
          { start: 0, end: 1000, text: 'A', memo: '' },
          { start: 1000, end: 2000, text: 'B', memo: '' },
        ],
        smiName: '',
        smiLang: '',
        scroll: 0,
        current: {},
        selectedRows: [],
        multipleActive: false,
        multipleStart: null,
      },
    ],
  });
};

/** jsdom은 document.execCommand가 없다 — 직접 할당 후 beforeEach에서 제거 */
const setDocumentExecCommand = (
  fn?: (cmdId: string, showUI?: boolean, value?: string) => boolean,
) => {
  const target = document as unknown as { execCommand?: typeof fn };
  if (fn) {
    target.execCommand = fn;
    return;
  }
  delete target.execCommand;
};

/** native clip 기작 mock — contenteditable input + execCommand + getSelection/createRange spy */
const mockClipPath = () => {
  const execCommand = vi.fn(() => true);
  const selection = { removeAllRanges: vi.fn(), addRange: vi.fn() };
  const range = { selectNodeContents: vi.fn(), collapse: vi.fn() };
  setDocumentExecCommand(execCommand);
  vi.spyOn(window, 'getSelection').mockReturnValue(selection as unknown as Selection);
  vi.spyOn(document, 'createRange').mockReturnValue(range as unknown as Range);
  const input = document.createElement('div');
  input.setAttribute('contenteditable', 'true');
  return { execCommand, input };
};

const renderClip = (overrides: Partial<Parameters<typeof useSheetClipActions>[0]> = {}) => {
  resetStore();
  const closeSearchPanel = vi.fn();
  const onUpdateCell = vi.fn(() => true);
  const isEditing = vi.fn(() => false);
  const isTextTarget = vi.fn(() => true);
  const hook = renderHook(
    (props: Parameters<typeof useSheetClipActions>[0]) => useSheetClipActions(props),
    {
      initialProps: {
        format: 'smi' as const,
        currentRowIndex: 1,
        currentColumn: 'text' as const,
        isEditing,
        isTextTarget,
        inputRef: { current: null },
        onUpdateCell,
        closeSearchPanel,
        ...overrides,
      },
    },
  );
  return { hook, closeSearchPanel, onUpdateCell };
};

describe('useSheetClipActions closeSearchPanel', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    setDocumentExecCommand(undefined);
    resetStore();
  });

  it('clearCell — 비에딧·text 타깃이면 closeSearchPanel 후 셀 비우기', () => {
    const { hook, closeSearchPanel, onUpdateCell } = renderClip();

    act(() => hook.result.current.clearCell());
    expect(closeSearchPanel).toHaveBeenCalledTimes(1);
    expect(onUpdateCell).toHaveBeenCalledWith(1, 'text', '');
  });

  it('clearCell — 에딧 중이면 closeSearchPanel·커밋 미호출', () => {
    const { hook, closeSearchPanel, onUpdateCell } = renderClip({ isEditing: () => true });

    act(() => hook.result.current.clearCell());
    expect(closeSearchPanel).not.toHaveBeenCalled();
    expect(onUpdateCell).not.toHaveBeenCalled();
  });

  it('clipCopy — 게이트 통과 시 closeSearchPanel 후 execCommand(copy)', () => {
    const { execCommand, input } = mockClipPath();
    const { hook, closeSearchPanel, onUpdateCell } = renderClip({ inputRef: { current: input } });

    act(() => hook.result.current.clipCopy());
    expect(closeSearchPanel).toHaveBeenCalledTimes(1);
    expect(execCommand).toHaveBeenCalledWith('copy', false);
    // copy는 커밋(셀 비움) 하지 않는다
    expect(onUpdateCell).not.toHaveBeenCalled();
  });

  it('clipCut — 게이트 통과 시 closeSearchPanel·execCommand(cut) 후 셀 비우기', () => {
    const { execCommand, input } = mockClipPath();
    const { hook, closeSearchPanel, onUpdateCell } = renderClip({ inputRef: { current: input } });

    act(() => hook.result.current.clipCut());
    expect(closeSearchPanel).toHaveBeenCalledTimes(1);
    expect(execCommand).toHaveBeenCalledWith('cut', false);
    expect(onUpdateCell).toHaveBeenCalledWith(1, 'text', '');
  });

  it('clipPaste — focus mode load + focus/selection + setTimeout encode commit (mode edit를 켜지 않는다)', () => {
    vi.useFakeTimers();
    const { input } = mockClipPath();
    const { hook, closeSearchPanel, onUpdateCell } = renderClip({
      inputRef: { current: input },
    });

    act(() => hook.result.current.clipPaste());
    expect(closeSearchPanel).toHaveBeenCalledTimes(1);
    // mode='edit'를 켜지 않고 focus mode의 contenteditable input에 load (편집면 노출 없음)
    expect(input.innerHTML).toBe('B<br>');

    // native paste가 focus된 input에 떨어진 것을 시뮬레이션
    input.innerHTML = 'pasted<br>';
    act(() => vi.runAllTimers());
    // setTimeout 0에서 encode → prev와 다를 때만 스토어 갱신
    expect(onUpdateCell).toHaveBeenCalledWith(1, 'text', 'pasted');

    vi.useRealTimers();
  });

  it('clipPaste — prev와 같은 값은 커밋 가드 (history accumulation 방지)', () => {
    vi.useFakeTimers();
    const { input } = mockClipPath();
    const { hook, onUpdateCell } = renderClip({ inputRef: { current: input } });

    act(() => hook.result.current.clipPaste());
    // paste가 cell 값과 동일한 내용으로 삽입 → encode === prev
    act(() => vi.runAllTimers());
    expect(onUpdateCell).not.toHaveBeenCalled();

    vi.useRealTimers();
  });

  it('clipPaste — 에딧 중·time 타깃이면 paste 기작 미호출 (양보)', () => {
    const { input } = mockClipPath();
    const { hook, onUpdateCell } = renderClip({
      inputRef: { current: input },
      isEditing: () => true,
    });

    act(() => hook.result.current.clipPaste());
    // 게이트 통과 못하면 load·커밋 미호출
    expect(input.innerHTML).not.toBe('B<br>');
    expect(onUpdateCell).not.toHaveBeenCalled();
  });

  it('time 열 타깃·다중 선택이면 clip 기작 미호출', () => {
    const { execCommand, input } = mockClipPath();
    const { hook, closeSearchPanel } = renderClip({
      currentColumn: 'starttime',
      isTextTarget: () => false,
      inputRef: { current: input },
    });

    act(() => hook.result.current.clipCopy());
    expect(closeSearchPanel).not.toHaveBeenCalled();
    expect(execCommand).not.toHaveBeenCalled();
  });

  it('다중 선택 applyTextFormat — multi.<cmd> push shape (backups/currents)', () => {
    useSheetHistoryStore.getState().resetForSheets(1, 0);
    const { hook } = renderClip();
    // renderClip이 store를 리셋하므로 다중 선택은 그 뒤 설정
    useSheetStore.setState((state) => ({
      sheets: [
        {
          ...state.sheets[0],
          multipleActive: true,
          selectedRows: [0, 1],
          multipleStart: 0,
        },
      ],
    }));

    act(() => hook.result.current.applyTextFormat('bold'));

    const stack = useSheetHistoryStore.getState().stacks[0];
    const last = stack.entries[stack.index];
    expect(last?.command).toBe('multi.bold');
    expect(last?.id).toBeNull();
    expect((last?.before as { index: number }[]).map((p) => p.index)).toEqual([0, 1]);
    expect((last?.after as { index: number }[]).map((p) => p.index)).toEqual([0, 1]);
    expect(last?.current).toEqual({ row: 1, col: 1 });
  });
});
