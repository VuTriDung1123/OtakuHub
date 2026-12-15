/* eslint-env jest */

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(key => Promise.resolve(store.get(key) ?? null)),
      setItem: jest.fn((key, value) => {
        store.set(key, String(value));
        return Promise.resolve();
      }),
      removeItem: jest.fn(key => {
        store.delete(key);
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        store.clear();
        return Promise.resolve();
      }),
    },
  };
});

jest.mock('react-native-keychain', () => ({
  ACCESSIBLE: {
    AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AfterFirstUnlockThisDeviceOnly',
  },
  setGenericPassword: jest.fn(() => Promise.resolve(true)),
  getGenericPassword: jest.fn(() => Promise.resolve(false)),
  resetGenericPassword: jest.fn(() => Promise.resolve(true)),
}));

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(() => Promise.resolve({ didCancel: true })),
  launchCamera: jest.fn(() => Promise.resolve({ didCancel: true })),
}));

jest.mock('react-native-gesture-handler', () => {
  const mockReact = require('react');
  const { View: MockView } = require('react-native');
  const GestureHandlerRootView = ({ children, ...props }) =>
    mockReact.createElement(MockView, props, children);
  return {
    GestureHandlerRootView,
    Swipeable: MockView,
    DrawerLayout: MockView,
    State: {},
    PanGestureHandler: MockView,
    TapGestureHandler: MockView,
    FlingGestureHandler: MockView,
    LongPressGestureHandler: MockView,
    ScrollView: MockView,
    FlatList: MockView,
  };
});

jest.mock('react-native-screens', () => {
  const mockReact = require('react');
  const { View: MockView } = require('react-native');
  const Screen = ({ children, ...props }) =>
    mockReact.createElement(MockView, props, children);
  return {
    enableScreens: jest.fn(),
    screensEnabled: jest.fn(() => true),
    featureFlags: { experiment: {} },
    compatibilityFlags: {},
    Screen,
    ScreenContainer: Screen,
    ScreenStack: Screen,
    ScreenStackItem: Screen,
    ScreenStackHeaderConfig: Screen,
    ScreenStackHeaderSubview: Screen,
    ScreenStackHeaderBackButtonImage: Screen,
    ScreenStackHeaderCenterView: Screen,
    ScreenStackHeaderLeftView: Screen,
    ScreenStackHeaderRightView: Screen,
    ScreenStackHeaderSearchBarView: Screen,
    FullWindowOverlay: Screen,
    NativeScreen: Screen,
    NativeScreenContainer: Screen,
    NativeScreenNavigationContainer: Screen,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const mockReact = require('react');
  const { View: MockView } = require('react-native');
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  const SafeAreaInsetsContext = mockReact.createContext(inset);
  const SafeAreaFrameContext = mockReact.createContext(frame);
  return {
    SafeAreaInsetsContext,
    SafeAreaFrameContext,
    SafeAreaProvider: ({ children }) =>
      mockReact.createElement(
        SafeAreaFrameContext.Provider,
        { value: frame },
        mockReact.createElement(
          SafeAreaInsetsContext.Provider,
          { value: inset },
          children,
        ),
      ),
    SafeAreaView: ({ children, ...props }) =>
      mockReact.createElement(MockView, props, children),
    useSafeAreaInsets: () => inset,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: { insets: inset, frame },
  };
});

jest.mock('lucide-react-native', () => {
  const mockReact = require('react');
  const { View: MockView } = require('react-native');
  const Icon = props => mockReact.createElement(MockView, props);
  return new Proxy(
    {},
    {
      get: () => Icon,
    },
  );
});
