import { getStoredToken } from './auth-storage';
import type {
  ApiErrorDetail,
  AuthResult,
  BookingItem,
  BookingStats,
  EventItem,
  EventPayload,
  SearchFilters,
} from './types';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '/api';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ApiErrorDetail[];

  constructor(status: number, code: string, message: string, details?: ApiErrorDetail[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null): void => {
  unauthorizedHandler = handler;
};

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

interface ErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: ApiErrorDetail[];
  };
}

const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const { auth = true, headers, ...init } = options;
  const token = auth ? getStoredToken() : null;
  const requestHeaders = new Headers(headers);

  if (init.body && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers: requestHeaders });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Unable to reach the server. Check your connection and try again.',
    );
  }

  if (response.status === 401 && auth && token) {
    unauthorizedHandler?.();
  }

  if (!response.ok) {
    let payload: ErrorPayload = {};

    try {
      payload = (await response.json()) as ErrorPayload;
    } catch {
      payload = {};
    }

    throw new ApiError(
      response.status,
      payload.error?.code ?? `HTTP_${response.status}`,
      payload.error?.message ?? 'Something went wrong. Please try again.',
      payload.error?.details,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

export const registerUser = (input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> =>
  request<AuthResult>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
    auth: false,
  });

export const loginUser = (input: { email: string; password: string }): Promise<AuthResult> =>
  request<AuthResult>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
    auth: false,
  });

export const getEvents = async (): Promise<EventItem[]> => {
  const result = await request<{ events: EventItem[] }>('/events');
  return result.events;
};

export const getEvent = async (eventId: string): Promise<EventItem> => {
  const result = await request<{ event: EventItem }>(`/events/${eventId}`);
  return result.event;
};

export const searchEvents = async (filters: SearchFilters): Promise<EventItem[]> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params.set(key, String(value));
    }
  });

  const result = await request<{ events: EventItem[] }>(`/events/search?${params.toString()}`);
  return result.events;
};

export const bookTickets = async (eventId: string, tickets: number): Promise<BookingItem> => {
  const result = await request<{ booking: BookingItem }>(`/events/${eventId}/book`, {
    method: 'POST',
    body: JSON.stringify({ tickets }),
  });
  return result.booking;
};

export const getMyBookings = async (): Promise<BookingItem[]> => {
  const result = await request<{ bookings: BookingItem[] }>('/bookings/me');
  return result.bookings;
};

export const getBookingStats = async (): Promise<BookingStats> => {
  const result = await request<{ stats: BookingStats }>('/bookings/stats');
  return result.stats;
};

export const cancelBooking = async (bookingId: string): Promise<BookingItem> => {
  const result = await request<{ booking: BookingItem }>(`/bookings/${bookingId}/cancel`, {
    method: 'POST',
  });
  return result.booking;
};

export const createEvent = async (payload: EventPayload): Promise<EventItem> => {
  const result = await request<{ event: EventItem }>('/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return result.event;
};

export const updateEvent = async (
  eventId: string,
  payload: Partial<EventPayload>,
): Promise<EventItem> => {
  const result = await request<{ event: EventItem }>(`/events/${eventId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return result.event;
};

export const deleteEvent = (eventId: string): Promise<void> =>
  request<void>(`/events/${eventId}`, { method: 'DELETE' });

export const addSeats = async (eventId: string, seats: number): Promise<EventItem> => {
  const result = await request<{ event: EventItem }>(`/events/${eventId}/add-seats`, {
    method: 'POST',
    body: JSON.stringify({ seats }),
  });
  return result.event;
};

export const getErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string => {
  if (error instanceof ApiError) {
    return error.details?.[0]?.message ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};
