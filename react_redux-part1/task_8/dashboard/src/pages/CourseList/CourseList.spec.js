import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import mockAxios from 'jest-mock-axios';
import CourseList from './CourseList';
import coursesReducer, { fetchCourses } from '../../features/courses/coursesSlice';
import authReducer, { login, logout } from '../../features/auth/authSlice';

afterEach(() => {
  mockAxios.reset();
});

const makeStore = () =>
  configureStore({
    reducer: { courses: coursesReducer, auth: authReducer },
  });

test('renders 1 row when there are no courses yet', () => {
  const store = makeStore();

  render(
    <Provider store={store}>
      <CourseList />
    </Provider>
  );

  expect(screen.getAllByRole('row')).toHaveLength(1);
});

test('fetches and renders the courses list', async () => {
  const store = makeStore();

  render(
    <Provider store={store}>
      <CourseList />
    </Provider>
  );

  store.dispatch(fetchCourses());

  mockAxios.mockResponse({
    data: {
      courses: [
        { id: 1, name: 'ES6', credit: 60 },
        { id: 2, name: 'Webpack', credit: 20 },
        { id: 3, name: 'React', credit: 40 },
      ],
    },
  });

  expect(await screen.findByText('ES6')).toBeInTheDocument();
  expect(screen.getByText('Webpack')).toBeInTheDocument();
  expect(screen.getByText('React')).toBeInTheDocument();
  expect(screen.getAllByRole('row')).toHaveLength(5);
});

test('resets the courses array when logout is dispatched', () => {
  const store = makeStore();
  store.dispatch(login({ email: 'test@test.com', password: 'password123' }));
  store.dispatch({
    type: fetchCourses.fulfilled.type,
    payload: [{ id: 1, name: 'ES6', credit: 60 }],
  });

  expect(store.getState().courses.courses).toHaveLength(1);

  store.dispatch(logout());

  expect(store.getState().courses.courses).toEqual([]);
});
