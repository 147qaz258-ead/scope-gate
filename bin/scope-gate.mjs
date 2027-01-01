#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import {
  constants, copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, statSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const documents = ['MVP_CONTRACT.md', 'PARKING_LOT.md'];
const templates = fileURLToPath(new URL('../templates/', import.meta.url));

function parseArgs([command, ...args]) {
  if (command !== 'init' && command !== 'check') {
    throw new Error('Usage: scope-gate init [dir] [--force] [--ai-native] [--training] or scope-gate check [dir] [--staged] [--max-files=8] [--max-lines=400] [--allow-large] [--strict-shadows]');
  }
  const options = { command, staged: false, force: false, aiNative: false, training: false, allowLarge: false, strictShadows: false, maxFiles: 8, maxLines: 400 };
  let dir;
  for (const arg of args) {
    if (command === 'init' && arg === '--force') options.force = true;
    else if (command === 'init' && arg === '--ai-native') options.aiNative = true;
    else if (command === 'init' && arg === '--training') options.training = true;
    else if (command === 'check' && arg === '--staged') options.staged = true;
    else if (command === 'check' && arg === '--allow-large') options.allowLarge = true;
    else if (command === 'check' && arg === '--strict-shadows') options.strictShadows = true;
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

function init({ dir, force, aiNative, training }) {
  mkdirSync(dir, { recursive: true });
  const names = [...documents];
  if (aiNative) names.push('GOLDEN_SCENARIOS.md');
  if (training) names.push('TRAIN_CARD.md');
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

// Ignore fenced examples when reading a live level-two contract section.
function sectionLines(contractLines, name) {
  let found = false;
  let fence = null;
  const result = [];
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
      if (found) break;
      found = heading[1] === '##' && heading[2].replace(/\s+#+\s*$/, '') === name;
      continue;
    }
    if (found) result.push(line);
  }
  return found ? result : null;
}

function verificationStage(contractLines) {
  const boxes = [];
  for (const line of sectionLines(contractLines, 'Verification Gate') ?? []) {
    const box = /^\s*[-*+][ \t]+\[([ xX])\](?:[ \t]|$)/.exec(line);
    if (box) boxes.push(box[1] !== ' ');
  }
  if (!boxes.length) {
    throw new Error('No verification checkboxes under ## Verification Gate. Add at least one unchecked human acceptance item.');
  }
  return boxes.every(Boolean) ? 'STAGE_2_VERIFIED' : 'STAGE_1_UNVERIFIED';
}

function approvedFiles(contractLines) {
  const plan = sectionLines(contractLines, 'Slice Plan');
  if (plan === null) return null; // Legacy contracts retain the original checks.
  const files = new Set();
  for (const line of plan) {
    if (!/^\s*[-*+]\s+File:/i.test(line)) continue;
    const match = /^\s*-\s+File:\s+\x60([^\x60]+)\x60\s*$/.exec(line);
    const path = match?.[1];
    if (!path || /[\\:*?\[\]<>|\x00-\x1f]/.test(path) ||
        path.split('/').some((part) => !part || part === '.' || part === '..')) {
      throw new Error('Invalid Slice Plan File entry: ' + line + '. Use an exact repo-relative path with forward slashes.');
    }
    files.add(path);
  }
  if (!files.size) throw new Error('Slice Plan has no File entries. List exact approved paths.');
  return files;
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

function changeReport({ dir, staged, maxFiles, maxLines, allowLarge }, keywords, allowedFiles) {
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
    if (!keywords.length || documents.includes(path)) continue;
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
  if (allowedFiles) {
    for (const path of changes.keys()) {
      if (!allowedFiles.has(path)) errors.push('Scope Diff Check: ' + path + ' is outside the Slice Plan file list.');
    }
  }
  if (!allowLarge && changes.size > maxFiles) errors.push(changes.size + ' changed files exceeds the limit of ' + maxFiles + '. Split the change.');
  if (!allowLarge && addedCount > maxLines) errors.push(addedCount + ' added lines exceeds the limit of ' + maxLines + '. Cut scope or split the change.');
  return { errors, summary: changes.size + ' changed files, ' + addedCount + ' added lines' };
}


const ignoredDirs = new Set('.git node_modules dist build target __pycache__ .venv archive archives vendor coverage .cache .next .output'.split(' '));
const commonStems = new Set('index main mod lib app utils helpers types config constants __init__'.split(' '));
const sourceExts = new Set('js jsx mjs cjs ts tsx mts cts py pyw rs go c h cc cpp cxx hpp cs java kt kts swift rb php lua dart ex exs erl hrl scala sh bash zsh ps1 vue svelte zig ino fs fsx r sql m mm groovy gradle'.split(' '));

function ignoredPath(path) {
  return path.split('/').slice(0, -1).some((part) => ignoredDirs.has(part.toLowerCase()));
}

function* workingFiles(dir, prefix = '') {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = prefix + entry.name;
    if (entry.isFile()) yield path;
    else if (entry.isDirectory() && !ignoredDirs.has(entry.name.toLowerCase())) {
      yield* workingFiles(join(dir, entry.name), path + '/');
    }
  }
}

function* indexFiles(dir) {
  for (const record of gitOutput(dir, ['ls-files', '--stage', '-z', '--', '.']).split('\0')) {
    const tab = record.indexOf('\t');
    if (tab > 0 && /^100[0-7]{3} [0-9a-f]+ 0$/.test(record.slice(0, tab))) {
      yield record.slice(tab + 1);
    }
  }
}

function shadowWarnings(dir, staged) {
  const byStem = new Map();
  for (const path of staged ? indexFiles(dir) : workingFiles(dir)) {
    if (ignoredPath(path)) continue;
    const slash = path.lastIndexOf('/');
    const name = path.slice(slash + 1).toLowerCase();
    const dot = name.lastIndexOf('.');
    if (dot < 1 || !sourceExts.has(name.slice(dot + 1)) || name.endsWith('.d.ts')) continue;
    const stem = name.slice(0, dot);
    if (commonStems.has(stem) || /test|spec/.test(stem)) continue;
    if (!byStem.has(stem)) byStem.set(stem, []);
    byStem.get(stem).push(path);
  }
  return [...byStem.keys()].sort().flatMap((stem) => {
    const paths = byStem.get(stem);
    if (new Set(paths.map((path) => path.slice(0, path.lastIndexOf('/') + 1))).size < 2) return [];
    return ['WARN: Shadow/Duplicate module detected (' + stem + '):\n  - ' + paths.sort().join('\n  - ')];
  });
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
  const allowedFiles = approvedFiles(contractLines);
  const keywords = stage === 'STAGE_1_UNVERIFIED' ? frozenKeywords(parking) : [];
  const { errors, summary } = inGit ? changeReport(options, keywords, allowedFiles) :
    { errors: [], summary: 'not in a Git worktree; diff checks skipped' };
  const warnings = shadowWarnings(dir, staged);
  if (options.strictShadows && warnings.length) errors.push('Resolve shadow modules or rerun without --strict-shadows.');
  console.log((errors.length ? 'BLOCKED ' : 'PASS ') + stage + ' (' + summary + ')');
  for (const warning of warnings) console.log(warning);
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
