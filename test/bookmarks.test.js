import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  loadBookmarks,
  normalizeBookmarkUrl,
} from '../src/lib/bookmarks.js';

test('normalizes URLs with and without https to the same saved value', () => {
  assert.equal(
    normalizeBookmarkUrl('https://www.example.com'),
    normalizeBookmarkUrl('www.example.com'),
  );
  assert.equal(normalizeBookmarkUrl('www.example.com'), 'https://www.example.com');
});

test('recovers gracefully from empty, corrupted, legacy, and non-array storage', () => {
  for (const value of [
    null,
    '',
    '{corrupted',
    JSON.stringify(['https://legacy.example.com']),
    JSON.stringify({ url: 'https://example.com', slug: 'mona-7fk2' }),
  ]) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }

  assert.deepEqual(
    loadBookmarks(JSON.stringify([
      { url: 'example.com', slug: 'mona-7fk2' },
      { url: 'javascript:alert(1)', slug: 'mona-abcd' },
      { url: 'https://bad.example.com', slug: 'legacy-id' },
    ])),
    [{ url: 'https://example.com', slug: 'mona-7fk2' }],
  );
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
