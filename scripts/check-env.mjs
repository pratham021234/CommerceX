import fs from 'node:fs';
import path from 'node:path';

/**
 * CommerceX Local Infrastructure Environment Validation Utility
 *
 * Uses Node.js built-in modules only. Safe to run repeatedly: never creates,
 * modifies, or prints `.env` contents, secrets, or connection strings.
 *
 * Supported `.env` syntax (intentionally minimal, not a full shell parser):
 * - UTF-8 line-delimited `KEY=VALUE` entries (CRLF or LF).
 * - Blank lines and full-line `#` comments are ignored.
 * - `KEY` must match `/^[A-Z][A-Z0-9_]*$/` (no `export ` prefix).
 * - Optional matching surrounding `'...'` or `"..."` quotes on `VALUE` are unwrapped.
 * - Unquoted inline `#` comments, multiline values, and `${...}` / `$(...)` shell
 *   expansions are not supported.
 */

const REQUIRED_INFRA_KEYS = [
  'POSTGRES_DB',
  'POSTGRES_USER',
  'POSTGRES_PASSWORD',
  'POSTGRES_PORT',
  'REDIS_PORT',
];

const KEY_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const PORT_PATTERN = /^\d+$/;

const OBVIOUS_PLACEHOLDER_PATTERNS = [
  /^change[_-]?me$/i,
  /^replace[_-]?me$/i,
  /^replace[_-]?with[_-]?/i,
  /^your[_-]?/i,
  /^todo$/i,
  /^fixme$/i,
  /^placeholder$/i,
  /^example([_-]|$)/i,
  /^<[^>]+>$/,
  /^\$\{.+\}$/,
];

const WEAK_GENERIC_PASSWORD_PATTERNS = [
  /^password$/i,
  /^postgres$/i,
  /^secret$/i,
  /^admin$/i,
  /^root$/i,
  /^123456$/,
];

function resolveEnvFilePath(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--file') {
      const next = argv[i + 1];
      if (!next) {
        return { error: 'Missing file path after --file flag.' };
      }
      return { filePath: path.resolve(process.cwd(), next) };
    }
    if (arg && arg.startsWith('--file=')) {
      const inlinePath = arg.slice('--file='.length);
      if (!inlinePath) {
        return { error: 'Missing file path in --file=<path>.' };
      }
      return { filePath: path.resolve(process.cwd(), inlinePath) };
    }
  }
  return { filePath: path.resolve(process.cwd(), '.env') };
}

function unwrapQuotes(rawValue) {
  const trimmed = rawValue.trim();
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

function isUnresolvedPlaceholder(value) {
  const normalized = value.trim();
  if (!normalized) {
    return true;
  }
  return OBVIOUS_PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(normalized));
}

function isDisallowedPassword(value) {
  if (isUnresolvedPlaceholder(value)) {
    return true;
  }
  const normalized = value.trim();
  return WEAK_GENERIC_PASSWORD_PATTERNS.some((pattern) => pattern.test(normalized));
}

function parsePort(value) {
  const trimmed = value.trim();
  if (!PORT_PATTERN.test(trimmed)) {
    return null;
  }
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    return null;
  }
  return parsed;
}

function parseEnvContent(content) {
  const entries = new Map();
  const duplicates = [];
  const syntaxErrors = [];

  const lines = content.split(/\r?\n/);
  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineNumber = idx + 1;
    const rawLine = lines[idx] ?? '';
    const trimmed = rawLine.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const eqIndex = rawLine.indexOf('=');
    if (eqIndex === -1) {
      syntaxErrors.push(`Line ${lineNumber}: expected KEY=VALUE assignment.`);
      continue;
    }

    const key = rawLine.slice(0, eqIndex).trim();
    if (!KEY_PATTERN.test(key)) {
      syntaxErrors.push(
        `Line ${lineNumber}: invalid variable name (must match ^[A-Z][A-Z0-9_]*$).`,
      );
      continue;
    }

    if (entries.has(key)) {
      duplicates.push({ key, firstLine: entries.get(key).lineNumber, duplicateLine: lineNumber });
    }

    const value = unwrapQuotes(rawLine.slice(eqIndex + 1));
    entries.set(key, { value, lineNumber });
  }

  return { entries, duplicates, syntaxErrors };
}

function main() {
  const resolved = resolveEnvFilePath(process.argv.slice(2));
  if (resolved.error) {
    console.error(`[FAIL] ${resolved.error}`);
    process.exitCode = 1;
    return;
  }

  const targetPath = resolved.filePath;
  const displayName = path.basename(targetPath);

  if (!fs.existsSync(targetPath)) {
    console.error(
      `[FAIL] Environment file "${displayName}" was not found. Copy .env.example to .env first (without overwriting an existing .env).`,
    );
    process.exitCode = 1;
    return;
  }

  const stats = fs.statSync(targetPath);
  if (!stats.isFile()) {
    console.error(`[FAIL] "${displayName}" is not a regular file.`);
    process.exitCode = 1;
    return;
  }

  const content = fs.readFileSync(targetPath, 'utf8');
  const { entries, duplicates, syntaxErrors } = parseEnvContent(content);
  const errors = [];

  for (const syntaxError of syntaxErrors) {
    errors.push(syntaxError);
  }

  for (const dup of duplicates) {
    errors.push(
      `Duplicate declaration for ${dup.key} (lines ${dup.firstLine} and ${dup.duplicateLine}).`,
    );
  }

  for (const key of REQUIRED_INFRA_KEYS) {
    if (!entries.has(key)) {
      errors.push(`Missing required variable: ${key}.`);
      continue;
    }
    const { value } = entries.get(key);
    if (!value.trim()) {
      errors.push(`Required variable ${key} is empty.`);
    }
  }

  for (const identKey of ['POSTGRES_DB', 'POSTGRES_USER']) {
    if (entries.has(identKey)) {
      const { value } = entries.get(identKey);
      if (value.trim()) {
        if (/\s/.test(value)) {
          errors.push(`${identKey} must not contain whitespace.`);
        } else if (isUnresolvedPlaceholder(value)) {
          errors.push(`${identKey} contains an unresolved placeholder.`);
        }
      }
    }
  }

  if (entries.has('POSTGRES_PASSWORD')) {
    const { value } = entries.get('POSTGRES_PASSWORD');
    if (value.trim() && isDisallowedPassword(value)) {
      errors.push('POSTGRES_PASSWORD contains an unresolved placeholder or disallowed default.');
    }
  }

  const pgPort = entries.has('POSTGRES_PORT')
    ? parsePort(entries.get('POSTGRES_PORT').value)
    : null;
  if (
    entries.has('POSTGRES_PORT') &&
    entries.get('POSTGRES_PORT').value.trim() &&
    pgPort === null
  ) {
    errors.push('POSTGRES_PORT must be an integer between 1 and 65535.');
  }

  const redisPort = entries.has('REDIS_PORT') ? parsePort(entries.get('REDIS_PORT').value) : null;
  if (entries.has('REDIS_PORT') && entries.get('REDIS_PORT').value.trim() && redisPort === null) {
    errors.push('REDIS_PORT must be an integer between 1 and 65535.');
  }

  if (pgPort !== null && redisPort !== null && pgPort === redisPort) {
    errors.push('POSTGRES_PORT and REDIS_PORT must not use the same port number.');
  }

  if (errors.length > 0) {
    console.error(`[FAIL] Environment validation failed for ${displayName}:`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `[OK] Local infrastructure environment validation passed for ${displayName} (checked ${REQUIRED_INFRA_KEYS.length} required variables; no secrets printed).`,
  );
}

main();
