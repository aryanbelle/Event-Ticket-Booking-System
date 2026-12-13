import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '@/App';
import { getEvents } from '@/lib/api';
import { AUTH_STORAGE_KEY } from '@/lib/auth-storage';
import { memberAuth, sampleEvent } from '@/test/fixtures';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, getEvents: vi.fn() };
});

const getEventsMock = vi.mocked(getEvents);

describe('App', () => {
  beforeEach(() => {
    getEventsMock.mockReset();
    window.history.replaceState({}, '', '/');
  });

  it('redirects protected routes to login when signed out', async () => {
    window.history.pushState({}, '', '/bookings');
    render(<App />);

    expect(await screen.findByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.queryByText('My tickets.')).not.toBeInTheDocument();
  });

  it('renders the authenticated shell and events', async () => {
    getEventsMock.mockResolvedValue([sampleEvent]);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(memberAuth));
    window.history.pushState({}, '', '/events');
    render(<App />);

    expect(await screen.findByText('Midnight Frequencies')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Discover' })).toHaveAttribute('href', '/events');
    expect(screen.getByText('Member account')).toBeInTheDocument();
  });

  it('renders the public landing page for guests', async () => {
    render(<App />);

    expect((await screen.findAllByRole('link', { name: /sign in/i })).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /get started/i }).length).toBeGreaterThan(0);
  });
});
