import WebSocket, { WebSocketServer } from "ws";

export const clients = new Map();

let wss;

if (process.env.NODE_ENV !== "test") {
  wss = new WebSocketServer({ port: 3002 });

  wss.on("connection", (ws, req) => {
    const url = new URL(req.url, "http://localhost");
    const jobId = url.searchParams.get("jobId");

    if (!jobId) return;

    clients.set(jobId, ws);

    ws.on("close", () => {
      clients.delete(jobId);
    });
  });

  console.log("WebSocket corriendo en 3002");
}