import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;

  // Real-time goal simulation
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // Simulate a goal every 2 minutes for demo purposes
    const goalInterval = setInterval(() => {
      socket.emit("goal_notification", {
        id: Date.now().toString(),
        title: "جووووول للأهلي!",
        message: "هدف جديد للمارد الأحمر! 🔥🦅",
        time: "الآن",
        type: "GOAL",
      });
    }, 120000);

    socket.on("disconnect", () => {
      clearInterval(goalInterval);
      console.log("User disconnected");
    });
  });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Al Ahly Pulse Server is running" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
