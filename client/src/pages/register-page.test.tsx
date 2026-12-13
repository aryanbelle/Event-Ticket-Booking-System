import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { ApiError, registerUser } from '@/lib/api';
import { AUTH_STORAGE_KEY } from '@/lib/auth-storage';
import { memberAuth } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { RegisterPage } from './register-page';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, registerUser: vi.fn() };
});

const registerUserMock = vi.mocked(registerUser);

const renderRegisterPage = () =>
  renderWithProviders(
    <>
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/events" element={<div>Events destination</div>} />
    </>,
    { route: '/register' },
  );

const fillForm = async (
  user: ReturnType<typeof userEvent.setup>,
  confirmPassword = 'Password123!',
) => {
  await user.type(screen.getByLabelText('Full name'), 'Aryan Belle');
  await user.type(screen.getByLabelText('Email address'), 'aryan@example.com');
  await user.type(screen.getByLabelText('Password'), 'Password123!');
  await user.type(screen.getByLabelText('Confirm password'), confirmPassword);
  await user.click(screen.getByRole('button', { name: /create account/i }));
};

describe('RegisterPage', () => {
  beforeEach(() => {
    registerUserMock.mockReset();
  });

  it('rejects mismatched passwords without calling the API', async () => {
    const user = userEvent.setup();
    renderRegisterPage();

    await fillForm(user, 'DifferentPassword1!');

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(registerUserMock).not.toHaveBeenCalled();
  });

  it('registers, stores the session, and redirects', async () => {
    const user = userEvent.setup();
    registerUserMock.mockResolvedValue(memberAuth);
    renderRegisterPage();

    await fillForm(user);

    expect(await screen.findByText('Events destination')).toBeInTheDocument();
    expect(registerUserMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Aryan Belle',
        email: 'aryan@example.com',
        password: 'Password123!',
      }),
      expect.anything(),
    );
    expect(JSON.parse(window.localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null')).toEqual(memberAuth);
  });

  it('shows the API error for a duplicate email', async () => {
    const user = userEvent.setup();
    registerUserMock.mockRejectedValue(
      new ApiError(409, 'EMAIL_IN_USE', 'An account with this email already exists'),
    );
    renderRegisterPage();

    await fillForm(user);

    expect(
      await screen.findByText('An account with this email already exists'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Events destination')).not.toBeInTheDocument();
  });
});
