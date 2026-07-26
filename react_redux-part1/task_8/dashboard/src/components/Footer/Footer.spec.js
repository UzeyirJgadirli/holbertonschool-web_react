import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Footer from './Footer';
import authReducer from '../../features/auth/authSlice';

const renderWithStore = (isLoggedIn) => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: { user: { email: '', password: '' }, isLoggedIn },
    },
  });

  return render(
    <Provider store={store}>
      <Footer />
    </Provider>
  );
};

describe('Footer component', () => {
  test('displays the "Copyright {current year} - Holberton School" text', () => {
    renderWithStore(false);

    const footerParagraph = screen.getByText(/copyright/i);
    expect(footerParagraph).toHaveTextContent(
      new RegExp(`copyright ${new Date().getFullYear()} - holberton school`, 'i')
    );
  });

  test('displays the "Contact us" link when isLoggedIn is true', () => {
    renderWithStore(true);

    expect(screen.getByText(/contact us/i)).toBeInTheDocument();
  });

  test('does not display the "Contact us" link when isLoggedIn is false', () => {
    renderWithStore(false);

    expect(screen.queryByText(/contact us/i)).not.toBeInTheDocument();
  });
});
