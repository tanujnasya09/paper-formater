import { z } from 'zod';
import { insertUserSchema, users, generatePdfRequestSchema, generatePdfResponseSchema, ocrResponseSchema, papers } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  paymentRequired: z.object({
    message: z.string(),
  })
};

export const api = {
  auth: {
    me: {
      method: "GET" as const,
      path: "/api/auth/user" as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    register: {
      method: "POST" as const,
      path: "/api/auth/register" as const,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: "POST" as const,
      path: "/api/auth/login" as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/auth/logout" as const,
      responses: {
        200: z.object({}),
      },
    },
  },
  ocr: {
    process: {
      method: 'POST' as const,
      path: '/api/ocr/process' as const,
      // Input is multipart/form-data, so we don't strictly validate body schema here in the same way,
      // but we expect an image file.
      responses: {
        200: ocrResponseSchema,
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      }
    }
  },
  papers: {
    generate: {
      method: 'POST' as const,
      path: '/api/papers/generate' as const,
      input: generatePdfRequestSchema,
      responses: {
        200: generatePdfResponseSchema, // or 201
        400: errorSchemas.validation,
        402: errorSchemas.paymentRequired, // Insufficient credits
        500: errorSchemas.internal,
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/papers' as const,
      responses: {
        200: z.array(z.custom<typeof papers.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/papers/:id' as const,
      responses: {
        200: z.custom<typeof papers.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/papers/:id' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
      }
    }
  },
  payments: {
    createOrder: {
      method: 'POST' as const,
      path: '/api/payments/create-order' as const,
      input: z.object({
        planId: z.string(), // e.g., 'pack_10'
      }),
      responses: {
        200: z.object({
          orderId: z.string(),
          amount: z.number(),
          currency: z.string(),
          keyId: z.string(), // Public key
        }),
        500: errorSchemas.internal,
      }
    },
    verify: {
      method: 'POST' as const,
      path: '/api/payments/verify' as const,
      input: z.object({
        orderId: z.string(),
        paymentId: z.string(),
        signature: z.string(),
      }),
      responses: {
        200: z.object({ success: z.boolean(), newCredits: z.number() }),
        400: errorSchemas.validation,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
