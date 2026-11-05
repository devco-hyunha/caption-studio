/** 문자열 HTML → 임시 루트 (jsdom/browser) */
const parseHtmlRoot = (html: string): HTMLElement => {
  const root = document.createElement('div');
  root.innerHTML = html;
  return root;
};

export { parseHtmlRoot };
