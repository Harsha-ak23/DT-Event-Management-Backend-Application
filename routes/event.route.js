import express from "express";
import {
  createEventController,
  getEventController,
  updateEventController,
  deleteEventController,
} from "../controllers/event.controller.js";
import { upload } from "../middleware/imageFile.js";

const router = express.Router();

// get event by Id / events by latest or all events
router.get("/events", getEventController);

// create event controller
router.post("/events", upload.any(), createEventController);

// update event controller
router.put("/events/:id", upload.any(), updateEventController);

// delete Event route
router.delete("/events/:id", deleteEventController);

export default router;
