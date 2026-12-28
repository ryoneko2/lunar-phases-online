// ==========================================
// 月の満ち欠け 2人対戦ゲーム (p5.js 完全版)
// ==========================================

const PHASE_NAMES = ["新月", "三日月", "上弦", "十三夜", "満月", "寝待月", "下弦", "暁月"];

// 全9種類の盤面レイアウト（座標は 0.0〜1.0 の比率）
const BOARDS = [
  {
    name: "1. 標準グリッド (3×3)",
    nodes: [
      {x:0.22,y:0.22},{x:0.50,y:0.22},{x:0.78,y:0.22},
      {x:0.22,y:0.50},{x:0.50,y:0.50},{x:0.78,y:0.50},
      {x:0.22,y:0.78},{x:0.50,y:0.78},{x:0.78,y:0.78}
    ],
    edges: [[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[0,3],[3,6],[1,4],[4,7],[2,5],[5,8]]
  },
  {
    name: "2. 十字コンステレーション",
    nodes: [
      {x:0.50,y:0.15},{x:0.50,y:0.36},{x:0.18,y:0.50},{x:0.36,y:0.50},
      {x:0.50,y:0.50},{x:0.64,y:0.50},{x:0.82,y:0.50},{x:0.50,y:0.64},{x:0.50,y:0.85}
    ],
    edges: [[0,1],[1,4],[4,7],[7,8],[2,3],[3,4],[4,5],[5,6],[1,3],[1,5],[7,3],[7,5]]
  },
  {
    name: "3. ダイヤ・プリズム",
    nodes: [
      {x:0.50,y:0.14},{x:0.30,y:0.33},{x:0.70,y:0.33},{x:0.14,y:0.50},
      {x:0.50,y:0.50},{x:0.86,y:0.50},{x:0.30,y:0.67},{x:0.70,y:0.67},{x:0.50,y:0.86}
    ],
    edges: [[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[4,6],[4,7],[5,7],[6,8],[7,8]]
  },
  {
    name: "4. クレセント・リング",
    nodes: [
      {x:0.50,y:0.14},{x:0.76,y:0.24},{x:0.86,y:0.50},{x:0.76,y:0.76},
      {x:0.50,y:0.86},{x:0.24,y:0.76},{x:0.14,y:0.50},{x:0.24,y:0.24},{x:0.50,y:0.50}
    ],
    edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[0,8],[2,8],[4,8],[6,8]]
  },
  {
    name: "5. 五芒星スター",
    nodes: [
      {x:0.50,y:0.12},{x:0.86,y:0.38},{x:0.72,y:0.84},{x:0.28,y:0.84},{x:0.14,y:0.38},
      {x:0.50,y:0.34},{x:0.66,y:0.46},{x:0.60,y:0.66},{x:0.40,y:0.66},{x:0.34,y:0.46}
    ],
    edges: [[0,5],[1,6],[2,7],[3,8],[4,9],[5,6],[6,7],[7,8],[8,9],[9,5],[5,7],[6,8],[7,9],[8,5],[9,6]]
  },
  {
    name: "6. 砂時計アワーグラス",
    nodes: [
      {x:0.22,y:0.16},{x:0.50,y:0.16},{x:0.78,y:0.16},
      {x:0.34,y:0.35},{x:0.66,y:0.35},{x:0.50,y:0.50},
      {x:0.34,y:0.65},{x:0.66,y:0.65},
      {x:0.22,y:0.84},{x:0.50,y:0.84},{x:0.78,y:0.84}
    ],
    edges: [[0,1],[1,2],[0,3],[1,3],[1,4],[2,4],[3,4],[3,5],[4,5],[5,6],[5,7],[6,7],[6,8],[6,9],[7,9],[7,10],[8,9],[9,10]]
  },
  {
    name: "7. ワイド・グリッド (4×3)",
    nodes: [
      {x:0.16,y:0.22},{x:0.39,y:0.22},{x:0.61,y:0.22},{x:0.84,y:0.22},
      {x:0.16,y:0.50},{x:0.39,y:0.50},{x:0.61,y:0.50},{x:0.84,y:0.50},
      {x:0.16,y:0.78},{x:0.39,y:0.78},{x:0.61,y:0.78},{x:0.84,y:0.78}
    ],
    edges: [
      [0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[8,9],[9,10],[10,11],
      [0,4],[4,8],[1,5],[5,9],[2,6],[6,10],[3,7],[7,11]
    ]
  },
  {
    name: "8. ダブル・ヘキサゴン",
    nodes: [
      {x:0.32,y:0.17},{x:0.68,y:0.17},{x:0.16,y:0.40},{x:0.50,y:0.40},{x:0.84,y:0.40},
      {x:0.16,y:0.64},{x:0.50,y:0.64},{x:0.84,y:0.64},{x:0.32,y:0.86},{x:0.68,y:0.86}
    ],
    edges: [
      [0,1],[0,2],[0,3],[1,3],[1,4],[2,3],[3,4],[2,5],[3,6],[4,7],
      [5,6],[6,7],[5,8],[6,8],[6,9],[7,9],[8,9]
    ]
  },
  {
    name: "9. 満月の大星座 (13ノード)",
    nodes: [
      {x:0.50,y:0.12},{x:0.25,y:0.24},{x:0.75,y:0.24},{x:0.50,y:0.32},
      {x:0.14,y:0.50},{x:0.34,y:0.50},{x:0.50,y:0.50},{x:0.66,y:0.50},{x:0.86,y:0.50},
      {x:0.50,y:0.68},{x:0.25,y:0.76},{x:0.75,y:0.76},{x:0.50,y:0.88}
    ],
    edges: [
      [0,1],[0,2],[0,3],[1,3],[2,3],[1,4],[1,5],[2,7],[2,8],[3,5],[3,6],[3,7],
      [4,5],[5,6],[6,7],[7,8],[4,10],[5,10],[5,9],[6,9],[7,9],[7,11],[8,11],
      [9,10],[9,11],[9,12],[10,12],[11,12]
    ]
  }
];

// ゲーム状態管理
let gameState = "SELECT_BOARD"; // SELECT_BOARD, PASS_TURN, PLAY, COMBO_ANIM, GAME_OVER
let selectedBoardIdx = 0;
let cells = [];
let hands = { 1: [], 2: [] };
let scores = { 1: 0, 2: 0 };
let currentPlayer = 1;
let selectedCardIdx = null;

// オンライン対戦
// Render等にserver.jsを公開した後、ここを https://あなたのサーバーURL に変更してください。
const ONLINE_SERVER_URL = "wss://lunar-phases-online.onrender.com";
let onlineSocket = null;
let onlineMode = false;
let onlineMyPlayer = 0;
let onlineRoomId = "";
let onlineConnected = false;
let onlineLastSync = 0;

// 演出・テンポ制御用
let statusMessage = "";
let highlightNodes = new Set();
let highlightEdges = new Set();
let animTimer = 0;
const ANIM_DURATION = 95; // 約1.6秒（60fps換算）のゆったり演出

// レイアウト定数
const BOARD_AREA = { x: 80, y: 95, size: 440 };

function setup() {
  // 画面幅に合わせてキャンバスを縮小表示。内部座標は600×740のまま維持する。
  const canvas = createCanvas(600, 740);

  // iPhone/iPad向けにPointer EventsとTouch Eventsの両方を登録する。
  // iOS Safariでは環境や表示方法によってpointerdownが届かない場合があるため、
  // touchstartも常に併用する。handleCanvasTouchPoint内で同一タップの重複を防ぐ。
  canvas.elt.addEventListener("pointerdown", handleCanvasPointerDown, {
    passive: false,
    capture: true
  });
  canvas.elt.addEventListener("touchstart", handleCanvasTouchStart, {
    passive: false,
    capture: true
  });

  canvas.elt.style.display = "block";
  canvas.elt.style.width = "min(100vw, 600px)";
  canvas.elt.style.height = "auto";
  canvas.elt.style.maxWidth = "100%";
  canvas.elt.style.touchAction = "none";
  canvas.elt.style.userSelect = "none";
  canvas.elt.style.webkitUserSelect = "none";
  document.documentElement.style.margin = "0";
  document.documentElement.style.padding = "0";
  document.body.style.margin = "0";
  document.body.style.padding = "0";
  document.body.style.width = "100%";
  document.body.style.overflowX = "hidden";
  document.body.style.background = "#0f172a";
  document.body.style.display = "flex";
  document.body.style.flexDirection = "column";
  document.body.style.alignItems = "center";
  document.body.style.minHeight = "100vh";
  textAlign(CENTER, CENTER);

  // オンライン対戦用の接続パネル
  const panel = createDiv().style("margin", "8px auto").style("text-align", "center");
  panel.style("width", "min(100vw, 600px)");
  panel.style("max-width", "100%");
  panel.style("box-sizing", "border-box");
  panel.style("padding", "0 6px 10px");
  const createBtn = createButton("オンライン部屋を作成");
  createBtn.parent(panel);
  createBtn.mousePressed(createOnlineRoom);
  createBtn.style("margin", "4px").style("padding", "12px 14px").style("min-height", "44px").style("font-size", "14px");
  const joinInput = createInput("");
  joinInput.parent(panel);
  joinInput.attribute("placeholder", "ルームコード");
  joinInput.attribute("maxlength", "6");
  joinInput.style("width", "min(110px, 28vw)").style("padding", "10px 6px").style("min-height", "20px").style("font-size", "16px").style("box-sizing", "border-box");
  const joinBtn = createButton("コードで参加");
  joinBtn.parent(panel);
  joinBtn.mousePressed(() => joinOnlineRoom(joinInput.value()));
  joinBtn.style("margin", "4px").style("padding", "12px 14px").style("min-height", "44px").style("font-size", "14px");
  const leaveBtn = createButton("オンライン退出");
  leaveBtn.parent(panel);
  leaveBtn.mousePressed(leaveOnlineRoom);
  leaveBtn.style("margin", "4px").style("padding", "12px 14px").style("min-height", "44px").style("font-size", "14px");
}

function draw() {
  background(15, 23, 42);

  if (gameState === "SELECT_BOARD") {
    drawBoardSelectionScreen();
  } else if (gameState === "ONLINE_WAIT") {
    drawOnlineWaitScreen();
  } else {
    drawGameScreen();
  }
}

function drawOnlineWaitScreen() {
  background(15, 23, 42);
  fill(248, 250, 252); textSize(27); textStyle(BOLD);
  text("オンライン対戦", width / 2, 170);
  fill(250, 204, 21); textSize(20);
  text("ルームコード： " + onlineRoomId, width / 2, 235);
  fill(148, 163, 184); textSize(15); textStyle(NORMAL);
  text(onlineMyPlayer === 1 ? "相手の参加を待っています…" : "ホストが対戦を開始するのを待っています…", width / 2, 290);
  text("この画面を閉じずにお待ちください。", width / 2, 325);
  fill(56, 189, 248); textSize(13);
  text("接続状態： " + (onlineConnected ? "接続中" : "切断"), width / 2, 370);
}

// ==========================================
// 1. 盤面選択画面
// ==========================================
function drawBoardSelectionScreen() {
  noStroke();
  for (let i = 0; i < 55; i++) {
    let sx = (i * 97 + 31) % width, sy = (i * 53 + 17) % height;
    fill(180, 205, 255, 35 + (i % 4) * 18);
    circle(sx, sy, i % 7 === 0 ? 2.2 : 1.1);
  }
  fill(248, 250, 252); textSize(27); textStyle(BOLD);
  text("月の満ち欠け", width / 2, 42);
  fill(148, 163, 184); textSize(12); textStyle(NORMAL);
  text("LUNAR PHASES  ·  2 PLAYER STRATEGY", width / 2, 67);
  fill(250, 204, 21); textSize(14); text("対戦する盤面を選択", width / 2, 91);

  for (let i = 0; i < BOARDS.length; i++) {
    let col = i % 2, row = floor(i / 2);
    let bx = 28 + col * 274, by = 112 + row * 91, bw = 258, bh = 76;
    let isHover = mouseX > bx && mouseX < bx + bw && mouseY > by && mouseY < by + bh;
    fill(isHover ? color(37, 55, 91, 245) : color(20, 30, 53, 230));
    stroke(isHover ? color(250, 204, 21) : color(72, 91, 130, 150));
    strokeWeight(isHover ? 2 : 1); rect(bx, by, bw, bh, 14);
    noStroke(); fill(isHover ? color(250, 204, 21) : color(125, 160, 220));
    textSize(11); textStyle(BOLD); text("BOARD  " + String(i + 1).padStart(2, "0"), bx + 44, by + 19);
    fill(241, 245, 249); textSize(13); textStyle(BOLD);
    text(BOARDS[i].name.replace(/^\d+\. /, ""), bx + bw / 2, by + 43);
    fill(100, 116, 139); textSize(10); textStyle(NORMAL);
    text(BOARDS[i].nodes.length + " NODES  ·  " + BOARDS[i].edges.length + " CONNECTIONS", bx + bw / 2, by + 62);
  }
  // ランダム選択ボタン
  const randomBtn = { x: 180, y: 570, w: 240, h: 44 };
  const randomHover = mouseX > randomBtn.x && mouseX < randomBtn.x + randomBtn.w &&
                      mouseY > randomBtn.y && mouseY < randomBtn.y + randomBtn.h;
  fill(randomHover ? color(180, 83, 9) : color(146, 64, 14));
  stroke(randomHover ? color(253, 224, 71) : color(217, 119, 6));
  strokeWeight(randomHover ? 2.5 : 1.5);
  rect(randomBtn.x, randomBtn.y, randomBtn.w, randomBtn.h, 12);
  noStroke();
  fill(255, 251, 235);
  textSize(15);
  textStyle(BOLD);
  text("🎲 ランダムで盤面を選ぶ", width / 2, randomBtn.y + randomBtn.h / 2);

  fill(148, 163, 184); textSize(11); textStyle(NORMAL);
  text("月相をつなぎ、役を作って盤面を奪い合おう。", width / 2, 635);
  fill(100, 116, 139); textSize(10);
  text("同じ月相 +1  /  満月ペア +2  /  3枚以上のサイクル +1点/枚", width / 2, 658);
  text("手札は相手に見えないよう、交代時に画面を渡します。", width / 2, 679);
}

// ==========================================
// 2. メインゲーム画面
// ==========================================
function drawGameScreen() {
  const board = BOARDS[selectedBoardIdx];

  // 上部スコアバー
  drawHeader(board.name);

  // 盤面枠
  fill(22, 32, 56, 200);
  stroke(51, 65, 85);
  strokeWeight(1.5);
  rect(BOARD_AREA.x - 20, BOARD_AREA.y - 15, BOARD_AREA.size + 40, BOARD_AREA.size + 30, 20);
  noStroke(); fill(99, 102, 241, 10);
  circle(BOARD_AREA.x + BOARD_AREA.size / 2, BOARD_AREA.y + BOARD_AREA.size / 2, BOARD_AREA.size * 1.1);

  // エッジ（接続線）の描画
  for (let eIdx = 0; eIdx < board.edges.length; eIdx++) {
    let [u, v] = board.edges[eIdx];
    let p1 = getNodeScreenPos(board.nodes[u]);
    let p2 = getNodeScreenPos(board.nodes[v]);

    if (highlightEdges.has(eIdx)) {
      stroke(250, 204, 21);
      strokeWeight(6);
    } else {
      stroke(83, 105, 148, 170);
      strokeWeight(2.2);
    }
    line(p1.x, p1.y, p2.x, p2.y);
  }

  // ノード（マス）の描画
  for (let i = 0; i < board.nodes.length; i++) {
    let pos = getNodeScreenPos(board.nodes[i]);
    let cell = cells[i];
    let isHover = dist(mouseX, mouseY, pos.x, pos.y) < 26 && cell.phase === -1 && gameState === "PLAY";

    // マスの背景と枠線
    if (cell.owner === 1) {
      fill(12, 74, 110);
      stroke(56, 189, 248);
    } else if (cell.owner === 2) {
      fill(131, 24, 67);
      stroke(244, 114, 182);
    } else {
      fill(30, 41, 59);
      stroke(isHover ? color(250, 204, 21) : color(100, 116, 139));
    }

    if (highlightNodes.has(i)) {
      stroke(250, 204, 21);
      strokeWeight(4);
    } else {
      strokeWeight(2.5);
    }

    let r = highlightNodes.has(i) ? 58 : (isHover ? 52 : 48);
    circle(pos.x, pos.y, r);

    // 月相の描画
    if (cell.phase !== -1) {
      drawMoonGraphic(pos.x, pos.y, 30, cell.phase);
    }
  }

  // アニメーション進行管理（ゆっくりしたテンポ）
  if (gameState === "COMBO_ANIM") {
    animTimer--;
    if (animTimer <= 0) {
      highlightNodes.clear();
      highlightEdges.clear();
      if (cells.every(c => c.phase !== -1)) {
        finishGame();
      } else {
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        gameState = "PASS_TURN";
        if (onlineMode && onlineMyPlayer === 1) broadcastGameState();
      }
    }
  }

  // 下部手札＆手番交代ガードエリア
  drawHandArea();
}

function drawHeader(boardTitle) {
  // スコアパネル
  fill(15, 23, 42);
  stroke(51, 65, 85);
  strokeWeight(1);
  rect(18, 12, width - 36, 42, 13);

  noStroke();
  textSize(15);
  textStyle(BOLD);
  fill(56, 189, 248);
  text(`プレイヤー1 (青): ${scores[1]}点`, 125, 33);

  fill(148, 163, 184);
  textSize(12);
  textStyle(NORMAL);
  text(boardTitle, width / 2, 33);

  textSize(15);
  textStyle(BOLD);
  fill(244, 114, 182);
  text(`プレイヤー2 (赤): ${scores[2]}点`, width - 125, 33);

  // ステータスバナー
  fill(250, 204, 21, 25);
  stroke(250, 204, 21, 90);
  rect(18, 62, width - 36, 30, 10);
  noStroke();
  fill(250, 204, 21);
  textSize(13);
  text(statusMessage, width / 2, 72);
}

function drawHandArea() {
  let areaY = 560;
  noStroke(); fill(12, 19, 36, 220); rect(18, 548, width - 36, 178, 18);
  stroke(51, 65, 85, 130); noFill(); rect(18, 548, width - 36, 178, 18);

  if (gameState === "GAME_OVER") {
    fill(30, 41, 59);
    stroke(250, 204, 21);
    strokeWeight(2);
    rect(40, areaY, width - 80, 150, 14);

    noStroke();
    fill(250, 204, 21);
    textSize(20);
    textStyle(BOLD);
    let resultText = scores[1] > scores[2] ? "🏆 プレイヤー1（青）の勝利！"
                   : scores[2] > scores[1] ? "🏆 プレイヤー2（赤）の勝利！"
                   : "🤝 引き分け！";
    text(resultText, width / 2, areaY + 45);

    fill(248, 250, 252);
    textSize(14);
    textStyle(NORMAL);
    text(`最終スコア — P1: ${scores[1]}点  vs  P2: ${scores[2]}点`, width / 2, areaY + 78);

    fill(37, 99, 235);
    rect(width / 2 - 110, areaY + 100, 220, 36, 10);
    fill(255);
    textSize(14);
    text("盤面選択へ戻る", width / 2, areaY + 118);
    return;
  }

  // オンライン対戦では、手番に関係なく自分の手札だけを常時表示する。
  if (onlineMode) {
    const myHand = hands[onlineMyPlayer] || [];
    noStroke();
    fill(148, 163, 184);
    textSize(13);
    textStyle(NORMAL);
    text(`あなたの手札（プレイヤー${onlineMyPlayer}）`, width / 2, areaY + 12);

    if (gameState === "PASS_TURN") {
      if (currentPlayer === onlineMyPlayer) {
        fill(onlineMyPlayer === 1 ? color(2, 132, 199) : color(219, 39, 119));
        noStroke();
        rect(width / 2 - 120, areaY + 24, 240, 24, 8);
        fill(255);
        textSize(12);
        textStyle(BOLD);
        text("手番を開始する（手札は表示中）", width / 2, areaY + 36);
      } else {
        fill(148, 163, 184);
        textSize(12);
        text("相手の手番です。あなたの手札は表示されています。", width / 2, areaY + 40);
      }
    } else if (gameState === "COMBO_ANIM") {
      fill(148, 163, 184);
      textSize(12);
      text("役を確認中…", width / 2, areaY + 40);
    } else if (gameState === "PLAY") {
      fill(148, 163, 184);
      textSize(12);
      text(currentPlayer === onlineMyPlayer ? "あなたの番です。カードを選んで盤面に配置" : "相手が操作中です。", width / 2, areaY + 40);
    }

    const cardW = 92, cardH = 108, gap = 24;
    const startX = width / 2 - (cardW * 3 + gap * 2) / 2;
    const cardY = areaY + 50;
    for (let i = 0; i < 3; i++) {
      const cx = startX + i * (cardW + gap);
      const phase = myHand[i];
      const isSel = selectedCardIdx === i && gameState === "PLAY" && currentPlayer === onlineMyPlayer;
      const cy = cardY - (isSel ? 6 : 0);

      fill(isSel ? color(39, 53, 79) : color(30, 41, 59));
      stroke(isSel ? color(250, 204, 21) : color(71, 85, 105));
      strokeWeight(isSel ? 2.5 : 1.5);
      rect(cx, cy, cardW, cardH, 12);

      if (Number.isInteger(phase)) {
        drawMoonGraphic(cx + cardW / 2, cy + 43, 40, phase);
        noStroke();
        fill(226, 232, 240);
        textSize(12);
        text(PHASE_NAMES[phase], cx + cardW / 2, cy + 88);
      } else {
        noStroke();
        fill(100, 116, 139);
        textSize(12);
        text("受信待ち", cx + cardW / 2, cy + 54);
      }
    }
    return;
  }

  // オフライン対戦では、従来どおり手番交代時に手札を隠す。
  if (gameState === "PASS_TURN") {
    fill(30, 41, 59);
    stroke(currentPlayer === 1 ? color(56, 189, 248) : color(244, 114, 182));
    strokeWeight(2);
    rect(40, areaY, width - 80, 150, 14);

    noStroke();
    fill(248, 250, 252);
    textSize(17);
    textStyle(BOLD);
    text(`次は プレイヤー${currentPlayer}（${currentPlayer === 1 ? "青" : "赤"}）の番です`, width / 2, areaY + 42);

    textStyle(NORMAL);
    textSize(13);
    fill(148, 163, 184);
    text("相手が画面を見ていないことを確認して、下のボタンを押してください", width / 2, areaY + 72);

    let btnW = 240, btnH = 40;
    let btnX = width / 2 - btnW / 2, btnY = areaY + 95;
    fill(currentPlayer === 1 ? color(2, 132, 199) : color(219, 39, 119));
    rect(btnX, btnY, btnW, btnH, 10);
    fill(255);
    textSize(14);
    textStyle(BOLD);
    text(`プレイヤー${currentPlayer} の手札を表示する`, width / 2, btnY + btnH / 2);
    return;
  }

  noStroke();
  fill(148, 163, 184);
  textSize(13);
  textStyle(NORMAL);
  text(`プレイヤー${currentPlayer}（${currentPlayer === 1 ? "青" : "赤"}）の手札 — カードを選んで盤面に配置`, width / 2, areaY + 12);

  let hand = hands[currentPlayer];
  let cardW = 92, cardH = 112, gap = 24;
  let startX = width / 2 - (cardW * 3 + gap * 2) / 2;

  for (let i = 0; i < 3; i++) {
    let cx = startX + i * (cardW + gap);
    let cy = areaY + 30 - (selectedCardIdx === i ? 10 : 0);
    let isSel = selectedCardIdx === i;

    fill(isSel ? color(39, 53, 79) : color(30, 41, 59));
    stroke(isSel ? color(250, 204, 21) : color(71, 85, 105));
    strokeWeight(isSel ? 2.5 : 1.5);
    rect(cx, cy, cardW, cardH, 12);

    drawMoonGraphic(cx + cardW / 2, cy + 46, 42, hand[i]);

    noStroke();
    fill(226, 232, 240);
    textSize(12);
    text(PHASE_NAMES[hand[i]], cx + cardW / 2, cy + 90);
  }
}
// ==========================================
// 3. マウスクリック処理
// ==========================================
// マウスとタッチで共通のゲーム内座標判定を使用する。
let lastTouchTime = -Infinity;

function mousePressed() {
  // touchStartedで処理したタップに続く合成マウスイベントを無視する。
  if (millis() - lastTouchTime < 500) return false;
  handleGamePointer(mouseX, mouseY);
  return false;
}

function handleGamePointer(pointerX, pointerY) {
  if (gameState === "SELECT_BOARD") {
    // ランダム選択ボタン
    const randomBtn = { x: 180, y: 570, w: 240, h: 44 };
    if (pointerX > randomBtn.x && pointerX < randomBtn.x + randomBtn.w &&
        pointerY > randomBtn.y && pointerY < randomBtn.y + randomBtn.h) {
      const randomBoardIdx = floor(random(BOARDS.length));
      startNewGame(randomBoardIdx);
      return;
    }

    // 画面に表示している2列の盤面ボタンと同じ範囲でクリック判定
    for (let i = 0; i < BOARDS.length; i++) {
      let col = i % 2, row = floor(i / 2);
      let bx = 28 + col * 274, by = 112 + row * 91, bw = 258, bh = 76;
      if (pointerX > bx && pointerX < bx + bw && pointerY > by && pointerY < by + bh) {
        startNewGame(i);
        return;
      }
    }
    return;
  }

  if (gameState === "PASS_TURN") {
    let areaY = 560;

    // オンラインでは自分の手札を常時表示するため、手札をタップしても
    // 手番開始操作として扱う。手番開始後、もう一度カードをタップして選択する。
    if (onlineMode && currentPlayer === onlineMyPlayer) {
      const cardW = 92, cardH = 108, gap = 24;
      const startX = width / 2 - (cardW * 3 + gap * 2) / 2;
      const cardY = areaY + 50;
      const tappedOwnCard = Array.from({ length: 3 }, (_, i) => {
        const cx = startX + i * (cardW + gap);
        return pointerX > cx && pointerX < cx + cardW &&
               pointerY > cardY && pointerY < cardY + cardH;
      }).some(Boolean);

      let btnW = 240, btnH = 24;
      let btnX = width / 2 - btnW / 2, btnY = areaY + 24;
      const tappedStartButton = pointerX > btnX && pointerX < btnX + btnW &&
                                pointerY > btnY && pointerY < btnY + btnH;

      if (tappedOwnCard || tappedStartButton) {
        if (onlineMyPlayer === 2) {
          sendOnline({ type: "action", action: "reveal" });
          statusMessage = "手番を開始しています…";
        } else {
          gameState = "PLAY";
          selectedCardIdx = null;
          statusMessage = `プレイヤー${currentPlayer}の番です。手札から1枚選んでください。`;
          broadcastGameState();
        }
      }
    } else if (!onlineMode) {
      let btnW = 240, btnH = 40;
      let btnX = width / 2 - btnW / 2, btnY = areaY + 95;
      if (pointerX > btnX && pointerX < btnX + btnW &&
          pointerY > btnY && pointerY < btnY + btnH) {
        gameState = "PLAY";
        statusMessage = `プレイヤー${currentPlayer}の番です。手札から1枚選んでください。`;
      }
    }
    return;
  }

  if (gameState === "GAME_OVER") {
    let areaY = 560;
    if (pointerX > width / 2 - 110 && pointerX < width / 2 + 110 && pointerY > areaY + 100 && pointerY < areaY + 136) {
      gameState = "SELECT_BOARD";
    }
    return;
  }

  if (gameState === "PLAY") {
    if (onlineMode && currentPlayer !== onlineMyPlayer) return;
    // 手札の選択判定
    let areaY = 560;
    let cardW = 92, cardH = 112, gap = 24;
    let startX = width / 2 - (cardW * 3 + gap * 2) / 2;
    for (let i = 0; i < 3; i++) {
      let cx = startX + i * (cardW + gap);
      let cardTop = onlineMode ? areaY + 50 : areaY + 30;
      let cy = cardTop - (selectedCardIdx === i ? (onlineMode ? 6 : 10) : 0);
      if (pointerX > cx && pointerX < cx + cardW && pointerY > cy && pointerY < cy + cardH) {
        selectedCardIdx = selectedCardIdx === i ? null : i;
        return;
      }
    }

    // 盤面ノードへの配置判定
    const board = BOARDS[selectedBoardIdx];
    for (let i = 0; i < board.nodes.length; i++) {
      let pos = getNodeScreenPos(board.nodes[i]);
      if (dist(pointerX, pointerY, pos.x, pos.y) < 26 && cells[i].phase === -1) {
        if (selectedCardIdx === null) {
          statusMessage = "先に下の手札からカードを1枚選んでください！";
          return;
        }
        if (onlineMode && onlineMyPlayer === 2) {
          sendOnline({ type: "action", action: "place", nodeIdx: i, cardIdx: selectedCardIdx });
          return;
        }
        placeCardOnNode(i);
        if (onlineMode) broadcastGameState();
        return;
      }
    }
  }
}

// キャンバス上のタッチ位置をp5.js内部の600×740座標へ変換して処理する。
function handleCanvasTouchPoint(clientX, clientY, event) {
  if (event && event.cancelable) event.preventDefault();

  // 同じタップを複数回処理しない（iOSのイベント重複対策）。
  if (millis() - lastTouchTime < 120) return;

  const canvasElement = document.querySelector("canvas");
  if (!canvasElement) return;

  const rect = canvasElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const pointerX = (clientX - rect.left) * (width / rect.width);
  const pointerY = (clientY - rect.top) * (height / rect.height);

  if (pointerX < 0 || pointerX > width || pointerY < 0 || pointerY > height) return;

  lastTouchTime = millis();
  handleGamePointer(pointerX, pointerY);
}

function handleCanvasPointerDown(event) {
  // マウス操作は従来どおりmousePressed()に任せる。
  if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
  handleCanvasTouchPoint(event.clientX, event.clientY, event);
}

function handleCanvasTouchStart(event) {
  const touch = event.changedTouches && event.changedTouches.length
    ? event.changedTouches[0]
    : (event.touches && event.touches.length ? event.touches[0] : null);
  if (!touch) return;
  handleCanvasTouchPoint(touch.clientX, touch.clientY, event);
}

// ==========================================
// 4. ゲーム進行＆役判定ロジック
// ==========================================
function startNewGame(boardIdx) {
  selectedBoardIdx = boardIdx;
  const board = BOARDS[boardIdx];
  cells = board.nodes.map(() => ({ phase: -1, owner: 0 }));
  hands = {
    1: [floor(random(8)), floor(random(8)), floor(random(8))],
    2: [floor(random(8)), floor(random(8)), floor(random(8))]
  };
  scores = { 1: 0, 2: 0 };
  currentPlayer = 1;
  selectedCardIdx = null;
  highlightNodes.clear();
  highlightEdges.clear();
  gameState = "PASS_TURN";
  statusMessage = "対局開始！まずはプレイヤー1の手札を確認します。";
  if (onlineMode) broadcastGameState();
}

function placeCardOnNode(nodeIdx) {
  const board = BOARDS[selectedBoardIdx];
  const playedPhase = hands[currentPlayer][selectedCardIdx];

  // カード配置＆手札補充
  cells[nodeIdx] = { phase: playedPhase, owner: currentPlayer };
  hands[currentPlayer][selectedCardIdx] = floor(random(8));
  selectedCardIdx = null;

  // 役判定
  const res = evaluateCombos(board, nodeIdx);
  scores[currentPlayer] += res.points;

  // 成立した役のノードをすべて自分の色に塗り替え
  res.capturedNodes.forEach(idx => {
    cells[idx].owner = currentPlayer;
  });

  highlightNodes = res.capturedNodes;
  highlightEdges = res.matchedEdges;

  if (res.labels.length > 0) {
    statusMessage = `✨ 役成立！【${res.labels.join(" / ")}】(+${res.points}点)`;
  } else {
    statusMessage = `プレイヤー${currentPlayer}が「${PHASE_NAMES[playedPhase]}」を配置しました`;
  }

  // ゆっくり確認できるよう演出待機状態へ移行
  gameState = "COMBO_ANIM";
  animTimer = ANIM_DURATION;
}

function evaluateCombos(board, placedIdx) {
  let points = 0;
  let labels = [];
  let capturedNodes = new Set([placedIdx]);
  let matchedEdges = new Set();

  let adj = Array.from({ length: board.nodes.length }, () => []);
  let edgeMap = new Map();
  board.edges.forEach(([u, v], eIdx) => {
    adj[u].push(v);
    adj[v].push(u);
    edgeMap.set(`${min(u, v)}-${max(u, v)}`, eIdx);
  });

  const getEdgeIdx = (a, b) => edgeMap.get(`${min(a, b)}-${max(a, b)}`);
  const placedPhase = cells[placedIdx].phase;

  // ① 同じ月相ペア (+1点) & ② 満月ペア (+2点)
  adj[placedIdx].forEach(nb => {
    let nbPhase = cells[nb].phase;
    if (nbPhase === -1) return;

    if (nbPhase === placedPhase) {
      points += 1;
      labels.push("同じ月相ペア +1");
      capturedNodes.add(nb);
      matchedEdges.add(getEdgeIdx(placedIdx, nb));
    } else if ((placedPhase + 4) % 8 === nbPhase) {
      points += 2;
      labels.push("満月ペア +2");
      capturedNodes.add(nb);
      matchedEdges.add(getEdgeIdx(placedIdx, nb));
    }
  });

  // ③ 満ち欠けサイクル（3枚以上連続する最長パス探索: 1枚につき+1点）
  let bestCycle = [];
  function dfs(curr, dir, visited, path) {
    if (path.length >= 3 && path.includes(placedIdx)) {
      if (path.length > bestCycle.length) bestCycle = [...path];
    }
    let nextPhase = (cells[curr].phase + dir + 8) % 8;
    for (let nxt of adj[curr]) {
      if (!visited.has(nxt) && cells[nxt].phase === nextPhase) {
        visited.add(nxt);
        path.push(nxt);
        dfs(nxt, dir, visited, path);
        path.pop();
        visited.delete(nxt);
      }
    }
  }

  for (let start = 0; start < cells.length; start++) {
    if (cells[start].phase !== -1) {
      dfs(start, 1, new Set([start]), [start]);
    }
  }

  if (bestCycle.length >= 3) {
    points += bestCycle.length;
    labels.push(`満ち欠けサイクル(${bestCycle.length}枚) +${bestCycle.length}`);
    for (let i = 0; i < bestCycle.length; i++) {
      capturedNodes.add(bestCycle[i]);
      if (i > 0) matchedEdges.add(getEdgeIdx(bestCycle[i - 1], bestCycle[i]));
    }
  }

  return { points, labels, capturedNodes, matchedEdges };
}

function finishGame() {
  // 終了時ボーナス：自分の色になっているマス1つにつき+1点
  cells.forEach(c => {
    if (c.owner === 1) scores[1] += 1;
    if (c.owner === 2) scores[2] += 1;
  });
  gameState = "GAME_OVER";
  statusMessage = "すべてのマスが埋まりました！最終ボーナス加算完了！";
  if (onlineMode && onlineMyPlayer === 1) broadcastGameState();
}

// ==========================================
// 5. 描画ヘルパー（月相グラフィック描画）
// ==========================================
function getNodeScreenPos(normPos) {
  return {
    x: BOARD_AREA.x + normPos.x * BOARD_AREA.size,
    y: BOARD_AREA.y + normPos.y * BOARD_AREA.size
  };
}

function drawMoonGraphic(cx, cy, d, phase) {
  push();
  translate(cx, cy);

  // 暗い月のベース
  noStroke();
  fill(30, 41, 59);
  circle(0, 0, d);
  stroke(148, 163, 184);
  strokeWeight(1);
  noFill();
  circle(0, 0, d);

  noStroke();
  fill(253, 224, 71); // 月の黄色

  if (phase === 4) {
    // 満月
    circle(0, 0, d);
  } else if (phase === 0) {
    // 新月（暗いまま）
  } else if (phase === 2) {
    // 上弦（右半分が光る）
    arc(0, 0, d, d, -HALF_PI, HALF_PI, PIE);
  } else if (phase === 6) {
    // 下弦（左半分が光る）
    arc(0, 0, d, d, HALF_PI, -HALF_PI, PIE);
  } else if (phase === 1) {
    // 三日月（右が細く光る）
    arc(0, 0, d, d, -HALF_PI, HALF_PI, PIE);
    fill(30, 41, 59);
    ellipse(0, 0, d * 0.55, d);
  } else if (phase === 3) {
    // 十三夜（右＋左少し光る）
    arc(0, 0, d, d, -HALF_PI, HALF_PI, PIE);
    ellipse(0, 0, d * 0.55, d);
  } else if (phase === 5) {
    // 寝待月（左＋右少し光る）
    arc(0, 0, d, d, HALF_PI, -HALF_PI, PIE);
    ellipse(0, 0, d * 0.55, d);
  } else if (phase === 7) {
    // 暁月（左が細く光る）
    arc(0, 0, d, d, HALF_PI, -HALF_PI, PIE);
    fill(30, 41, 59);
    ellipse(0, 0, d * 0.55, d);
  }
  pop();
}

// ==========================================
// 6. オンライン対戦通信
// ==========================================
function connectOnline() {
  if (onlineSocket && (onlineSocket.readyState === WebSocket.OPEN ||
                       onlineSocket.readyState === WebSocket.CONNECTING)) return;
  if (ONLINE_SERVER_URL.includes("YOUR-SERVER")) {
    alert("先にsketch.jsのONLINE_SERVER_URLを、公開したサーバーのURLに変更してください。");
    return;
  }
  try {
    onlineSocket = new WebSocket(ONLINE_SERVER_URL);
    onlineSocket.onopen = () => { onlineConnected = true; };
    onlineSocket.onmessage = (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch { return; }
      handleOnlineMessage(msg);
    };
    onlineSocket.onclose = () => {
      onlineConnected = false;
      if (onlineMode) statusMessage = "サーバーとの接続が切れました。";
    };
    onlineSocket.onerror = () => {
      onlineConnected = false;
      statusMessage = "オンライン接続エラー。サーバーURLを確認してください。";
    };
  } catch (err) {
    alert("オンライン接続に失敗しました: " + err.message);
  }
}

function createOnlineRoom() {
  onlineMode = true;
  onlineMyPlayer = 1;
  gameState = "ONLINE_WAIT";
  connectOnline();
  const waitForSocket = () => {
    if (onlineSocket && onlineSocket.readyState === WebSocket.OPEN) {
      sendOnline({ type: "create" });
    } else if (onlineSocket && onlineSocket.readyState === WebSocket.CONNECTING) {
      setTimeout(waitForSocket, 100);
    }
  };
  waitForSocket();
}

function joinOnlineRoom(code) {
  const room = String(code || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(room)) {
    alert("ルームコードを4〜8文字で入力してください。");
    return;
  }
  onlineMode = true;
  onlineMyPlayer = 2;
  onlineRoomId = room;
  gameState = "ONLINE_WAIT";
  connectOnline();
  const waitForSocket = () => {
    if (onlineSocket && onlineSocket.readyState === WebSocket.OPEN) {
      sendOnline({ type: "join", roomId: room });
    } else if (onlineSocket && onlineSocket.readyState === WebSocket.CONNECTING) {
      setTimeout(waitForSocket, 100);
    }
  };
  waitForSocket();
}

function leaveOnlineRoom() {
  if (onlineSocket) onlineSocket.close();
  onlineSocket = null;
  onlineMode = false;
  onlineConnected = false;
  onlineMyPlayer = 0;
  onlineRoomId = "";
  gameState = "SELECT_BOARD";
  selectedCardIdx = null;
}

function sendOnline(data) {
  if (onlineSocket && onlineSocket.readyState === WebSocket.OPEN) {
    onlineSocket.send(JSON.stringify(data));
  }
}

function broadcastGameState() {
  if (!onlineMode || onlineMyPlayer !== 1) return;
  sendOnline({
    type: "state",
    roomId: onlineRoomId,
    state: {
      selectedBoardIdx, cells, hands, scores, currentPlayer,
      gameState, statusMessage,
      highlightNodes: Array.from(highlightNodes),
      highlightEdges: Array.from(highlightEdges),
      animTimer
    }
  });
}

function handleOnlineMessage(msg) {
  if (msg.type === "created") {
    onlineRoomId = msg.roomId;
    statusMessage = "ルームを作成しました。コードを相手に共有してください: " + onlineRoomId;
  } else if (msg.type === "joined") {
    onlineRoomId = msg.roomId;
    onlineMyPlayer = 2;
    statusMessage = "ルームに参加しました。ホストの開始を待っています。";
  } else if (msg.type === "peerJoined") {
    statusMessage = "相手が参加しました。盤面を選んで対戦を開始してください。";
    if (onlineMyPlayer === 1 && gameState === "ONLINE_WAIT") {
      gameState = "SELECT_BOARD";
    }
  } else if (msg.type === "peerLeft") {
    statusMessage = "相手が退出しました。";
  } else if (msg.type === "error") {
    alert(msg.message || "オンライン対戦エラー");
  } else if (msg.type === "action" && onlineMyPlayer === 1) {
    if (msg.action === "reveal" && gameState === "PASS_TURN" && currentPlayer === 2) {
      gameState = "PLAY";
      statusMessage = "プレイヤー2の番です。手札から1枚選んでください。";
      broadcastGameState();
    } else if (msg.action === "place" && gameState === "PLAY" &&
               currentPlayer === 2 && Number.isInteger(msg.nodeIdx) &&
               Number.isInteger(msg.cardIdx) && cells[msg.nodeIdx] &&
               cells[msg.nodeIdx].phase === -1 && msg.cardIdx >= 0 && msg.cardIdx < 3) {
      selectedCardIdx = msg.cardIdx;
      placeCardOnNode(msg.nodeIdx);
      broadcastGameState();
    }
  } else if (msg.type === "state" && onlineMyPlayer === 2) {
    const st = msg.state;
    if (!st || !Array.isArray(st.cells) || !st.scores || !st.hands) return;
    selectedBoardIdx = st.selectedBoardIdx;
    cells = st.cells;
    // P2端末にはP2自身の手札だけを保持する。
    // サーバーの送信形式が ownHand / hands[2] のどちらでも受信できるようにする。
    const receivedOwnHand = Array.isArray(st.ownHand)
      ? st.ownHand
      : (Array.isArray(st.hands[2]) ? st.hands[2] : []);
    hands = { 1: [], 2: receivedOwnHand };
    scores = st.scores;
    currentPlayer = st.currentPlayer;
    gameState = st.gameState;
    statusMessage = st.statusMessage || "";
    highlightNodes = new Set(st.highlightNodes || []);
    highlightEdges = new Set(st.highlightEdges || []);
    animTimer = st.animTimer || 0;
    selectedCardIdx = null;
  }
}
