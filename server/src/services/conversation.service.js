import { db } from "../config/db.js";
import { eq, or, and, desc, ne, inArray } from "drizzle-orm";
import {
  connectionRequests,
  conversationsTable,
  conversationMemberTable,
  messagesTable,
  usersTable,
} from "../db/schema.js";
import AppError from "../utils/AppError.js";

export const openDirectChat = async (userId, receiverId) => {
  if (userId === receiverId) {
    throw new AppError("Sender and Receiver can't be same", 400);
  }

  const [connection] = await db
    .select()
    .from(connectionRequests)
    .where(
      and(
        eq(connectionRequests.status, "accepted"),
        or(
          and(
            eq(connectionRequests.senderId, userId),
            eq(connectionRequests.receiverId, receiverId),
          ),
          and(
            eq(connectionRequests.receiverId, userId),
            eq(connectionRequests.senderId, receiverId),
          ),
        ),
      ),
    )
    .limit(1);

  if (!connection) {
    throw new AppError("No connection exists", 403);
  }

  const directKey = [userId, receiverId].sort().join("_");

  const [existingconversation] = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.directKey, directKey))
    .limit(1);

  if (!existingconversation) {
    const result = await db.transaction(async (tx) => {
      const [conversation] = await tx
        .insert(conversationsTable)
        .values({ type: "direct", directKey: directKey })
        .returning({
          id: conversationsTable.id,
        });

      await tx.insert(conversationMemberTable).values([
        { conversationId: conversation.id, userId: userId },
        { conversationId: conversation.id, userId: receiverId },
      ]);

      return conversation.id;
    });

    return { id: result, isNew: true };
  }

  return { id: existingconversation.id, isNew: false };
};

export const sendMessage = async (conversationId, senderId, content) => {
  const [member] = await db
    .select()
    .from(conversationMemberTable)
    .where(
      and(
        eq(conversationMemberTable.conversationId, conversationId),
        eq(conversationMemberTable.userId, senderId),
      ),
    );

  if (!member) {
    throw new AppError("You are not member of this conversation", 403);
  }

  const [message] = await db
    .insert(messagesTable)
    .values({
      conversationId: conversationId,
      senderId: senderId,
      content: content,
    })
    .returning({
      id: messagesTable.id,
      conversationId: messagesTable.conversationId,
      senderId: messagesTable.senderId,
      content: messagesTable.content,
      createdAt: messagesTable.createdAt,
    });

  return message;
};

export const getMessage = async (conversationId, userId) => {
  const [member] = await db
    .select()
    .from(conversationMemberTable)
    .where(
      and(
        eq(conversationMemberTable.conversationId, conversationId),
        eq(conversationMemberTable.userId, userId),
      ),
    );

  if (!member) {
    throw new AppError("You are not member of this conversation", 403);
  }

  const messages = await db
    .select({
      id: messagesTable.id,
      senderId: messagesTable.senderId,
      content: messagesTable.content,
      createdAt: messagesTable.createdAt,
    })
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conversationId))
    .orderBy(desc(messagesTable.createdAt))
    .limit(30);

  return messages.reverse();
};

export const getChats = async (userId) => {
  const conversationIds = await db
    .select({ conversationId: conversationMemberTable.conversationId })
    .from(conversationMemberTable)
    .where(eq(conversationMemberTable.userId, userId));

  if (conversationIds.length === 0) {
    return [];
  }

  const ids = conversationIds.map((item) => item.conversationId);

  const chats = await db
    .select({
      id: conversationMemberTable.conversationId,
      userId: usersTable.id,
      name: usersTable.name,
      username: usersTable.username,
      photoUrl: usersTable.photoUrl,
    })
    .from(conversationMemberTable)
    .innerJoin(usersTable, eq(conversationMemberTable.userId, usersTable.id))
    .where(
      and(
        inArray(conversationMemberTable.conversationId, ids),
        ne(conversationMemberTable.userId, userId),
      ),
    );

  return chats;
};
