import { parseApiRuntimeConfig } from '@commercex/config';
import { buildApiApp } from './app.js';

async function startServer(): Promise<void> {
  let config;
  try {
    config = parseApiRuntimeConfig(process.env);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid environment configuration.';
    process.stderr.write(`[ERROR] ${message}\n`);
    process.exitCode = 1;
    return;
  }

  const app = buildApiApp({ config });

  let isShuttingDown = false;
  const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    app.log.info({ signal }, 'Shutting down CommerceX API server');
    try {
      await app.close();
      process.exitCode = 0;
    } catch (error) {
      app.log.error(
        { errName: error instanceof Error ? error.name : 'UnknownError' },
        'Error during graceful shutdown',
      );
      process.exitCode = 1;
    }
  };

  process.once('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
  });

  try {
    await app.listen({ host: config.apiHost, port: config.apiPort });
    app.log.info(
      { host: config.apiHost, port: config.apiPort, env: config.nodeEnv },
      'CommerceX API server listening',
    );
  } catch (error) {
    app.log.error(
      { errName: error instanceof Error ? error.name : 'UnknownError' },
      'Failed to start CommerceX API server',
    );
    await app.close().catch(() => undefined);
    process.exitCode = 1;
  }
}

void startServer();
