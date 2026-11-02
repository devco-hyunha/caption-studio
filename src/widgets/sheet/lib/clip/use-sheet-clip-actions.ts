import type { SheetTextFormatCommand } from '@/features/shortkey';
import { cloneTimeline, useSheetStore } from '@/entities/subtitle-sheet';
import type { SheetTimelineItem } from '@/entities/subtitle-sheet';
import {
  useSheetHistoryStore,
  buildCurrents,
  buildMultiEntry,
  type HistoryTimelinePatch,
} from '@/features/sheet-history';
import type { SheetColumnId } from '@/shared/types/sheet-column';
import type { UseSheetClipActionsParams, UseSheetClipActionsResult } from '../../types';
import { encodeCellHtml } from '../edit/encode/encode-cell-html';
import { applyTextFormatCommand } from '../format/apply-text-format';
import { isMultipleActive } from '../selection/is-multiple-active';
import { resolveFocusCursor } from '../focus/resolve-focus-cursor';

/** clip 대상 열 — text/memo만 (time 열은 클립·서식 대상 아님) */
const isTextMemoColumn = (column: SheetColumnId | null | undefined): column is 'text' | 'memo' =>
  column === 'text' || column === 'memo';

const readTimelineText = (
  timeline: SheetTimelineItem | undefined,
  column: SheetColumnId,
): string | null => {
  if (!timeline || !isTextMemoColumn(column)) return null;
  if (column === 'text') return typeof timeline.text === 'string' ? timeline.text : '';
  return typeof timeline.memo === 'string' ? timeline.memo : '';
};

/**
 * 시트 clip 동작 API — 서식(BIU)·clear·클립보드.
 * 에딧 중 서식은 에디터 execCommand, 다중 선택은 선택 행 text 일괄, 단건은 스토어 갱신.
 */
const useSheetClipActions = ({
  format,
  currentRowIndex,
  currentColumn,
  isEditing,
  isTextTarget,
  inputRef,
  onUpdateCell,
  closeSearchPanel,
}: UseSheetClipActionsParams): UseSheetClipActionsResult => {
  /** 포커스 셀 text/memo 커밋 — 대상 없으면 false */
  const commitFocusedText = (value: string): boolean => {
    if (currentRowIndex == null || !isTextMemoColumn(currentColumn)) return false;
    return onUpdateCell(currentRowIndex, currentColumn, value);
  };

  /** 포커스 셀 text/memo 값 — 대상 없으면 null */
  const readFocusedText = (): string | null => {
    if (currentRowIndex == null || !isTextMemoColumn(currentColumn)) return null;
    const sheet = useSheetStore.getState().sheets[useSheetStore.getState().active];
    return readTimelineText(sheet?.timelines[currentRowIndex], currentColumn);
  };

  const applyTextFormat = (command: SheetTextFormatCommand) => {
    // 서식·클립 직전 검색 패널 닫기
    closeSearchPanel();

    // 에딧 중 — 현재 에디터에 execCommand (selection 유지)
    if (isEditing()) {
      inputRef.current?.focus();
      document.execCommand(command, false);
      return;
    }

    const store = useSheetStore.getState();
    const sheet = store.sheets[store.active];
    if (!sheet) return;

    // 다중 선택 — 선택 행 text 일괄 + multi.<cmd> history
    if (sheet.multipleActive) {
      const selected = sheet.selectedRows;
      if (selected.length === 0) return;

      const backups: HistoryTimelinePatch[] = selected.flatMap((index) => {
        const timeline = sheet.timelines[index];
        if (!timeline) return [];
        return [{ index, data: cloneTimeline(timeline) }];
      });
      if (backups.length === 0) return;

      const ok = useSheetStore
        .getState()
        .updateSelectedTexts((text) => applyTextFormatCommand(text, command));
      if (!ok) return;

      const afterSheet = useSheetStore.getState().sheets[store.active];
      const currents = buildCurrents(backups, afterSheet?.timelines ?? []);
      if (currents.length === 0) return;

      const focus = resolveFocusCursor(format, currentRowIndex, currentColumn);
      useSheetHistoryStore
        .getState()
        .pushHistory(buildMultiEntry(`multi.${command}`, backups, currents, focus));
      return;
    }

    // 단건 clip — text/memo 타깃만 (update는 onUpdateCell → useSheets push)
    if (!isTextTarget() || currentRowIndex == null || !isTextMemoColumn(currentColumn)) return;
    const prev = readTimelineText(sheet.timelines[currentRowIndex], currentColumn);
    if (prev == null) return;
    const next = applyTextFormatCommand(prev, command);
    if (next === prev) return;
    onUpdateCell(currentRowIndex, currentColumn, next);
  };

  /** Backspace/Delete — 비에딧·비다중·text 타깃에서만 셀 비우기 */
  const clearCell = () => {
    if (isEditing() || isMultipleActive() || !isTextTarget()) return;
    closeSearchPanel();
    commitFocusedText('');
  };

  /** input에 synchronous focus + selectAll */
  const focusAndSelect = (): void => {
    const input = inputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(input);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  /**
   * 비에딧 clip: 편집면·툴바 편집 ON을 노출하지 않는 채 focus mode의 contenteditable input에서 실행한다.
   * mode='edit'를 켜지 않고 input에 load+focus+selectAll로 네이티브 clipboard를 받을 준비를 한다.
   * contenteditable가 포커스 받는 비보안문맥(http)에서 `navigator.clipboard.readText`는 권한 거부된다.
   * 커밋은 focus 셀 스토어 갱신.
   */
  const runNativeClip = (command: 'cut' | 'copy' | 'paste'): void => {
    const input = inputRef.current;
    if (!input) return;
    const prev = readFocusedText();
    if (prev == null) return;
    // mode='edit'를 켜지 않는다 — focus mode의 contenteditable input에 load+focus+selectAll
    input.innerHTML = `${prev}<br>`;
    focusAndSelect();

    if (command === 'paste') {
      // native Ctrl+V paste가 포커스된 contenteditable에 떨어진다 (keydown preventDefault 제거)
      // paste 삽입 후 setTimeout 0에서 encode → 커밋
      setTimeout(() => {
        const encoded = encodeCellHtml(input);
        if (encoded !== prev) commitFocusedText(encoded);
        input.innerHTML = `${readFocusedText() ?? ''}<br>`;
      }, 0);
      return;
    }

    document.execCommand(command, false);
    // 커밋 가드: encode이 prev와 다를 때만 스토어 update → history push
    if (command === 'cut') {
      commitFocusedText('');
    }
    // copy는 커밋하지 않고 contenteditable을 현재 포커스 셀 값으로 되돌린다
    input.innerHTML = `${readFocusedText() ?? ''}<br>`;
  };

  const clipCopy = () => {
    if (isEditing() || isMultipleActive() || !isTextTarget()) return;
    closeSearchPanel();
    const value = readFocusedText();
    if (value == null) return;
    runNativeClip('copy');
  };

  const clipCut = () => {
    if (isEditing() || isMultipleActive() || !isTextTarget()) return;
    closeSearchPanel();
    const value = readFocusedText();
    if (value == null) return;
    runNativeClip('cut');
  };

  const clipPaste = () => {
    if (isEditing() || isMultipleActive() || !isTextTarget()) return;
    closeSearchPanel();
    const value = readFocusedText();
    if (value == null) return;
    runNativeClip('paste');
  };

  return { applyTextFormat, clearCell, clipCut, clipCopy, clipPaste };
};

export { useSheetClipActions, isTextMemoColumn, readTimelineText };
