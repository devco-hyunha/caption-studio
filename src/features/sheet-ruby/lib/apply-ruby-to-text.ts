import type { RubyConvertMode } from '../types';
import { rubyToPlain } from './ruby-to-plain';

/** timeline.text 한 칸에 변환 정책 적용 */
const applyRubyToText = (text: string | null | undefined, mode: RubyConvertMode): string =>
  rubyToPlain(text ?? '', mode);

export { applyRubyToText };
