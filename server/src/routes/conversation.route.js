import express from "express";
import { auth } from "../middlewares/auth.js";
import {
  directChatSchema,
  sendMessageSchema,
} from "../validators/conversation.validator.js";
import validate from "../middlewares/validate.js";
import {
  openDirectChatHandler,
  sendMessageHandler,
  getMessageHandler,
  getChatsHandler,
} from "../controllers/conversation.controller.js";

const conversationRoutes = express.Router();

conversationRoutes.post(
  "/direct",
  auth,
  validate(directChatSchema),
  openDirectChatHandler,
);

conversationRoutes.post(
  "/:id/messages",
  auth,
  validate(sendMessageSchema),
  sendMessageHandler,
);

conversationRoutes.get("/:id/messages", auth, getMessageHandler);
conversationRoutes.get("/", auth, getChatsHandler);

export default conversationRoutes;
