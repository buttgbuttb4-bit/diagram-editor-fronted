// server.js (ESM version)
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import diagramRoutes from "./routes/diagramRoutes.js";

console.log("🚀 Server.js file started (ESM)...");

// Load environment variables
dotenv.config();

console.log("📋 After dotenv, MONGODB_URI =", process.env.MONGODB_URI);

const app = express();

// Prefer .env PORT but default 5001 to avoid EADDRINUSE
const PORT = process.env.PORT || 5001;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/diagram-editor";

console.log("🔧 PORT =", PORT);
console.log("🗄️ MONGODB_URI =", MONGODB_URI);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic route
app.get("/", (req, res) => {
  res.json({
    message: "Diagram Editor API running",
    status: "active",
    timestamp: new Date().toISOString(),
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Server is healthy",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

// Try to load diagram routes
app.use("/api/diagrams", diagramRoutes);
console.log("✅ Diagram routes loaded successfully");

// MongoDB Connection with better error handling
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("🔗 Mongoose connected to MongoDB");
    console.log("✅ MongoDB connected successfully!");
    console.log(`📊 Database: ${MONGODB_URI}`);

    // Start server after successful DB connection
    const server = app.listen(PORT, () => {
      console.log(`🌐 Server running on port ${PORT}`);
      console.log(`📍 URL: http://localhost:${PORT}`);
      console.log("=====================================");
    });

    // Graceful shutdown signals
    const shutdown = async (signal) => {
      console.log(`\n🛑 Received ${signal}, shutting down gracefully...`);
      server.close(async () => {
        try {
          await mongoose.connection.close();
          console.log("✅ MongoDB connection closed");
          process.exit(0);
        } catch (error) {
          console.error("❌ Error during shutdown:", error);
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    console.error("💡 Please make sure MongoDB is running on your system");
    process.exit(1);
  });

// MongoDB connection events
mongoose.connection.on("error", (err) => {
  console.error("❌ Mongoose connection error:", err);
});

mongoose.connection.on("disconnected", () => {
  console.log("⚠️ Mongoose disconnected from MongoDB");
});

export default app;