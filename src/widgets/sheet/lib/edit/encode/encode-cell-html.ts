import { encodeHtml } from '@/entities/subtitle';
import { editDomToRubyInPlace, stripNbspFromRuby } from '@/features/sheet-ruby';
import type { SheetColumnId } from '@/shared/types/sheet-column';
import { isTextColumn } from '../../columns/columns';

/**
 * contentEditable DOM → 저장용 HTML.
 * 에딧 루비 span → <ruby> 변환 후 encodeHtml · nbsp strip.
 */
const encodeCellHtml = (input: HTMLElement | null | undefined): string => {
  if (!input) return stripNbspFromRuby(encodeHtml(null, { clone: true, colorMode: 'font' }));

  const clone = input.cloneNode(true) as HTMLElement;
  editDomToRubyInPlace(clone);
  return stripNbspFromRuby(encodeHtml(clone, { clone: false, colorMode: 'font' }));
};

/** 커밋 값 파생 — text/memo는 HTML 유지, time 열은 innerText trim */
const resolveCommitValue = (column: SheetColumnId, encoded: string, innerText?: string): string =>
  isTextColumn(column) ? encoded : (innerText ?? encoded).trim();

export { encodeCellHtml, resolveCommitValue };
