import { z } from 'zod';

/**
 * Composition-boundary configuration schemas for CommerceX applications.
 * Never read `process.env` inside `@commercex/domain`.
 */
export interface ConfigBoundaryMarker {
  readonly scope: 'storefront' | 'operations' | 'api';
}

export const WORKSPACE_CONFIG_READY = true as const;

const PORT_SCHEMA = z
  .string()
  .trim()
  .regex(/^\d+$/, 'must be an integer port between 1 and 65535')
  .transform((raw) => Number.parseInt(raw, 10))
  .refine((port) => port >= 1 && port <= 65535, 'must be between 1 and 65535');

const apiEnvInputSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  API_HOST: z.string().trim().min(1, 'must not be empty').default('127.0.0.1'),
  API_PORT: PORT_SCHEMA.default(4000),
  STOREFRONT_ORIGIN: z.string().url('must be a valid URL').default('http://localhost:3000'),
  OPS_CONSOLE_ORIGIN: z.string().url('must be a valid URL').default('http://localhost:3001'),
});

export interface ApiRuntimeConfig {
  readonly nodeEnv: 'development' | 'test' | 'production';
  readonly logLevel: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';
  readonly apiHost: string;
  readonly apiPort: number;
  readonly storefrontOrigin: string;
  readonly opsConsoleOrigin: string;
}

/**
 * Validates runtime environment variables for `@commercex/api`.
 * Never includes secret or raw values in thrown error messages.
 */
export function parseApiRuntimeConfig(
  rawEnv: Readonly<Record<string, string | undefined>>,
): ApiRuntimeConfig {
  const normalizedInput: Record<string, string | undefined> = {
    NODE_ENV: rawEnv.NODE_ENV,
    LOG_LEVEL: rawEnv.LOG_LEVEL,
    API_HOST: rawEnv.API_HOST,
    API_PORT: rawEnv.API_PORT,
    STOREFRONT_ORIGIN: rawEnv.STOREFRONT_ORIGIN,
    OPS_CONSOLE_ORIGIN: rawEnv.OPS_CONSOLE_ORIGIN,
  };

  // Strip empty strings so strict invalid values fail while unset keys can use defaults,
  // except explicitly empty API_PORT/API_HOST which should fail validation when provided empty.
  if (normalizedInput.NODE_ENV === undefined) delete normalizedInput.NODE_ENV;
  if (normalizedInput.LOG_LEVEL === undefined) delete normalizedInput.LOG_LEVEL;
  if (normalizedInput.API_HOST === undefined) delete normalizedInput.API_HOST;
  if (normalizedInput.API_PORT === undefined) delete normalizedInput.API_PORT;
  if (normalizedInput.STOREFRONT_ORIGIN === undefined) delete normalizedInput.STOREFRONT_ORIGIN;
  if (normalizedInput.OPS_CONSOLE_ORIGIN === undefined) delete normalizedInput.OPS_CONSOLE_ORIGIN;

  const parsed = apiEnvInputSchema.safeParse(normalizedInput);
  if (!parsed.success) {
    const issueSummary = parsed.error.issues
      .map((issue) => {
        const key = issue.path.join('.') || 'ENVIRONMENT';
        return `${key}: ${issue.message}`;
      })
      .join('; ');
    throw new Error(`Invalid API runtime environment configuration (${issueSummary}).`);
  }

  return {
    nodeEnv: parsed.data.NODE_ENV,
    logLevel: parsed.data.LOG_LEVEL,
    apiHost: parsed.data.API_HOST,
    apiPort: parsed.data.API_PORT,
    storefrontOrigin: parsed.data.STOREFRONT_ORIGIN,
    opsConsoleOrigin: parsed.data.OPS_CONSOLE_ORIGIN,
  };
}
