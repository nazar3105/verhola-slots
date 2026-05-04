const symbols = ["A", "K", "Q", "J", "7"];
const tripleMultipliers = {
  "7": 20,
  A: 10,
  K: 8,
  Q: 6,
  J: 5
};

const balanceEl = document.getElementById("balance");
const betValueEl = document.getElementById("betValue");
const resultMessageEl = document.getElementById("resultMessage");
const depositInput = document.getElementById("depositInput");
const depositBtn = document.getElementById("depositBtn");
const betRange = document.getElementById("betRange");
const betInput = document.getElementById("betInput");
const spinBtn = document.getElementById("spinBtn");
const slotContainer = document.getElementById("slots");
const winOverlay = document.getElementById("winOverlay");
const loseHint = document.getElementById("loseHint");
const musicPlayerEl = document.getElementById("musicPlayer");
const trackTitleEl = document.getElementById("trackTitle");
const prevTrackBtn = document.getElementById("prevTrackBtn");
const toggleMusicBtn = document.getElementById("toggleMusicBtn");
const nextTrackBtn = document.getElementById("nextTrackBtn");
const reelTracks = [
  document.getElementById("reel0"),
  document.getElementById("reel1"),
  document.getElementById("reel2")
];
const symbolEls = [
  document.getElementById("symbol0"),
  document.getElementById("symbol1"),
  document.getElementById("symbol2")
];

let balance = 0;
let bet = Number(betInput.value);
let spinning = false;
const reelPhotoPaths = [1, 2, 3, 4, 5].map((n) => `./photos/${n}.webp`);
const reelImageCount = 7;
const musicTracks = ["./music/soul.mp3", "./music/kaif.mp3"];
const winSoundSrc = "./music/win.m4a";
let currentTrackIndex = 0;
let winSoundAudio = null;

const motivationalPhrases = [
  "Зааай, крути больше, давай ти сможешь, я в тебя верю",
  "Покрути ще, пазязя",
  "Не ростраюйся котік, зараз ми виграємо",
  "Хочу ще покрутити, не уходь"
];

function formatMoney(value) {
  return `$${value.toFixed(2)}`;
}

function render() {
  balanceEl.textContent = formatMoney(balance);
  betValueEl.textContent = formatMoney(bet);
}

function clampBet(value) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(10000, value));
}

function setResult(text, type = "neutral") {
  resultMessageEl.textContent = text;
  resultMessageEl.className = `result ${type}`;
}

function playWinSound() {
  if (!winSoundAudio) {
    winSoundAudio = new Audio(winSoundSrc);
    winSoundAudio.preload = "auto";
  }
  winSoundAudio.currentTime = 0;
  winSoundAudio.play().catch(() => {});
}

function showBigWinOverlay() {
  playWinSound();
  winOverlay.classList.remove("hidden");
  winOverlay.setAttribute("aria-hidden", "false");
  setTimeout(() => {
    winOverlay.classList.add("hidden");
    winOverlay.setAttribute("aria-hidden", "true");
  }, 2100);
}

function toggleLoseHint(show) {
  if (show) {
    const phrase =
      motivationalPhrases[Math.floor(Math.random() * motivationalPhrases.length)];
    loseHint.textContent = phrase;
    loseHint.classList.remove("hidden");
    requestAnimationFrame(() => loseHint.classList.add("show"));
    return;
  }
  loseHint.classList.remove("show");
  setTimeout(() => loseHint.classList.add("hidden"), 250);
}

function randomReelPhotoSrc() {
  return reelPhotoPaths[Math.floor(Math.random() * reelPhotoPaths.length)];
}

function fillReelTrackImages(track, getSrc) {
  track.querySelectorAll("img").forEach((img, index) => {
    img.src = getSrc(index);
  });
}

function randomizeReelTrack(track) {
  fillReelTrackImages(track, () => randomReelPhotoSrc());
}

function setReelPhotosForSymbol(track) {
  const src = randomReelPhotoSrc();
  fillReelTrackImages(track, () => src);
}

function buildReelTrack() {
  reelTracks.forEach((track) => {
    for (let i = 0; i < reelImageCount; i += 1) {
      const img = document.createElement("img");
      img.src = randomReelPhotoSrc();
      img.alt = "slot";
      img.loading = "lazy";
      track.appendChild(img);
    }
  });
}

function getTrackName(path) {
  return path.split("/").pop() || path;
}

function loadTrack(index) {
  if (musicTracks.length === 0) {
    trackTitleEl.textContent = "Немає аудіо в папці. Додай .mp3/.wav/.ogg і я підключу їх у список.";
    musicPlayerEl.removeAttribute("src");
    musicPlayerEl.load();
    toggleMusicBtn.disabled = true;
    prevTrackBtn.disabled = true;
    nextTrackBtn.disabled = true;
    return;
  }

  const safeIndex = (index + musicTracks.length) % musicTracks.length;
  currentTrackIndex = safeIndex;
  const trackPath = musicTracks[currentTrackIndex];
  musicPlayerEl.src = trackPath;
  trackTitleEl.textContent = `Зараз: ${getTrackName(trackPath)}`;
}

