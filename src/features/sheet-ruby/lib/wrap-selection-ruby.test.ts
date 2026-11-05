import { afterEach, describe, expect, it } from 'vitest';
import { rubyToEditHtml } from './ruby-edit-dom';
import { wrapSelectionWithRuby } from './wrap-selection-ruby';

const mountEditor = (text: string): HTMLElement => {
  const editor = document.createElement('div');
  editor.setAttribute('contenteditable', 'true');
  editor.textContent = text;
  document.body.appendChild(editor);
  return editor;
};

const selectRange = (node: Node, start: number, end: number): void => {
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  const selection = window.getSelection();
  if (!selection) throw new Error('selection unavailable');
  selection.removeAllRanges();
  selection.addRange(range);
};

describe('wrapSelectionWithRuby', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    window.getSelection()?.removeAllRanges();
  });

  it('선택 텍스트를 에딧 루비(span)로 감싸고 캐럿을 rt 끝에 둔다', () => {
    const editor = mountEditor('한글텍스트');
    const textNode = editor.firstChild;
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
      throw new Error('expected text node');
    }
    selectRange(textNode, 0, 2);

    expect(wrapSelectionWithRuby(editor)).toBe(true);

    const wrap = editor.querySelector('[data-cs-ruby="wrap"]');
    const base = wrap?.querySelector('[data-cs-ruby="base"]');
    const rt = wrap?.querySelector('[data-cs-ruby="rt"]');
    expect(wrap).not.toBeNull();
    expect(editor.querySelector('ruby')).toBeNull();
    expect(rt?.textContent).toBe('\u00A0');
    expect(base?.textContent).toBe('한글');

    const selection = window.getSelection();
    expect(selection?.rangeCount).toBe(1);
    const caret = selection!.getRangeAt(0);
    expect(caret.collapsed).toBe(true);
    expect(caret.startContainer).toBe(rt!.firstChild);
    expect(caret.startOffset).toBe(1);
  });

  it('축소 selection이면 false', () => {
    const editor = mountEditor('텍스트');
    selectRange(editor.firstChild!, 1, 1);

    expect(wrapSelectionWithRuby(editor)).toBe(false);
    expect(editor.querySelector('[data-cs-ruby="wrap"]')).toBeNull();
  });

  it('이미 에딧 루비 안이면 unwrap한다', () => {
    const editor = document.createElement('div');
    editor.setAttribute('contenteditable', 'true');
    editor.innerHTML = rubyToEditHtml('<ruby>漢字<rt>\u00A0한자</rt></ruby>');
    document.body.appendChild(editor);

    const baseText = editor.querySelector('[data-cs-ruby="base"]')!.firstChild!;
    selectRange(baseText, 0, 2);

    expect(wrapSelectionWithRuby(editor)).toBe(true);
    expect(editor.querySelector('[data-cs-ruby="wrap"]')).toBeNull();
    expect(editor.textContent).toBe('漢字');
  });

  it('native ruby가 남아 있어도 승격 후 unwrap한다 (중첩 방지)', () => {
    const editor = document.createElement('div');
    editor.setAttribute('contenteditable', 'true');
    editor.innerHTML = '<ruby>漢字<rt>한자</rt></ruby>';
    document.body.appendChild(editor);

    const baseText = editor.querySelector('ruby')!.childNodes[0]!;
    selectRange(baseText, 0, 2);

    expect(wrapSelectionWithRuby(editor)).toBe(true);
    expect(editor.querySelector('ruby')).toBeNull();
    expect(editor.querySelector('[data-cs-ruby="wrap"]')).toBeNull();
    expect(editor.textContent).toBe('漢字');
  });
});
