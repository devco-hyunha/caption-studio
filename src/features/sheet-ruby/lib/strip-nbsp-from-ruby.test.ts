import { describe, expect, it } from 'vitest';
import { stripNbspFromRuby } from './strip-nbsp-from-ruby';

describe('stripNbspFromRuby', () => {
  it('rt 안 nbsp를 제거하고 읽기는 유지한다', () => {
    expect(stripNbspFromRuby('<ruby>漢<rt>\u00A0서울</rt></ruby>')).toBe(
      '<ruby>漢<rt>서울</rt></ruby>',
    );
  });

  it('&nbsp; 엔티티도 제거한다', () => {
    expect(stripNbspFromRuby('<ruby>漢<rt>&nbsp;서울</rt></ruby>')).toBe(
      '<ruby>漢<rt>서울</rt></ruby>',
    );
  });

  it('nbsp만 남은 rt는 ruby unwrap', () => {
    expect(stripNbspFromRuby('<ruby>漢<rt>\u00A0</rt></ruby>')).toBe('漢');
    expect(stripNbspFromRuby('<ruby>漢<rt>&nbsp;</rt></ruby>')).toBe('漢');
  });

  it('빈 rt는 unwrap', () => {
    expect(stripNbspFromRuby('<ruby>漢<rt></rt></ruby>')).toBe('漢');
  });
});
