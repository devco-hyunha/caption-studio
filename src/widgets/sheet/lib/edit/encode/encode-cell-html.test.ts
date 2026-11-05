import { describe, expect, it } from 'vitest';
import { encodeCellHtml, resolveCommitValue } from './encode-cell-html';

describe('encodeCellHtml (entities encodeHtml 위임)', () => {
  it('font mode: color를 hex로 정규화·나머지 속성은 제거한다', () => {
    const el = document.createElement('div');
    el.innerHTML = '<font color="#ff0000" data-x="1">hi</font>';
    const out = encodeCellHtml(el);
    expect(out).toContain('color="#FF0000"');
    expect(out).not.toContain('data-x');
  });

  it('native paste style color를 font로 복원한다', () => {
    const el = document.createElement('div');
    el.innerHTML = '<span style="color: rgb(150, 150, 150);">이것으로<br>머리</span>';
    const out = encodeCellHtml(el);
    expect(out).toContain('<font color="#969696">');
    expect(out).not.toContain('span');
  });

  it('원본 DOM을 변형하지 않는다 (clone)', () => {
    const el = document.createElement('div');
    el.innerHTML = '<font color="#00ff00" data-x="1">hi</font>';
    const before = el.innerHTML;
    encodeCellHtml(el);
    expect(el.innerHTML).toBe(before);
  });

  it('trailing `<br>` 한 개를 제거한다', () => {
    const el = document.createElement('div');
    el.innerHTML = 'A<br>B<br>';
    expect(encodeCellHtml(el)).toBe('A<br>B');
  });

  it('null/undefined는 빈 문자열', () => {
    expect(encodeCellHtml(null)).toBe('');
    expect(encodeCellHtml(undefined)).toBe('');
  });

  it('루비 rt의 nbsp를 제거하고 읽기는 유지한다', () => {
    const el = document.createElement('div');
    el.innerHTML = '<ruby>漢<rt>\u00A0서울</rt></ruby>';
    expect(encodeCellHtml(el)).toBe('<ruby>漢<rt>서울</rt></ruby>');
  });

  it('에딧 루비 span을 ruby로 직렬화하고 nbsp를 제거한다', () => {
    const el = document.createElement('div');
    el.innerHTML =
      '<span data-cs-ruby="wrap"><span data-cs-ruby="base">漢</span><span data-cs-ruby="rt">\u00A0서울</span></span>';
    expect(encodeCellHtml(el)).toBe('<ruby>漢<rt>서울</rt></ruby>');
    // 원본 DOM 유지
    expect(el.querySelector('[data-cs-ruby="wrap"]')).not.toBeNull();
  });

  it('빈 rt 루비는 unwrap', () => {
    const el = document.createElement('div');
    el.innerHTML = '<ruby>漢<rt>\u00A0</rt></ruby>';
    expect(encodeCellHtml(el)).toBe('漢');
  });
});

describe('resolveCommitValue', () => {
  it('text/memo keeps encoded HTML as-is', () => {
    expect(resolveCommitValue('text', 'A<br>B', 'A\nB')).toBe('A<br>B');
    expect(resolveCommitValue('memo', '<b>hi</b>', 'hi')).toBe('<b>hi</b>');
  });

  it('time columns use innerText trim, fall back to encoded', () => {
    expect(resolveCommitValue('starttime', ' 00:00:01.000 ', ' 00:00:01.000 ')).toBe(
      '00:00:01.000',
    );
    expect(resolveCommitValue('dur', '00:00:01.000')).toBe('00:00:01.000');
    expect(resolveCommitValue('index', ' 2 ')).toBe('2');
  });
});
