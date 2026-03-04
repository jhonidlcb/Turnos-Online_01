import { z } from 'zod';
import { insertAppointmentSchema, selectAppointmentSchema, selectDoctorSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  })
};

const doctorSchema = selectDoctorSchema;
const appointmentSchema = selectAppointmentSchema;

const appointmentWithDoctor = appointmentSchema.extend({
  doctor: doctorSchema.optional()
});

export const waitingRoomStateSchema = z.object({
  currentCall: appointmentWithDoctor.nullable(),
  pending: z.array(appointmentWithDoctor),
  attended: z.array(appointmentWithDoctor),
  myPending: z.array(appointmentWithDoctor).optional(),
});

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: z.object({
        username: z.string(),
        password: z.string()
      }),
      responses: {
        200: doctorSchema,
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/me' as const,
      responses: {
        200: doctorSchema,
        401: errorSchemas.unauthorized,
      }
    }
  },
  doctors: {
    list: {
      method: 'GET' as const,
      path: '/api/doctors' as const,
      responses: {
        200: z.array(doctorSchema),
      }
    }
  },
  appointments: {
    create: {
      method: 'POST' as const,
      path: '/api/appointments' as const,
      input: insertAppointmentSchema,
      responses: {
        201: appointmentSchema,
        400: errorSchemas.validation,
      }
    },
    callNext: {
      method: 'POST' as const,
      path: '/api/appointments/call-next' as const,
      responses: {
        200: appointmentSchema,
        404: errorSchemas.notFound,
      }
    }
  },
  state: {
    get: {
      method: 'GET' as const,
      path: '/api/state' as const,
      responses: {
        200: waitingRoomStateSchema,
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

export type WaitingRoomState = z.infer<typeof waitingRoomStateSchema>;
