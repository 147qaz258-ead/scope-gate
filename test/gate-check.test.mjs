import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/scope-gate.mjs', import.meta.url));
const parking = '# Parking Lot\n\n- External calendar [keywords: calendar, oauth, webhook]\n';

function contract(state = ' ') {
  return [
    '# MVP Contract',
    '',
    '## Core Interaction',
    'Display one fixture.',
    '',
    '## Mock Boundaries',
    'Use a local fixture.',
    '',
    '## Non-Goals',
    'Remote integration.',
    '',
    '## Verification Gate',
    '- [x] Verify the input is visible.',
    '- [' + state + '] Verify the output is usable.',
    '',
  ].join('\n');
}

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'scope-gate-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function write(dir, name, text) {
  writeFileSync(join(dir, name), text);
}

function command(program, args, cwd) {
  const result = spawnSync(program, args, { cwd, encoding: 'utf8', windowsHide: true });
  if (result.error) throw result.error;
  return { status: result.status, output: result.stdout + result.stderr };
}

function git(dir, ...args) {
  const result = command('git', ['-c', 'core.autocrlf=false', ...args], dir);
  assert.equal(result.status, 0, result.output);
  return result.output;
}

function gate(dir, ...args) {
  return command(process.execPath, [cli, ...args], dir);
}

function repo(t, files = {}) {
  const dir = fixture(t);
  git(dir, 'init', '--quiet');
  write(dir, 'MVP_CONTRACT.md', contract());
  write(dir, 'PARKING_LOT.md', parking);
  for (const [name, contents] of Object.entries(files)) write(dir, name, contents);
  git(dir, 'add', '.');
  git(dir, '-c', 'user.name=Scope Gate Test', '-c', 'user.email=test@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=.git/no-hooks',
    'commit', '--quiet', '-m', 'Initial fixture');
  return dir;
}

function expect(result, status, ...patterns) {
  assert.equal(result.status, status, result.output);
  for (const pattern of patterns) assert.match(result.output, pattern);
}

