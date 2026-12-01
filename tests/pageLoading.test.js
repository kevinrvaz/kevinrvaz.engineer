import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { prerenderHtml, renderPortfolio } from '../scripts/prerender.mjs';
import { talks } from '../src/lib/talks.js';
import { wins } from '../src/lib/wins.js';
import { featuredProjects } from '../src/lib/projects.js';
import { contributions } from '../src/lib/contributions.js';

let page;
before(async () => {
  const template = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  page = prerenderHtml(template, await renderPortfolio());
});

test('the initial HTML contains every portfolio section without executing browser JavaScript', () => {
  for (const id of ['hero', 'about', 'experience', 'projects', 'wins', 'talks', 'open-source', 'skills', 'contact']) {
    assert.equal((page.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1, `${id} is rendered once`);
  }
  for (const text of ['Kevin Rohan Vaz', 'SmartBear', 'MinervaAIStudio', 'Leonardo / SketchBot', '2nd place', 'MCP Dev Summit Bengaluru']) {
    assert.ok(page.includes(text), `Initial HTML includes ${text}`);
  }
});

test('project notes, collapsed career details, and merged contributions are available to scrapers', () => {
  assert.ok(page.indexOf('id="projects"') < page.indexOf('id="about"'));
  assert.match(page, />6\+<\/span>/);
  for (const project of featuredProjects) {
    for (const note of project.notes) assert.ok(page.includes(note.description), `${project.title}: ${note.title}`);
  }
  for (const contribution of contributions) assert.ok(page.includes(`href="${contribution.href}"`));
  assert.ok(page.includes('Used Selenium for browser automation with dynamic JavaScript loading'));
  assert.ok(page.includes('Integrated Adyen web drop-in payment method'));
});

test('content is visible by default and does not depend on a loading gate', () => {
  const appTag = page.match(/<div id="app"[^>]*>/)[0];
  assert.match(appTag, /data-prerendered/);
  assert.doesNotMatch(appTag, /inert|aria-hidden|data-loading/);
  assert.match(page, /<div id="site-loader" hidden /);
  assert.match(page, /#site-loader\[hidden\]\s*\{\s*display:\s*none/);
  assert.doesNotMatch(page, /#app\s*(?:\[[^\]]+\])?\s*\{|body\.site-loading/);
  assert.match(page, /src="\.\/workbench\.jpg"/);
  assert.doesNotMatch(page, /Assembling the workbench/);
});

test('talk resources, hackathon resources, and original video links are crawlable', () => {
  for (const entry of [...talks, ...wins]) {
    for (const resource of entry.resources) {
      assert.ok(page.includes(`href="${resource.href}"`), resource.label);
    }
  }
  for (const video of wins[0].videos) {
    assert.ok(page.includes(`href="./${video.src}"`), video.title);
  }
  assert.match(page, /href="#wins"/);
  assert.match(page, /href="#talks"/);
});

test('prerendering fails rather than silently shipping an empty page', () => {
  assert.throws(() => prerenderHtml('<html></html>', { html: '<main>Content</main>' }), /missing app outlet/);
  assert.throws(() => prerenderHtml('<div id="app"><!--app-html--></div>', { html: '' }), /missing app outlet/);
});
