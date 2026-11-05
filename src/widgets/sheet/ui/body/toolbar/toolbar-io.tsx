import { applyRubyToText, useRubyStore } from '@/features/sheet-ruby';
import { IoTriggers } from '@/features/subtitle-io';
import type { SubtitleExportFormat } from '@/shared/types/subtitle-format';
import type { SheetToolbarIoProps } from '../../../types';

/** SRT/VTT 보내기 — 설정 루비 변환 정책 적용 */
const transformExportText = (text: string, exportFormat: SubtitleExportFormat) => {
  if (exportFormat !== 'srt' && exportFormat !== 'vtt') return text;
  return applyRubyToText(text, useRubyStore.getState().mode);
};

/** toolbar I/O 섹션 — Panel 폐지, 모달 트리거 버튼 + 모달 */
const ToolbarIo = ({
  sheetFormat,
  timelines,
  workbookTabs,
  activeIndex,
  onImported,
  onSmiMetaChange,
}: SheetToolbarIoProps) => (
  <IoTriggers
    sheetFormat={sheetFormat}
    timelines={timelines}
    workbookTabs={workbookTabs}
    activeIndex={activeIndex}
    onImported={onImported}
    onSmiMetaChange={onSmiMetaChange}
    transformText={transformExportText}
  />
);

export { ToolbarIo };
