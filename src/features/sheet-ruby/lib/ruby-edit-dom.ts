import { isEmptyLiveRtText, NBSP } from './is-empty-rt-text';
import { parseHtmlRoot } from './parse-html-root';

/** 에딧 전용 루비 — native <ruby> ArrowLeft 캐럿 버그 회피 */
const RUBY_EDIT_ATTR = 'data-cs-ruby';
const RUBY_EDIT_WRAP = 'wrap';
const RUBY_EDIT_BASE = 'base';
const RUBY_EDIT_RT = 'rt';

const RUBY_EDIT_WRAP_SELECTOR = `[${RUBY_EDIT_ATTR}="${RUBY_EDIT_WRAP}"]`;
const RUBY_EDIT_BASE_SELECTOR = `[${RUBY_EDIT_ATTR}="${RUBY_EDIT_BASE}"]`;
const RUBY_EDIT_RT_SELECTOR = `[${RUBY_EDIT_ATTR}="${RUBY_EDIT_RT}"]`;

const setRubyEditRole = (el: HTMLElement, role: string): void => {
  el.setAttribute(RUBY_EDIT_ATTR, role);
};

const isRubyEditWrap = (node: Node | null): node is HTMLElement =>
  !!node &&
  node.nodeType === Node.ELEMENT_NODE &&
  (node as Element).getAttribute(RUBY_EDIT_ATTR) === RUBY_EDIT_WRAP;

/** 에딧 래퍼 생성 — base + rt */
const createRubyEditWrap = (): HTMLElement => {
  const wrap = document.createElement('span');
  setRubyEditRole(wrap, RUBY_EDIT_WRAP);

  const base = document.createElement('span');
  setRubyEditRole(base, RUBY_EDIT_BASE);

  const rt = document.createElement('span');
  setRubyEditRole(rt, RUBY_EDIT_RT);

  wrap.appendChild(base);
  wrap.appendChild(rt);
  return wrap;
};

/** 단일 native <ruby> → 에딧 wrap (DOM 이동) */
const nativeRubyToEditWrap = (ruby: Element): HTMLElement => {
  const wrap = createRubyEditWrap();
  const base = wrap.querySelector(RUBY_EDIT_BASE_SELECTOR)!;
  const rtEdit = wrap.querySelector(RUBY_EDIT_RT_SELECTOR)!;

  Array.from(ruby.childNodes).forEach((child) => {
    if (
      child.nodeType === Node.ELEMENT_NODE &&
      (child as Element).localName === 'rt'
    ) {
      Array.from(child.childNodes).forEach((node) => {
        rtEdit.appendChild(node);
      });
      return;
    }
    base.appendChild(child);
  });

  if (isEmptyLiveRtText(rtEdit.textContent ?? '')) {
    rtEdit.textContent = NBSP;
  }

  return wrap;
};

/** 라이브 에딧 루트 안 native <ruby> → data-cs-ruby (붙여넣기·누락 경로) */
const normalizeNativeRubyInEditor = (root: HTMLElement): void => {
  Array.from(root.querySelectorAll('ruby')).forEach((ruby) => {
    if (!root.contains(ruby)) return;
    ruby.replaceWith(nativeRubyToEditWrap(ruby));
  });
};

/** 저장 HTML <ruby> → 에딧용 span 구조 */
const rubyToEditHtml = (html: string): string => {
  if (!/<ruby[\s>]/i.test(html)) return html;

  const root = parseHtmlRoot(html);
  Array.from(root.querySelectorAll('ruby')).forEach((ruby) => {
    ruby.replaceWith(nativeRubyToEditWrap(ruby));
  });

  return root.innerHTML;
};

/** 에딧 DOM → 저장용 <ruby> (encodeHtml 전 — span이 valid()에서 제거됨) */
const editDomToRubyInPlace = (root: HTMLElement): void => {
  Array.from(root.querySelectorAll(RUBY_EDIT_WRAP_SELECTOR)).forEach((wrap) => {
    const base = wrap.querySelector(RUBY_EDIT_BASE_SELECTOR);
    const rtEdit = wrap.querySelector(RUBY_EDIT_RT_SELECTOR);
    const ruby = document.createElement('ruby');

    if (base) {
      Array.from(base.childNodes).forEach((node) => {
        ruby.appendChild(node);
      });
    }

    const rt = document.createElement('rt');
    if (rtEdit) {
      Array.from(rtEdit.childNodes).forEach((node) => {
        rt.appendChild(node);
      });
    }
    ruby.appendChild(rt);
    wrap.replaceWith(ruby);
  });
};

/** 에딧 루비 해제 — 본문(base)만 남김 */
const unwrapRubyEdit = (wrap: Element): void => {
  const parent = wrap.parentNode;
  if (!parent) return;

  const base = wrap.querySelector(RUBY_EDIT_BASE_SELECTOR);
  if (base) {
    while (base.firstChild) {
      parent.insertBefore(base.firstChild, wrap);
    }
  }
  parent.removeChild(wrap);
};

export {
  RUBY_EDIT_ATTR,
  RUBY_EDIT_WRAP,
  RUBY_EDIT_BASE,
  RUBY_EDIT_RT,
  RUBY_EDIT_WRAP_SELECTOR,
  RUBY_EDIT_BASE_SELECTOR,
  RUBY_EDIT_RT_SELECTOR,
  isRubyEditWrap,
  createRubyEditWrap,
  normalizeNativeRubyInEditor,
  rubyToEditHtml,
  editDomToRubyInPlace,
  unwrapRubyEdit,
};
