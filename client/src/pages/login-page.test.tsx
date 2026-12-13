import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { ApiError, loginUser } from '@/lib/api';
import { AUTH_STORAGE_KEY } from '@/lib/auth-storage';
import { memberAuth } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { LoginPage } from './login-page';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, loginUser: vi.fn() };
});

const loginUserMock = vi.mocked(loginUser);

const renderLoginPage = () =>
  renderWithProviders(
    <>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/events" element={<div>Events destination</div>} />
    </>,
    { route: '/login' },
  );

describe('LoginPage', () => {
  beforeEach(() => {
    loginUserMock.mockReset();
  });

  it('validates the form before calling the API', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(loginUserMock).not.toHaveBeenCalled();
  });

  it('signs in, stores the session, and redirects', async () => {
    const user = userEvent.setup();
    loginUserMock.mockResolvedValue(memberAuth);
    renderLoginPage();

    await user.type(screen.getByLabelText('Email address'), 'aryan@example.com');
    await user.type(screen.getByLabelText('Password'), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Events destination')).toBeInTheDocument();
    expect(loginUserMock).toHaveBeenCalledWith(
      {
        email: 'aryan@example.com',
        password: 'Password123!',
      },
      expect.anything(),
    );
    expect(JSON.parse(window.localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null')).toEqual(memberAuth);
  });

  it('shows the API error when credentials are rejected', async () => {
    const user = userEvent.setup();
    loginUserMock.mockRejectedValue(
      new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect'),
    );
    renderLoginPage();

    await user.type(screen.getByLabelText('Email address'), 'aryan@example.com');
    await user.type(screen.getByLabelText('Password'), 'WrongPassword1!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Email or password is incorrect')).toBeInTheDocument();
    expect(screen.queryByText('Events destination')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
  });
});
