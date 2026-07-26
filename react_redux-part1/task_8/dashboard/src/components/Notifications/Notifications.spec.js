import { render, screen, fireEvent, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import mockAxios from "jest-mock-axios";
import Notifications from "./Notifications";
import notificationsReducer, {
  showDrawer,
  fetchNotifications,
} from "../../features/notifications/notificationsSlice";
import { getLatestNotification } from "../../utils/utils";

jest.mock("../../utils/utils", () => ({
  getLatestNotification: jest.fn(),
}));

afterEach(() => {
  mockAxios.reset();
});

const makeStore = (notificationsState) =>
  configureStore({
    reducer: { notifications: notificationsReducer },
    preloadedState: { notifications: notificationsState },
  });

const renderWithStore = (notificationsState) => {
  const store = makeStore(notificationsState);
  const utils = render(
    <Provider store={store}>
      <Notifications />
    </Provider>
  );
  return { store, ...utils };
};

describe("Notifications component", () => {
  beforeEach(() => {
    getLatestNotification.mockReturnValue(
      "<strong>Urgent requirement</strong> - complete by EOD"
    );
  });

  test("renders the notifications title", () => {
    renderWithStore({
      notifications: [
        { id: 1, type: "default", value: "New course available" },
      ],
      displayDrawer: true,
    });
    const titleElement = screen.getByText(/Here is the list of notifications/i);
    expect(titleElement).toBeInTheDocument();
  });

  test("renders the close button", () => {
    renderWithStore({
      notifications: [
        { id: 1, type: "default", value: "New course available" },
      ],
      displayDrawer: true,
    });
    const buttonElement = screen.getByRole("button", { name: /close/i });
    expect(buttonElement).toBeInTheDocument();
  });

  test("dispatches hideDrawer when close button is clicked", () => {
    const { store } = renderWithStore({
      notifications: [
        { id: 1, type: "default", value: "New course available" },
      ],
      displayDrawer: true,
    });

    const buttonElement = screen.getByRole("button", { name: /close/i });
    fireEvent.click(buttonElement);

    expect(store.getState().notifications.displayDrawer).toBe(false);
  });

  test("it should display 3 notification items as expected through the store", () => {
    renderWithStore({
      notifications: [
        { id: 1, type: "default", value: "New course available" },
        { id: 2, type: "urgent", value: "New resume available" },
        { id: 3, type: "urgent", html: { __html: getLatestNotification() } },
      ],
      displayDrawer: true,
    });

    const listItemElements = screen.getAllByRole("listitem");
    expect(listItemElements).toHaveLength(3);
  });

  test('it should not display a title, button and list items whenever "displayDrawer" is false', () => {
    renderWithStore({
      notifications: [
        { id: 1, type: "default", value: "New course available" },
        { id: 2, type: "urgent", value: "New resume available" },
        { id: 3, type: "urgent", html: { __html: getLatestNotification() } },
      ],
      displayDrawer: false,
    });

    const notificationsTitle = screen.queryByText(
      /here is the list of notifications/i
    );
    const notificationsButton = screen.queryByRole("button");
    const notificationsListItems = screen.queryAllByRole("listitem");

    expect(notificationsTitle).toBeNull();
    expect(notificationsButton).toBeNull();
    expect(notificationsListItems).toHaveLength(0);
  });

  test('it should display a paragraph of "No new notifications for now" whenever notifications is empty', () => {
    renderWithStore({ notifications: [], displayDrawer: true });

    const notificationsTitle = screen.getByText(/no new notifications for now/i);
    const notificationsListItems = screen.queryAllByRole("listitem");

    expect(notificationsListItems).toHaveLength(0);
    expect(notificationsTitle).toBeInTheDocument();
  });

  test('it should display "Your notifications" in all cases', () => {
    const store = makeStore({ notifications: [], displayDrawer: false });

    const { rerender } = render(
      <Provider store={store}>
        <Notifications />
      </Provider>
    );

    expect(screen.getByText(/your notifications/i)).toBeInTheDocument();

    act(() => {
      store.dispatch(showDrawer());
    });
    rerender(
      <Provider store={store}>
        <Notifications />
      </Provider>
    );

    expect(screen.getByText(/your notifications/i)).toBeInTheDocument();
  });

  test("it should display close button, p element, and notification items when displayDrawer is true", () => {
    renderWithStore({
      notifications: [
        { id: 1, type: "default", value: "New course available" },
        { id: 2, type: "urgent", value: "New resume available" },
        { id: 3, type: "urgent", html: { __html: getLatestNotification() } },
      ],
      displayDrawer: true,
    });

    const closeButton = screen.getByRole("button", { name: /close/i });
    const pElement = screen.getByText(/here is the list of notifications/i);
    const listItems = screen.getAllByRole("listitem");

    expect(closeButton).toBeInTheDocument();
    expect(pElement).toBeInTheDocument();
    expect(listItems).toHaveLength(3);
  });

  test("it should dispatch markNotificationAsRead with the correct id when a notification item is clicked", () => {
    const { store } = renderWithStore({
      notifications: [
        { id: 1, type: "default", value: "New course available" },
        { id: 2, type: "urgent", value: "New resume available" },
        { id: 3, type: "urgent", html: { __html: getLatestNotification() } },
      ],
      displayDrawer: true,
    });

    let listItems = screen.getAllByRole("listitem");
    fireEvent.click(listItems[0]);
    expect(
      store.getState().notifications.notifications.map((n) => n.id)
    ).toEqual([2, 3]);

    listItems = screen.getAllByRole("listitem");
    fireEvent.click(listItems[0]);
    expect(
      store.getState().notifications.notifications.map((n) => n.id)
    ).toEqual([3]);
  });

  test("should update when the notifications length changes", () => {
    const store = makeStore({
      notifications: [{ id: 1, type: "default", value: "Notification 1" }],
      displayDrawer: true,
    });

    render(
      <Provider store={store}>
        <Notifications />
      </Provider>
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(1);

    act(() => {
      store.dispatch({
        type: "notifications/fetchNotifications/fulfilled",
        payload: [
          { id: 1, type: "default", value: "Notification 1" },
          { id: 2, type: "urgent", value: "Notification 2" },
        ],
      });
    });

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  test('should dispatch showDrawer when "Your notifications" is clicked', () => {
    const { store } = renderWithStore({ notifications: [], displayDrawer: false });

    const notificationTitle = screen.getByText("Your notifications");
    fireEvent.click(notificationTitle);

    expect(store.getState().notifications.displayDrawer).toBe(true);
  });

  test('should dispatch hideDrawer when close button is clicked', () => {
    const { store } = renderWithStore({
      notifications: [{ id: 1, type: "default", value: "Test notification" }],
      displayDrawer: true,
    });

    const closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    expect(store.getState().notifications.displayDrawer).toBe(false);
  });

  test("displays the fetched notification items once fetchNotifications resolves", async () => {
    const store = makeStore({ notifications: [], displayDrawer: true });

    render(
      <Provider store={store}>
        <Notifications />
      </Provider>
    );

    store.dispatch(fetchNotifications());

    mockAxios.mockResponse({
      data: {
        notifications: [
          { id: 1, type: "default", value: "New course available" },
          { id: 2, type: "urgent", value: "New resume available" },
        ],
      },
    });

    expect(await screen.findByText("New course available")).toBeInTheDocument();
    expect(screen.getByText("New resume available")).toBeInTheDocument();
  });
});
