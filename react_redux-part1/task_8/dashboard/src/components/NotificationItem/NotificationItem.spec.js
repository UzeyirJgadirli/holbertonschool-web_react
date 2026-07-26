import { render, screen, fireEvent } from '@testing-library/react';
import NotificationItem from './NotificationItem';

test('renders a default type notification styled with the "default" (blue) style', () => {
  render(
    <ul>
      <NotificationItem
        id={1}
        type="default"
        value="New course available"
        markAsRead={jest.fn()}
      />
    </ul>
  );

  const item = screen.getByText(/new course available/i);
  expect(item).toBeInTheDocument();
  expect(item).toHaveAttribute('data-notification-type', 'default');
  expect(item.className).toMatch(/default_/);
});

test('renders an urgent type notification styled with the "urgent" (red) style', () => {
  render(
    <ul>
      <NotificationItem
        id={2}
        type="urgent"
        value="New resume available"
        markAsRead={jest.fn()}
      />
    </ul>
  );

  const item = screen.getByText(/new resume available/i);
  expect(item).toBeInTheDocument();
  expect(item).toHaveAttribute('data-notification-type', 'urgent');
  expect(item.className).toMatch(/urgent_/);
});

test('it should call markAsRead with the correct id when the notification item is clicked', () => {
  const mockMarkAsRead = jest.fn();
  const props = {
    id: 42,
    type: 'default',
    value: 'Test notification',
    markAsRead: mockMarkAsRead,
  };

  render(<NotificationItem {...props} />);

  const liElement = screen.getByRole('listitem');

  fireEvent.click(liElement);

  expect(mockMarkAsRead).toHaveBeenCalledTimes(1);
  expect(mockMarkAsRead).toHaveBeenCalledWith(42);
});

describe('NotificationItem - React.memo behavior', () => {
  let markAsRead;

  beforeEach(() => {
    jest.clearAllMocks();
    markAsRead = jest.fn();
  });

  test('should update when props change', () => {
    const { rerender, container } = render(
      <NotificationItem
        id={1}
        type="urgent"
        value="New notification"
        markAsRead={markAsRead}
      />
    );

    const firstRender = container.querySelector('[data-notification-type]').textContent;

    rerender(
      <NotificationItem
        id={1}
        type="urgent"
        value="Updated notification"
        markAsRead={markAsRead}
      />
    );

    const secondRender = container.querySelector('[data-notification-type]').textContent;
    expect(secondRender).not.toBe(firstRender);
    expect(secondRender).toBe('Updated notification');
  });

  test('should not re-render when props do not change', () => {
    const { rerender, container } = render(
      <NotificationItem
        id={1}
        type="urgent"
        value="New notification"
        markAsRead={markAsRead}
      />
    );

    const firstElement = container.querySelector('[data-notification-type]');

    rerender(
      <NotificationItem
        id={1}
        type="urgent"
        value="New notification"
        markAsRead={markAsRead}
      />
    );

    const secondElement = container.querySelector('[data-notification-type]');
    expect(secondElement.textContent).toBe(firstElement.textContent);
  });
});
