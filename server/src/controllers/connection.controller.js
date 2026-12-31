import { z } from "zod";
import AppError from "../utils/AppError.js";
import {
  sendConnectionRequest,
  getReceivedConnectionRequest,
  respondToRequest,
  getContacts,
  withdrawConnectionRequest,
  removeFromContact,
  sentRequestList,
} from "../services/connection.service.js";

export const sendRequest = async (req, res) => {
  const request = await sendConnectionRequest(req.body, req.userId);

  return res
    .status(200)
    .json({
      success: true,
      message: "Request send successfully",
      data: request,
    });
};

export const getRequests = async (req, res) => {
  const requests = await getReceivedConnectionRequest(req.userId);

  return res
    .status(200)
    .json({
      success: true,
      message: "Fetched all request successfully",
      data: requests,
    });
};

export const respondRequests = async (req, res) => {
  if (!z.uuid().safeParse(req.params.id).success) {
    throw new AppError("Invalid request id", 400);
  }
  const request = await respondToRequest(
    req.params.id,
    req.userId,
    req.body.action,
  );

  return res
    .status(200)
    .json({ success: true, message: "Request responded", data: request });
};

export const myContacts = async (req, res) => {
  const contacts = await getContacts(req.userId);
  return res.status(200).json({ success: true, data: contacts });
};

export const withdrawRequest = async (req, res) => {
  if (!z.uuid().safeParse(req.params.receiverId).success) {
    throw new AppError("Invalid request id", 400);
  }
  const deletedRequest = await withdrawConnectionRequest(
    req.params.receiverId,
    req.userId,
  );
  return res
    .status(200)
    .json({
      success: true,
      message: "Request withdrawn",
      data: deletedRequest,
    });
};

export const removeContact = async (req, res) => {
  if (!z.uuid().safeParse(req.params.userId).success) {
    throw new AppError("Invalid request id", 400);
  }

  const removedContact = await removeFromContact(req.params.userId, req.userId);

  return res
    .status(200)
    .json({
      success: true,
      message: "Removed from contact",
      data: removedContact,
    });
};

export const getSentRequests = async (req, res) => {
  const sentRequests = await sentRequestList(req.userId);
  return res
    .status(200)
    .json({
      success: true,
      message: "Fetched sent requests",
      data: sentRequests,
    });
};
