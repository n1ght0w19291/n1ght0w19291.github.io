import { describe, expect, it } from 'vitest';
import { unpublishedIds } from '../drafts';

const e = (id: string, isDraft = false, parentPost?: string) => ({ id, data: { isDraft, parentPost } });

describe('unpublishedIds', () => {
  it('hides drafts and keeps published posts', () => {
    expect(unpublishedIds([e('a', true), e('b')])).toEqual(new Set(['a']));
  });

  it('hides a non-draft child of a draft parent', () => {
    expect(unpublishedIds([e('testing', true), e('testing/child', false, 'testing')])).toEqual(
      new Set(['testing', 'testing/child']),
    );
  });

  it('hides grandchildren of a draft, matching parent ids case-insensitively', () => {
    const ids = unpublishedIds([e('root', true), e('mid', false, 'ROOT'), e('leaf', false, 'Mid')]);
    expect(ids).toEqual(new Set(['root', 'mid', 'leaf']));
  });

  it('keeps children of a published parent and posts with a missing parent', () => {
    expect(unpublishedIds([e('picoctf'), e('picoctf/msb', false, 'picoctf'), e('x', false, 'gone')]).size).toBe(0);
  });

  it('terminates on a parent cycle', () => {
    expect(unpublishedIds([e('a', false, 'b'), e('b', false, 'a')]).size).toBe(0);
  });
});
