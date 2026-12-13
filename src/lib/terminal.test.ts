import test from 'node:test';
import assert from 'node:assert/strict';
import { autocompleteCommand, executeTerminalCommand } from './terminal';

test('help command lists interactive portfolio navigation commands', () => {
  const res = executeTerminalCommand('help');
  assert.equal(res.isError, undefined);
  assert.equal(res.action.type, 'none');
  assert.ok(res.lines.some((l) => l.text.includes('projects')));
  assert.ok(res.lines.some((l) => l.text.includes('skills')));
  assert.ok(res.lines.some((l) => l.text.includes('contact')));
});

test('section commands return accurate portfolio info and navigate actions', () => {
  const skills = executeTerminalCommand('skills');
  assert.deepEqual(skills.action, { type: 'navigate', section: 'skills' });
  assert.ok(skills.lines.some((l) => l.text.includes('TypeScript')));

  const projects = executeTerminalCommand('projects');
  assert.deepEqual(projects.action, { type: 'navigate', section: 'projects' });
  assert.ok(projects.lines.some((l) => l.text.includes('DOJO')));

  const contact = executeTerminalCommand('contact');
  assert.deepEqual(contact.action, { type: 'navigate', section: 'contact' });
  assert.ok(contact.lines.some((l) => l.text.includes('soma-roy009')));
});

test('open command opens matching curated case study or returns error', () => {
  const ok = executeTerminalCommand('open kumite');
  assert.deepEqual(ok.action, { type: 'openProject', projectId: 'kumite' });

  const bad = executeTerminalCommand('open unknown-app');
  assert.equal(bad.isError, true);
  assert.equal(bad.action.type, 'none');
});

test('unknown commands produce helpful error feedback', () => {
  const res = executeTerminalCommand('foobar');
  assert.equal(res.isError, true);
  assert.ok(res.lines[0].text.includes('help'));
});

test('autocomplete completes partial commands and project names', () => {
  assert.equal(autocompleteCommand('pro'), 'projects');
  assert.equal(autocompleteCommand('open ku'), 'open kumite');
  assert.equal(autocompleteCommand('goto kar'), 'goto karate');
});