function nextTrack(autoPlay = true) {
  if (musicTracks.length === 0) return;
  loadTrack(currentTrackIndex + 1);
  if (autoPlay) {
    musicPlayerEl.play().catch(() => {});
  }
}

function prevTrack() {
  if (musicTracks.length === 0) return;
  loadTrack(currentTrackIndex - 1);
  musicPlayerEl.play().catch(() => {});
}

function togglePlayPause() {
  if (musicTracks.length === 0) return;
  if (musicPlayerEl.paused) {
    musicPlayerEl.play().catch(() => {});
  } else {
    musicPlayerEl.pause();
  }
}

function setMusicButtonText() {
  toggleMusicBtn.textContent = musicPlayerEl.paused ? "Play" : "Pause";
}

function initMusicPlayer() {
  loadTrack(0);
  setMusicButtonText();
  musicPlayerEl.addEventListener("ended", () => nextTrack(true));
  musicPlayerEl.addEventListener("play", setMusicButtonText);
  musicPlayerEl.addEventListener("pause", setMusicButtonText);
  nextTrackBtn.addEventListener("click", () => nextTrack(true));
  prevTrackBtn.addEventListener("click", prevTrack);
  toggleMusicBtn.addEventListener("click", togglePlayPause);

  if (musicTracks.length > 0) {
    musicPlayerEl.play().catch(() => {});
    const unlockAutoplay = () => {
      if (musicPlayerEl.paused) {
        musicPlayerEl.play().catch(() => {});
      }
      document.removeEventListener("pointerdown", unlockAutoplay);
      document.removeEventListener("keydown", unlockAutoplay);
    };
    document.addEventListener("pointerdown", unlockAutoplay);
    document.addEventListener("keydown", unlockAutoplay);
  }
}

depositBtn.addEventListener("click", () => {
  const amount = Number(depositInput.value);

  if (!Number.isFinite(amount) || amount <= 0) {
    setResult("Введи коректну суму депозиту", "loss");
    return;
  }

  balance += amount;
  render();
  setResult(`Депозит успішний: +${formatMoney(amount)}`, "win");
});

function syncBet(value) {
  bet = clampBet(Number(value));
  betRange.value = String(bet);
  betInput.value = String(bet);
  render();
}

betRange.addEventListener("input", () => syncBet(betRange.value));
betInput.addEventListener("input", () => syncBet(betInput.value));

function randomSymbol() {
  const index = Math.floor(Math.random() * symbols.length);
  return symbols[index];
}

function getPayoutMultiplier([a, b, c]) {
  if (a === b && b === c) return tripleMultipliers[a];
  if (a === b || b === c || a === c) return 1.5;
  return 0;
}

function animateSpin() {
  return new Promise((resolve) => {
    reelTracks.forEach((track, index) => {
      const speed = 0.17 + index * 0.02;
      track.style.setProperty("--spin-speed", `${speed}s`);
    });

    slotContainer.classList.add("spinning");
    const interval = setInterval(() => {
      reelTracks.forEach((track) => randomizeReelTrack(track));
      symbolEls.forEach((el) => {
        el.textContent = randomSymbol();
      });
    }, 90);

    setTimeout(() => {
      clearInterval(interval);
      slotContainer.classList.remove("spinning");
      reelTracks.forEach((track) => {
        track.style.removeProperty("--spin-speed");
      });
      resolve();
    }, 1100);
  });
}

spinBtn.addEventListener("click", async () => {
  if (spinning) return;
  if (bet <= 0) {
    setResult("Ставка має бути більше 0$", "loss");
    return;
  }
  if (balance < bet) {
    setResult("Недостатньо грошей на балансі", "loss");
    return;
  }

  spinning = true;
  spinBtn.disabled = true;
  toggleLoseHint(false);
  balance -= bet;
  render();
  setResult("Слот крутиться...", "neutral");

  await animateSpin();

  const resultSymbols = [randomSymbol(), randomSymbol(), randomSymbol()];
  symbolEls.forEach((el, i) => {
    el.textContent = resultSymbols[i];
  });
  reelTracks.forEach((track) => {
    setReelPhotosForSymbol(track);
  });

  const multiplier = getPayoutMultiplier(resultSymbols);
  if (multiplier > 0) {
    const winAmount = bet * multiplier;
    balance += winAmount;
    showBigWinOverlay();
    toggleLoseHint(false);
    setResult(
      `Виграш! ${resultSymbols.join(" ")} x${multiplier} -> +${formatMoney(winAmount)}`,
      "win"
    );
  } else {
    toggleLoseHint(true);
    setResult(`Програш: ${resultSymbols.join(" ")}. -${formatMoney(bet)}`, "loss");
  }

  render();
  spinBtn.disabled = false;
  spinning = false;
});

render();
buildReelTrack();
initMusicPlayer();
