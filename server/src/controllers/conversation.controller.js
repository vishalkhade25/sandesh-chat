import { z } from "zod";
import {
  openDirectChat,
  sendMessage,
  getMessage,
  getChats
} from "../services/conversation.service.js";

export const openDirectChatHandler = async (req, res) => {
  const openChat = await openDirectChat(req.userId, req.body.userId);
  return openChat.isNew
    ? res.status(201).json({
        success: true,
        message: "Chat started successfully",
        data: {
          id: openChat.id,
        },
      })
    : res.status(200).json({
        success: true,
        message: "Chat opened successfully",
        data: {
          id: openChat.id,
        },
      });
};

export const sendMessageHandler = async (req, res) => {
  if (!z.uuid().safeParse(req.params.id).success) {
    throw new AppError("Invalid request id", 400);
  }

  const sentMessage = await sendMessage(
    req.params.id,
    req.userId,
    req.body.content,
  );

  return res
    .status(201)
    .json({ success: true, message: "message sent", data: sentMessage });
};

export const getMessageHandler = async (req, res) => {
  if (!z.uuid().safeParse(req.params.id).success) {
    throw new AppError("Invalid request id", 400);
  }

  const message = await getMessage(req.params.id, req.userId);

  return res
    .status(200)
    .json({ success: true, message: "messages fetched", data: message });
};

export const getChatsHandler = async(req,res)=>{
    const chats = await getChats(req.userId);
    return res
      .status(200)
      .json({ success: true, message: "chats fetched", data: chats });
}