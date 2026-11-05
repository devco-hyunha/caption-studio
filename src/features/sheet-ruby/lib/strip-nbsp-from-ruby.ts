import { isEmptyRtText, NBSP } from './is-empty-rt-text';
import { parseHtmlRoot } from './parse-html-root';
import { unwrapRuby } from './unwrap-ruby';

/** rt 하위 텍스트에서 nbsp 문자 제거 */
const stripNbspInRt = (rt: Element): void => {
  const texts: Text[] = [];
  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      texts.push(node as Text);
      return;
    }
    node.childNodes.forEach(visit);
  };
  visit(rt);
  texts.forEach((node) => {
    node.textContent = (node.textContent ?? '').split(NBSP).join('');
  });

  if (/&nbsp;/i.test(rt.innerHTML)) {
    rt.innerHTML = rt.innerHTML.replace(/&nbsp;/gi, '');
  }
};

/** 한 rt — nbsp 제거 후 실질 읽기 없으면 부모 ruby unwrap */
const normalizeRt = (rt: Element): void => {
  stripNbspInRt(rt);
  if (!isEmptyRtText(rt.textContent ?? '')) return;

  const ruby = rt.closest('ruby');
  if (ruby) unwrapRuby(ruby);
};

/**
 * commit/영속용 — 모든 rt에서 `&nbsp;` 제거.
 * 읽기 없는 rt(nbsp만·빈)는 ruby unwrap.
 * (detached DOM도 처리 — isConnected 검사 없음)
 */
const stripNbspFromRuby = (html: string): string => {
  if (!html.includes('ruby') && !html.includes(NBSP) && !/&nbsp;/i.test(html)) return html;

  const root = parseHtmlRoot(html);
  Array.from(root.querySelectorAll('rt')).forEach((rt) => {
    // unwrap로 제거된 노드는 parentNode 없음
    if (!rt.parentNode) return;
    normalizeRt(rt);
  });
  return root.innerHTML;
};

export { stripNbspFromRuby };
