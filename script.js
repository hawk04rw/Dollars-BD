
const LINES = [
  "Hey Dollar! Here Is ",
  "BirtDay Wish From IT HAWK",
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

// ====================================
// DANCING BOYS + BIRTHDAY CAKE
// ====================================

function addBirthdayDanceStage() {
  const line = $("line");
  const story = $("story");

  if (!line || !story || $("birthdayDanceStage")) return;

  const stage = document.createElement("div");
  stage.id = "birthdayDanceStage";
  stage.className = "birthday-dance-stage";

  const leftDancer = document.createElement("span");
  leftDancer.className = "birthday-dancer dancer-left";
  leftDancer.textContent = "🕺";

  const center = document.createElement("div");
  center.className = "birthday-message-center";

  const cake = document.createElement("div");
  cake.className = "birthday-stage-cake";
  cake.textContent = "🎂";
  cake.setAttribute("aria-hidden", "true");

  const rightDancer = document.createElement("span");
  rightDancer.className = "birthday-dancer dancer-right";
  rightDancer.textContent = "🕺";

  line.parentNode.insertBefore(stage, line);

  center.append(cake, line);
  stage.append(leftDancer, center, rightDancer);

  const style = document.createElement("style");
  style.id = "birthdayDanceStyles";

  style.textContent = `
    .birthday-dance-stage {
      width: min(100%, 1050px);
      margin: 18px auto 0;
      padding: 12px clamp(4px, 2vw, 22px);
      display: grid;
      grid-template-columns:
        minmax(48px, 1fr)
        minmax(0, 3.5fr)
        minmax(48px, 1fr);
      align-items: center;
      justify-items: center;
      gap: clamp(5px, 2vw, 24px);
      box-sizing: border-box;
    }

    .birthday-message-center {
      min-width: 0;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
    }

    .birthday-stage-cake {
      font-size: clamp(38px, 6vw, 66px);
      line-height: 1.1;
      margin: 0 0 12px;
      filter: drop-shadow(0 7px 12px rgba(0,0,0,.28));
      animation: birthdayCakeBounce 2s ease-in-out infinite;
    }

    .birthday-dancer {
      display: inline-block;
      font-size: clamp(48px, 8vw, 92px);
      line-height: 1;
      transform-origin: 50% 85%;
      filter: drop-shadow(0 8px 10px rgba(0,0,0,.24));
      animation: birthdayDance 1s ease-in-out infinite alternate;
      user-select: none;
      pointer-events: none;
    }

    .dancer-right {
      animation-delay: .5s;
      animation-direction: alternate-reverse;
    }

    @keyframes birthdayDance {
      0% {
        transform: rotate(-13deg) translateY(0) scale(1);
      }
      50% {
        transform: rotate(12deg) translateY(-12px) scale(1.05);
      }
      100% {
        transform: rotate(-8deg) translateY(2px) scale(.98);
      }
    }

    @keyframes birthdayCakeBounce {
      0%, 100% {
        transform: translateY(0) rotate(-2deg);
      }
      50% {
        transform: translateY(-7px) rotate(2deg);
      }
    }

    @media (max-width: 560px) {
      .birthday-dance-stage {
        grid-template-columns: 42px minmax(0, 1fr) 42px;
        gap: 4px;
        padding-inline: 2px;
      }

      .birthday-dancer {
        font-size: clamp(36px, 11vw, 54px);
      }

      .birthday-stage-cake {
        font-size: 42px;
        margin-bottom: 8px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .birthday-dancer,
      .birthday-stage-cake {
        animation: none;
      }
    }
  `;

  document.head.appendChild(style);
}

addBirthdayDanceStage();

// ====================================
// REAL BIRTHDAY MUSIC
// ====================================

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
    b.a += 0.08;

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

let soundEffectsAudio = null;

function bang() {
  const AudioContextClass =
    window.AudioContext ||
    window.webkitAudioContext;

  if (!AudioContextClass) return;

  if (!soundEffectsAudio || soundEffectsAudio.state === "closed") {
    soundEffectsAudio = new AudioContextClass();
  }

  const playBang = () => {
    const length = Math.floor(
      soundEffectsAudio.sampleRate * 0.4
    );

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
    soundEffectsAudio.resume()
      .then(playBang)
      .catch(console.warn);
  } else {
    playBang();
  }
}

// ====================================
// BLOWING BREATH SOUND
// ====================================

function playBreathSound() {
  const AudioContextClass =
    window.AudioContext ||
    window.webkitAudioContext;

  if (!AudioContextClass) return;

  if (!soundEffectsAudio || soundEffectsAudio.state === "closed") {
    soundEffectsAudio = new AudioContextClass();
  }

  const audio = soundEffectsAudio;

  const playBreath = () => {
    const duration = 0.85;
    const length = Math.floor(audio.sampleRate * duration);

    const buffer = audio.createBuffer(
      1,
      length,
      audio.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const fadeIn = Math.min(1, i / (length * 0.12));
      const fadeOut = Math.pow(1 - i / length, 1.5);

      data[i] =
        (Math.random() * 2 - 1) *
        fadeIn *
        fadeOut;
    }

    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();

    filter.type = "lowpass";
    filter.frequency.value = 1400;

    gain.gain.setValueAtTime(0.001, audio.currentTime);
    gain.gain.linearRampToValueAtTime(
      0.28,
      audio.currentTime + 0.12
    );
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audio.currentTime + duration
    );

    source.buffer = buffer;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);

    source.start();
    source.stop(audio.currentTime + duration);
  };

  if (audio.state === "suspended") {
    audio.resume().then(playBreath).catch(console.warn);
  } else {
    playBreath();
  }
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

  $("gun").disabled = true;
  $("gun").classList.add("fire");

  // Shotgun and HAPPY SONG from 0:00.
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

  // Birthday messages appear between the dancers.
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

  // Stop HAPPY SONG when cake scene appears.
  happySong.pause();
  happySong.currentTime = 0;

  show("cake");
};

// ====================================
// BLOW OUT BIRTHDAY CANDLES
// ====================================

candles.forEach(candle => {
  candle.onclick = async () => {
    if (candle.disabled || finaleStarted) return;

  // Play a soft blowing breath sound.
playBreathSound();

candle.classList.add("out");
candle.disabled = true;

    const blownOut =
      document.querySelectorAll(".candle.out").length;

    if (blownOut < candles.length) return;

    finaleStarted = true;

    await wait(900);

    show("finale");

    // SHAOLIN from 0:00 after final candle.
    playTrackFromStart(shaolinSong);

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
    rainTimer = null;
  }

  stopBirthdaySongs();

  if (
    soundEffectsAudio &&
    soundEffectsAudio.state !== "closed"
  ) {
    soundEffectsAudio.close();
  }

  location.reload();
};
