import type { PropsWithChildren } from "react";
import renderer from "react-test-renderer";
import DashboardScreen from "./(app)";
import ProtectedLayout from "./(app)/_layout";
import LoginScreen from "./(auth)/login";
import RegisterScreen from "./(auth)/register";
import VerifyScreen from "./(auth)/verify";

const mockAuthState = {
  status: "authenticated",
  user: { id: "user-1", email: "student@university.edu.tw", nickname: "小明", schoolId: "school-1", isVerified: true },
  login: jest.fn(),
  register: jest.fn(),
  verifyEmail: jest.fn(),
  logout: jest.fn(),
  refreshSession: jest.fn()
};

jest.mock("../src/auth/AuthProvider", () => ({
  useAuth: () => mockAuthState
}));

jest.mock("expo-router", () => {
  const MockText = jest.requireActual("react-native").Text;

  return {
    Link: ({ children }: PropsWithChildren) => <MockText>{children}</MockText>,
    Redirect: ({ href }: { href: string }) => <MockText>{href}</MockText>,
    Stack: () => <MockText>Stack</MockText>,
    router: { push: jest.fn(), replace: jest.fn() },
    useLocalSearchParams: () => ({ email: "student@university.edu.tw" })
  };
});

describe("auth and app route screens", () => {
  it.each([
    ["login", <LoginScreen />],
    ["register", <RegisterScreen />],
    ["verify", <VerifyScreen />],
    ["dashboard", <DashboardScreen />],
    ["protected layout", <ProtectedLayout />]
  ])("renders %s", (_name, element) => {
    expect(renderer.create(element).toJSON()).toBeTruthy();
  });
});
