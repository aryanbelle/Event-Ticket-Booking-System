import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Route } from 'react-router-dom';
import { memberAuth } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { RequireAuth } from './require-auth';

const protectedRoutes = (
  <>
    <Route element={<RequireAuth />}>
      <Route path="/bookings" element={<div>Protected bookings</div>} />
    </Route>
    <Route path="/login" element={<div>Login screen</div>} />
  </>
);

describe('RequireAuth', () => {
  it('redirects signed-out visitors to the login page', async () => {
    renderWithProviders(protectedRoutes, { route: '/bookings' });

    expect(await screen.findByText('Login screen')).toBeInTheDocument();
    expect(screen.queryByText('Protected bookings')).not.toBeInTheDocument();
  });

  it('renders protected content for signed-in users', async () => {
    renderWithProviders(protectedRoutes, { route: '/bookings', auth: memberAuth });

    expect(await screen.findByText('Protected bookings')).toBeInTheDocument();
    expect(screen.queryByText('Login screen')).not.toBeInTheDocument();
  });
});
