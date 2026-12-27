#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import {
  constants, copyFileSync, lstatSync, mkdirSync, readFileSync, statSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const documents = ['MVP_CONTRACT.md', 'PARKING_LOT.md'];
const templates = fileURLToPath(new URL('../templates/', import.meta.url));

function parseArgs([command, ...args]) {
  if (command !== 'init' && command !== 'check') {
    throw new Error('Usage: scope-gate init [dir] [--force] [--ai-native] or scope-gate check [dir] [--staged] [--max-files=8] [--max-lines=400]');
  }
  const options = { command, staged: false, force: false, aiNative: false, maxFiles: 8, maxLines: 400 };
  let dir;
  for (const arg of args) {
    if (command === 'init' && arg === '--force') options.force = true;
    else if (command === 'init' && arg === '--ai-native') options.aiNative = true;
    else if (command === 'check' && arg === '--staged') options.staged = true;
    else if (command === 'check' && /^--max-(files|lines)=\d+$/.test(arg)) {
      const [flag, raw] = arg.split('=');
      const value = Number(raw);
      if (!Number.isSafeInteger(value)) throw new Error('Limits must be safe non-negative integers.');
      options[flag === '--max-files' ? 'maxFiles' : 'maxLines'] = value;
    } else if (arg.startsWith('-') || dir !== undefined) {
      throw new Error('Unexpected argument: ' + arg + '. Use the documented command and flags.');
    } else dir = arg;
  }
  return { ...options, dir: resolve(dir ?? '.') };
}

function init({ dir, force, aiNative }) {
  mkdirSync(dir, { recursive: true });
  const names = aiNative ? [...documents, 'GOLDEN_SCENARIOS.md'] : documents;
  for (const name of names) {
    const target = join(dir, name);
    try {
      if (force) {
        // Refuse to follow links when replacing a template.
        try {
          if (!lstatSync(target).isFile()) throw new Error('Not a regular file: ' + target);
        } catch (error) {
          if (error.code !== 'ENOENT') throw error;
        }
      }
      copyFileSync(join(templates, name), target, force ? 0 : constants.COPYFILE_EXCL);
      console.log('Wrote ' + name);
    } catch (error) {
      if (error.code !== 'EEXIST' || force) throw error;
      console.log('Skipped ' + name + ' (already exists; use --force to replace).');
    }
  }
  console.log('Merge templates/AGENTS.snippet.md from scope-gate into your AGENTS.md.');
}

