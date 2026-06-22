import renderer from "react-test-renderer";
import IndexScreen from "./index";

jest.mock("../src/auth/AuthProvider", () => ({
  useAuth: () => ({ status: "anonymous", user: null })
}));

describe("IndexScreen", () => {
  it("renders the mobile auth landing screen", () => {
    const tree = renderer.create(<IndexScreen />).toJSON();

    expect(tree).toBeTruthy();
  });
});
