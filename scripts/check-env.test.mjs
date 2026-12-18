import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const CHECK_ENV_SCRIPT = path.resolve(process.cwd(), 'scripts', 'check-env.mjs');
const tempDirs = [];

function createTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'commercex-env-test-'));
  tempDirs.push(dir);
  return dir;
}

function writeTempEnv(dir, filename, lines) {
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, `${lines.join('\n')}\n`, 'utf8');
  return filePath;
}

function runCheckEnv(filePath) {
  return spawnSync(process.execPath, [CHECK_ENV_SCRIPT, '--file', filePath], {
    encoding: 'utf8',
  });
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('scripts/check-env.mjs', () => {
  it('passes for a valid local infrastructure env fixture', () => {
    const dir = createTempDir();
    const envPath = writeTempEnv(dir, 'valid.env', [
      '# Local infra fixture',
      'POSTGRES_DB=commercex_dev',
      'POSTGRES_USER=commercex_user',
      'POSTGRES_PASSWORD=commercex_local_dev_password',
      'POSTGRES_PORT=5434',
      'REDIS_PORT=6380',
    ]);

    const result = runCheckEnv(envPath);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /\[OK\]/);
  });

  it('fails when the target env file is missing', () => {
    const dir = createTempDir();
    const missingPath = path.join(dir, 'missing.env');

    const result = runCheckEnv(missingPath);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /was not found/);
  });

  it('fails when a required infrastructure variable is missing', () => {
    const dir = createTempDir();
    const envPath = writeTempEnv(dir, 'missing-var.env', [
      'POSTGRES_DB=commercex_dev',
      'POSTGRES_USER=commercex_user',
      'POSTGRES_PASSWORD=commercex_local_dev_password',
      'POSTGRES_PORT=5434',
    ]);

    const result = runCheckEnv(envPath);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Missing required variable: REDIS_PORT/);
  });

  it('fails when a variable is declared more than once', () => {
    const dir = createTempDir();
    const envPath = writeTempEnv(dir, 'duplicate.env', [
      'POSTGRES_DB=commercex_dev',
      'POSTGRES_USER=commercex_user',
      'POSTGRES_PASSWORD=commercex_local_dev_password',
      'POSTGRES_PORT=5434',
      'POSTGRES_PORT=5436',
      'REDIS_PORT=6380',
    ]);

    const result = runCheckEnv(envPath);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Duplicate declaration for POSTGRES_PORT/);
  });

  it('fails when port values are non-numeric or out of range', () => {
    const dir = createTempDir();
    const envPath = writeTempEnv(dir, 'invalid-port.env', [
      'POSTGRES_DB=commercex_dev',
      'POSTGRES_USER=commercex_user',
      'POSTGRES_PASSWORD=commercex_local_dev_password',
      'POSTGRES_PORT=abc',
      'REDIS_PORT=70000',
    ]);

    const result = runCheckEnv(envPath);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /POSTGRES_PORT must be an integer between 1 and 65535/);
    assert.match(result.stderr, /REDIS_PORT must be an integer between 1 and 65535/);
  });

  it('fails when POSTGRES_PORT and REDIS_PORT collide', () => {
    const dir = createTempDir();
    const envPath = writeTempEnv(dir, 'colliding-ports.env', [
      'POSTGRES_DB=commercex_dev',
      'POSTGRES_USER=commercex_user',
      'POSTGRES_PASSWORD=commercex_local_dev_password',
      'POSTGRES_PORT=5434',
      'REDIS_PORT=5434',
    ]);

    const result = runCheckEnv(envPath);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /POSTGRES_PORT and REDIS_PORT must not use the same port number/);
  });

  it('fails when POSTGRES_PASSWORD uses an unresolved placeholder', () => {
    const dir = createTempDir();
    const envPath = writeTempEnv(dir, 'placeholder-password.env', [
      'POSTGRES_DB=commercex_dev',
      'POSTGRES_USER=commercex_user',
      'POSTGRES_PASSWORD=CHANGE_ME',
      'POSTGRES_PORT=5434',
      'REDIS_PORT=6380',
    ]);

    const result = runCheckEnv(envPath);
    assert.notEqual(result.status, 0);
    assert.match(
      result.stderr,
      /POSTGRES_PASSWORD contains an unresolved placeholder or disallowed default/,
    );
  });

  it('never leaks secret values into stdout or stderr on failure', () => {
    const dir = createTempDir();
    const sentinelSecret = 'TOP_SECRET_SENTINEL_VALUE_42918';
    const envPath = writeTempEnv(dir, 'secret-redaction.env', [
      'POSTGRES_DB=commercex_dev',
      'POSTGRES_USER=commercex_user',
      `POSTGRES_PASSWORD=${sentinelSecret}`,
      'POSTGRES_PORT=invalid',
      'REDIS_PORT=6380',
    ]);

    const result = runCheckEnv(envPath);
    assert.notEqual(result.status, 0);
    assert.equal(result.stdout.includes(sentinelSecret), false);
    assert.equal(result.stderr.includes(sentinelSecret), false);
    assert.match(result.stderr, /POSTGRES_PORT must be an integer between 1 and 65535/);
  });
});
