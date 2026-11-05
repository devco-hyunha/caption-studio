import { afterEach, describe, expect, it } from 'vitest';
import { unwrapRuby } from './unwrap-ruby';

describe('unwrapRuby', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('ruby+rt DOM을 본문만 남기고 rt를 제거한다', () => {
    const host = document.createElement('div');
    host.innerHTML = '<ruby>漢<rt>かん</rt></ruby>';
    document.body.appendChild(host);

    unwrapRuby(host.querySelector('ruby')!);

    expect(host.querySelector('ruby')).toBeNull();
    expect(host.querySelector('rt')).toBeNull();
    expect(host.textContent).toBe('漢');
  });

  it('주변 텍스트를 유지한다', () => {
    const host = document.createElement('div');
    host.innerHTML = 'A<ruby>漢<rt>\u00A0</rt></ruby>B';
    document.body.appendChild(host);

    unwrapRuby(host.querySelector('ruby')!);

    expect(host.querySelector('ruby')).toBeNull();
    expect(host.querySelector('rt')).toBeNull();
    expect(host.textContent).toBe('A漢B');
  });

  it('parent 없으면 no-op', () => {
    const ruby = document.createElement('ruby');
    ruby.innerHTML = '漢<rt>x</rt>';

    expect(() => unwrapRuby(ruby)).not.toThrow();
    expect(ruby.querySelector('rt')).not.toBeNull();
  });
});
