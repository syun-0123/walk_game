
let selected = null;
let steps = 0;
let level = 0;
let hatched = false;
let sensorStarted = false;
let lastStepTime = 0;
let lastMagnitude = 0;

const monsters = {
  草: {
    names: ["草の子", "ユニコーン", "ペガサス"],
    icons: ["🌱", "🦄", "🪽"]
  },
  水: {
    names: ["水の子", "ドラゴンの子", "ドラゴン"],
    icons: ["💧", "🐉", "🐲"]
  },
  火: {
    names: ["火の子", "ライオンの子", "ライオン"],
    icons: ["🔥", "🦁", "🦁"]
  }
};

function chooseMonster(type) {
  if (selected || steps > 0) return;

  selected = type;
  update();
}

function tapStep() {
  if (!selected) {
    alert("先にたまごを選んでね！");
    return;
  }

  addStep();
}

function addStep() {
  if (!selected) return;

  if (!hatched) {
    steps++;

    if (steps >= 50) {
      steps = 50;
      hatched = true;
      alert("おめでとう！モンスターが誕生したよ！");
    }
  } else if (level < 50) {
    steps++;

    // 誕生後は50歩ごとに1レベル上昇
    if (steps % 50 === 0) {
      level++;
      checkEvolution();
    }
  }

  update();
}

function checkEvolution() {
  if (level === 15) {
    alert("第1進化！");
  }

  if (level === 35) {
    alert("第2進化！");
  }

  if (level === 50) {
    alert("最大レベルになったよ！");
  }
}

function getStage() {
  if (!hatched) return 0;
  if (level >= 35) return 2;
  if (level >= 15) return 1;
  return 0;
}

function update() {
  document.getElementById("steps").textContent = steps;
  document.getElementById("level").textContent = level;

  if (!selected) return;

  const monster = monsters[selected];
  const stage = getStage();

  document.getElementById("monsterName").textContent =
    hatched ? monster.names[stage] : "たまご";

  document.getElementById("monster").textContent =
    hatched ? monster.icons[stage] : "🥚";

  document.getElementById("status").textContent =
    hatched ? "モンスターを育てよう！" : "誕生まであと少し！";

  document.getElementById("evolution").textContent =
    !hatched ? "たまご" : stage === 0 ? "幼体" : stage === 1 ? "第1進化" : "第2進化";

  let progress;

  if (!hatched) {
    progress = steps;
    document.getElementById("progressText").textContent =
      `誕生まで ${50 - steps} 歩`;
  } else {
    progress = level >= 50 ? 50 : steps % 50;
    document.getElementById("progressText").textContent =
      level >= 50 ? "最大レベル！" : `次のレベルまで ${50 - progress} 歩`;
  }

  document.getElementById("bar").style.width =
    progress * 2 + "%";
}

// iPhoneなどの歩数センサー
async function startMotion() {
  if (!selected) {
    alert("先にたまごを選んでね！");
    return;
  }

  if (!window.DeviceMotionEvent) {
    alert("このブラウザでは動きセンサーを利用できません。");
    return;
  }

  try {
    if (typeof DeviceMotionEvent.requestPermission === "function") {
      const permission = await DeviceMotionEvent.requestPermission();

      if (permission !== "granted") {
        alert("センサーの利用が許可されませんでした。");
        return;
      }
    }

    if (sensorStarted) return;

    window.addEventListener("devicemotion", detectStep);
    sensorStarted = true;

    document.getElementById("sensorStatus").textContent =
      "歩数センサー：計測中";

  } catch (error) {
    alert("センサーを開始できませんでした。HTTPS環境で試してください。");
  }
}

function detectStep(event) {
  const a = event.accelerationIncludingGravity;

  if (!a || a.x == null) return;

  const magnitude = Math.sqrt(
    a.x * a.x + a.y * a.y + a.z * a.z
  );

  const change = Math.abs(magnitude - lastMagnitude);
  const now = Date.now();

  // 簡易的な歩行判定
  if (
    change > 2.0 &&
    lastMagnitude !== 0 &&
    now - lastStepTime > 400
  ) {
    addStep();
    lastStepTime = now;
  }

  lastMagnitude = magnitude;
}

function resetGame() {
  if (!confirm("最初からやり直しますか？")) return;

  selected = null;
  steps = 0;
  level = 0;
  hatched = false;

  update();

  document.getElementById("monsterName").textContent = "たまご";
  document.getElementById("monster").textContent = "🥚";
  document.getElementById("status").textContent = "モンスターを選んでね！";
  document.getElementById("evolution").textContent = "たまご";
  document.getElementById("progressText").textContent = "誕生まで 50 歩";
  document.getElementById("bar").style.width = "0%";
}
