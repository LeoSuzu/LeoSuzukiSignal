import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');

test('all seven CV sections occur in the planned reading order', () => {
  const ids = [...html.matchAll(/<(?:section|footer)\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids, ['about', 'education', 'work', 'skills', 'projects', 'outside', 'contact']);
});

test('local resources and anchor destinations resolve', () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  for (const [, url] of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
    if (url.startsWith('#')) assert.ok(ids.has(url.slice(1)), `Missing anchor ${url}`);
    else if (!/^(?:https?:|mailto:|tel:|data:)/.test(url)) {
      assert.ok(existsSync(resolve(root, decodeURIComponent(url))), `Missing asset ${url}`);
    }
  }
});

test('all eleven projects are readable through native disclosures', () => {
  assert.equal((html.match(/<details\b/g) || []).length, 11);
  assert.equal((html.match(/<summary\b/g) || []).length, 11);
});

test('every content section after the introduction has a HUD transmission window', () => {
  assert.equal((html.match(/<div class="hud"/g) || []).length, 6);
});

test('no outdated "freshly graduated" wording or legacy sources remain', () => {
  const script = readFileSync(resolve(root, 'script.js'), 'utf8');
  for (const text of [html, script]) assert.doesNotMatch(text, /freshly graduated/i);
  for (const legacy of ['css', 'js', 'SITE_PLAN.md', 'IMPLEMENTATION.md']) assert.ok(!existsSync(resolve(root, legacy)), `${legacy} should be removed`);
});

test('header uses the LeoSuzu wordmark logo', () => {
  assert.match(html, /<a class="wordmark"[^>]*aria-label="LeoSuzu[^"]*"><svg class="logo"/);
});

test('div tags are balanced so main and the companion rail stay side by side', () => {
  assert.equal((html.match(/<div\b/g) || []).length, (html.match(/<\/div>/g) || []).length);
});
