const KNOWN_PAGES = ["index"];

function normalizePage(raw) {
  let p = (raw || "").split("?")[0].split("#")[0];
  p = p.replace(/^\/+|\/+$/g, "");
  if (p.toLowerCase().endsWith(".html")) p = p.slice(0, -5);
  return p || "index";
}

function createConfetti() {
  for (let i = 0; i < 50; i++) {
    setTimeout(() => {
      const confetti = document.createElement("div");
      confetti.className = "rickroll-confetti";
      confetti.style.left = Math.random() * 100 + "vw";
      confetti.style.backgroundImage = "url('https://data.lixiod.fr.eu.org/images/rickroll.gif')";
      confetti.style.animationDuration = (Math.random() * 3 + 2) + "s";
      document.body.appendChild(confetti);

      confetti.addEventListener("animationiteration", () => {
        confetti.style.left = Math.random() * 100 + "vw";
      });
    }, i * 150);
  }
}

function secretRickRoll() {
  const audio = new Audio("https://data.lixiod.fr.eu.org/audio/rickroll.mp3");
  audio.volume = 1.0;
  document.title = "RICKROLLED !";

  const brand = document.querySelector(".brand-main");
  if (brand) brand.classList.add("rgb-active");

  createConfetti();

  audio.play().catch(() => {
    console.log("Audio blocked by the browser");
  });
}

const konamiCode = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let konamiIndex = 0;

document.addEventListener("keydown", (e) => {
  if (e.key === konamiCode[konamiIndex]) {
    konamiIndex++;
    if (konamiIndex === konamiCode.length) {
      secretRickRoll();
      konamiIndex = 0;
    }
  } else {
    konamiIndex = 0;
  }
});

function checkEventLogo() {
  const brand = document.querySelector(".brand-main");
  if (!brand) return;

  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  let eventClass = "";
  let emoji = "";

  if (month === 1 && day <= 3) {
    eventClass = "brand-newyear"; emoji = "✨";
  } else if (month === 2 && day >= 10 && day <= 16) {
    eventClass = "brand-love"; emoji = "❤️";
  } else if (month === 4) {
    eventClass = "brand-spring"; emoji = "🌱";
  } else if (month === 6) {
    eventClass = "brand-pride"; emoji = "🏳️‍🌈";
  } else if (month === 10 && day >= 24) {
    eventClass = "brand-halloween"; emoji = "🎃";
  } else if (month === 12) {
    eventClass = "brand-christmas"; emoji = "🎄";
  }

  if (eventClass) {
    brand.classList.add(eventClass);
    if (emoji) {
      const emojiSpan = document.createElement("span");
      emojiSpan.style.webkitTextFillColor = "initial";
      emojiSpan.style.marginLeft = "5px";
      emojiSpan.textContent = emoji;
      brand.appendChild(emojiSpan);
    }
  }
}

function markCurrentNavLink() {
  const current = normalizePage(window.location.pathname.split("/").pop());
  document.querySelectorAll(".nav-right a[href]").forEach((link) => {
    if (normalizePage(link.getAttribute("href")) === current) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  checkEventLogo();
  markCurrentNavLink();
});