function git(dir, args) {
  const result = spawnSync('git', ['--literal-pathspecs', ...args], {
    cwd: dir,
    env: { ...process.env, LC_ALL: 'C', LANG: 'C', GIT_OPTIONAL_LOCKS: '0' },
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) throw new Error('Could not run Git: ' + result.error.message + '. Check your Git installation or narrow the change.');
  return result;
}

function gitOutput(dir, args) {
  const result = git(dir, args);
  if (result.status !== 0) {
    throw new Error('Git ' + args[0] + ' failed: ' + result.stderr.trim() + '. Fix the Git error and retry.');
  }
  return result.stdout;
}

function inWorkTree(dir) {
  if (!statSync(dir).isDirectory()) throw new Error('Check target must be a directory: ' + dir);
  const result = git(dir, ['rev-parse', '--is-inside-work-tree']);
  if (result.status === 0) return result.stdout.trim() === 'true';
  if (result.status === 128 && result.stderr.includes('not a git repository')) return false;
  throw new Error('Could not determine Git worktree: ' + result.stderr.trim() + '. Fix the Git error and retry.');
}

function readDocument(dir, name, fromIndex) {
  if (fromIndex) {
    const result = git(dir, ['show', ':./' + name, '--']);
    if (result.status === 0) return result.stdout;
    if (result.stderr.includes('not in the index') || result.stderr.includes('not at stage 0') ||
        result.stderr.includes('does not exist') || result.stderr.includes('bad revision')) {
      throw new Error('Missing ' + name + ' in the Git index. Run scope-gate init if needed, then stage the file.');
    }
    throw new Error('Could not read ' + name + ' from the Git index: ' + result.stderr.trim() + '. Fix the Git error and retry.');
  }
  try {
    return readFileSync(join(dir, name), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('Missing ' + name + '. Run scope-gate init.');
    throw error;
  }
}

function lines(text) {
  return text === '' ? [] : text.replace(/\r?\n$/, '').split(/\r?\n/);
}

// Ignore fenced code examples: only live checkboxes in the named section count.
function verificationStage(contractLines) {
  let inGate = false;
  let fence = null;
  const boxes = [];
  for (const line of contractLines) {
    const marker = /^ {0,3}(~{3,}|\x60{3,})(.*)$/.exec(line);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (fence[0] === marker[1][0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
      continue;
    }
    if (fence) continue;
    const heading = /^ {0,3}(#{1,6})[ \t]+(.+?)\s*$/.exec(line);
    if (heading && heading[1].length <= 2) {
      const startsGate = heading[1] === '##' && heading[2].replace(/\s+#+\s*$/, '') === 'Verification Gate';
      if (inGate) break;
      inGate = startsGate;
    }
    if (!inGate) continue;
    const box = /^\s*[-*+][ \t]+\[([ xX])\](?:[ \t]|$)/.exec(line);
    if (box) boxes.push(box[1] !== ' ');
  }
  if (!boxes.length) {
    throw new Error('No verification checkboxes under ## Verification Gate. Add at least one unchecked human acceptance item.');
  }
  return boxes.every(Boolean) ? 'STAGE_2_VERIFIED' : 'STAGE_1_UNVERIFIED';
}

function frozenKeywords(parking) {
  const values = [...parking.matchAll(/\[keywords:[ \t]*([^\]\r\n]*)\]/gi)]
    .flatMap((match) => match[1].split(',').map((value) => value.trim().toLowerCase()))
    .filter(Boolean);
  return [...new Set(values)];
}

function addedTrackedLines(patch) {
  const added = [];
  let newLine = null;
  for (const line of patch.split('\n')) {
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunk) { newLine = Number(hunk[1]); continue; }
    if (newLine === null) continue;
    if (line.startsWith('+')) added.push([newLine++, line.slice(1)]);
    else if (line.startsWith(' ')) newLine++;
    else if (!line.startsWith('-') && !line.startsWith('\\')) newLine = null;
  }
  return added;
}

function addedUntrackedLines(dir, path) {
  const file = join(dir, path);
  if (!lstatSync(file).isFile()) return [];
  const bytes = readFileSync(file);
  if (bytes.includes(0)) return [];
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return []; // Not a UTF-8 text file.
  }
  return lines(text).map((line, index) => [index + 1, line]);
}

function changeReport({ dir, staged, maxFiles, maxLines }, keywords) {
  const diff = ['diff', ...(staged ? ['--cached'] : []), '--relative', '--no-renames',
    '--no-ext-diff', '--no-textconv', '--no-color'];
  const splitPaths = (value) => value.split('\0').filter(Boolean);
  const tracked = splitPaths(gitOutput(dir, [...diff, '--name-only', '-z', '--', '.']));
  const untracked = staged ? [] : splitPaths(gitOutput(dir, ['ls-files', '--others', '--exclude-standard', '-z', '--', '.']));
  const changes = new Map(tracked.map((path) => [path, false]));
  for (const path of untracked) if (!changes.has(path)) changes.set(path, true);
  let addedCount = 0;
  const hits = new Map();
  for (const [path, isUntracked] of changes) {
    const added = isUntracked ? addedUntrackedLines(dir, path) : addedTrackedLines(gitOutput(dir, [
      ...diff, '--unified=0', '--inter-hunk-context=0', '--output-indicator-new=+',
      '--output-indicator-old=-', '--output-indicator-context= ', '--', path,
    ]));
    addedCount += added.length;
    if (documents.includes(path)) continue;
    for (const [line, content] of added) {
      const lower = content.toLowerCase();
      for (const keyword of keywords) {
        const key = path + '\0' + keyword;
        if (lower.includes(keyword) && !hits.has(key)) {
          hits.set(key, path + ':' + line + ' adds frozen keyword "' + keyword + '". Remove or stub the parked work.');
        }
      }
    }
  }
  const errors = [...hits.values()];
  if (changes.size > maxFiles) errors.push(changes.size + ' changed files exceeds the limit of ' + maxFiles + '. Split the change.');
  if (addedCount > maxLines) errors.push(addedCount + ' added lines exceeds the limit of ' + maxLines + '. Cut scope or split the change.');
  return { errors, summary: changes.size + ' changed files, ' + addedCount + ' added lines' };
}

function check(options) {
  const { dir, staged } = options;
  const inGit = inWorkTree(dir);
  if (staged && !inGit) throw new Error('--staged requires a Git worktree. Run without --staged or initialize Git.');
  const contract = readDocument(dir, documents[0], staged);
  const parking = readDocument(dir, documents[1], staged);
  const contractLines = lines(contract);
  if (contractLines.length > 80) {
    throw new Error('MVP_CONTRACT.md exceeds 80 lines (' + contractLines.length + '). Shorten it to one page.');
  }
  const stage = verificationStage(contractLines);
  const keywords = frozenKeywords(parking);
  if (stage === 'STAGE_2_VERIFIED' || !inGit) {
    const note = inGit ? 'verification complete; Stage 1 diff guards are off' : 'not in a Git worktree; diff checks skipped';
    console.log('PASS ' + stage + ' (' + note + ')');
    return 0;
  }
  const { errors, summary } = changeReport(options, keywords);
  console.log((errors.length ? 'BLOCKED ' : 'PASS ') + stage + ' (' + summary + ')');
  for (const error of errors) console.log('- ' + error);
  return errors.length ? 1 : 0;
}

try {
  const options = parseArgs(process.argv.slice(2));
  if (options.command === 'init') init(options);
  else process.exitCode = check(options);
} catch (error) {
  console.error('BLOCKED: ' + error.message);
  process.exitCode = 1;
}
