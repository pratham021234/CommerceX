import { randomUUID } from 'node:crypto';
import type { ApiRuntimeConfig } from '@commercex/config';
import {
  API_PREFIX_V1,
  type ApiErrorEnvelope,
  type HealthResponse,
  type ReadinessResponse,
} from '@commercex/contracts';
import Fastify, { type FastifyInstance } from 'fastify';

export interface BuildApiAppOptions {
  readonly config: ApiRuntimeConfig;
}

const CORRELATION_ID_HEADER = 'x-correlation-id';
const REQUEST_ID_HEADER = 'x-request-id';

function resolveHttpStatusCode(error: unknown): number {
  if (typeof error === 'object' && error !== null && 'statusCode' in error) {
    const candidate = error.statusCode;
    if (typeof candidate === 'number' && candidate >= 400 && candidate <= 599) {
      return candidate;
    }
  }
  return 500;
}

/**
 * Composes and returns the CommerceX Fastify application without binding a network port.
 * Suitable for both runtime startup and isolated in-process tests (`fastify.inject()`).
 */
export function buildApiApp(options: BuildApiAppOptions): FastifyInstance {
  const { config } = options;

  const app = Fastify({
    requestIdHeader: REQUEST_ID_HEADER,
    genReqId: () => `req_${randomUUID()}`,
    logger:
      config.nodeEnv === 'test'
        ? false
        : {
            level: config.logLevel,
            redact: {
              paths: [
                'req.headers.authorization',
                'req.headers.cookie',
                'res.headers["set-cookie"]',
                '*.password',
                '*.secret',
                '*.token',
              ],
              censor: '[REDACTED]',
            },
          },
  });

  app.addHook('onRequest', (request, reply, done) => {
    const incomingCorrelation = request.headers[CORRELATION_ID_HEADER];
    const correlationId =
      typeof incomingCorrelation === 'string' && incomingCorrelation.trim().length > 0
        ? incomingCorrelation.trim()
        : request.id;

    reply.header(REQUEST_ID_HEADER, request.id);
    reply.header(CORRELATION_ID_HEADER, correlationId);
    done();
  });

  app.get('/health', (request, reply) => {
    const payload: HealthResponse = {
      status: 'ok',
      service: 'commercex-api',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Number(process.uptime().toFixed(3)),
      requestId: request.id,
    };
    return reply.status(200).send(payload);
  });

  app.get('/health/ready', (request, reply) => {
    const payload: ReadinessResponse = {
      status: 'ready',
      service: 'commercex-api',
      timestamp: new Date().toISOString(),
      requestId: request.id,
      checks: {
        process: 'ok',
        database: 'not_configured',
        redis: 'not_configured',
      },
      notes: `API process is ready; ${API_PREFIX_V1} commerce routes and PostgreSQL/Redis clients are not configured in Step 1.1.`,
    };
    return reply.status(200).send(payload);
  });

  // Reserved prefix for future Step 1.2+ commerce endpoints: API_PREFIX_V1 (/api/v1).
  app.setNotFoundHandler((request, reply) => {
    const payload: ApiErrorEnvelope = {
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: `Route ${request.method} ${request.url} was not found.`,
        requestId: request.id,
      },
    };
    return reply.status(404).send(payload);
  });

  app.setErrorHandler((error, request, reply) => {
    request.log.error(
      {
        errName: error instanceof Error ? error.name : 'UnknownError',
        requestId: request.id,
      },
      'Unhandled API request error',
    );

    const statusCode = resolveHttpStatusCode(error);
    const payload: ApiErrorEnvelope = {
      error: {
        code: statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR',
        message:
          statusCode >= 500
            ? 'An unexpected internal error occurred.'
            : 'The request could not be processed.',
        requestId: request.id,
      },
    };
    return reply.status(statusCode).send(payload);
  });

  return app;
}
