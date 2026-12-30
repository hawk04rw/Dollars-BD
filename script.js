
const LINES = [
  "Hey Dollar! Here Is ",
  "Wish From IT HAWK",
  "ToDay Is Your Birth Day",
  "Today the world Celebrates You.",
  "Or at least, I do, very Loudly.",
  "You are more than a Friend To Me.",
  "You make good days brighter.",
  "Thank you for every laugh.",
  "Thank you for staying.",
  "I am proud to call you a friend.",
  "HAPPY BITHDAY BIGMAN",
  "Now, something Sweet for You"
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

// REAL BIRTHDAY MUSIC
const happySong = new Audio("happy-song.mp3");
const shaolinSong = new Audio("shaolin.mp3");

happySong.preload = "auto";
shaolinSong.preload = "auto";
happySong.volume = 0.9;
shaolinSong.volume = 0.9;

async function playTrackFromStart(track) {
  happySong.pause();
  shaolinSong.pause();

  try {
    track.currentTime = 0;
    await track.play();
  } catch (error) {
    console.warn("The birthday song could not play:", error);
  }
}

function stopBirthdaySongs() {
  [happySong, shaolinSong].forEach(track => {
    track.pause();
    track.currentTime = 0;
  });
}

// CONFETTI CANVAS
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
    b.a += 0.08;

    ctx.save();
    ctx.translate(
      b.x + Math.sin(b.a / 3) * 12,
      b.y
    );

    ctx.fillStyle = b.color;
    ctx.beginPath();

    if (b.type === "balloon") {
      ctx.ellipse(0, 0, b.r, b.r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#0f3b2e66";
      ctx.beginPath();
      ctx.moveTo(0, b.r * 1.25);
      ctx.quadraticCurveTo(10, b.r * 2, 0, b.r * 3);
      ctx.stroke();
    } else if (b.type === "coin") {
      ctx.scale(Math.abs(Math.cos(b.a)) + 0.1, 1);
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
      ctx.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2);
    }

    ctx.restore();
  }

  running = bits.length > 0;

  if (running) {
    requestAnimationFrame(draw);
  }
}

// SHOTGUN SOUND
let soundEffectsAudio = null;

function bang() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  if (!soundEffectsAudio || soundEffectsAudio.state === "closed") {
    soundEffectsAudio = new AudioContextClass();
  }

  const playBang = () => {
    const length = Math.floor(soundEffectsAudio.sampleRate * 0.4);
    const buffer = soundEffectsAudio.createBuffer(
      1,
      length,
      soundEffectsAudio.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      data[i] =
        (Math.random() * 2 - 1) *
        Math.pow(1 - i / length, 3);
    }

    const source = soundEffectsAudio.createBufferSource();
    source.buffer = buffer;
    source.connect(soundEffectsAudio.destination);
    source.start();
  };

  if (soundEffectsAudio.state === "suspended") {
    soundEffectsAudio.resume().then(playBang).catch(console.warn);
  } else {
    playBang();
  }
}

// CONFETTI RAIN
function rain() {
  if (document.hidden || bits.length > 260) return;

  add("confetti", 14);
  add("emoji", 3);
  add("coin", 2);
}

// START BIRTHDAY EXPERIENCE
$("gun").onclick = async () => {
  if (sequenceStarted) return;

  sequenceStarted = true;

  $("gun").disabled = true;
  $("gun").classList.add("fire");

  // Shotgun first, HAPPY SONG from 0:00.
  bang();
  playTrackFromStart(happySong);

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

  for (const text of LINES) {
    $("line").textContent = "";

    text.split(" ").forEach((word, index) => {
      const span = document.createElement("span");
      span.textContent = word;
      span.style.animationDelay = `${index * 0.15}s`;
      $("line").append(span, " ");
    });

    await wait(3000);
  }

  // Stop HAPPY SONG when cake appears.
  happySong.pause();
  happySong.currentTime = 0;
  show("cake");
};

// BLOW OUT BIRTHDAY CANDLES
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

    // SHAOLIN from 0:00 after the final candle.
    playTrackFromStart(shaolinSong);

    add("balloon", 25);

    for (let i = 0; i < 6; i++) {
      add("confetti", 60);
      add("coin", 8);
      await wait(1800);
    }
  };
});

// REPLAY
$("replay").onclick = () => {
  if (rainTimer) {
    clearInterval(rainTimer);
    rainTimer = null;
  }

  stopBirthdaySongs();

  if (soundEffectsAudio && soundEffectsAudio.state !== "closed") {
    soundEffectsAudio.close();
  }

  location.reload();
};
