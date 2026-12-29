import { and, desc, eq, or } from "drizzle-orm";
import { db } from "../config/db.js";
import { connectionRequests, usersTable } from "../db/schema.js";
import AppError from "../utils/AppError.js";
import { id } from "zod/v4/locales";

export const sendConnectionRequest = async (data, senderId) =>{
    const username = data.username;
    const [receiver] = await db.select({id : usersTable.id}).from(usersTable).where(eq(usersTable.username, username)).limit(1);
    const receiverId = receiver?.id;

    if(!receiverId){
        throw new AppError("User not found",404);
    }

    if(receiverId === senderId){
        throw new AppError("You can't send a request to yourself", 400);
    }

    async function canReach(senderId, receiverId) {
        return true; // rules baad mein yahan aayenge
    }

    if (!(await canReach(senderId, receiverId))) {
        throw new AppError("User not found", 404);
    }

    try {
        const [request] = await db.insert(connectionRequests).values({senderId, receiverId}).returning({
            id : connectionRequests.id,
            status: connectionRequests.status
        });

        return request;

    } catch (error) {
        const code = error.cause?.code ?? error.code;

        if (code === "23505") {
            throw new AppError("Request already exists", 409);
        }

        throw error;
    }
}

export const getReceivedConnectionRequest = async (userId) =>{
    const requests = await db.select({
        id : connectionRequests.id,
        createdAt : connectionRequests.createdAt,
        username : usersTable.username,
        name : usersTable.name,
        photoUrl : usersTable.photoUrl
    }).from(connectionRequests)
    .innerJoin(usersTable,
        eq(connectionRequests.senderId,
            usersTable.id
        )).
        where(and
            (eq
                (connectionRequests.receiverId, userId),
                eq(connectionRequests.status, "pending")
            )
        ).orderBy(desc(connectionRequests.createdAt));
    
    return requests;
}

export const respondToRequest = async (requestId, userId ,action) =>{
    const status = action === "accept" ? "accepted" : "rejected";
    const [respondedRequest] = await db.update(connectionRequests).set({status:status}).where(and(eq(connectionRequests.id, requestId),eq(connectionRequests.receiverId, userId), eq(connectionRequests.status,"pending"))).returning({
        id : connectionRequests.id,
        status: connectionRequests.status
    });

    if(!respondedRequest){
        throw new AppError("Request Not Found",404);
    }

    return respondedRequest;
} 

export const getContacts = async (userId) => {
    return db
        .select({
            id: usersTable.id,
            name: usersTable.name,
            username: usersTable.username,
            photoUrl: usersTable.photoUrl,
        })
        .from(connectionRequests)
        .innerJoin(usersTable, or(
            and(
                eq(connectionRequests.senderId, userId),
                eq(usersTable.id, connectionRequests.receiverId)
            ),
            and(
                eq(connectionRequests.receiverId, userId),
                eq(usersTable.id, connectionRequests.senderId)
            )
        ))
        .where(eq(connectionRequests.status, "accepted"));
};