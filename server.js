const WebSocket = require("ws");
const http = require("http");

const PORT = process.env.PORT || 8080;
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Lunar Phases online server is running.");
});
const wss = new WebSocket.Server({ server });
const rooms = new Map();

function send(ws, data) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  do {
    code = Array.from({length: 6}, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  } while (rooms.has(code));
  return code;
}
function removeClient(ws) {
  const room = rooms.get(ws.roomId);
  if (!room) return;
  if (room.host === ws) {
    send(room.guest, {type:"peerLeft"});
    rooms.delete(ws.roomId);
  } else if (room.guest === ws) {
    room.guest = null;
    send(room.host, {type:"peerLeft"});
  }
}
wss.on("connection", (ws) => {
  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }

    if (msg.type === "create") {
      if (ws.roomId) removeClient(ws);
      const roomId = makeCode();
      rooms.set(roomId, {host: ws, guest: null, latestState: null});
      ws.roomId = roomId;
      ws.role = 1;
      send(ws, {type:"created", roomId});
      return;
    }
    if (msg.type === "join") {
      const roomId = String(msg.roomId || "").toUpperCase();
      const room = rooms.get(roomId);
      if (!room || room.guest || room.host === ws) {
        send(ws, {type:"error", message:"ルームが存在しないか、すでに満員です。"});
        return;
      }
      if (ws.roomId) removeClient(ws);
      room.guest = ws;
      ws.roomId = roomId;
      ws.role = 2;
      send(ws, {type:"joined", roomId});
      send(room.host, {type:"peerJoined"});

      // ホストが先に試合状態を送っていた場合、参加直後のゲストにも再送する。
      if (room.latestState) {
        send(ws, {type:"state", state: room.latestState});
      }
      return;
    }

    const room = rooms.get(ws.roomId);
    if (!room) {
      send(ws, {type:"error", message:"ルームに参加していません。"});
      return;
    }

    if (msg.type === "state" && ws === room.host && msg.state) {
      const st = msg.state;
      // P2には盤面・スコア・手番とP2自身の手札だけを配信する。
      const safeState = {
        selectedBoardIdx: st.selectedBoardIdx,
        cells: st.cells,
        scores: st.scores,
        currentPlayer: st.currentPlayer,
        gameState: st.gameState,
        statusMessage: st.statusMessage,
        highlightNodes: st.highlightNodes,
        highlightEdges: st.highlightEdges,
        animTimer: st.animTimer,
        ownHand: Array.isArray(st.hands && st.hands[2]) ? st.hands[2] : [],
        // 旧クライアントの受信チェックとの互換性を保ちつつ、P1の手札は送らない。
        hands: {
          2: Array.isArray(st.hands && st.hands[2]) ? st.hands[2] : []
        }
      };
      room.latestState = safeState;
      send(room.guest, {type:"state", state:safeState});
      return;
    }

    if (msg.type === "action" && ws === room.guest) {
      send(room.host, {type:"action", action:msg.action, nodeIdx:msg.nodeIdx, cardIdx:msg.cardIdx});
    }
  });

  ws.on("close", () => removeClient(ws));
  ws.on("error", () => removeClient(ws));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Lunar Phases server listening on ${PORT}`);
});
