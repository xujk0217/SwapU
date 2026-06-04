import renderer from "react-test-renderer";
import IndexScreen from "./index";

describe("IndexScreen", () => {
  it("renders the mobile scaffold screen", () => {
    const tree = renderer.create(<IndexScreen />).toJSON();

    expect(tree).toBeTruthy();
  });
});
