import { describe, expect, it } from 'vitest';
import { rubyToPlain } from './ruby-to-plain';

describe('rubyToPlain', () => {
  it('strip — 본문만 남긴다', () => {
    expect(rubyToPlain('<ruby>漢<rt>かん</rt></ruby>', 'strip')).toBe('漢');
  });

  it('paren — 본문(읽기)로 푼다', () => {
    expect(rubyToPlain('<ruby>漢<rt>かん</rt></ruby>', 'paren')).toBe('漢(かん)');
  });

  it('주변 텍스트·태그를 유지한다', () => {
    expect(rubyToPlain('A<ruby>漢<rt>かん</rt></ruby>B<br>', 'strip')).toBe('A漢B<br>');
    expect(rubyToPlain('A<ruby>漢<rt>かん</rt></ruby>B', 'paren')).toBe('A漢(かん)B');
  });

  it('빈 rt·nbsp만 — 본문만', () => {
    expect(rubyToPlain('<ruby>漢<rt></rt></ruby>', 'paren')).toBe('漢');
    expect(rubyToPlain('<ruby>漢<rt>\u00A0</rt></ruby>', 'strip')).toBe('漢');
  });

  it('ruby 없으면 원문', () => {
    expect(rubyToPlain('plain', 'strip')).toBe('plain');
  });
});
