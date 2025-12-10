import { MongoClient } from "mongodb";

let db;

export async function connectDB() {
  try {
    const client = new MongoClient(process.env.MONGO_URL);
    await client.connect();
    db = client.db("dtAssignment");
    console.log("MongoDB connected");
  } catch (error) {
    console.log("Error in connectiong DB: ", error.message);
    process.exit(1);
  }
}

export function getDB() {
  return db;
}
