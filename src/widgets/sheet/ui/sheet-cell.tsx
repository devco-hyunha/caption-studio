import type { MouseEvent } from 'react';
import { cn } from '@/shared/lib/utils';
import { isTextColumn } from '../lib/columns/columns';
import type { SheetColumnId } from '@/shared/types/sheet-column';
import type { SheetCellProps } from '../types';

const COLUMN_FLEX: Record<SheetColumnId, string> = {
  index:
    'w-[var(--sheet-col-index)] shrink-0 grow-0 basis-[var(--sheet-col-index)] justify-end text-right',
  starttime:
    'w-[var(--sheet-col-starttime)] shrink-0 grow-0 basis-[var(--sheet-col-starttime)] justify-end text-right tabular-nums',
  endtime:
    'w-[var(--sheet-col-endtime)] shrink-0 grow-0 basis-[var(--sheet-col-endtime)] justify-end text-right tabular-nums',
  dur: 'w-[var(--sheet-col-dur)] shrink-0 grow-0 basis-[var(--sheet-col-dur)] justify-end text-right tabular-nums',
  text: 'w-[var(--sheet-col-text)] shrink-0 grow-0 basis-[var(--sheet-col-text)]',
  memo: 'min-w-[var(--sheet-col-memo)] shrink-0 grow basis-[var(--sheet-col-memo)]',
};

/** 시트 셀 — 열별 폭/정렬 적용, text 열은 html 렌더, Enter로 편집 진입 */
const SheetCell = ({
  column,
  rowIndex = 0,
  children,
  html,
  editable = false,
  isCurrent = false,
  isSearchHit = false,
  className,
  tabIndex = -1,
  cellEvents,
}: SheetCellProps) => {
  const shouldRenderHtml = isTextColumn(column) && html != null;

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    cellEvents?.onCellClick?.(event, rowIndex, column);
  };

  const handleDoubleClick = (event: MouseEvent<HTMLDivElement>) => {
    cellEvents?.onCellDoubleClick?.(event, rowIndex, column);
  };

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    cellEvents?.onCellContextMenu?.(event, rowIndex, column);
  };

  return (
    <div
      role={editable ? 'gridcell' : undefined}
      data-slot="sheet-cell"
      data-column={column}
      data-row={rowIndex}
      data-editable={editable || undefined}
      tabIndex={editable ? tabIndex : undefined}
      className={cn(
        'flex items-stretch border-r border-neutral-200/75 outline-none select-none',
        'p-[var(--sheet-cell-padding,3px)]',
        COLUMN_FLEX[column],
        column === 'index' && 'sticky left-0 z-10 bg-white',
        editable && 'cursor-cell',
        // 검색 히트 셀 하이라이트 — current가 search 위에
        isSearchHit && 'bg-[#ffff95]',
        isCurrent && 'bg-sky-100',
        className,
      )}
      data-search={isSearchHit || undefined}
      onClick={editable ? handleClick : undefined}
      onDoubleClick={editable ? handleDoubleClick : undefined}
      onContextMenu={editable ? handleContextMenu : undefined}
      onKeyDown={
        editable
          ? (event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                cellEvents?.onCellDoubleClick?.(
                  event as unknown as MouseEvent<HTMLDivElement>,
                  rowIndex,
                  column,
                );
              }
            }
          : undefined
      }
    >
      {shouldRenderHtml ? (
        <div
          data-slot="sheet-cell-content"
          className={cn(
            'min-w-0 flex-1 overflow-hidden break-words whitespace-normal',
            '[&_b]:font-bold [&_font]:break-words [&_font]:no-underline [&_i]:italic [&_u]:underline',
          )}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <div data-slot="sheet-cell-content" className="min-w-0 flex-1 truncate whitespace-nowrap">
          {children}
        </div>
      )}
    </div>
  );
};

export { SheetCell };
