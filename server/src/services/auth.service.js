import bcrypt from "bcrypt";
import { db } from "../config/db.js";
import { usersTable } from "../db/schema.js";
import { eq, or } from "drizzle-orm";
import AppError from "../utils/AppError.js";

export const registerUser = async (data) => {
  const [existingUser] = await db
    .select()
    .from(usersTable)
    .where(
      or(
        eq(usersTable.username, data.username),
        eq(usersTable.email, data.email),
        eq(usersTable.phoneNumber, data.phoneNumber),
      ),
    )
    .limit(1);

  if (existingUser) {
    throw new AppError("Accounts detail already in use", 409);
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(data.password, salt);

  const [user] = await db
    .insert(usersTable)
    .values({
      name: data.name,
      username: data.username,
      email: data.email,
      phoneNumber: data.phoneNumber,
      passwordHash,
    })
    .returning({
      id: usersTable.id,
      name: usersTable.name,
      username: usersTable.username,
      email: usersTable.email,
    });

  return user;
};

export const loginUser = async (data) => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, data.email))
    .limit(1);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const matched = await bcrypt.compare(data.password, user.passwordHash);

  if (!matched) {
    throw new AppError("Invalid Credentials", 401);
  }

  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
  };
};
