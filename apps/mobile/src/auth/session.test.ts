import * as SecureStore from "expo-secure-store";
import { clearAccessToken, clearRefreshToken, getAccessToken, getRefreshToken, setAccessToken, setRefreshToken } from "./session";

jest.mock("expo-secure-store", () => ({
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
  getItemAsync: jest.fn().mockResolvedValue("refresh-token"),
  setItemAsync: jest.fn().mockResolvedValue(undefined)
}));

describe("mobile session token storage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearAccessToken();
  });

  it("stores and reads refresh tokens through SecureStore", async () => {
    await setRefreshToken("refresh-token");
    await expect(getRefreshToken()).resolves.toBe("refresh-token");
    await clearRefreshToken();

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith("swapu.refreshToken", "refresh-token");
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith("swapu.refreshToken");
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("swapu.refreshToken");
  });

  it("keeps access tokens in memory only", () => {
    setAccessToken("access-token");

    expect(getAccessToken()).toBe("access-token");
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    expect(SecureStore.getItemAsync).not.toHaveBeenCalled();
    expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  });
});
