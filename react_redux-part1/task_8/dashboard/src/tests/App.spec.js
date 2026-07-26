import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import mockAxios from 'jest-mock-axios';
import App from '../App';
import authReducer from '../features/auth/authSlice';
import notificationsReducer from '../features/notifications/notificationsSlice';
import coursesReducer from '../features/courses/coursesSlice';

afterEach(() => {
  mockAxios.reset();
});

const mockNotificationsResponse = {
  data: {
    notifications: [
      { id: 1, type: 'default', value: 'New course available' },
      { id: 2, type: 'urgent', value: 'New resume available' },
      { id: 3, type: 'urgent', html: { __html: '' } }
    ]
  }
};

const mockCoursesResponse = {
  data: {
    courses: [
      { id: 1, name: 'ES6', credit: 60 },
      { id: 2, name: 'Webpack', credit: 20 },
      { id: 3, name: 'React', credit: 40 }
    ]
  }
};

const makeStore = (preloadedState) =>
  configureStore({
    reducer: {
      auth: authReducer,
      notifications: notificationsReducer,
      courses: coursesReducer,
    },
    preloadedState,
  });

const renderWithStore = (preloadedState) => {
  const store = makeStore(preloadedState);
  const utils = render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  return { store, ...utils };
};

const loggedOutState = {
  auth: { user: { email: '', password: '' }, isLoggedIn: false },
};

const loggedInState = {
  auth: { user: { email: 'test@test.com', password: 'password123' }, isLoggedIn: true },
};

test('renders the Login component when isLoggedIn is false', () => {
  renderWithStore(loggedOutState);

  expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /log in to continue/i })).toBeInTheDocument();
});

test('renders the CourseList component when isLoggedIn is true', () => {
  renderWithStore(loggedInState);

  expect(screen.getByRole('heading', { name: /course list/i })).toBeInTheDocument();
  expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
});

test('displays "News from the School" title and paragraph by default', () => {
  renderWithStore(loggedOutState);

  expect(screen.getByRole('heading', { name: /news from the school/i })).toBeInTheDocument();
  expect(screen.getByText(/holberton school news goes here/i)).toBeInTheDocument();
});

test('dispatches fetchNotifications on mount and displays the fetched notification items', async () => {
  renderWithStore(loggedOutState);

  expect(mockAxios.get).toHaveBeenCalledWith('http://localhost:5173/notifications.json');

  mockAxios.mockResponse(mockNotificationsResponse);

  expect(await screen.findByText('New course available')).toBeInTheDocument();
  expect(screen.getByText('New resume available')).toBeInTheDocument();
});

test('does not fetch courses when isLoggedIn is false', () => {
  renderWithStore(loggedOutState);

  const coursesCalls = mockAxios.get.mock.calls.filter(([url]) => url.includes('courses.json'));
  expect(coursesCalls).toHaveLength(0);
});

test('dispatches fetchCourses when isLoggedIn is true and displays the fetched courses', async () => {
  renderWithStore(loggedInState);

  expect(mockAxios.get).toHaveBeenCalledWith('http://localhost:5173/courses.json');

  mockAxios.mockResponse(mockNotificationsResponse);
  mockAxios.mockResponse(mockCoursesResponse);

  expect(await screen.findByText('ES6')).toBeInTheDocument();
  expect(screen.getByText('Webpack')).toBeInTheDocument();
  expect(screen.getByText('React')).toBeInTheDocument();
});

test('clicking a notification item removes it from the store', async () => {
  const { store, container } = renderWithStore(loggedOutState);

  mockAxios.mockResponse(mockNotificationsResponse);

  await screen.findByText('New course available');

  const notificationItems = container.querySelectorAll('[data-notification-type]');
  const initialCount = notificationItems.length;

  fireEvent.click(notificationItems[0]);

  expect(store.getState().notifications.notifications).toHaveLength(initialCount - 1);
});

test('clicking "Your notifications" opens the drawer and the close button hides it', async () => {
  renderWithStore(loggedOutState);

  mockAxios.mockResponse(mockNotificationsResponse);

  await screen.findByText(/here is the list of notifications/i);

  const closeButton = screen.getByRole('button', { name: /close/i });
  fireEvent.click(closeButton);

  expect(screen.queryByText(/here is the list of notifications/i)).not.toBeInTheDocument();

  const notificationTitle = screen.getByText(/your notifications/i);
  fireEvent.click(notificationTitle);

  expect(screen.getByText(/here is the list of notifications/i)).toBeInTheDocument();
});

test('submitting valid login credentials logs the user in and shows the course list', async () => {
  renderWithStore(loggedOutState);

  mockAxios.mockResponse(mockNotificationsResponse);

  await screen.findByLabelText(/email/i);

  const emailInput = screen.getByLabelText(/email/i);
  const passwordInput = screen.getByLabelText(/password/i);
  const submitButton = screen.getByRole('button', { name: /ok/i });

  fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
  fireEvent.change(passwordInput, { target: { value: 'password123' } });
  fireEvent.click(submitButton);

  mockAxios.mockResponse(mockCoursesResponse);

  expect(await screen.findByRole('heading', { name: /course list/i })).toBeInTheDocument();
  expect(screen.getByText('test@example.com')).toBeInTheDocument();
  expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
});

test('logging out returns to the Login screen', async () => {
  const { store } = renderWithStore(loggedInState);

  mockAxios.mockResponse(mockNotificationsResponse);
  mockAxios.mockResponse(mockCoursesResponse);

  await screen.findByRole('heading', { name: /course list/i });

  const logoutLink = screen.getByText(/logout/i);
  fireEvent.click(logoutLink);

  expect(store.getState().auth.isLoggedIn).toBe(false);
  expect(screen.getByRole('heading', { name: /log in to continue/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
});
