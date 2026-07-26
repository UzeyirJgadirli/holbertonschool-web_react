import { render, screen } from '@testing-library/react';
import App from './App.jsx';

test('renders the "School Dashboard" heading', () => {
  render(<App />);

  const headingElement = screen.getByRole('heading', { name: /school dashboard/i });

  expect(headingElement).toBeInTheDocument();
});

test('renders the expected text in the app-body and app-footer paragraphs', () => {
  render(<App />);

  const currentYear = new Date().getFullYear();
  const footerRegex = new RegExp(`copyright ${currentYear} - holberton school`, 'i');

  const bodyParagraphElement = screen.getByText(/login to access the full dashboard/i);
  const footerParagraphElement = screen.getByText(footerRegex);

  expect(bodyParagraphElement).toBeInTheDocument();
  expect(footerParagraphElement).toBeInTheDocument();
});

test('renders an image', () => {
  render(<App />);

  const imgElement = screen.getByAltText(/holberton logo/i);

  expect(imgElement).toBeInTheDocument();
});
