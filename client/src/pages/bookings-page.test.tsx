import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { cancelBooking, getMyBookings } from '@/lib/api';
import { memberAuth, sampleBooking, sampleCancelledBooking } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { BookingsPage } from './bookings-page';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, cancelBooking: vi.fn(), getMyBookings: vi.fn() };
});

const cancelBookingMock = vi.mocked(cancelBooking);
const getMyBookingsMock = vi.mocked(getMyBookings);

const renderBookingsPage = () =>
  renderWithProviders(<Route path="/bookings" element={<BookingsPage />} />, {
    route: '/bookings',
    auth: memberAuth,
  });

describe('BookingsPage', () => {
  beforeEach(() => {
    cancelBookingMock.mockReset();
    getMyBookingsMock.mockReset();
  });

  it('renders bookings, stats, and the cancel action', async () => {
    getMyBookingsMock.mockResolvedValue([sampleBooking]);
    renderBookingsPage();

    expect(await screen.findByText('Midnight Frequencies')).toBeInTheDocument();
    expect(screen.getByText('Confirmed bookings')).toBeInTheDocument();
    expect(screen.getByText('Total spent')).toBeInTheDocument();
    expect(screen.getAllByText(/₹3,000\.00/).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('confirms a cancellation through the alert dialog', async () => {
    const user = userEvent.setup();
    getMyBookingsMock
      .mockResolvedValueOnce([sampleBooking])
      .mockResolvedValue([{ ...sampleBooking, status: 'cancelled' }]);
    cancelBookingMock.mockResolvedValue({ ...sampleBooking, status: 'cancelled' });
    renderBookingsPage();

    await user.click(await screen.findByRole('button', { name: 'Cancel' }));

    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText(/cancel this booking/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/2 tickets/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /yes, cancel it/i }));

    await waitFor(() => expect(cancelBookingMock).toHaveBeenCalledWith(sampleBooking.id));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    await waitFor(() => expect(getMyBookingsMock).toHaveBeenCalledTimes(2));
  });

  it('shows the empty state when the wallet has no tickets', async () => {
    getMyBookingsMock.mockResolvedValue([]);
    renderBookingsPage();

    expect(await screen.findByText('No tickets in your pocket yet')).toBeInTheDocument();
  });

  it('lists cancelled bookings in their own tab', async () => {
    const user = userEvent.setup();
    getMyBookingsMock.mockResolvedValue([sampleCancelledBooking]);
    renderBookingsPage();

    await user.click(await screen.findByRole('tab', { name: /cancelled/i }));

    expect(await screen.findByText('Future Stack Summit')).toBeInTheDocument();
    expect(screen.getByText('cancelled')).toBeInTheDocument();
  });
});
