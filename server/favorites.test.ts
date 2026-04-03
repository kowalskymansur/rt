import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// Mock user context
function createProtectedContext(user: User): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

// Mock user
const mockUser: User = {
  id: 1,
  openId: "test-user-123",
  name: "Test User",
  email: "test@example.com",
  loginMethod: "manus",
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

describe("favorites router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const ctx = createProtectedContext(mockUser);
    caller = appRouter.createCaller(ctx);
  });

  describe("add", () => {
    it("should add a holiday to favorites", async () => {
      const result = await caller.favorites.add({
        holidayDate: "2026-12-25",
        holidayName: "Natal",
        holidayType: "Nacional",
        state: undefined,
        city: undefined,
      });
      expect(result.success).toBe(true);
    });

    it("should add a state holiday to favorites", async () => {
      const result = await caller.favorites.add({
        holidayDate: "2026-07-09",
        holidayName: "Revolução Constitucionalista",
        holidayType: "Estadual",
        state: "SP",
        city: undefined,
      });
      expect(result.success).toBe(true);
    });

    it("should add a municipal holiday to favorites", async () => {
      const result = await caller.favorites.add({
        holidayDate: "2026-01-02",
        holidayName: "Feriado Municipal",
        holidayType: "Feriado Municipal",
        state: "SP",
        city: "São Paulo",
        codigoIbge: 3550308,
      });
      expect(result.success).toBe(true);
    });
  });

  describe("list", () => {
    it("should return list of favorites", async () => {
      const result = await caller.favorites.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should have correct structure for favorites", async () => {
      const result = await caller.favorites.list();
      if (result.length > 0) {
        const favorite = result[0];
        expect(favorite).toHaveProperty("id");
        expect(favorite).toHaveProperty("userId");
        expect(favorite).toHaveProperty("holidayDate");
        expect(favorite).toHaveProperty("holidayName");
        expect(favorite).toHaveProperty("holidayType");
      }
    });
  });

  describe("isFavorite", () => {
    it("should check if a holiday is favorited", async () => {
      // First add a favorite
      await caller.favorites.add({
        holidayDate: "2026-04-21",
        holidayName: "Tiradentes",
        holidayType: "Nacional",
      });

      // Then check if it's favorited
      const result = await caller.favorites.isFavorite({
        holidayDate: "2026-04-21",
      });
      expect(result).toBe(true);
    });

    it("should return false for non-favorited holiday", async () => {
      const result = await caller.favorites.isFavorite({
        holidayDate: "2099-12-31",
      });
      expect(result).toBe(false);
    });

    it("should check with state parameter", async () => {
      // Add a state holiday
      await caller.favorites.add({
        holidayDate: "2026-07-09",
        holidayName: "Revolução Constitucionalista",
        holidayType: "Estadual",
        state: "SP",
      });

      // Check with state
      const result = await caller.favorites.isFavorite({
        holidayDate: "2026-07-09",
        state: "SP",
      });
      expect(result).toBe(true);

      // Check with different state
      const resultDiff = await caller.favorites.isFavorite({
        holidayDate: "2026-07-09",
        state: "RJ",
      });
      expect(resultDiff).toBe(false);
    });
  });

  describe("remove", () => {
    it("should remove a holiday from favorites", async () => {
      // First add a favorite
      await caller.favorites.add({
        holidayDate: "2026-05-01",
        holidayName: "Dia do Trabalho",
        holidayType: "Nacional",
      });

      // Then remove it
      const result = await caller.favorites.remove({
        holidayDate: "2026-05-01",
      });
      expect(result.success).toBe(true);

      // Verify it's removed
      const isFav = await caller.favorites.isFavorite({
        holidayDate: "2026-05-01",
      });
      expect(isFav).toBe(false);
    });

    it("should remove with state parameter", async () => {
      // Add a state holiday
      await caller.favorites.add({
        holidayDate: "2026-07-09",
        holidayName: "Revolução Constitucionalista",
        holidayType: "Estadual",
        state: "SP",
      });

      // Remove with state
      const result = await caller.favorites.remove({
        holidayDate: "2026-07-09",
        state: "SP",
      });
      expect(result.success).toBe(true);

      // Verify it's removed
      const isFav = await caller.favorites.isFavorite({
        holidayDate: "2026-07-09",
        state: "SP",
      });
      expect(isFav).toBe(false);
    });

    it("should remove with city parameter", async () => {
      // Add a municipal holiday
      await caller.favorites.add({
        holidayDate: "2026-01-02",
        holidayName: "Feriado Municipal",
        holidayType: "Feriado Municipal",
        state: "SP",
        city: "São Paulo",
      });

      // Remove with city
      const result = await caller.favorites.remove({
        holidayDate: "2026-01-02",
        state: "SP",
        city: "São Paulo",
      });
      expect(result.success).toBe(true);

      // Verify it's removed
      const isFav = await caller.favorites.isFavorite({
        holidayDate: "2026-01-02",
        state: "SP",
        city: "São Paulo",
      });
      expect(isFav).toBe(false);
    });
  });
});
