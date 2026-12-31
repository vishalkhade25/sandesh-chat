import { sql } from "drizzle-orm";
import {
  uuid,
  boolean,
  integer,
  pgTable,
  text,
  varchar,
  timestamp,
  pgEnum,
  check,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  phoneNumber: varchar("phone_number", { length: 16 }).notNull().unique(),
  phoneVerified: boolean("phone_verified").notNull().default(false),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  name: varchar("name").notNull(),
  username: varchar("username").notNull().unique(),
  passwordHash: varchar("password_hash").notNull(),
  photoUrl: varchar("photo_url"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const otpTable = pgTable("otps", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  codeHash: varchar("code_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  sendCount: integer("send_count").notNull().default(1),
  lastSentAt: timestamp("last_sent_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const requestStatus = pgEnum("request_status", [
  "pending",
  "accepted",
  "rejected",
]);

export const connectionRequests = pgTable(
  "connection_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    receiverId: uuid("receiver_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    status: requestStatus("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check("no_self_request", sql`${t.senderId} <> ${t.receiverId}`),
    uniqueIndex("unique_user_pair").on(
      sql`LEAST(${t.senderId}, ${t.receiverId})`,
      sql`GREATEST(${t.senderId},${t.receiverId})`,
    ),
    index("receiver_idx").on(t.receiverId),
  ],
);
