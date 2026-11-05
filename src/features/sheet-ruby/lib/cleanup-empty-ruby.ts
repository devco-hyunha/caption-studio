import { isEmptyLiveRtText } from './is-empty-rt-text';
import { isRubyEditWrap, RUBY_EDIT_RT_SELECTOR, unwrapRubyEdit } from './ruby-edit-dom';
import { unwrapRuby } from './unwrap-ruby';

/**
 * 에디터 DOM — 실질 읽기가 없고 placeholder nbsp도 없는 rt/에딧-rt 부모를 unwrap.
 */
const cleanupEmptyRubyIn = (root: HTMLElement): void => {
  // 에딧 구조
  Array.from(root.querySelectorAll(RUBY_EDIT_RT_SELECTOR)).forEach((rt) => {
    if (!rt.parentNode) return;
    if (!isEmptyLiveRtText(rt.textContent ?? '')) return;
    const wrap = rt.closest('[data-cs-ruby="wrap"]');
    if (wrap && isRubyEditWrap(wrap) && root.contains(wrap)) {
      unwrapRubyEdit(wrap);
    }
  });

  // 혹시 남은 native ruby (변환 전 등)
  Array.from(root.querySelectorAll('rt')).forEach((rt) => {
    if (!rt.parentNode) return;
    if (!isEmptyLiveRtText(rt.textContent ?? '')) return;
    const ruby = rt.closest('ruby');
    if (ruby && root.contains(ruby)) unwrapRuby(ruby);
  });
};

export { cleanupEmptyRubyIn };