test('init creates both templates, preserves edits, and supports --force', (t) => {
  const dir = fixture(t);
  const target = join(dir, 'destination');
  mkdirSync(target);
  expect(gate(dir, 'init', target), 0, /AGENTS\.snippet\.md/);
  const initialContract = readFileSync(join(target, 'MVP_CONTRACT.md'), 'utf8');
  const initialParking = readFileSync(join(target, 'PARKING_LOT.md'), 'utf8');
  for (const heading of ['Core Interaction', 'Mock Boundaries', 'Non-Goals', 'Verification Gate']) {
    assert.ok(initialContract.includes('## ' + heading), heading);
  }
  assert.ok(initialContract.trimEnd().split(/\r?\n/).length <= 60);
  assert.match(initialParking, /\[keywords:/);
  write(target, 'MVP_CONTRACT.md', 'Custom contract\n');
  write(target, 'PARKING_LOT.md', 'Custom parking lot\n');
  expect(gate(dir, 'init', target), 0);
  assert.equal(readFileSync(join(target, 'MVP_CONTRACT.md'), 'utf8'), 'Custom contract\n');
  assert.equal(readFileSync(join(target, 'PARKING_LOT.md'), 'utf8'), 'Custom parking lot\n');
  expect(gate(dir, 'init', target, '--force'), 0);
  assert.equal(readFileSync(join(target, 'MVP_CONTRACT.md'), 'utf8'), initialContract);
  assert.equal(readFileSync(join(target, 'PARKING_LOT.md'), 'utf8'), initialParking);
});

test('init --ai-native opts into the golden scenarios template and honors --force', (t) => {
  const dir = fixture(t);
  const golden = 'GOLDEN_SCENARIOS.md';
  const original = readFileSync(new URL('../templates/' + golden, import.meta.url), 'utf8');
  expect(gate(dir, 'init'), 0);
  assert.throws(() => readFileSync(join(dir, golden)), { code: 'ENOENT' });
  expect(gate(dir, 'init', '--ai-native'), 0, /GOLDEN_SCENARIOS\.md/);
  assert.equal(readFileSync(join(dir, golden), 'utf8'), original);
  git(dir, 'init', '--quiet');
  expect(gate(dir, 'check'), 0, /PASS STAGE_1_UNVERIFIED/);
  write(dir, golden, 'Custom golden scenarios\n');
  expect(gate(dir, 'init', '--ai-native'), 0);
  expect(gate(dir, 'init', '--force'), 0);
  assert.equal(readFileSync(join(dir, golden), 'utf8'), 'Custom golden scenarios\n');
  expect(gate(dir, 'init', '--ai-native', '--force'), 0);
  assert.equal(readFileSync(join(dir, golden), 'utf8'), original);
  expect(gate(dir, 'check', '--ai-native'), 1, /Unexpected argument: --ai-native/);
});

test('check blocks a missing contract', (t) => {
  const dir = repo(t);
  rmSync(join(dir, 'MVP_CONTRACT.md'));
  expect(gate(dir, 'check', dir), 1, /\bBLOCKED\b/, /MVP_CONTRACT\.md/);
});

test('check allows 80 physical lines and blocks 81', (t) => {
  const dir = repo(t);
  const lines = contract().trimEnd().split('\n');
  const atLimit = [...lines, ...Array(80 - lines.length).fill('Filler.')].join('\n') + '\n';
  write(dir, 'MVP_CONTRACT.md', atLimit);
  expect(gate(dir, 'check'), 0, /\bPASS\b/, /STAGE_1_UNVERIFIED/);
  write(dir, 'MVP_CONTRACT.md', atLimit + 'One extra line.\n');
  expect(gate(dir, 'check'), 1, /\bBLOCKED\b/, /80/);
});

test('unverified freezes new additions even when a keyword uses different case', (t) => {
  const dir = repo(t, { 'core.js': 'const previous = false;\n' });
  write(dir, 'core.js', 'const previous = false;\nconst enableOAuth = true;\n');
  expect(gate(dir, 'check'), 1, /\bBLOCKED\b/, /STAGE_1_UNVERIFIED/, /oauth/i, /core\.js/);
});

test('all checked verification items unlock the same change', (t) => {
  const dir = repo(t, { 'core.js': 'const previous = false;\n' });
  write(dir, 'core.js', 'const previous = false;\nconst enableOAuth = true;\n');
  expect(gate(dir, 'check'), 1, /\bBLOCKED\b/);
  write(dir, 'MVP_CONTRACT.md', contract('x'));
  expect(gate(dir, 'check'), 0, /\bPASS\b/, /STAGE_2_VERIFIED/);
});

test('staged check sees staged code and the staged (not working) verification gate', (t) => {
  const dir = repo(t, { 'core.js': 'const previous = false;\n' });
  write(dir, 'core.js', 'const previous = false;\nconst enableOAuth = true;\n');
  expect(gate(dir, 'check', '--staged'), 0, /\bPASS\b/, /STAGE_1_UNVERIFIED/);
  git(dir, 'add', 'core.js');
  write(dir, 'MVP_CONTRACT.md', contract('x'));
  expect(gate(dir, 'check', '--staged'), 1, /\bBLOCKED\b/, /STAGE_1_UNVERIFIED/, /oauth/i);
  expect(gate(dir, 'check'), 0, /\bPASS\b/, /STAGE_2_VERIFIED/);
  git(dir, 'add', 'MVP_CONTRACT.md');
  expect(gate(dir, 'check', '--staged'), 0, /\bPASS\b/, /STAGE_2_VERIFIED/);
});

test('untracked nonignored text only enters the working-tree check', (t) => {
  const dir = repo(t, { '.gitignore': 'ignored.js\n' });
  write(dir, 'ignored.js', 'const webhookEnabled = true;\n');
  expect(gate(dir, 'check'), 0, /\bPASS\b/);
  write(dir, 'new feature.js', 'const webhookEnabled = true;\n');
  expect(gate(dir, 'check'), 1, /\bBLOCKED\b/, /new feature\.js/, /webhook/i);
  expect(gate(dir, 'check', '--staged'), 0, /\bPASS\b/);
});

test('file and added-line limits allow equality and block only when exceeded', (t) => {
  const dir = repo(t, { 'first.js': 'const a = 1;\n' });
  write(dir, 'first.js', 'const a = 1;\nconst b = 2;\n');
  write(dir, 'second.js', 'const c = 3;\n');
  expect(gate(dir, 'check', '--max-files=2', '--max-lines=2'), 0, /\bPASS\b/);
  expect(gate(dir, 'check', '--max-files=1', '--max-lines=2'), 1, /\bBLOCKED\b/, /file/i);
  expect(gate(dir, 'check', '--max-files=2', '--max-lines=1'), 1, /\bBLOCKED\b/, /line/i);
});

test('unchanged and removed lines are not keyword hits; policy files are exempt', (t) => {
  const dir = repo(t, { 'core.js': '// oauth\n// calendar\nconst safe = true;\n' });
  write(dir, 'core.js', '// oauth\nconst safe = false;\n');
  write(dir, 'MVP_CONTRACT.md', contract().replace('Remote integration.', 'Remote calendar integration.'));
  write(dir, 'PARKING_LOT.md', parking + '- Remote mail [keywords: smtp]\n');
  expect(gate(dir, 'check'), 0, /\bPASS\b/, /STAGE_1_UNVERIFIED/);
});

test('an empty verification section cannot report the verified stage', (t) => {
  const dir = repo(t);
  write(dir, 'MVP_CONTRACT.md', contract().split('## Verification Gate')[0] + '## Verification Gate\n');
  const result = gate(dir, 'check');
  expect(result, 1, /\bBLOCKED\b/);
  assert.doesNotMatch(result.output, /STAGE_2_VERIFIED/);
});

const shadowWarning = /WARN: Shadow\/Duplicate module detected/;

test('verified staged changes still have file and line limits unless explicitly allowed', (t) => {
  const dir = repo(t);
  write(dir, 'MVP_CONTRACT.md', contract('x'));
  write(dir, 'core.js', 'const calendar = true;\n'.repeat(401));
  for (let i = 0; i < 8; i++) write(dir, 'slice-' + i + '.js', 'export {};\n');
  git(dir, 'add', '.');
  expect(gate(dir, 'check', '--staged'), 1, /BLOCKED/, /STAGE_2_VERIFIED/, /file/i, /line/i);
  expect(gate(dir, 'check', '--staged', '--allow-large'), 0, /PASS/, /STAGE_2_VERIFIED/);
});

test('cross-directory business modules warn by default and block in strict mode', (t) => {
  const dir = repo(t);
  for (const folder of ['host', 'firmware']) {
    mkdirSync(join(dir, folder));
    write(dir, folder + '/proactive_engine.py', 'active = True\n');
  }
  expect(gate(dir, 'check'), 0, /PASS/, shadowWarning,
    /host[\\/]proactive_engine\.py/, /firmware[\\/]proactive_engine\.py/);
  expect(gate(dir, 'check', '--strict-shadows'), 1, /BLOCKED/, shadowWarning);
  expect(gate(dir, 'check', '--strict-shadows', '--allow-large'), 1, /BLOCKED/, shadowWarning);
});

test('generic stems, tests, archived sources, and nonsource files do not cause shadow warnings', (t) => {
  const dir = repo(t);
  for (const folder of ['host', 'firmware']) {
    mkdirSync(join(dir, folder, 'archive'), { recursive: true });
    for (const name of ['index.js', 'utils.py', 'engine.test.js', 'flow_spec.py', 'engine.md']) {
      write(dir, folder + '/' + name, 'fixture\n');
    }
    write(dir, folder + '/archive/duplicate.py', 'fixture\n');
  }
  const result = gate(dir, 'check', '--strict-shadows', '--allow-large');
  expect(result, 0, /PASS/);
  assert.doesNotMatch(result.output, shadowWarning);
});

test('allow-large does not unfreeze Stage 1 keywords', (t) => {
  const dir = repo(t);
  write(dir, 'core.js', 'const oauth = true;\n');
  expect(gate(dir, 'check', '--max-lines=0', '--allow-large'), 1,
    /BLOCKED/, /STAGE_1_UNVERIFIED/, /oauth/i);
});

test('staged shadow checks reflect the index, including staged removal', (t) => {
  const dir = repo(t);
  for (const folder of ['host', 'firmware']) {
    mkdirSync(join(dir, folder));
    write(dir, folder + '/proactive_engine.py', 'active = True\n');
  }
  const beforeStage = gate(dir, 'check', '--staged', '--strict-shadows');
  expect(beforeStage, 0, /PASS/);
  assert.doesNotMatch(beforeStage.output, shadowWarning);
  git(dir, 'add', '.');
  expect(gate(dir, 'check', '--staged', '--strict-shadows'), 1, shadowWarning);
  rmSync(join(dir, 'firmware', 'proactive_engine.py'));
  expect(gate(dir, 'check', '--staged', '--strict-shadows'), 1, shadowWarning);
  git(dir, 'add', '-u');
  const clean = gate(dir, 'check', '--staged', '--strict-shadows');
  expect(clean, 0, /PASS/);
  assert.doesNotMatch(clean.output, shadowWarning);
});

function withPlan(text, ...paths) {
  return text.replace('## Verification Gate', [
    '## Slice Plan', ...paths.map((path) => '- File: \x60' + path + '\x60'),
    '- Wiring: entry -> executor -> state.', '', '## Verification Gate',
  ].join('\n'));
}

test('training card is opt-in, combines with ai-native, and preserves edits', (t) => {
  const dir = fixture(t);
  const card = 'TRAIN_CARD.md';
  const original = readFileSync(new URL('../templates/' + card, import.meta.url), 'utf8');
  expect(gate(dir, 'init'), 0);
  assert.throws(() => readFileSync(join(dir, card)), { code: 'ENOENT' });
  expect(gate(dir, 'init', '--training', '--ai-native'), 0, /Wrote TRAIN_CARD\.md/, /Wrote GOLDEN_SCENARIOS\.md/);
  assert.equal(readFileSync(join(dir, card), 'utf8'), original);
  write(dir, card, 'Custom training card\n');
  expect(gate(dir, 'init', '--training'), 0, /Skipped TRAIN_CARD\.md/);
  assert.equal(readFileSync(join(dir, card), 'utf8'), 'Custom training card\n');
  expect(gate(dir, 'init', '--training', '--force'), 0);
  assert.equal(readFileSync(join(dir, card), 'utf8'), original);
  git(dir, 'init', '--quiet');
  expect(gate(dir, 'check'), 0, /PASS STAGE_1_UNVERIFIED/);
  expect(gate(dir, 'check', '--training'), 1, /Unexpected argument: --training/);
});

test('approved exact files pass but additional tracked or untracked files block both stages', (t) => {
  for (const state of [' ', 'x']) {
    const dir = repo(t, { 'core.js': 'const a = 1;\n', 'old.js': 'export {};\n' });
    write(dir, 'MVP_CONTRACT.md', withPlan(contract(state), 'MVP_CONTRACT.md', 'core.js', 'new file.js'));
    write(dir, 'core.js', 'const a = 2;\n');
    write(dir, 'new file.js', 'export {};\n');
    expect(gate(dir, 'check'), 0, /PASS/);
    git(dir, 'add', '.');
    expect(gate(dir, 'check', '--staged'), 0, /PASS/);
    write(dir, 'extra.js', 'export {};\n');
    rmSync(join(dir, 'old.js'));
    expect(gate(dir, 'check', '--allow-large'), 1, /BLOCKED/, /Scope Diff Check: extra\.js/, /Scope Diff Check: old\.js/);
    git(dir, 'add', '.');
    expect(gate(dir, 'check', '--staged', '--allow-large'), 1, /BLOCKED/, /Scope Diff Check: extra\.js/, /Scope Diff Check: old\.js/);
  }
});

test('staged whitelist reads staged contract, not a self-expanded working copy', (t) => {
  const dir = repo(t, { 'core.js': 'export {};\n' });
  write(dir, 'MVP_CONTRACT.md', withPlan(contract('x'), 'MVP_CONTRACT.md'));
  write(dir, 'core.js', 'export const next = 1;\n');
  git(dir, 'add', '.');
  write(dir, 'MVP_CONTRACT.md', withPlan(contract('x'), 'MVP_CONTRACT.md', 'core.js'));
  expect(gate(dir, 'check', '--staged'), 1, /BLOCKED/, /Scope Diff Check: core\.js/);
  expect(gate(dir, 'check'), 0, /PASS/);
});

test('rename checks both old and new paths; exact whitelist is not a directory prefix', (t) => {
  const dir = repo(t, { 'old.js': 'export {};\n' });
  write(dir, 'MVP_CONTRACT.md', withPlan(contract('x'), 'MVP_CONTRACT.md', 'new.js', 'src'));
  git(dir, 'mv', 'old.js', 'new.js');
  git(dir, 'add', 'MVP_CONTRACT.md');
  expect(gate(dir, 'check', '--staged'), 1, /Scope Diff Check: old\.js/);
  mkdirSync(join(dir, 'src'));
  write(dir, 'src/core.js', 'export {};\n');
  expect(gate(dir, 'check'), 1, /Scope Diff Check: src\/core\.js/);
});

test('malformed, empty and fenced Slice Plan entries cannot authorize changes', (t) => {
  const dir = repo(t);
  for (const path of ['../core.js', 'src/*', '/core.js', 'src\\core.js']) {
    write(dir, 'MVP_CONTRACT.md', withPlan(contract(), path));
    expect(gate(dir, 'check'), 1, /Invalid Slice Plan File entry/);
  }
  write(dir, 'MVP_CONTRACT.md', withPlan(contract()));
  expect(gate(dir, 'check'), 1, /Slice Plan has no File entries/);
  write(dir, 'MVP_CONTRACT.md', withPlan(contract(), 'MVP_CONTRACT.md').replace(
    '- Wiring:', '~~~md\n- File: \x60extra.js\x60\n~~~\n- Wiring:'));
  write(dir, 'extra.js', 'export {};\n');
  expect(gate(dir, 'check'), 1, /Scope Diff Check: extra\.js/);
});

test('six skills and templates retain compact formats and documented fields', () => {
  for (const name of ['kickoff', 'mock-slice', 'trajectory-triage', 'scope-audit', 'commit-gate', 'train-gate']) {
    const body = readFileSync(new URL('../skills/' + name + '/SKILL.md', import.meta.url), 'utf8');
    assert.match(body, new RegExp('^---\\r?\\nname: ' + name + '\\r?\\ndescription: [^\\r\\n]+\\r?\\n---\\r?\\n'));
    assert.ok(body.replace(/\r?\n$/, '').split(/\r?\n/).length <= 30, name);
  }
  for (const [name, limit] of [['MVP_CONTRACT.md', 70], ['GOLDEN_SCENARIOS.md', 70], ['TRAIN_CARD.md', 45]]) {
    const body = readFileSync(new URL('../templates/' + name, import.meta.url), 'utf8');
    assert.ok(body.replace(/\r?\n$/, '').split(/\r?\n/).length <= limit, name);
  }
  for (const path of ['../skills/train-gate/SKILL.md', '../templates/TRAIN_CARD.md']) {
    const body = readFileSync(new URL(path, import.meta.url), 'utf8');
    for (const check of ['Data & Split Integrity', 'Fair Baseline', 'Closed-Loop Reality', 'Minimal Loop First', 'Single-Factor Discipline']) {
      assert.ok(body.includes(check), path + ': ' + check);
    }
  }
  for (const path of ['../skills/trajectory-triage/SKILL.md', '../templates/GOLDEN_SCENARIOS.md']) {
    const body = readFileSync(new URL(path, import.meta.url), 'utf8');
    for (const field of ['context_snapshot', 'chosen_action', 'public_rationale', 'actual_feedback']) {
      assert.ok(body.includes(field), path + ': ' + field);
    }
  }
});
