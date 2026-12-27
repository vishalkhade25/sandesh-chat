import bcrypt from "bcrypt";
import { db } from "../config/db.js";
import { usersTable } from "../db/schema.js";
import { eq, or } from "drizzle-orm";
import AppError from "../utils/AppError.js";

const registerUser = async (data) =>{
    const [existingUser] = await db.select().from(usersTable).where(or(eq(usersTable.username,data.username), eq(usersTable.email, data.email), eq(usersTable.phoneNumber, data.phoneNumber))).limit(1);

    if(existingUser){
        throw new AppError("Accounts details already in use", 409);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const [user] = await db.insert(usersTable).values({name: data.name, username: data.username, email: data.email, phoneNumber: data.phoneNumber, passwordHash}).returning({
        id: usersTable.id,
        name: usersTable.name,
        username: usersTable.username,
        email: usersTable.email,
    })

    return user;
}

export { registerUser }