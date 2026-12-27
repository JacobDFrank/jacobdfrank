import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { getMapsUrl, isPlaceVisible, readSavedState } from './travelLists.js';

const guide = JSON.parse(readFileSync(new URL('../data/travel/puebla.json', import.meta.url)));
const place = guide.groups.flatMap(group => group.places).find(item => guide.updatedIds.includes(item.id));

test('restores saved ticks and acknowledged notes while retiring the article filter', () => {
  const existing = { saved: [place.id, 'older-place-id'], seen: [place.id], art: '2012', hide: true };
  assert.deepEqual(readSavedState(JSON.stringify(existing)), { ...existing, art: '' });
  assert.deepEqual(readSavedState(JSON.stringify({ saved: [place.id], art: 'retired-article' })), {
    saved: [place.id], seen: [], art: '', hide: false,
  });
});

test('reports corrupt saved state instead of quietly treating it as an empty list', () => {
  const invalid = ['broken JSON', 'null', '[]', '{"saved":[3]}', '{"seen":"yes"}', '{"hide":"false"}'];
  invalid.forEach(raw => assert.throws(() => readSavedState(raw)));
});

test('hide saved retains a pending copy or changed note and ignores obsolete article filters', () => {
  const state = { saved: [place.id], seen: [], art: '', hide: true };
  assert.equal(isPlaceVisible(place, state, guide.updatedIds, []), true);
  const acknowledged = { ...state, seen: [place.id] };
  assert.equal(isPlaceVisible(place, acknowledged, guide.updatedIds, []), false);
  assert.equal(isPlaceVisible(place, acknowledged, guide.updatedIds, [place.id]), true);
  assert.equal(isPlaceVisible(place, { ...acknowledged, art: 'not-this-article' }, guide.updatedIds, [place.id]), true);
  assert.equal(isPlaceVisible(place, { ...state, saved: [], art: 'not-this-article' }, guide.updatedIds, []), true);
});

test('Maps destinations retain exact listing IDs and encode names without using a text search', () => {
  guide.groups.flatMap(group => group.places).forEach(item => {
    const url = new URL(getMapsUrl(item));
    assert.equal(url.origin, 'https://www.google.com');
    assert.equal(decodeURIComponent(url.pathname.split('/')[3]), item.name);
    assert.equal(url.pathname.split('/')[4], `data=!4m2!3m1!1s${item.id}`);
    assert.equal(url.search, '');
  });
});
