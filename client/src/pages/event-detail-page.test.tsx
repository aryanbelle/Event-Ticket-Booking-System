import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { bookTickets, getEvent, getEvents } from '@/lib/api';
import { memberAuth, sampleBooking, sampleEvent } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { EventDetailPage } from './event-detail-page';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    bookTickets: vi.fn(),
    getEvent: vi.fn(),
    getEvents: vi.fn(),
  };
});

const bookTicketsMock = vi.mocked(bookTickets);
const getEventMock = vi.mocked(getEvent);
const getEventsMock = vi.mocked(getEvents);

const renderEventDetail = () =>
  renderWithProviders(<Route path="/events/:id" element={<EventDetailPage />} />, {
    route: '/events/event-1',
    auth: memberAuth,
  });

describe('EventDetailPage', () => {
  beforeEach(() => {
    bookTicketsMock.mockReset();
    getEventMock.mockReset();
    getEventsMock.mockReset();
  });

  it('renders event details and availability', async () => {
    getEventMock.mockResolvedValue(sampleEvent);
    getEventsMock.mockResolvedValue([sampleEvent]);
    renderEventDetail();

    expect(
      await screen.findByRole('heading', { name: 'Midnight Frequencies' }),
    ).toBeInTheDocument();
    expect(screen.getByText('The Dome, Mumbai')).toBeInTheDocument();
    expect(screen.getByText('120 seats')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /claim seats/i })).toBeEnabled();
  });

  it('books the selected number of tickets from the dialog', async () => {
    const user = userEvent.setup();
    getEventMock.mockResolvedValue(sampleEvent);
    getEventsMock.mockResolvedValue([sampleEvent]);
    bookTicketsMock.mockResolvedValue({ ...sampleBooking, event: sampleEvent });
    renderEventDetail();

    await user.click(await screen.findByRole('button', { name: /claim seats/i }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('How many seats?')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Remove a ticket' })).toBeDisabled();

    await user.click(within(dialog).getByRole('button', { name: 'Add a ticket' }));
    expect(within(dialog).getByRole('button', { name: /confirm 2 tickets/i })).toBeEnabled();

    await user.click(within(dialog).getByRole('button', { name: /confirm 2 tickets/i }));

    await waitFor(() => expect(bookTicketsMock).toHaveBeenCalledWith('event-1', 2));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('disables booking when the event is sold out', async () => {
    getEventMock.mockResolvedValue({ ...sampleEvent, seatsAvailable: 0 });
    getEventsMock.mockResolvedValue([sampleEvent]);
    renderEventDetail();

    expect(await screen.findByRole('button', { name: /sold out/i })).toBeDisabled();
  });
});
