import type { PropsWithChildren } from "react";
import renderer from "react-test-renderer";
import { ProductCard } from "./ProductCard";
import { ProductDetail } from "./ProductDetail";
import type { Product } from "../api/products";

jest.mock("expo-router", () => ({
  Link: ({ children }: PropsWithChildren) => children
}));

const product: Product = {
  id: "product-1",
  title: "二手腳踏車",
  description: "適合校園代步，車況正常。",
  price: 3200,
  category: "交通用品",
  status: "AVAILABLE",
  school: { id: "school-1", name: "台灣大學" },
  seller: { id: "seller-1", nickname: "小明" },
  images: []
};

describe("product read-only components", () => {
  it("renders the product card", () => {
    const tree = renderer.create(<ProductCard product={product} />).toJSON();

    expect(tree).toBeTruthy();
    expect(JSON.stringify(tree)).toContain("二手腳踏車");
    expect(JSON.stringify(tree)).toContain("NT$ ");
    expect(JSON.stringify(tree)).toContain("3,200");
  });

  it("renders product detail actions without payment or location flows", () => {
    const tree = renderer.create(<ProductDetail favoriteStatus="收藏商品" onFavorite={jest.fn()} onStartChat={jest.fn()} product={product} />).toJSON();
    const output = JSON.stringify(tree);

    expect(output).toContain("適合校園代步");
    expect(output).toContain("台灣大學");
    expect(output).toContain("收藏商品");
    expect(output).toContain("聯絡賣家");
    expect(output).toContain("查看賣家資料");
    expect(output).not.toMatch(/付款|金流|GPS|地址/);
  });
});
