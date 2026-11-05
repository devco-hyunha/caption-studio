const NBSP = '\u00A0';

/** `&nbsp;` 엔티티를 NBSP 문자로 통일 */
const normalizeNbspEntities = (raw: string): string =>
  raw.replace(/&nbsp;/gi, NBSP);

/** ZWSP·공백(nbsp 포함) 제거 — commit 판정용 */
const stripInvisibleRtChars = (text: string): string =>
  text.replace(/\u200B/g, '').replace(/\s/g, '');

/** rt 텍스트가 비었거나 nbsp/ZWSP·일반 공백만이면 true (commit·plain) */
const isEmptyRtText = (raw: string): boolean =>
  stripInvisibleRtChars(normalizeNbspEntities(raw)).length === 0;

/**
 * 라이브 에디터용 — placeholder nbsp가 남아 있으면 비어있지 않음.
 * 실질 읽기가 없고 nbsp도 없으며 공백/ZWSP만일 때만 true.
 */
const isEmptyLiveRtText = (raw: string): boolean => {
  const normalized = normalizeNbspEntities(raw);
  if (normalized.includes(NBSP)) return false;
  return stripInvisibleRtChars(normalized).length === 0;
};

export { isEmptyRtText, isEmptyLiveRtText, NBSP };
