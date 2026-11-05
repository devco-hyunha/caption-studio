import { NBSP } from './is-empty-rt-text';
import {
  createRubyEditWrap,
  isRubyEditWrap,
  normalizeNativeRubyInEditor,
  RUBY_EDIT_BASE_SELECTOR,
  RUBY_EDIT_RT_SELECTOR,
  unwrapRubyEdit,
} from './ruby-edit-dom';
import { unwrapRuby } from './unwrap-ruby';

/** 노드가 속한 에딧 루비 래퍼 */
const closestRubyEditIn = (node: Node, root: HTMLElement): HTMLElement | null => {
  const el =
    node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  if (!el) return null;
  const wrap = el.closest('[data-cs-ruby="wrap"]');
  if (!wrap || !root.contains(wrap) || !isRubyEditWrap(wrap)) return null;
  return wrap;
};

/** 노드가 속한 native ruby */
const closestNativeRubyIn = (node: Node, root: HTMLElement): HTMLElement | null => {
  const el =
    node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  if (!el) return null;
  const ruby = el.closest('ruby');
  if (!ruby || !root.contains(ruby)) return null;
  return ruby as HTMLElement;
};

/** selection 양 끝이 같은 래퍼/ruby면 그 요소 */
const findSharedAncestor = (
  root: HTMLElement,
  selection: Selection,
  find: (node: Node, root: HTMLElement) => HTMLElement | null,
): HTMLElement | null => {
  if (selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return null;

  const start = find(range.startContainer, root);
  const end = find(range.endContainer, root);
  if (!start || start !== end) return null;
  return start;
};

const isNonCollapsedSelectionInside = (
  root: HTMLElement,
  selection: Selection,
): boolean => {
  if (selection.rangeCount === 0 || selection.isCollapsed) return false;
  const range = selection.getRangeAt(0);
  return root.contains(range.commonAncestorContainer);
};

const placeCaretAtRtEnd = (rt: HTMLElement): void => {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  const text = rt.firstChild;
  if (text && text.nodeType === Node.TEXT_NODE) {
    range.setStart(text, text.textContent?.length ?? 0);
  } else {
    range.selectNodeContents(rt);
  }
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
};

const placeCaretAtNodeEnd = (node: Node): void => {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  if (node.nodeType === Node.TEXT_NODE) {
    range.setStart(node, node.textContent?.length ?? 0);
  } else {
    range.selectNodeContents(node);
    range.collapse(false);
  }
  selection.removeAllRanges();
  selection.addRange(range);
};

/**
 * 같은 루비(에딧 span 또는 native) 안이면 unwrap.
 * 아니면 선택을 data-cs-ruby로 감싸고 캐럿을 rt 끝.
 * wrap 직전 남은 native ruby는 에딧 구조로 승격(중첩 방지).
 */
const wrapSelectionWithRuby = (editorRoot: HTMLElement): boolean => {
  const selection = window.getSelection();
  if (!selection) return false;

  // native ruby 토글 — 승격 전에 unwrap (selection 유지)
  const native = findSharedAncestor(editorRoot, selection, closestNativeRubyIn);
  if (native) {
    const baseNodes = Array.from(native.childNodes).filter(
      (child) =>
        !(
          child.nodeType === Node.ELEMENT_NODE &&
          (child as Element).localName === 'rt'
        ),
    );
    unwrapRuby(native);
    const last = baseNodes[baseNodes.length - 1];
    if (last) placeCaretAtNodeEnd(last);
    return true;
  }

  const existing = findSharedAncestor(editorRoot, selection, closestRubyEditIn);
  if (existing) {
    const base = existing.querySelector(RUBY_EDIT_BASE_SELECTOR);
    const baseNodes = base ? Array.from(base.childNodes) : [];
    unwrapRubyEdit(existing);
    const last = baseNodes[baseNodes.length - 1];
    if (last) placeCaretAtNodeEnd(last);
    return true;
  }

  if (!isNonCollapsedSelectionInside(editorRoot, selection)) return false;

  // 선택 밖·잔여 native ruby 승격 후 wrap (중첩 저장 방지)
  normalizeNativeRubyInEditor(editorRoot);

  const range = selection.getRangeAt(0);
  if (!editorRoot.contains(range.commonAncestorContainer)) return false;

  const contents = range.extractContents();
  if (!contents.hasChildNodes()) return false;

  const wrap = createRubyEditWrap();
  const base = wrap.querySelector(RUBY_EDIT_BASE_SELECTOR)!;
  const rt = wrap.querySelector(RUBY_EDIT_RT_SELECTOR)!;
  base.appendChild(contents);
  rt.appendChild(document.createTextNode(NBSP));

  range.insertNode(wrap);
  placeCaretAtRtEnd(rt as HTMLElement);
  return true;
};

export { wrapSelectionWithRuby };
