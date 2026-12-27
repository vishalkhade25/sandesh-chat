import { uuid,boolean, integer, pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  phoneNumber: varchar("phone_number",{length : 16}).notNull().unique(),
  phoneVerified: boolean("phone_verified").notNull().default(false),
  email : text("email").notNull().unique(),
  emailVerified : boolean("email_verified").notNull().default(false),
  name: varchar("name").notNull(),
  username : varchar("username").notNull().unique(),
  passwordHash: varchar("password_hash").notNull(),
  photoUrl : varchar("photo_url"),
  createdAt : timestamp("created_at",{ withTimezone: true }).defaultNow().notNull()
});

export const otpTable = pgTable("otps",{
  id : uuid("id").primaryKey().defaultRandom(),
  userId : uuid("user_id").notNull().unique().references(()=>usersTable.id, {onDelete:"cascade"}),
  codeHash : varchar("code_hash").notNull(),
  expiresAt : timestamp("expires_at",{ withTimezone: true }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  sendCount : integer("send_count").notNull().default(1),
  lastSentAt : timestamp("last_sent_at",{ withTimezone: true }).notNull().defaultNow(),
  createdAt : timestamp("created_at",{ withTimezone: true }).defaultNow().notNull(),
})