(() => {
  "use strict";

  const canvas = document.querySelector("#course");
  const context = canvas.getContext("2d");
  const directionInput = document.querySelector("#direction");
  const powerInput = document.querySelector("#power");
  const directionOutput = document.querySelector("#direction-output");
  const powerOutput = document.querySelector("#power-output");
  const shotButton = document.querySelector("#shot-button");
  const resetButton = document.querySelector("#reset-hole");
  const playAgainButton = document.querySelector("#play-again");
  const strokeValue = document.querySelector("#stroke-value");
  const distanceValue = document.querySelector("#distance-value");
  const lieBadge = document.querySelector("#lie-badge");
  const gameStatus = document.querySelector("#game-status");
  const resultPanel = document.querySelector("#result-panel");
  const resultName = document.querySelector("#result-name");
  const resultCopy = document.querySelector("#result-copy");

  const WIDTH = 960;
  const HEIGHT = 600;
  const PAR = 3;
  const START = { x: 146, y: 500 };
  const HOLE = { x: 804, y: 116 };
  const BUNKERS = [
    { x: 522, y: 322, rx: 78, ry: 48, rotation: -0.18 },
    { x: 730, y: 210, rx: 58, ry: 35, rotation: 0.32 },
  ];
  const WATER = { x: 345, y: 240, rx: 104, ry: 72, rotation: -0.18 };

  let ball = { ...START };
  let previousBall = { ...START };
  let strokes = 0;
  let lie = "tee";
  let isAnimating = false;
  let isComplete = false;
  let flight = null;
  let animationFrame = 0;

  function degreesToRadians(degrees) {
    return (degrees * Math.PI) / 180;
  }

  function distanceBetween(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function pointInEllipse(point, ellipse) {
    const cosine = Math.cos(-ellipse.rotation);
    const sine = Math.sin(-ellipse.rotation);
    const dx = point.x - ellipse.x;
    const dy = point.y - ellipse.y;
    const localX = dx * cosine - dy * sine;
    const localY = dx * sine + dy * cosine;
    return (localX * localX) / (ellipse.rx * ellipse.rx) + (localY * localY) / (ellipse.ry * ellipse.ry) <= 1;
  }

  function clampPoint(point) {
    return {
      x: Math.min(WIDTH - 24, Math.max(24, point.x)),
      y: Math.min(HEIGHT - 24, Math.max(24, point.y)),
    };
  }

  function getLie(point) {
    if (pointInEllipse(point, WATER)) return "water";
    if (BUNKERS.some((bunker) => pointInEllipse(point, bunker))) return "bunker";
    const fairwayCenter = { x: 480, y: 310 };
    const fairway = { ...fairwayCenter, rx: 385, ry: 164, rotation: -0.5 };
    return pointInEllipse(point, fairway) ? "fairway" : "rough";
  }

  function lieLabel(value) {
    return {
      tee: "TEE",
      fairway: "FAIRWAY",
      rough: "ROUGH",
      bunker: "BUNKER",
    }[value] || "FAIRWAY";
  }

  function lieRangeFactor() {
    if (lie === "bunker") return 0.62;
    if (lie === "rough") return 0.84;
    return 1;
  }

  function syncControls() {
    const direction = Number(directionInput.value);
    directionOutput.textContent = `${direction > 0 ? "+" : ""}${direction}°`;
    powerOutput.textContent = `${powerInput.value}%`;
    draw();
  }

  function updateHud() {
    strokeValue.textContent = String(strokes);
    const meters = Math.max(0, Math.round(distanceBetween(ball, HOLE) / 3));
    distanceValue.textContent = `${meters} m`;
    lieBadge.textContent = lieLabel(lie);
  }

  function drawEllipse(ellipse, color) {
    context.save();
    context.translate(ellipse.x, ellipse.y);
    context.rotate(ellipse.rotation);
    context.beginPath();
    context.ellipse(0, 0, ellipse.rx, ellipse.ry, 0, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
    context.restore();
  }

  function drawCourse() {
    context.fillStyle = "#5e9b5c";
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.save();
    context.globalAlpha = 0.14;
    context.strokeStyle = "#dff5b2";
    context.lineWidth = 1;
    for (let x = -HEIGHT; x < WIDTH + HEIGHT; x += 34) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x - HEIGHT, HEIGHT);
      context.stroke();
    }
    context.restore();

    drawEllipse({ x: 480, y: 310, rx: 385, ry: 164, rotation: -0.5 }, "#7fbd69");
    drawEllipse({ x: 792, y: 122, rx: 112, ry: 86, rotation: -0.25 }, "#a8d978");
    drawEllipse({ x: 155, y: 494, rx: 72, ry: 54, rotation: -0.2 }, "#72b862");

    drawEllipse(WATER, "#58a9bf");
    context.save();
    context.globalAlpha = 0.34;
    context.strokeStyle = "#d8f5f8";
    context.lineWidth = 3;
    for (let offset = -32; offset <= 32; offset += 16) {
      context.beginPath();
      context.arc(WATER.x + offset, WATER.y + offset * 0.18, 22, 0.2, 2.5);
      context.stroke();
    }
    context.restore();

    BUNKERS.forEach((bunker) => {
      drawEllipse(bunker, "#ead79b");
      context.save();
      context.globalAlpha = 0.18;
      context.fillStyle = "#876b36";
      for (let index = 0; index < 18; index += 1) {
        const angle = index * 2.4;
        const radius = (index % 5) * 9;
        context.beginPath();
        context.arc(bunker.x + Math.cos(angle) * radius, bunker.y + Math.sin(angle) * radius * 0.5, 2, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    });

    context.fillStyle = "rgba(16, 47, 41, 0.22)";
    for (let index = 0; index < 30; index += 1) {
      const x = 28 + ((index * 83) % 910);
      const y = 32 + ((index * 137) % 530);
      if (getLie({ x, y }) !== "rough") continue;
      context.beginPath();
      context.arc(x, y, 3 + (index % 3), 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawHole() {
    context.save();
    context.fillStyle = "rgba(16, 47, 41, 0.22)";
    context.beginPath();
    context.ellipse(HOLE.x + 5, HOLE.y + 5, 18, 7, 0, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#fffdf7";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(HOLE.x, HOLE.y);
    context.lineTo(HOLE.x, HOLE.y - 68);
    context.stroke();

    context.fillStyle = "#f17a4d";
    context.beginPath();
    context.moveTo(HOLE.x + 1, HOLE.y - 66);
    context.lineTo(HOLE.x + 48, HOLE.y - 52);
    context.lineTo(HOLE.x + 1, HOLE.y - 37);
    context.closePath();
    context.fill();

    context.fillStyle = "#173b34";
    context.beginPath();
    context.ellipse(HOLE.x, HOLE.y, 11, 5, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function getShotVector() {
    const baseAngle = Math.atan2(HOLE.y - ball.y, HOLE.x - ball.x);
    const angle = baseAngle + degreesToRadians(Number(directionInput.value));
    const power = Number(powerInput.value) / 100;
    const range = (48 + power * 420) * lieRangeFactor();
    return { angle, range };
  }

  function drawAimGuide() {
    if (isAnimating || isComplete) return;
    const { angle, range } = getShotVector();
    const guideLength = Math.min(range, 190);
    const endX = ball.x + Math.cos(angle) * guideLength;
    const endY = ball.y + Math.sin(angle) * guideLength;

    context.save();
    context.setLineDash([8, 10]);
    context.strokeStyle = "rgba(255, 255, 255, 0.9)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(ball.x, ball.y);
    context.lineTo(endX, endY);
    context.stroke();
    context.setLineDash([]);
    context.translate(endX, endY);
    context.rotate(angle);
    context.fillStyle = "rgba(255, 255, 255, 0.95)";
    context.beginPath();
    context.moveTo(12, 0);
    context.lineTo(-8, -8);
    context.lineTo(-8, 8);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawBall() {
    const displayBall = flight?.display || ball;
    const lift = flight?.lift || 0;

    context.save();
    context.fillStyle = `rgba(16, 47, 41, ${0.23 - Math.min(lift / 260, 0.13)})`;
    context.beginPath();
    context.ellipse(displayBall.x + 4, displayBall.y + 7, 12 + lift * 0.06, 5 + lift * 0.02, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#fffdf7";
    context.beginPath();
    context.arc(displayBall.x, displayBall.y - lift, 10 + lift * 0.025, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(16, 47, 41, 0.25)";
    context.lineWidth = 1.5;
    context.stroke();
    context.restore();
  }

  function draw() {
    context.clearRect(0, 0, WIDTH, HEIGHT);
    drawCourse();
    drawHole();
    drawAimGuide();
    if (!isComplete) drawBall();
  }

  function setResult() {
    const relation = strokes - PAR;
    const names = {
      "-3": "ALBATROSS",
      "-2": "EAGLE",
      "-1": "BIRDIE",
      0: "PAR",
      1: "BOGEY",
      2: "DOUBLE BOGEY",
    };
    resultName.textContent = names[relation] || (relation < -3 ? "AMAZING!" : `+${relation}`);
    resultCopy.textContent = `${strokes}打でホールアウト`;
    resultPanel.hidden = false;
    gameStatus.textContent = `ホールアウト！ ${resultName.textContent}`;
  }

  function finishFlight(target) {
    flight = null;
    ball = clampPoint(target);

    if (distanceBetween(ball, HOLE) <= 24) {
      ball = { ...HOLE };
      isComplete = true;
      isAnimating = false;
      shotButton.disabled = true;
      updateHud();
      draw();
      setResult();
      return;
    }

    const landedLie = getLie(ball);
    if (landedLie === "water") {
      strokes += 1;
      ball = { ...previousBall };
      lie = getLie(ball) === "water" ? "fairway" : getLie(ball);
      gameStatus.textContent = "池ポチャ！ 1打罰で元の位置から再開。";
    } else {
      lie = landedLie;
      gameStatus.textContent = lie === "bunker" ? "バンカー！ 次のショットは飛距離が落ちます。" : "方向とパワーを調整して、次のショットへ。";
    }

    isAnimating = false;
    shotButton.disabled = false;
    updateHud();
    draw();
  }

  function animateFlight(startTime) {
    const elapsed = performance.now() - startTime;
    const progress = Math.min(1, elapsed / flight.duration);
    const eased = 1 - Math.pow(1 - progress, 2);

    flight.display = {
      x: flight.start.x + (flight.target.x - flight.start.x) * eased,
      y: flight.start.y + (flight.target.y - flight.start.y) * eased,
    };
    flight.lift = Math.sin(Math.PI * progress) * Math.min(58, flight.distance * 0.12);
    draw();

    if (progress < 1) {
      animationFrame = window.requestAnimationFrame(() => animateFlight(startTime));
    } else {
      finishFlight(flight.target);
    }
  }

  function takeShot() {
    if (isAnimating || isComplete) return;
    const { angle, range } = getShotVector();
    previousBall = { ...ball };
    strokes += 1;
    isAnimating = true;
    shotButton.disabled = true;
    gameStatus.textContent = "ナイスショット！";
    updateHud();

    let target = {
      x: ball.x + Math.cos(angle) * range,
      y: ball.y + Math.sin(angle) * range,
    };

    if (distanceBetween(target, HOLE) <= 24 && range < 240) {
      target = { ...HOLE };
    }

    flight = {
      start: { ...ball },
      target,
      display: { ...ball },
      distance: range,
      duration: 640 + Math.min(range, 520) * 1.55,
      lift: 0,
    };
    animationFrame = window.requestAnimationFrame(() => animateFlight(performance.now()));
  }

  function resetGame() {
    window.cancelAnimationFrame(animationFrame);
    ball = { ...START };
    previousBall = { ...START };
    strokes = 0;
    lie = "tee";
    isAnimating = false;
    isComplete = false;
    flight = null;
    directionInput.value = "0";
    powerInput.value = "72";
    shotButton.disabled = false;
    resultPanel.hidden = true;
    gameStatus.textContent = "方向とパワーを決めてショット！";
    syncControls();
    updateHud();
  }

  directionInput.addEventListener("input", syncControls);
  powerInput.addEventListener("input", syncControls);
  shotButton.addEventListener("click", takeShot);
  resetButton.addEventListener("click", resetGame);
  playAgainButton.addEventListener("click", resetGame);

  document.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const difference = event.key === "ArrowLeft" ? -2 : 2;
      directionInput.value = String(Math.max(-45, Math.min(45, Number(directionInput.value) + difference)));
      syncControls();
    }
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const difference = event.key === "ArrowUp" ? 3 : -3;
      powerInput.value = String(Math.max(15, Math.min(100, Number(powerInput.value) + difference)));
      syncControls();
    }
    if (event.code === "Space") {
      event.preventDefault();
      takeShot();
    }
  });

  resetGame();
})();
