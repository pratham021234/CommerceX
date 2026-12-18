import type { BrandedId } from '@commercex/shared';
import { z } from 'zod';

/**
 * Shared /api/v1 contract version identifier and baseline schemas.
 */
export const API_PREFIX_V1 = '/api/v1' as const;

export type ApiContractVersion = 'v1';

export type ContractCorrelationId = BrandedId<'CorrelationId'>;

export const WORKSPACE_CONTRACTS_READY = true as const;

export const apiErrorDetailSchema = z.object({
  field: z.string().optional(),
  issue: z.string(),
});

export const apiErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    requestId: z.string().min(1),
    details: z.array(apiErrorDetailSchema).optional(),
  }),
});

export type ApiErrorEnvelope = z.infer<typeof apiErrorEnvelopeSchema>;

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('commercex-api'),
  timestamp: z.string().datetime(),
  uptimeSeconds: z.number().nonnegative(),
  requestId: z.string().min(1),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const dependencyCheckStatusSchema = z.enum(['not_configured', 'healthy', 'unhealthy']);

export const readinessResponseSchema = z.object({
  status: z.enum(['ready', 'not_ready']),
  service: z.literal('commercex-api'),
  timestamp: z.string().datetime(),
  requestId: z.string().min(1),
  checks: z.object({
    process: z.literal('ok'),
    database: dependencyCheckStatusSchema,
    redis: dependencyCheckStatusSchema,
  }),
  notes: z.string().min(1),
});

export type ReadinessResponse = z.infer<typeof readinessResponseSchema>;
