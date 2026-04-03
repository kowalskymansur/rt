import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, date, foreignKey } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Favorites table to store user's favorite holidays
 * Stores reference to holiday by date, name, state, and city (if applicable)
 */
export const favorites = mysqlTable(
  "favorites",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    /** Holiday date in YYYY-MM-DD format */
    holidayDate: varchar("holidayDate", { length: 10 }).notNull(),
    /** Holiday name */
    holidayName: text("holidayName").notNull(),
    /** Holiday type (Nacional, Estadual, Municipal, etc) */
    holidayType: varchar("holidayType", { length: 100 }).notNull(),
    /** State code (e.g., SP, RJ) - null for national holidays */
    state: varchar("state", { length: 2 }),
    /** City name - null for national/state holidays */
    city: text("city"),
    /** IBGE city code - null for national/state holidays */
    codigoIbge: int("codigoIbge"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ([
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "favorites_userId_fk",
    }).onDelete("cascade"),
  ])
);

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = typeof favorites.$inferInsert;

/**
 * Relations for favorites
 */
export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  favorites: many(favorites),
}));