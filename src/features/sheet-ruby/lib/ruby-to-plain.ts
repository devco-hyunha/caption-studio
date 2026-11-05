import type { RubyConvertMode } from '../types';
import { isEmptyRtText } from './is-empty-rt-text';
import { parseHtmlRoot } from './parse-html-root';
import { unwrapRuby } from './unwrap-ruby';

/** ruby 한 노드 → strip(본문만) 또는 paren(본문(읽기)) */
const convertRubyNode = (ruby: Element, mode: RubyConvertMode): void => {
  const parent = ruby.parentNode;
  if (!parent) return;

  const rts = Array.from(ruby.querySelectorAll(':scope > rt'));
  const reading = rts
    .map((rt) => (rt.textContent ?? '').replace(/\u00A0/g, '').trim())
    .filter((text) => !isEmptyRtText(text))
    .join('');

  if (mode === 'strip' || reading.length === 0) {
    unwrapRuby(ruby);
    return;
  }

  // paren — 본문을 유지한 채 괄호 읽기 append 후 unwrap과 동일하게 평탄화
  const fragment = document.createDocumentFragment();
  Array.from(ruby.childNodes).forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE && (node as Element).localName === 'rt') return;
    fragment.appendChild(node.cloneNode(true));
  });
  fragment.appendChild(document.createTextNode(`(${reading})`));
  parent.replaceChild(fragment, ruby);
};

/**
 * SRT/VTT보내기·SMI→SRT 전환용.
 * strip: `<ruby>漢<rt>かん</rt></ruby>` → `漢`
 * paren: → `漢(かん)`
 */
const rubyToPlain = (html: string, mode: RubyConvertMode): string => {
  if (!html.includes('ruby')) return html;

  const root = parseHtmlRoot(html);
  // 중첩 대비 — 가장 안쪽부터
  let ruby = root.querySelector('ruby');
  while (ruby) {
    convertRubyNode(ruby, mode);
    ruby = root.querySelector('ruby');
  }
  return root.innerHTML;
};

export { rubyToPlain };
