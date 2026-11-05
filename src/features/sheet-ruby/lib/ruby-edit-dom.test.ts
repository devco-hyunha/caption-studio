import { describe, expect, it } from 'vitest';
import {
  editDomToRubyInPlace,
  normalizeNativeRubyInEditor,
  rubyToEditHtml,
} from './ruby-edit-dom';

describe('ruby-edit-dom', () => {
  it('ruby HTML을 에딧 span 구조로 바꾼다', () => {
    const html = rubyToEditHtml('앞<ruby>漢<rt>읽</rt></ruby>뒤');
    expect(html).toContain('data-cs-ruby="wrap"');
    expect(html).toContain('data-cs-ruby="base"');
    expect(html).toContain('data-cs-ruby="rt"');
    expect(html).not.toContain('<ruby');
    expect(html).toContain('漢');
    expect(html).toContain('읽');
  });

  it('에딧 span을 다시 ruby로 되돌린다', () => {
    const host = document.createElement('div');
    host.innerHTML = rubyToEditHtml('<ruby>다가<rt>\u00A0가나</rt></ruby>');
    editDomToRubyInPlace(host);
    expect(host.querySelector('ruby')).not.toBeNull();
    expect(host.querySelector('[data-cs-ruby]')).toBeNull();
    expect(host.querySelector('rt')?.textContent).toBe('\u00A0가나');
  });

  it('빈 rt는 에딧 로드 시 nbsp placeholder', () => {
    const host = document.createElement('div');
    host.innerHTML = rubyToEditHtml('<ruby>漢<rt></rt></ruby>');
    expect(host.querySelector('[data-cs-ruby="rt"]')?.textContent).toBe('\u00A0');
  });

  it('normalizeNativeRubyInEditor는 라이브 native ruby를 에딧 span으로 승격한다', () => {
    const host = document.createElement('div');
    host.innerHTML = '앞<ruby>漢<rt>읽</rt></ruby>뒤';
    normalizeNativeRubyInEditor(host);
    expect(host.querySelector('ruby')).toBeNull();
    expect(host.querySelector('[data-cs-ruby="wrap"]')).not.toBeNull();
    expect(host.querySelector('[data-cs-ruby="base"]')?.textContent).toBe('漢');
    expect(host.querySelector('[data-cs-ruby="rt"]')?.textContent).toBe('읽');
  });
});
