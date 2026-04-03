import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import fs from "fs";
import path from "path";

// Load holidays.json
let holidaysData: Record<string, any> = {};

function getHolidaysData(): Record<string, any> {
  if (Object.keys(holidaysData).length === 0) {
    try {
      const holidaysPath = path.join(process.cwd(), "client", "public", "holidays.json");
      const data = fs.readFileSync(holidaysPath, "utf-8");
      holidaysData = JSON.parse(data);
    } catch (error) {
      console.error("[Holidays] Failed to load holidays.json:", error);
      holidaysData = {};
    }
  }
  return holidaysData;
}

// Types for holidays
interface Holiday {
  date: string;
  name: string;
  type: string;
  state?: string;
  city?: string;
  codigo_ibge?: number;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  holidays: router({
    // Get all holidays for a specific year
    getByYear: publicProcedure
      .input(z.object({ year: z.string() }))
      .query(({ input }) => {
        const data = getHolidaysData();
        const yearData = data[input.year];
        
        if (!yearData) {
          return { national: [], state: [], municipal: [] };
        }

        return {
          national: yearData.national || [],
          state: yearData.state || [],
          municipal: yearData.municipal || [],
        };
      }),

    // Get holidays for a specific year and month
    getByYearMonth: publicProcedure
      .input(z.object({ year: z.string(), month: z.string() }))
      .query(({ input }) => {
        const data = getHolidaysData();
        const yearData = data[input.year];
        
        if (!yearData) {
          return [];
        }

        const monthStr = input.month.padStart(2, "0");
        const datePrefix = `${input.year}-${monthStr}`;
        
        const allHolidays: Holiday[] = [
          ...(yearData.national || []),
          ...(yearData.state || []),
          ...(yearData.municipal || []),
        ];

        return allHolidays.filter(h => h.date.startsWith(datePrefix));
      }),

    // Search holidays by name or type
    search: publicProcedure
      .input(z.object({ year: z.string(), query: z.string() }))
      .query(({ input }) => {
        const data = getHolidaysData();
        const yearData = data[input.year];
        
        if (!yearData) {
          return [];
        }

        const query = input.query.toLowerCase();
        const allHolidays: Holiday[] = [
          ...(yearData.national || []),
          ...(yearData.state || []),
          ...(yearData.municipal || []),
        ];

        return allHolidays.filter(h => 
          h.name.toLowerCase().includes(query) || 
          h.type.toLowerCase().includes(query)
        );
      }),

    // Get holidays by state
    getByState: publicProcedure
      .input(z.object({ year: z.string(), state: z.string() }))
      .query(({ input }) => {
        const data = getHolidaysData();
        const yearData = data[input.year];
        
        if (!yearData) {
          return [];
        }

        const national = yearData.national || [];
        const stateHolidays = (yearData.state || []).filter(
          (h: Holiday) => h.state === input.state.toUpperCase()
        );
        const municipal = (yearData.municipal || []).filter(
          (h: Holiday) => h.state === input.state.toUpperCase()
        );

        return [...national, ...stateHolidays, ...municipal];
      }),

    // Get holidays by state and city
    getByStateCity: publicProcedure
      .input(z.object({ year: z.string(), state: z.string(), city: z.string() }))
      .query(({ input }) => {
        const data = getHolidaysData();
        const yearData = data[input.year];
        
        if (!yearData) {
          return [];
        }

        const national = yearData.national || [];
        const stateHolidays = (yearData.state || []).filter(
          (h: Holiday) => h.state === input.state.toUpperCase()
        );
        const municipal = (yearData.municipal || []).filter(
          (h: Holiday) => 
            h.state === input.state.toUpperCase() && 
            h.city?.toLowerCase() === input.city.toLowerCase()
        );

        return [...national, ...stateHolidays, ...municipal];
      }),

    // Get available years
    getAvailableYears: publicProcedure.query(() => {
      const data = getHolidaysData();
      return Object.keys(data).sort();
    }),

    // Get available states
    getAvailableStates: publicProcedure
      .input(z.object({ year: z.string() }))
      .query(({ input }) => {
        const data = getHolidaysData();
        const yearData = data[input.year];
        
        if (!yearData) {
          return [];
        }

        const states = new Set<string>();
        
        (yearData.state || []).forEach((h: Holiday) => {
          if (h.state) states.add(h.state);
        });
        
        (yearData.municipal || []).forEach((h: Holiday) => {
          if (h.state) states.add(h.state);
        });

        return Array.from(states).sort();
      }),

    // Get available cities for a state
    getAvailableCities: publicProcedure
      .input(z.object({ year: z.string(), state: z.string() }))
      .query(({ input }) => {
        const data = getHolidaysData();
        const yearData = data[input.year];
        
        if (!yearData) {
          return [];
        }

        const cities = new Set<string>();
        
        (yearData.municipal || []).forEach((h: Holiday) => {
          if (h.state === input.state.toUpperCase() && h.city) {
            cities.add(h.city);
          }
        });

        return Array.from(cities).sort();
      }),
  }),

  favorites: router({
    // Add a holiday to favorites
    add: protectedProcedure
      .input(z.object({
        holidayDate: z.string(),
        holidayName: z.string(),
        holidayType: z.string(),
        state: z.string().optional(),
        city: z.string().optional(),
        codigoIbge: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          await db.addFavorite(ctx.user.id, {
            holidayDate: input.holidayDate,
            holidayName: input.holidayName,
            holidayType: input.holidayType,
            state: input.state || null,
            city: input.city || null,
            codigoIbge: input.codigoIbge || null,
          });
          return { success: true };
        } catch (error) {
          console.error("[Favorites] Failed to add favorite:", error);
          throw error;
        }
      }),

    // Remove a holiday from favorites
    remove: protectedProcedure
      .input(z.object({
        holidayDate: z.string(),
        state: z.string().optional(),
        city: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          await db.removeFavorite(
            ctx.user.id,
            input.holidayDate,
            input.state,
            input.city
          );
          return { success: true };
        } catch (error) {
          console.error("[Favorites] Failed to remove favorite:", error);
          throw error;
        }
      }),

    // Get user's favorites
    list: protectedProcedure.query(async ({ ctx }) => {
      try {
        return await db.getUserFavorites(ctx.user.id);
      } catch (error) {
        console.error("[Favorites] Failed to get favorites:", error);
        throw error;
      }
    }),

    // Check if a holiday is favorited
    isFavorite: protectedProcedure
      .input(z.object({
        holidayDate: z.string(),
        state: z.string().optional(),
        city: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        try {
          return await db.isFavorite(
            ctx.user.id,
            input.holidayDate,
            input.state,
            input.city
          );
        } catch (error) {
          console.error("[Favorites] Failed to check favorite:", error);
          throw error;
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
