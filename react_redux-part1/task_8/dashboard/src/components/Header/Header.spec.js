import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Header from './Header';
import authReducer, { login } from '../../features/auth/authSlice';

const makeStore = (authState) =>
  configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth: authState },
  });

const renderWithStore = (authState) => {
  const store = makeStore(authState);
  const utils = render(
    <Provider store={store}>
      <Header />
    </Provider>
  );
  return { store, ...utils };
};

describe('Header component', () => {
  test('renders the "School Dashboard" heading and the logo', () => {
    renderWithStore({ user: { email: '', password: '' }, isLoggedIn: false });

    expect(
      screen.getByRole('heading', { name: /school dashboard/i })
    ).toBeInTheDocument();
    expect(screen.getByAltText('holberton logo')).toBeInTheDocument();
  });

  test('does not display the logout link when isLoggedIn is false', () => {
    renderWithStore({ user: { email: '', password: '' }, isLoggedIn: false });

    expect(screen.queryByText(/logout/i)).not.toBeInTheDocument();
  });

  test('displays the logout link when isLoggedIn is true', () => {
    renderWithStore({
      user: { email: 'test@test.com', password: 'password123' },
      isLoggedIn: true,
    });

    expect(screen.getByText(/logout/i)).toBeInTheDocument();
  });

  test('displays a welcome message with the entered email after the login action is dispatched', () => {
    const store = makeStore({ user: { email: '', password: '' }, isLoggedIn: false });

    store.dispatch(login({ email: 'test@test.com', password: 'password123' }));

    render(
      <Provider store={store}>
        <Header />
      </Provider>
    );

    expect(screen.getByText(/welcome/i)).toBeInTheDocument();
    expect(screen.getByText('test@test.com')).toBeInTheDocument();
  });

  test('dispatching logout sets isLoggedIn to false', () => {
    const { store } = renderWithStore({
      user: { email: 'test@test.com', password: 'password123' },
      isLoggedIn: true,
    });

    const logoutLink = screen.getByText(/logout/i);
    fireEvent.click(logoutLink);

    expect(store.getState().auth.isLoggedIn).toBe(false);
  });
});
