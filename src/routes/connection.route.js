import express from "express";
import {
  connectionSchema,
  actionSchema,
} from "../validators/connection.validator.js";
import validate from "../middlewares/validate.js";
import { auth } from "../middlewares/auth.js";
import {
  sendRequest,
  getRequests,
  respondRequests,
  myContacts,
  withdrawRequest,
  removeContact,
  getSentRequests,
} from "../controllers/connection.controller.js";

const connectionRoutes = express.Router();

connectionRoutes.post("/send", auth, validate(connectionSchema), sendRequest);
connectionRoutes.get("/requests", auth, getRequests);
connectionRoutes.patch(
  "/requests/:id",
  auth,
  validate(actionSchema),
  respondRequests,
);
connectionRoutes.get("/contacts", auth, myContacts);
connectionRoutes.get("/sent-requests", auth, getSentRequests);
connectionRoutes.delete("/withdraw/:receiverId", auth, withdrawRequest);
connectionRoutes.delete("/remove/:userId", auth, removeContact);

export default connectionRoutes;
