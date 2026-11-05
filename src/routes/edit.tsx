import { createFileRoute, Outlet, Link } from '@tanstack/react-router';
import { useCallback } from 'react';
import { useSheetStore } from '@/entities/subtitle-sheet';
import { useSheetFormatStore } from '@/features/sheet-format';
import { useSheetHistoryStore } from '@/features/sheet-history';
import { applyRubyToText, useRubyStore } from '@/features/sheet-ruby';
import { useSheetSearchStore } from '@/features/sheet-search';
import { rebuildVideoTimeSlotsFromActiveSheet } from '@/features/video-sync';
import { useConfirm } from '@/shared/lib/confirm/use-confirm';
import { useT, useLocaleStore } from '@/shared/lib/i18n';
import type { Locale } from '@/shared/types/locale';
import type { SubtitleFormat } from '@/shared/types/subtitle-format';
import { Button } from '@/shared/ui/button';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { Toaster } from '@/shared/ui/toaster';
import { DEFAULT_ESTIMATE_ROW_HEIGHT, SheetPanel, useSheets } from '@/widgets/sheet';
import { VideoPlayer } from '@/widgets/video-player';

/** SMI→SRT 전환 — 전 탭 text에 루비 변환 정책 적용 */
const applyRubyPolicyOnFormatSwitch = (from: SubtitleFormat, to: SubtitleFormat) => {
  if (from !== 'smi' || to !== 'srt') return;
  const mode = useRubyStore.getState().mode;
  useSheetStore.setState((state) => ({
    sheets: state.sheets.map((sheet) => ({
      ...sheet,
      timelines: sheet.timelines.map((timeline) => ({
        ...timeline,
        text: applyRubyToText(timeline.text, mode),
      })),
    })),
  }));
};

const EditPage = () => {
  const format = useSheetFormatStore((state) => state.format);
  const setFormat = useSheetFormatStore((state) => state.setFormat);
  const title = useT('edit.title');
  const subtitle = useT('edit.subtitle');
  const formatAria = useT('edit.formatAria');
  const settingsLabel = useT('shortkey.button');
  const settingsAria = useT('shortkey.buttonAria');
  const locale = useLocaleStore((state) => state.locale);
  const setLanguage = useLocaleStore((state) => state.setLanguage);
  const langAria = useT('lang.aria');
  const langKo = useT('lang.ko');
  const langEn = useT('lang.en');
  const langJa = useT('lang.ja');
  const { open, options, confirm, handleOpenChange, prevFocusRef } = useConfirm();
  const closeSearchPanel = useCallback(() => useSheetSearchStore.getState().closeSearchPanel(), []);
  const {
    tabs,
    activeTabIndex,
    rows,
    activeScrollTop,
    handleScrollTopChange,
    handleSelectTab,
    handleAddTab,
    handleDeleteTab,
    handleRenameTab,
    handleCopyTab,
    handleUpdateCell,
  } = useSheets(format, closeSearchPanel, confirm);

  /** 포맷 전환 — confirm 게이트 후 적용 */
  const applyFormat = (next: SubtitleFormat) => {
    applyRubyPolicyOnFormatSwitch(format, next);
    setFormat(next);
    // 포맷 전환은 전 탭 timelines 변환 → 전 탭 history reset (리뷰 H1)
    useSheetHistoryStore.getState().resetForSheets(tabs.length, activeTabIndex);
    rebuildVideoTimeSlotsFromActiveSheet();
  };

  const handleFormat = (next: SubtitleFormat) => {
    if (format === next) return;
    const t = (key: string) => useLocaleStore.getState().t(key);
    confirm({
      title: t('shell.confirm.formatTitle'),
      content: t('shell.confirm.formatContent'),
      bgDismiss: true,
      success: () => applyFormat(next),
    });
  };

  const handleFormatSmi = () => handleFormat('smi');
  const handleFormatSrt = () => handleFormat('srt');

  return (
    <main className="bg-background text-foreground flex h-dvh flex-col gap-4 overflow-hidden p-6 font-sans">
      <header className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground text-sm">{subtitle}</p>
        </div>
        <div className="flex gap-2" role="group" aria-label={formatAria}>
          <Button
            type="button"
            variant={format === 'smi' ? 'default' : 'outline'}
            size="sm"
            aria-pressed={format === 'smi'}
            onClick={handleFormatSmi}
          >
            SMI
          </Button>
          <Button
            type="button"
            variant={format === 'srt' ? 'default' : 'outline'}
            size="sm"
            aria-pressed={format === 'srt'}
            onClick={handleFormatSrt}
          >
            SRT
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to="/edit/settings" aria-label={settingsAria}>
              {settingsLabel}
            </Link>
          </Button>
        </div>
        <label className="flex items-center gap-1 text-sm">
          <span className="text-muted-foreground">{langAria}</span>
          <select
            aria-label={langAria}
            className="border-input bg-background h-8 rounded-md border px-2 text-sm"
            value={locale}
            onChange={(event) => setLanguage(event.target.value as Locale)}
          >
            <option value="ko">{langKo}</option>
            <option value="en">{langEn}</option>
            <option value="ja">{langJa}</option>
          </select>
        </label>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
        <div className="min-h-0 w-full shrink-0 lg:max-w-md lg:flex-1">
          <VideoPlayer className="h-full" />
        </div>
        <div className="min-h-0 min-w-0 flex-1">
          <SheetPanel
            format={format}
            rows={rows}
            estimateRowHeight={DEFAULT_ESTIMATE_ROW_HEIGHT}
            tabs={tabs}
            activeTabIndex={activeTabIndex}
            scrollTop={activeScrollTop}
            onScrollTopChange={handleScrollTopChange}
            onSelectTab={handleSelectTab}
            onAddTab={handleAddTab}
            onDeleteTab={handleDeleteTab}
            onRenameTab={handleRenameTab}
            onCopyTab={handleCopyTab}
            onUpdateCell={handleUpdateCell}
          />
        </div>
      </div>
      <Toaster />
      <ConfirmDialog
        open={open}
        onOpenChange={handleOpenChange}
        options={options}
        prevFocusRef={prevFocusRef}
      />
      {/* `/edit/settings` 자식 라우트 셸 — 부모 마운트 유지, Dialog는 Portal로 팝업 */}
      <Outlet />
    </main>
  );
};

export const Route = createFileRoute('/edit')({
  ssr: false,
  component: EditPage,
});
