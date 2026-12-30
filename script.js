
const LINES = [
  "Hey Dollar! Here Is ",
  "Wish From IT HAWK",
  "ToDay Is Your Birth Day",
  "Today the world celebrates you.",
  "Or at least, I do, very loudly.",
  "You are more than a Friend to me.",
  "You make good days brighter.",
  "Thank you for every laugh.",
  "Thank you for staying.",
  "I am proud to call you a friend.",
  "HAPPY BITHDAY BIGMAN",
  "Now, something sweet for you"
];

const $ = id => document.getElementById(id);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const candles = document.querySelectorAll(".candle");

const show = id => {
  document.querySelectorAll(".scene").forEach(scene => {
    scene.classList.toggle("active", scene.id === id);
  });

  window.scrollTo(0, 0);
};

// ====================================
// BACKGROUND BIRTHDAY MUSIC
// ====================================

let audio = null;
let musicTimer = null;
let musicIndex = 0;
let musicStarted = false;

const notes = [
  [392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],
  [392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],
  [392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,1],
  [698,.75],[698,.25],[659,1],[523,1],[587,1],[523,2]
];

function playNextNote() {
  if (!audio || audio.state !== "running") return;

  const [frequency, beats] = notes[musicIndex];

  const duration = beats * .45;
  const now = audio.currentTime;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(.001, now);
  gain.gain.exponentialRampToValueAtTime(.16, now + .03);
  gain.gain.exponentialRampToValueAtTime(
    .001,
    now + duration
  );

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start(now);
  oscillator.stop(now + duration);

  musicIndex = (musicIndex + 1) % notes.length;
}

function playSong() {
  if (!audio || musicStarted) return;

  musicStarted = true;
  musicIndex = 0;

  playNextNote();

  musicTimer = setInterval(() => {
    playNextNote();
  }, 450);
}

function stopSong() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }

  musicStarted = false;
}

// ====================================
// CONFETTI CANVAS
// ====================================

const canvas = $("fx");
const ctx = canvas.getContext("2d");

const EMOJI = ["🎂", "🎉", "🎁", "💖", "⭐", "🧁", "🎈"];
const COLORS = ["#ef5d60", "#f2b632", "#2f9e6e", "#4a7bd0"];

let bits = [];
let running = false;
let rainTimer = null;

let sequenceStarted = false;
let finaleStarted = false;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener("resize", resize);
resize();

function add(type, count) {
  for (let i = 0; i < count; i++) {
    const up = type === "balloon";

    bits.push({
      type,
      x: Math.random() * canvas.width,

      y: up
        ? canvas.height + 50 + Math.random() * 400
        : -Math.random() * canvas.height,

      vy: up
        ? -1.5 - Math.random() * 2
        : 2 + Math.random() * 3,

      r: up
        ? 18 + Math.random() * 14
        : 7 + Math.random() * 6,

      a: Math.random() * 6,
      e: Math.floor(Math.random() * EMOJI.length),
      color: COLORS[i % COLORS.length]
    });
  }

  if (!running) {
    running = true;
    requestAnimationFrame(draw);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  bits = bits.filter(b =>
    b.type === "balloon"
      ? b.y > -100
      : b.y < canvas.height + 30
  );

  for (const b of bits) {
    b.y += b.vy;
    b.a += .08;

    ctx.save();

    ctx.translate(
      b.x + Math.sin(b.a / 3) * 12,
      b.y
    );

    ctx.fillStyle = b.color;
    ctx.beginPath();

    if (b.type === "balloon") {
      ctx.ellipse(
        0, 0,
        b.r,
        b.r * 1.25,
        0, 0, Math.PI * 2
      );

      ctx.fill();

      ctx.strokeStyle = "#0f3b2e66";
      ctx.beginPath();
      ctx.moveTo(0, b.r * 1.25);

      ctx.quadraticCurveTo(
        10,
        b.r * 2,
        0,
        b.r * 3
      );

      ctx.stroke();

    } else if (b.type === "coin") {
      ctx.scale(Math.abs(Math.cos(b.a)) + .1, 1);

      ctx.fillStyle = "#f2b632";
      ctx.arc(0, 0, b.r + 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0f3b2e";
      ctx.font = `bold ${b.r + 6}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", 0, 1);

    } else if (b.type === "emoji") {
      ctx.rotate(Math.sin(b.a / 2) / 3);
      ctx.font = `${b.r * 3}px serif`;
      ctx.fillText(EMOJI[b.e], 0, 0);

    } else {
      ctx.rotate(b.a);

      ctx.fillRect(
        -b.r / 2,
        -b.r / 4,
        b.r,
        b.r / 2
      );
    }

    ctx.restore();
  }

  running = bits.length > 0;

  if (running) {
    requestAnimationFrame(draw);
  }
}

// ====================================
// SHOTGUN SOUND
// ====================================

function bang() {
  if (!audio || audio.state !== "running") return;

  const length = Math.floor(audio.sampleRate * .4);

  const buffer = audio.createBuffer(
    1,
    length,
    audio.sampleRate
  );

  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] =
      (Math.random() * 2 - 1) *
      Math.pow(1 - i / length, 3);
  }

  const source = audio.createBufferSource();

  source.buffer = buffer;
  source.connect(audio.destination);
  source.start();
}

// ====================================
// CONFETTI RAIN
// ====================================

function rain() {
  if (document.hidden || bits.length > 260) return;

  add("confetti", 14);
  add("emoji", 3);
  add("coin", 2);
}

// ====================================
// START BIRTHDAY EXPERIENCE
// ====================================

$("gun").onclick = async () => {
  if (sequenceStarted) return;

  sequenceStarted = true;

  const AudioContextClass =
    window.AudioContext ||
    window.webkitAudioContext;

  if (AudioContextClass) {
    audio = new AudioContextClass();

    try {
      await audio.resume();
      playSong();
    } catch (error) {
      console.warn("Audio could not start:", error);
    }
  }

  $("gun").disabled = true;
  $("gun").classList.add("fire");

  bang();

  const flash = document.createElement("div");

  flash.className = "flash";
  document.body.append(flash);

  add("confetti", 200);
  add("emoji", 30);

  if (!rainTimer) {
    rainTimer = setInterval(rain, 700);
  }

  await wait(1400);

  show("story");

  // Birthday message animation
  for (const text of LINES) {
    $("line").textContent = "";

    text.split(" ").forEach((word, index) => {
      const span = document.createElement("span");

      span.textContent = word;
      span.style.animationDelay = `${index * .15}s`;

      $("line").append(span, " ");
    });

    await wait(3000);
  }

  show("cake");
};

// ====================================
// BLOW OUT BIRTHDAY CANDLES
// ====================================

candles.forEach(candle => {
  candle.onclick = async () => {
    if (candle.disabled || finaleStarted) return;

    candle.classList.add("out");
    candle.disabled = true;

    const blownOut =
      document.querySelectorAll(".candle.out").length;

    if (blownOut < candles.length) return;

    finaleStarted = true;

    await wait(900);

    show("finale");

    // Music continues without restarting
    add("balloon", 25);

    for (let i = 0; i < 6; i++) {
      add("confetti", 60);
      add("coin", 8);

      await wait(1800);
    }
  };
});

// ====================================
// REPLAY
// ====================================

$("replay").onclick = () => {
  if (rainTimer) {
    clearInterval(rainTimer);
  }

  stopSong();

  if (audio) {
    audio.close();
  }

  location.reload();
};
