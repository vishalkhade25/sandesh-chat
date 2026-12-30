import { and, desc, eq, or } from "drizzle-orm";
import { db } from "../config/db.js";
import { connectionRequests, usersTable } from "../db/schema.js";
import AppError from "../utils/AppError.js";
import { id } from "zod/v4/locales";


async function canReach(senderId, receiverId) {
    return true; // rules baad mein yahan aayenge
}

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

    if (!(await canReach(senderId, receiverId))) {
        throw new AppError("User not found", 404);
    }

    try {

        const [existingRequest] = await db.select(
            {
                id: connectionRequests.id,
                senderId: connectionRequests.senderId,
                receiverId: connectionRequests.receiverId,
                status: connectionRequests.status,
                updatedAt : connectionRequests.updatedAt
            }
        ).from(connectionRequests).where(
            or(
                and(
                    eq(connectionRequests.senderId, senderId),
                    eq(connectionRequests.receiverId, receiverId)
                ),
                and(
                    eq(connectionRequests.senderId, receiverId),
                    eq(connectionRequests.receiverId, senderId)
                )
            )
        )

        if(existingRequest?.status === "accepted"){
            throw new AppError("You are already connected with this person",409);
        }
        
        if(existingRequest?.status === "pending"){
            if(existingRequest.senderId === senderId){
                throw new AppError("You have already sent request to this person", 409);
            }

            if(existingRequest.receiverId === senderId){
                throw new AppError("This user has already sent you a request", 409)
            }
        }
        
        if(existingRequest?.status === "rejected"){

            if(existingRequest.senderId === senderId){
                const now = new Date()
                const isCooldown  = now.getTime() - existingRequest.updatedAt.getTime() > 604800000 ? true : false;
                if(!isCooldown){
                    throw new AppError("Please try again later",429)
                }
            }
            const [updateRequest] = await db.update(connectionRequests)
            .set({
                senderId,
                receiverId,
                status: "pending",
                createdAt: new Date(),
            })
            .where(eq(connectionRequests.id, existingRequest.id))
            .returning({
                id : connectionRequests.id,
                status: connectionRequests.status
            });

            return updateRequest;
        }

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

export const withdrawConnectionRequest = async (receiverId, userId) => {
    const [withDrawnRequest] = await db.delete(connectionRequests).where(and(
        eq(connectionRequests.senderId, userId),
        eq(connectionRequests.receiverId, receiverId),
        eq(connectionRequests.status,"pending")
    )).returning({
        id : connectionRequests.id,
        receiverId : connectionRequests.receiverId,
    })

    if(!withDrawnRequest){
        throw new AppError("Request Failed", 404);
    }

    return withDrawnRequest
}

export const removeFromContact = async(contactId, userId) => {
    const [removedContact] = await db.delete(connectionRequests).where(
        and(
            eq(connectionRequests.status,"accepted"),
            or(
                and(
                    eq(connectionRequests.senderId, userId),
                    eq(connectionRequests.receiverId, contactId)
                ),
                and(
                    eq(connectionRequests.receiverId, userId),
                    eq(connectionRequests.senderId, contactId)
                )
            )
        )
    ).returning({
        id : connectionRequests.id
    });

    if(!removedContact){
        throw new AppError("Request Failed", 404);
    }

    return removedContact;
}

export const sentRequestList = async(userId) => {
    const sentRequest = await db.select({
        id : connectionRequests.id,
        receiverId : connectionRequests.receiverId,
        name : usersTable.name,
        username : usersTable.username,
        photoUrl : usersTable.photoUrl,
        status : connectionRequests.status,
        createdAt : connectionRequests.createdAt,
    }).from(connectionRequests)
    .innerJoin(
        usersTable,
        eq(connectionRequests.receiverId, usersTable.id)
    ).where(
        and(
            eq(connectionRequests.senderId, userId),
            eq(connectionRequests.status, "pending")
        )
    ).orderBy(desc(connectionRequests.createdAt));

    return sentRequest;
}