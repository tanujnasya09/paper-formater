import { z } from 'zod';
import { insertUserSchema, users, generatePdfRequestSchema, generatePdfResponseSchema, ocrResponseSchema, papers, payments } from './schema';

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
      responses: {
        200: ocrResponseSchema,
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      }
    },
    batchProcess: {
      method: 'POST' as const,
      path: '/api/ocr/batch' as const,
      responses: {
        200: z.object({ jobId: z.number(), message: z.string(), totalFiles: z.number() }),
        400: errorSchemas.validation,
        403: z.object({ message: z.string(), isLocked: z.boolean() }),
        500: errorSchemas.internal,
      }
    },
    getBatchStatus: {
      method: 'GET' as const,
      path: '/api/ocr/batch/:id' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      }
    },
    activeJob: {
      method: 'GET' as const,
      path: '/api/ocr/batch-active' as const,
      responses: {
        200: z.any(), // Returning job or null
        401: errorSchemas.unauthorized,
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
    list: {
      method: "GET" as const,
      path: "/api/payments" as const,
      responses: {
        200: z.array(z.custom<typeof payments.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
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
        razorpay_order_id: z.string(),
        razorpay_payment_id: z.string(),
        razorpay_signature: z.string(),
      }),
      responses: {
        200: z.object({ success: z.boolean(), newCredits: z.number() }),
        400: errorSchemas.validation,
      }
    }
  },
  folders: {
    list: {
      method: 'GET' as const,
      path: '/api/folders' as const,
      responses: {
        200: z.array(z.any()), // Folder type
        401: errorSchemas.unauthorized,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/folders' as const,
      input: z.object({
        name: z.string(),
        subject: z.string().optional(),
        class: z.string().optional(),
      }),
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/folders/:id' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/folders/:id' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
      }
    },
    movePapers: {
      method: 'POST' as const,
      path: '/api/folders/:id/move-papers' as const,
      input: z.object({
        paperIds: z.array(z.number()),
      }),
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
      }
    },
    download: {
      method: 'GET' as const,
      path: '/api/folders/:id/download' as const,
      responses: {
        200: z.any(), // File stream
        404: errorSchemas.notFound,
      }
    }
  },
  ai: {
    refine: {
      method: "POST" as const,
      path: "/api/ai/refine" as const,
      input: z.object({
        text: z.string(),
        difficulty: z.enum(["easy", "medium", "hard"]),
        tone: z.enum(["academic", "conversational", "concise"]),
      }),
      responses: {
        200: z.object({ refinedText: z.string(), remainingCredits: z.number() }),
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
