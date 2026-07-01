const body = document.body;
const canvas = document.querySelector("#sky");
const context = canvas.getContext("2d");
const magicButton = document.querySelector("#magicButton");
const finalButton = document.querySelector("#finalButton");
const musicToggle = document.querySelector("#musicToggle");
const musicIcon = document.querySelector("#musicIcon");
const musicStatus = document.querySelector("#musicStatus");
const playerButton = document.querySelector("#playerButton");
const playerLine = document.querySelector("#playerLine");
const song = document.querySelector("#song");
const recordPlayer = document.querySelector(".record-player");
const revealItems = document.querySelectorAll(".reveal");
const promiseCards = document.querySelectorAll(".promise-card");
const memoryTiles = document.querySelectorAll(".memory-tile");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxText = lightbox.querySelector("p");
const lightboxClose = lightbox.querySelector(".lightbox__close");
const tiltTarget = document.querySelector("[data-tilt]");

let particles = [];
let magicActive = false;

function imageExists(src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = src;
  });
}

async function findPhoto(number) {
  const candidates = ["jpg", "jpeg", "png", "webp"].map((extension) => `./assets/photos/photo-${number}.${extension}`);

  for (const candidate of candidates) {
    if (await imageExists(candidate)) {
      return candidate;
    }
  }

  return `./assets/photos/photo-${number}.svg`;
}

async function loadPersonalPhotos() {
  for (let number = 1; number <= 5; number += 1) {
    const src = await findPhoto(number);
    const selector = `img[src$="photo-${number}.svg"], [data-photo$="photo-${number}.svg"]`;

    document.querySelectorAll(selector).forEach((element) => {
      if (element.tagName === "IMG") {
        element.src = src;
      }

      if (element.dataset && element.dataset.photo) {
        element.dataset.photo = src;
      }
    });
  }
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createParticle(fromBottom = false) {
  const isHeart = Math.random() > 0.62;

  return {
    x: Math.random() * window.innerWidth,
    y: fromBottom ? window.innerHeight + Math.random() * 120 : Math.random() * window.innerHeight,
    size: isHeart ? 10 + Math.random() * 9 : 2 + Math.random() * 4,
    speed: 0.25 + Math.random() * 0.8,
    drift: -0.28 + Math.random() * 0.56,
    alpha: 0.18 + Math.random() * 0.42,
    spin: Math.random() * Math.PI,
    isHeart,
    color: Math.random() > 0.55 ? "#d94872" : "#72c9b3",
  };
}

function seedParticles() {
  particles = Array.from({ length: 92 }, () => createParticle(false));
}

function drawHeart(x, y, size, rotation, color, alpha) {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.scale(size / 18, size / 18);
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(0, 6);
  context.bezierCurveTo(-18, -8, -8, -20, 0, -9);
  context.bezierCurveTo(8, -20, 18, -8, 0, 6);
  context.fill();
  context.restore();
}

function animateSky() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles.forEach((particle, index) => {
    particle.y -= magicActive ? particle.speed * 1.8 : particle.speed;
    particle.x += particle.drift;
    particle.spin += 0.008;

    if (particle.y < -40 || particle.x < -40 || particle.x > window.innerWidth + 40) {
      particles[index] = createParticle(true);
      return;
    }

    if (particle.isHeart) {
      drawHeart(particle.x, particle.y, particle.size, particle.spin, particle.color, particle.alpha);
      return;
    }

    context.globalAlpha = particle.alpha;
    context.fillStyle = particle.color;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  });

  context.globalAlpha = 1;
  requestAnimationFrame(animateSky);
}

function burstHearts(amount = 24, originX = window.innerWidth / 2, originY = window.innerHeight / 2) {
  magicActive = true;
  body.classList.add("is-magic");

  for (let index = 0; index < amount; index += 1) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = "♥";
    heart.style.left = `${originX}px`;
    heart.style.top = `${originY}px`;
    heart.style.setProperty("--x", `${-260 + Math.random() * 520}px`);
    heart.style.setProperty("--y", `${-290 + Math.random() * 120}px`);
    heart.style.setProperty("--r", `${-50 + Math.random() * 100}deg`);
    heart.style.setProperty("--size", `${18 + Math.random() * 24}px`);
    document.body.appendChild(heart);
    window.setTimeout(() => heart.remove(), 1900);
  }
}

function setMusicText(isPlaying) {
  musicIcon.textContent = isPlaying ? "Ⅱ" : "▶";
  musicStatus.textContent = isPlaying ? "играет для Леры" : "ждет своего момента";
  playerLine.textContent = isPlaying ? "сейчас звучит ваша песня" : "тихий режим, пока песня не включена";
  playerButton.textContent = isPlaying ? "пауза" : "включить";
}

async function toggleMusic() {
  try {
    if (!song.src) {
      song.src = song.dataset.src;
    }

    if (song.paused) {
      await song.play();
      body.classList.add("is-playing");
      setMusicText(true);
      burstHearts(10, window.innerWidth - 150, window.innerHeight - 90);
      return;
    }

    song.pause();
    body.classList.remove("is-playing");
    setMusicText(false);
  } catch (error) {
    musicStatus.textContent = "песня скоро появится";
    playerLine.textContent = "Артём добавит сюда ваш трек";
    recordPlayer.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-8px)" },
        { transform: "translateX(8px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 260, easing: "ease-out" },
    );
  }
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 },
);

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index % 4, 3) * 90}ms`;
  revealObserver.observe(item);
});

magicButton.addEventListener("click", (event) => {
  magicButton.textContent = "сердечки летят";
  burstHearts(30, event.clientX, event.clientY);
});

finalButton.addEventListener("click", (event) => {
  finalButton.textContent = "она правда важна";
  burstHearts(54, event.clientX, event.clientY);
});

promiseCards.forEach((card) => {
  card.addEventListener("click", (event) => {
    card.classList.toggle("is-kept");
    burstHearts(8, event.clientX, event.clientY);
  });
});

memoryTiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    lightboxImage.src = tile.dataset.photo;
    lightboxImage.alt = tile.dataset.caption;
    lightboxText.textContent = tile.dataset.caption;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  });
});

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
  }
});

musicToggle.addEventListener("click", toggleMusic);
playerButton.addEventListener("click", toggleMusic);

song.addEventListener("ended", () => {
  body.classList.remove("is-playing");
  setMusicText(false);
});

window.addEventListener("mousemove", (event) => {
  if (!tiltTarget || window.innerWidth < 900) {
    return;
  }

  const x = (event.clientX / window.innerWidth - 0.5) * 12;
  const y = (event.clientY / window.innerHeight - 0.5) * -10;
  tiltTarget.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`;
});

window.addEventListener("resize", resizeCanvas);

loadPersonalPhotos();
resizeCanvas();
seedParticles();
animateSky();
