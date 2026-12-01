import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createSheet, useSheetStore } from '@/entities/subtitle-sheet';
import { useSheetHistoryStore } from '@/features/sheet-history';
import { useSheets } from '../lib/sheets/use-sheets';
import { SheetPanel } from './sheet-panel';

const noop = () => {};
const first = { start: 0, end: 1000, text: '첫 대사', memo: '첫 메모' };
const second = { start: 0, end: 1000, text: '둘째 대사', memo: '둘째 메모' };

const SheetWithTabs = () => {
  const sheets = useSheets('smi', noop, noop);
  return (
    <SheetPanel
      format="smi"
      rows={sheets.rows}
      tabs={sheets.tabs}
      activeTabIndex={sheets.activeTabIndex}
      onSelectTab={sheets.handleSelectTab}
      onUpdateCell={sheets.handleUpdateCell}
    />
  );
};

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  useSheetStore.setState({
    active: 0,
    sheets: [
      { ...createSheet('sheet1'), timelines: [first] },
      { ...createSheet('sheet2'), timelines: [second] },
    ],
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it.each(['text', 'memo'] as const)(
  '탭 전환 시 %s 수정과 실행 취소 기록은 원래 시트에 저장',
  (column) => {
    vi.useFakeTimers();
    render(<SheetWithTabs />);
    fireEvent.doubleClick(screen.getByRole('gridcell', { name: first[column] }));
    const editor = document.activeElement;
    if (!(editor instanceof HTMLElement)) throw new Error('편집 입력을 찾을 수 없습니다.');
    expect(editor).toHaveAttribute('contenteditable', 'true');
    editor.textContent = '수정 내용';
    fireEvent.input(editor);

    const nextTab = screen.getByRole('tab', { name: 'sheet2' });
    act(() => {
      nextTab.focus();
      fireEvent.click(nextTab);
    });
    act(() => vi.runOnlyPendingTimers());

    const { active, sheets } = useSheetStore.getState();
    expect(active).toBe(1);
    expect(sheets[0]?.timelines[0]).toEqual({ ...first, [column]: '수정 내용' });
    expect(sheets[1]?.timelines[0]).toEqual(second);
    const [originalHistory, destinationHistory] = useSheetHistoryStore.getState().stacks;
    expect(originalHistory?.entries).toHaveLength(1);
    expect(destinationHistory?.entries).toHaveLength(0);
  },
);
