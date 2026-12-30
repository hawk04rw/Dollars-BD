
// Edit these lines to change the messages
const LINES = [
  "Hey Dollar!",
  "Today the world celebrates you.",
  "Or at least, I do, very loudly.",
  "You are more than a friend to me.",
  "You make good days brighter.",
  "And hard days easier to carry.",
  "Thank you for every laugh.",
  "Thank you for staying.",
  "I am proud to call you my best friend.",
  "Now, something sweet for you"
];

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const candles = document.querySelectorAll(".candle");

const show = id => {
  document.querySelectorAll(".scene").forEach(s =>
    s.classList.toggle("active", s.id === id)
  );
  scrollTo(0, 0);
};

// Happy Birthday melody, generated in the browser
let audio;

function playSong() {
  if (!audio) return;

  const notes = [
    [392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],
    [392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],
    [392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,1],
    [698,.75],[698,.25],[659,1],[523,1],[587,1],[523,2]
  ];

  let t = audio.currentTime + .1;

  for (const [freq, beats] of notes) {
    const len = beats * .45;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = "triangle";
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(.001, t);
    gain.gain.exponentialRampToValueAtTime(.2, t + .03);
    gain.gain.exponentialRampToValueAtTime(.001, t + len);

    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + len);

    t += len;
  }
}

// Confetti, gold coins and balloons
const canvas = $("fx");
const ctx = canvas.getContext("2d");

const EMOJI = ["🎂", "🎉", "🎁", "💖", "⭐", "🧁", "🎈"];
const COLORS = ["#ef5d60", "#f2b632", "#2f9e6e", "#4a7bd0"];

let bits = [];
let running = false;
let rainTimer = null;
let sequenceStarted = false;
let finaleStarted = false;

const resize = () => {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
};

addEventListener("resize", resize);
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
        0, 0, 7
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

      ctx.arc(0, 0, b.r + 4, 0, 7);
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

function bang() {
  if (!audio) return;

  const len = audio.sampleRate * .4;
  const buf = audio.createBuffer(
    1,
    len,
    audio.sampleRate
  );

  const data = buf.getChannelData(0);

  for (let i = 0; i < len; i++) {
    data[i] =
      (Math.random() * 2 - 1) *
      Math.pow(1 - i / len, 3);
  }

  const src = audio.createBufferSource();
  src.buffer = buf;
  src.connect(audio.destination);
  src.start();
}

function rain() {
  if (document.hidden || bits.length > 260) return;

  add("confetti", 14);
  add("emoji", 3);
  add("coin", 2);
}

// Start birthday experience
$("gun").onclick = async () => {
  if (sequenceStarted) return;

  sequenceStarted = true;

  // Unlock sound after user interaction
  const Ctx =
    window.AudioContext ||
    window.webkitAudioContext;

  if (Ctx) {
    audio = new Ctx();
    audio.resume();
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

  // Display birthday messages
  for (const text of LINES) {
    $("line").textContent = "";

    text.split(" ").forEach((word, i) => {
      const span = document.createElement("span");

      span.textContent = word;
      span.style.animationDelay = `${i * .15}s`;

      $("line").append(span, " ");
    });

    await wait(3000);
  }

  show("cake");
};

// Blow out birthday candles
candles.forEach(candle => {
  candle.onclick = async () => {
    if (candle.disabled || finaleStarted) return;

    candle.classList.add("out");
    candle.disabled = true;

    if (
      document.querySelectorAll(".candle.out").length <
      candles.length
    ) {
      return;
    }

    finaleStarted = true;

    await wait(900);

    show("finale");

    playSong();
    add("balloon", 25);

    for (let i = 0; i < 6; i++) {
      add("confetti", 60);
      add("coin", 8);

      await wait(1800);
    }
  };
});

// Replay birthday experience
$("replay").onclick = () => {
  if (rainTimer) {
    clearInterval(rainTimer);
  }

  location.reload();
};
