import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock user context
function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("holidays router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const ctx = createPublicContext();
    caller = appRouter.createCaller(ctx);
  });

  describe("getAvailableYears", () => {
    it("should return array of available years", async () => {
      const years = await caller.holidays.getAvailableYears();
      expect(Array.isArray(years)).toBe(true);
      expect(years.length).toBeGreaterThan(0);
      expect(years[0]).toMatch(/^\d{4}$/);
    });

    it("should return years in sorted order", async () => {
      const years = await caller.holidays.getAvailableYears();
      const sortedYears = [...years].sort();
      expect(years).toEqual(sortedYears);
    });
  });

  describe("getByYear", () => {
    it("should return holidays for a valid year", async () => {
      const result = await caller.holidays.getByYear({ year: "2026" });
      expect(result).toHaveProperty("national");
      expect(result).toHaveProperty("state");
      expect(result).toHaveProperty("municipal");
      expect(Array.isArray(result.national)).toBe(true);
    });

    it("should return empty arrays for invalid year", async () => {
      const result = await caller.holidays.getByYear({ year: "9999" });
      expect(result.national).toEqual([]);
      expect(result.state).toEqual([]);
      expect(result.municipal).toEqual([]);
    });

    it("national holidays should have required fields", async () => {
      const result = await caller.holidays.getByYear({ year: "2026" });
      if (result.national.length > 0) {
        const holiday = result.national[0];
        expect(holiday).toHaveProperty("date");
        expect(holiday).toHaveProperty("name");
        expect(holiday).toHaveProperty("type");
      }
    });
  });

  describe("getByYearMonth", () => {
    it("should return holidays for a specific month", async () => {
      const result = await caller.holidays.getByYearMonth({
        year: "2026",
        month: "01",
      });
      expect(Array.isArray(result)).toBe(true);
      
      // All returned holidays should be from January 2026
      result.forEach((holiday) => {
        expect(holiday.date).toMatch(/^2026-01-/);
      });
    });

    it("should return empty array for invalid month", async () => {
      const result = await caller.holidays.getByYearMonth({
        year: "9999",
        month: "01",
      });
      expect(result).toEqual([]);
    });

    it("should handle single digit months with padding", async () => {
      const result1 = await caller.holidays.getByYearMonth({
        year: "2026",
        month: "1",
      });
      const result2 = await caller.holidays.getByYearMonth({
        year: "2026",
        month: "01",
      });
      expect(result1).toEqual(result2);
    });
  });

  describe("search", () => {
    it("should find holidays by name", async () => {
      const result = await caller.holidays.search({
        year: "2026",
        query: "Natal",
      });
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0].name.toLowerCase()).toContain("natal");
    });

    it("should be case insensitive", async () => {
      const result1 = await caller.holidays.search({
        year: "2026",
        query: "carnaval",
      });
      const result2 = await caller.holidays.search({
        year: "2026",
        query: "CARNAVAL",
      });
      expect(result1.length).toBe(result2.length);
    });

    it("should return empty array for non-existent holiday", async () => {
      const result = await caller.holidays.search({
        year: "2026",
        query: "XYZ123NONEXISTENT",
      });
      expect(result).toEqual([]);
    });
  });

  describe("getAvailableStates", () => {
    it("should return array of states for a year", async () => {
      const states = await caller.holidays.getAvailableStates({ year: "2026" });
      expect(Array.isArray(states)).toBe(true);
      expect(states.length).toBeGreaterThan(0);
    });

    it("should return states in sorted order", async () => {
      const states = await caller.holidays.getAvailableStates({ year: "2026" });
      const sortedStates = [...states].sort();
      expect(states).toEqual(sortedStates);
    });

    it("should contain valid state codes", async () => {
      const states = await caller.holidays.getAvailableStates({ year: "2026" });
      states.forEach((state) => {
        expect(state).toMatch(/^[A-Z]{2}$/);
      });
    });
  });

  describe("getByState", () => {
    it("should return holidays for a specific state", async () => {
      const result = await caller.holidays.getByState({
        year: "2026",
        state: "SP",
      });
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it("should include national holidays", async () => {
      const result = await caller.holidays.getByState({
        year: "2026",
        state: "SP",
      });
      const nationalHoliday = result.find((h) => !h.state);
      expect(nationalHoliday).toBeDefined();
    });

    it("should be case insensitive", async () => {
      const result1 = await caller.holidays.getByState({
        year: "2026",
        state: "sp",
      });
      const result2 = await caller.holidays.getByState({
        year: "2026",
        state: "SP",
      });
      expect(result1.length).toBe(result2.length);
    });
  });

  describe("getAvailableCities", () => {
    it("should return cities for a state", async () => {
      const cities = await caller.holidays.getAvailableCities({
        year: "2026",
        state: "SP",
      });
      expect(Array.isArray(cities)).toBe(true);
    });

    it("should return cities in sorted order", async () => {
      const cities = await caller.holidays.getAvailableCities({
        year: "2026",
        state: "SP",
      });
      const sortedCities = [...cities].sort();
      expect(cities).toEqual(sortedCities);
    });
  });

  describe("getByStateCity", () => {
    it("should return holidays for a specific city", async () => {
      // First get available cities
      const cities = await caller.holidays.getAvailableCities({
        year: "2026",
        state: "SP",
      });

      if (cities.length > 0) {
        const result = await caller.holidays.getByStateCity({
          year: "2026",
          state: "SP",
          city: cities[0],
        });
        expect(Array.isArray(result)).toBe(true);
      }
    });

    it("should include national and state holidays", async () => {
      const cities = await caller.holidays.getAvailableCities({
        year: "2026",
        state: "SP",
      });

      if (cities.length > 0) {
        const result = await caller.holidays.getByStateCity({
          year: "2026",
          state: "SP",
          city: cities[0],
        });
        
        // Should include at least national holidays
        expect(result.length).toBeGreaterThan(0);
      }
    });
  });
});
