import renderer from "react-test-renderer";
import { SellerProfile } from "./SellerProfile";

describe("SellerProfile", () => {
  it("renders seller reputation and reviews without restricted flows", () => {
    const tree = renderer.create(
      <SellerProfile
        reviews={[{ id: "review-1", score: 5, comment: "很準時", createdAt: "2026-01-01", reviewer: { id: "buyer-1", nickname: "買家" } }]}
        seller={{ id: "seller-1", nickname: "北大同學", school: { id: "school-1", name: "台北大學" }, reputation: { rating: 4.8, reviewCount: 3, tradeCount: 9, completionRate: 1 } }}
      />
    ).toJSON();
    const output = JSON.stringify(tree);

    expect(output).toContain("北大同學");
    expect(output).toContain("很準時");
    expect(output).not.toMatch(/付款|金流|GPS|地址/);
  });
});
