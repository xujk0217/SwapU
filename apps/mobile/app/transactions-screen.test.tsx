import renderer from "react-test-renderer";
import TransactionsScreen from "./(app)/transactions";

jest.mock("../src/api/transactions", () => ({
  completeTransaction: jest.fn(),
  createReview: jest.fn(),
  reserveProduct: jest.fn(),
  sellProduct: jest.fn(),
  unreserveProduct: jest.fn()
}));

describe("TransactionsScreen", () => {
  it("renders transaction and review actions without restricted flows", () => {
    const tree = renderer.create(<TransactionsScreen />).toJSON();
    const output = JSON.stringify(tree);

    expect(output).toContain("管理面交進度");
    expect(output).toContain("送出商品動作");
    expect(output).toContain("送出評價");
    expect(output).not.toMatch(/付款|金流|退款|GPS|地址/);
  });
});
