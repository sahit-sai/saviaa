import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeCatalogue } from '../lib/catalogue.js';

test('saved products replace, add to and hide the ones in index.html', () => {
  const base = [{ id: 'p1', name: 'One' }, { id: 'p2', name: 'Two' }, { id: 'p3', name: 'Three' }];
  const rows = [{ id: 'p123456', data: { name: 'New' }, hidden: false }, { id: 'p2', data: { name: 'Two, edited' }, hidden: false }, { id: 'p3', data: { name: 'Three' }, hidden: true }];
  assert.deepEqual(mergeCatalogue(base, rows), [{ name: 'New', id: 'p123456' }, { id: 'p1', name: 'One' }, { name: 'Two, edited', id: 'p2' }]);
  assert.deepEqual(mergeCatalogue(base, []), base);
});
