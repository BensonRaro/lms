import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Single Mongoose connection instance used throughout
 * the application.
 */
let connection: mongoose.Connection | null = null;

// Register connection event listeners.
mongoose.connection.on("connected", () => {
  console.log("✅ MongoDB connected successfully");
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB connection error:", err.message);
});

mongoose.connection.on("disconnected", () => {
  console.log("🔌 MongoDB disconnected");
});

export async function connectDB(): Promise<mongoose.Connection> {
  if (connection?.readyState === 1) {
    return connection;
  }

  try {
    console.log("Connecting to MongoDB...");

    const conn = await mongoose.connect(env.MONGODB_URI, {
      autoIndex: env.NODE_ENV !== "production",

      // Give Atlas more time to discover a primary.
      serverSelectionTimeoutMS: 15000,

      // Timeout for individual TCP connections.
      connectTimeoutMS: 10000,
    });

    connection = conn.connection;

    return connection;
  } catch (error: unknown) {
    console.error("\n❌ MongoDB connection failed");

    if (error instanceof Error) {
      console.error("Message:", error.message);
      console.error("Error name:", error.name);
    }

    // Reveal individual MongoDB server errors.
    const mongoError = error as Error & {
      reason?: {
        servers?: Map<
          string,
          {
            type?: string;
            error?: Error;
          }
        >;
      };
    };

    if (mongoError.reason?.servers) {
      console.error("\n--- MongoDB Server Diagnostics ---");

      for (const [address, server] of mongoError.reason.servers) {
        console.error("\nServer:", address);
        console.error("Server type:", server.type);
        console.error("Server error:", server.error?.message);
        console.error("Error name:", server.error?.name);
      }
    }

    console.error("\nFull error:", error);

    process.exit(1);
  }
}

export async function disconnectDB(): Promise<void> {
  if (connection) {
    await mongoose.disconnect();
    connection = null;

    console.log("MongoDB disconnected successfully");
  }
}

export { mongoose };
