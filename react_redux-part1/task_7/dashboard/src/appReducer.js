export const APP_ACTIONS = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  SET_COURSES: 'SET_COURSES'
};

export const initialState = {
  user: {
    email: '',
    password: '',
    isLoggedIn: false,
  },
  courses: [],
};

export function appReducer(state = initialState, action) {
  switch (action.type) {
    case APP_ACTIONS.LOGIN:
      return {
        ...state,
        user: {
          email: action.payload.email,
          password: action.payload.password,
          isLoggedIn: true
        }
      };
      
    case APP_ACTIONS.LOGOUT:
      return {
        ...state,
        user: {
          email: '',
          password: '',
          isLoggedIn: false
        },
        courses: []
      };

    case APP_ACTIONS.SET_COURSES:
      return {
        ...state,
        courses: action.payload
      };

    default:
      return state;
  }
}
