import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSystemPrompt } from '../src/lib/minervaContext.js';
import { workbenchItems } from '../src/lib/workbenchContent.js';

test('workbench knowledge is available even without extracted page content', () => {
  for (const context of [null, {}]) {
    const prompt = buildSystemPrompt(context);
    assert.equal(prompt.role, 'system');
    for (const item of workbenchItems) {
      assert.ok(prompt.content.includes(item.name));
      assert.ok(prompt.content.includes(item.description));
    }
    assert.match(prompt.content, /INTERACTIONS:/);
    assert.match(prompt.content, /Do not infer completed robotics projects/);
  }
});

test('prompt preserves main content, section navigation, repository links, and all responsibilities', () => {
  const { content } = buildSystemPrompt({
    hero: 'I build software, AI, and robots.',
    sections: [{ title: 'About Me', href: '#about' }],
    experiences: [{ title: 'Engineer', company: 'Example', period: '2026', responsibilities: ['One', 'Two', 'Three', 'Fourth responsibility'] }],
    projects: [{ title: 'Example project', github: 'https://github.com/example/project' }],
    location: 'Bengaluru',
  });
  for (const value of ['I build software, AI, and robots.', 'About Me: #about', 'Fourth responsibility', 'https://github.com/example/project', 'LOCATION: Bengaluru']) {
    assert.ok(content.includes(value));
  }
});
