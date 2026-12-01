import type { CSSProperties } from 'react';
import { useRef, useState } from 'react';
import type { Fn } from '@/shared/types/fn';
import { useT } from '@/shared/lib/i18n';
import { cn } from '@/shared/lib/utils';
import {
  DEFAULT_CELL_STYLE,
  DEFAULT_ESTIMATE_ROW_HEIGHT,
  DEFAULT_FONT_SIZE,
  createColumnVars,
} from '../lib/columns/columns';
import type { SheetPanelProps, SheetTabView } from '../types';
import { SheetBody } from './body/sheet-body';
import { SheetFooter } from './sheet-footer';
import { SheetHeader } from './header/sheet-header';

const DEFAULT_TABS: SheetTabView[] = [{ name: 'sheet1' }, { name: 'sheet2' }, { name: 'sheet3' }];

/** 시트 패널 — 가로 스크롤을 헤더에 전파하고 시트 인덱스를 역보상하는 스크롤 컨테이너 */
const SheetPanel = ({
  format,
  rows,
  estimateRowHeight = DEFAULT_ESTIMATE_ROW_HEIGHT,
  tabs = DEFAULT_TABS,
  activeTabIndex = 0,
  scrollTop = 0,
  onScrollTopChange,
  onSelectTab,
  onAddTab,
  onDeleteTab,
  onRenameTab,
  onCopyTab,
  onUpdateCell,
  className,
  'aria-label': ariaLabel,
}: SheetPanelProps) => {
  const panelAria = useT('sheet.panelAria');
  const columnVars = createColumnVars(format, DEFAULT_FONT_SIZE);
  const headPanelRef = useRef<HTMLDivElement>(null);
  const finishEditRef = useRef<Fn<void>>(null);
  const [chromePortalEl, setChromePortalEl] = useState<HTMLDivElement | null>(null);
  const resolvedActiveIndex = Math.min(Math.max(0, activeTabIndex), Math.max(0, tabs.length - 1));

  const handleSelectTab = (index: number) => {
    if (!onSelectTab) return;
    if (index !== resolvedActiveIndex) finishEditRef.current?.();
    onSelectTab(index);
  };

  const handleAddTab = () => {
    if (!onAddTab) return;
    finishEditRef.current?.();
    onAddTab();
  };

  const handleCopyTab = (index: number) => {
    if (!onCopyTab) return;
    finishEditRef.current?.();
    onCopyTab(index);
  };

  const handleHorizontalScroll = (scrollLeft: number) => {
    const headPanel = headPanelRef.current;
    if (!headPanel) return;

    // headPanel translateX(-scrollLeft)
    headPanel.style.transform = scrollLeft ? `translateX(${-scrollLeft}px)` : '';

    // 헤더는 body와 별도 스크롤이라 sticky 불가 — index만 역보정으로 고정
    const indexCell = headPanel.querySelector<HTMLElement>('[data-column="index"]');
    if (indexCell) {
      indexCell.style.transform = scrollLeft ? `translateX(${scrollLeft}px)` : '';
    }
  };

  return (
    <section
      data-slot="sheet-panel"
      data-format={format}
      aria-label={ariaLabel ?? panelAria}
      className={cn(
        'flex h-full min-h-0 flex-col overflow-hidden border border-neutral-300 bg-white text-neutral-900',
        className,
      )}
      style={
        {
          ...columnVars,
          '--sheet-font-size': `${DEFAULT_FONT_SIZE}px`,
          '--sheet-line-height': `${DEFAULT_CELL_STYLE.lineHeight}px`,
          '--sheet-cell-padding': `${DEFAULT_CELL_STYLE.padding}px`,
          fontSize: 'var(--sheet-font-size)',
          lineHeight: 'var(--sheet-line-height)',
        } as CSSProperties
      }
    >
      {/* toolbar·검색 패널 — sheet-head 위 슬롯 (SheetBody가 portal) */}
      <div ref={setChromePortalEl} data-slot="sheet-chrome" className="shrink-0" />
      <div data-slot="sheet-head" className="shrink-0 overflow-hidden">
        <div ref={headPanelRef} data-slot="sheet-head-panel" className="will-change-transform">
          <SheetHeader format={format} />
        </div>
      </div>
      <div
        role="grid"
        aria-rowcount={rows.length}
        aria-colcount={format === 'smi' ? 5 : 6}
        data-slot="sheet-grid"
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <SheetBody
          format={format}
          rows={rows}
          estimateRowHeight={estimateRowHeight}
          scrollTop={scrollTop}
          scrollRestoreKey={resolvedActiveIndex}
          onScrollTopChange={onScrollTopChange}
          onHorizontalScroll={handleHorizontalScroll}
          onUpdateCell={onUpdateCell}
          finishEditRef={finishEditRef}
          chromePortalEl={chromePortalEl}
        />
      </div>
      <SheetFooter
        tabs={tabs}
        activeIndex={resolvedActiveIndex}
        onSelectTab={handleSelectTab}
        onAddTab={handleAddTab}
        onDeleteTab={onDeleteTab}
        onRenameTab={onRenameTab}
        onCopyTab={handleCopyTab}
      />
    </section>
  );
};

export { SheetPanel };
