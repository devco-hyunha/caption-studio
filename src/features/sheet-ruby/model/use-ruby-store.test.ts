import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY_RUBY } from './ruby-storage';
import { useRubyStore } from './use-ruby-store';

describe('useRubyStore', () => {
  beforeEach(() => {
    localStorage.removeItem(STORAGE_KEY_RUBY);
    useRubyStore.setState({ mode: 'strip' });
  });

  it('기본 mode는 strip', () => {
    expect(useRubyStore.getState().mode).toBe('strip');
  });

  it('setMode는 paren으로 바꾼다', () => {
    useRubyStore.getState().setMode('paren');
    expect(useRubyStore.getState().mode).toBe('paren');
  });
});
