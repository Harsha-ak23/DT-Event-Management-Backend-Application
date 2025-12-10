import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import path from "path";

const COLLECTION = "events";

function toObjectId(id) {
  if (!id) throw new Error("id missing");
  if (!ObjectId.isValid(id)) throw new Error("invalid id format");
  return new ObjectId(id);
}

export const createEventController = async (req, res) => {
  try {
    const db = getDB();
    const event = req.body;
    const files = [];
    if (req.files && Array.isArray(req.files)) {
      for (const f of req.files) {
        files.push({
          fieldname: f.fieldname,
          originalname: f.originalname,
          filename: f.filename,
          path: path.relative(process.cwd(), f.path),
          size: f.size,
          mimetype: f.mimetype,
        });
      }
    }
    if (files.length) event.files = files;
    if (event.rigor_rank !== undefined) {
      const n = Number(event.rigor_rank);
      if (!Number.isNaN(n)) event.rigor_rank = n;
    }
    if (event.schedule) {
      const d = new Date(event.schedule);
      if (!isNaN(d)) event.schedule = d;
    }

    if (!event.type) {
      event.type = "event";
    }

    const result = await db.collection(COLLECTION).insertOne(event);
    return res.status(201).json({ success: true, id: result.insertedId });
  } catch (error) {
    console.error("Internal Server Error : ", error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// get event by Id / list of event by latest
export const getEventController = async (req, res) => {
  try {
    const db = getDB();
    const { id, type, limit = 10, page = 1 } = req.query;

    // get event by id
    if (id) {
      const oid = toObjectId(id);
      const event = await db.collection(COLLECTION).findOne({ _id: oid });

      if (!event)
        return res
          .status(404)
          .json({ success: false, error: "Event not found" });

      return res.status(200).json({ success: true, event });
    }

    // pagination
    const lim = Math.max(1, Math.min(100, Number(limit) || 10));
    const pg = Math.max(1, Number(page));
    const skip = (pg - 1) * lim;

    // latest Event
    if (type === "latest") {
      const items = await db
        .collection(COLLECTION)
        .find({ type: "event" })
        .sort({ schedule: -1, _id: -1 })
        .skip(skip)
        .limit(lim)
        .toArray();

      const total = await db
        .collection(COLLECTION)
        .countDocuments({ type: "event" });

      return res.status(200).json({
        success: true,
        events: items,
        meta: { total, page: pg, limit: lim },
      });
    }

    // all events
    const items = await db
      .collection(COLLECTION)
      .find({ type: "event" })
      .skip(skip)
      .limit(lim)
      .toArray();

    const total = await db
      .collection(COLLECTION)
      .countDocuments({ type: "event" });

    return res.status(200).json({
      success: true,
      events: items,
      meta: { total, page: pg, limit: lim },
    });
  } catch (error) {
    console.error("Get Event Error:", error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// update event controller
export const updateEventController = async (req, res) => {
  try {
    const db = getDB();
    const id = req.params.id;
    const oid = toObjectId(id);

    const updatedEvent = req.body;
    const updatedFiles = [];
    if (req.files && Array.isArray(req.files)) {
      for (const f of req.files) {
        updatedFiles.push({
          fieldname: f.fieldname,
          originalname: f.originalname,
          filename: f.filename,
          path: path.relative(process.cwd(), f.path),
          size: f.size,
          mimetype: f.mimetype,
        });
      }
    }
    if (updatedFiles.length) updatedEvent.files = updatedFiles;

    if (updatedEvent.rigor_rank !== undefined) {
      const n = Number(updatedEvent.rigor_rank);
      if (!Number.isNaN(n)) updatedEvent.rigor_rank = n;
    }
    if (updatedEvent.schedule) {
      const d = new Date(updatedEvent.schedule);
      if (!isNaN(d)) updatedEvent.schedule = d;
    }

    const result = await db
      .collection(COLLECTION)
      .findOneAndUpdate(
        { _id: oid },
        { $set: updatedEvent },
        { returnDocument: "after" }
      );

    return res.status(200).json({ success: true, event: result });
  } catch (error) {
    console.log("Internal Server Error : ", error.message);
    return res.status(400).json({ success: false, error: error.message });
  }
};

//delete event controller
export const deleteEventController = async (req, res) => {
  try {
    const db = getDB();
    const id = req.params.id;
    const oid = toObjectId(id);

    const result = await db
      .collection(COLLECTION)
      .findOneAndDelete({ _id: oid });
    if (!result) {
      return res.status(404).json({ success: false, error: "Event Not found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Event Deleted Successfully" });
  } catch (error) {
    console.error("Internal Server Error : ", error.message);
    return res.status(400).json({ success: false, error: error.message });
  }
};
