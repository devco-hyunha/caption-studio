/** ruby 노드를 본문(rt 제외)만 남기고 풀기 */
const unwrapRuby = (ruby: Element): void => {
  const parent = ruby.parentNode;
  if (!parent) return;

  while (ruby.firstChild) {
    const child = ruby.firstChild;
    if (child.nodeType === Node.ELEMENT_NODE && (child as Element).localName === 'rt') {
      ruby.removeChild(child);
      continue;
    }
    parent.insertBefore(child, ruby);
  }
  parent.removeChild(ruby);
};

export { unwrapRuby };
