import { afterEach, describe, expect, it } from 'vitest';
import { cleanupEmptyRubyIn } from './cleanup-empty-ruby';
import { NBSP } from './is-empty-rt-text';

const mountRoot = (html: string): HTMLElement => {
  const root = document.createElement('div');
  root.innerHTML = html;
  document.body.appendChild(root);
  return root;
};

describe('cleanupEmptyRubyIn', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('nbsp-only rt는 placeholder로 보고 ruby를 유지한다', () => {
    const root = mountRoot(`<ruby>漢<rt>${NBSP}</rt></ruby>`);

    cleanupEmptyRubyIn(root);

    const ruby = root.querySelector('ruby');
    const rt = ruby?.querySelector('rt');
    expect(ruby).not.toBeNull();
    expect(rt?.textContent).toBe(NBSP);
    expect(ruby?.childNodes[0]?.textContent).toBe('漢');
  });

  it('빈 rt 또는 공백/ZWSP만 있으면 unwrap한다', () => {
    const emptyRoot = mountRoot('<ruby>漢<rt></rt></ruby>');
    cleanupEmptyRubyIn(emptyRoot);
    expect(emptyRoot.querySelector('ruby')).toBeNull();
    expect(emptyRoot.textContent).toBe('漢');

    const spaceRoot = mountRoot('<ruby>漢<rt> \u200B </rt></ruby>');
    cleanupEmptyRubyIn(spaceRoot);
    expect(spaceRoot.querySelector('ruby')).toBeNull();
    expect(spaceRoot.textContent).toBe('漢');
  });

  it('읽기가 있던 rt를 비운 뒤 unwrap한다', () => {
    const root = mountRoot('<ruby>漢<rt>서울</rt></ruby>');
    const rt = root.querySelector('rt');
    if (!rt) throw new Error('expected rt');
    rt.textContent = '';

    cleanupEmptyRubyIn(root);

    expect(root.querySelector('ruby')).toBeNull();
    expect(root.textContent).toBe('漢');
  });

  it('에딧 루비에서 빈 rt면 unwrap한다', () => {
    const root = mountRoot(
      `<span data-cs-ruby="wrap"><span data-cs-ruby="base">漢</span><span data-cs-ruby="rt"></span></span>`,
    );
    cleanupEmptyRubyIn(root);
    expect(root.querySelector('[data-cs-ruby="wrap"]')).toBeNull();
    expect(root.textContent).toBe('漢');
  });
});
