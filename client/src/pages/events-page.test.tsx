import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { getEvents, searchEvents } from '@/lib/api';
import { adminAuth, memberAuth, sampleConference, sampleEvent } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { EventsPage } from './events-page';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, getEvents: vi.fn(), searchEvents: vi.fn() };
});

const getEventsMock = vi.mocked(getEvents);
const searchEventsMock = vi.mocked(searchEvents);

const renderEventsPage = (auth = memberAuth) =>
  renderWithProviders(<Route path="/events" element={<EventsPage />} />, {
    route: '/events',
    auth,
  });

describe('EventsPage', () => {
  beforeEach(() => {
    getEventsMock.mockReset();
    searchEventsMock.mockReset();
  });

  it('lists upcoming events and shows the admin shortcut for admins', async () => {
    getEventsMock.mockResolvedValue([sampleEvent, sampleConference]);
    renderEventsPage(adminAuth);

    expect(await screen.findByText('Midnight Frequencies')).toBeInTheDocument();
    expect(screen.getByText('Future Stack Summit')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /new event/i })).toHaveAttribute('href', '/manage');
    expect(screen.getAllByText(/2 events/i).length).toBeGreaterThan(0);
  });

  it('searches events by name after the debounce', async () => {
    const user = userEvent.setup();
    getEventsMock.mockResolvedValue([sampleEvent]);
    searchEventsMock.mockResolvedValue([sampleConference]);
    renderEventsPage();

    expect(await screen.findByText('Midnight Frequencies')).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: 'Search events by name' }), 'Future');

    await waitFor(() => expect(searchEventsMock).toHaveBeenCalledWith({ name: 'Future' }));
    expect(await screen.findByText('Future Stack Summit')).toBeInTheDocument();
    expect(screen.queryByText('Midnight Frequencies')).not.toBeInTheDocument();
  });

  it('shows an empty state when no events are scheduled', async () => {
    getEventsMock.mockResolvedValue([]);
    renderEventsPage();

    expect(await screen.findByText('The stage is quiet… for now')).toBeInTheDocument();
    expect(screen.queryByText('Midnight Frequencies')).not.toBeInTheDocument();
  });
});
