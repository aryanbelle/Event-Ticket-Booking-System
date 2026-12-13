import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { deleteEvent, getBookingStats, getEvents } from '@/lib/api';
import { adminAuth, memberAuth, sampleConference, sampleEvent } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { ManageEventsPage } from './manage-events-page';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    deleteEvent: vi.fn(),
    getBookingStats: vi.fn(),
    getEvents: vi.fn(),
  };
});

const deleteEventMock = vi.mocked(deleteEvent);
const getBookingStatsMock = vi.mocked(getBookingStats);
const getEventsMock = vi.mocked(getEvents);

const renderManageEventsPage = (auth = adminAuth) =>
  renderWithProviders(
    <>
      <Route path="/manage" element={<ManageEventsPage />} />
      <Route path="/events" element={<div>Events destination</div>} />
    </>,
    { route: '/manage', auth },
  );

describe('ManageEventsPage', () => {
  beforeEach(() => {
    deleteEventMock.mockReset();
    getBookingStatsMock.mockReset();
    getEventsMock.mockReset();
  });

  it('redirects non-admins to the events page', async () => {
    getEventsMock.mockResolvedValue([sampleEvent]);
    renderManageEventsPage(memberAuth);

    expect(await screen.findByText('Events destination')).toBeInTheDocument();
    expect(screen.queryByText('Manage events.')).not.toBeInTheDocument();
  });

  it('renders event inventory and booking stats for admins', async () => {
    getEventsMock.mockResolvedValue([sampleEvent, sampleConference]);
    getBookingStatsMock.mockResolvedValue({ confirmedBookings: 3, ticketsSold: 42 });
    renderManageEventsPage();

    expect((await screen.findAllByText('Midnight Frequencies')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Future Stack Summit').length).toBeGreaterThan(0);
    expect(await screen.findByText('42')).toBeInTheDocument();
    expect(screen.getByText('Tickets sold')).toBeInTheDocument();
  });

  it('filters the inventory by search term', async () => {
    const user = userEvent.setup();
    getEventsMock.mockResolvedValue([sampleEvent, sampleConference]);
    getBookingStatsMock.mockResolvedValue({ confirmedBookings: 0, ticketsSold: 0 });
    renderManageEventsPage();

    await screen.findAllByText('Midnight Frequencies');
    await user.type(screen.getByPlaceholderText(/search by name, venue, or code/i), 'Future');

    expect(screen.getAllByText('Future Stack Summit').length).toBeGreaterThan(0);
    expect(screen.queryByText('Midnight Frequencies')).not.toBeInTheDocument();
  });

  it('deletes an event after confirmation', async () => {
    const user = userEvent.setup();
    getEventsMock.mockResolvedValue([sampleEvent]);
    getBookingStatsMock.mockResolvedValue({ confirmedBookings: 0, ticketsSold: 0 });
    deleteEventMock.mockResolvedValue(undefined);
    renderManageEventsPage();

    const [actions] = await screen.findAllByRole('button', {
      name: 'Actions for Midnight Frequencies',
    });
    await user.click(actions);
    await user.click(await screen.findByRole('menuitem', { name: /delete event/i }));

    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText(/delete this event/i)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /delete event/i }));

    await waitFor(() => expect(deleteEventMock).toHaveBeenCalledWith('event-1'));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });
});
