import type { PropsWithChildren } from "react";
import renderer, { act } from "react-test-renderer";
import CreateProductScreen from "./(app)/products/new";

jest.mock("expo-image-picker", () => ({
  launchImageLibraryAsync: jest.fn(),
  MediaTypeOptions: { Images: "Images" }
}));

jest.mock("expo-router", () => ({
  Link: ({ children }: PropsWithChildren) => children,
  router: { push: jest.fn() }
}));

jest.mock("../src/api/products", () => ({
  createProduct: jest.fn(),
  listCategories: jest.fn(() => Promise.resolve([{ id: "textbooks", label: "教材" }])),
  uploadProductImage: jest.fn()
}));

describe("CreateProductScreen", () => {
  it("renders the create listing form without restricted flows", async () => {
    let tree: renderer.ReactTestRenderer;

    await act(async () => {
      tree = renderer.create(<CreateProductScreen />);
    });

    const output = JSON.stringify(tree!.toJSON());
    expect(output).toContain("刊登商品");
    expect(output).toContain("選擇商品圖片");
    expect(output).toContain("教材");
    expect(output).not.toMatch(/付款|金流|GPS|地址|Google|Apple/);
  });
});
