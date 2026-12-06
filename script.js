/* ============ EDIT THIS PART ============ */
const CONFIG = {
  name: "Harsh",
  song: "music/song.mp3",               // music/ folder mein apna mp3 daalo (khali "" = no music)
  introImage: "",                       // optional: "images/intro.png" (khali = emoji)
  balloonWords: ["You", "are", "so", "special"],   // har balloon pe ek word
  photos: [                             // images/ folder mein photos daalo
    { src: "images/1.jpeg", caption: "Making wishes!" },
    { src: "images/2.jpeg", caption: "Happy Bday!" },
    { src: "images/3.jpeg", caption: "Celebrating you 🎉" },
  ],
  message:
`Dear Harsh,

Happy Birthday to someone truly special 🎂

You are Sweet, Loyal, My rock, and I'm so grateful to have you in my life.

On your special day, I wish you all the happiness, love, and joy that you deserve.

Here's to celebrating you today and always!

With love and best wishes,
Your Special Someone 😍`,
  finalLine: "Once again, Happy Birthday {name}! Hope you loved your surprise.",
  finalImage: ""                        // optional: "images/final.png"
};
/* ======================================== */

const $ = (s) => document.querySelector(s);
const stages = [...document.querySelectorAll(".stage")];
let current = 0;
let bTimer;
const goTo = (i) => {
  clearTimeout(bTimer);
  stages[current].classList.remove("active"); current = i; stages[current].classList.add("active");
  if (i === 3) bTimer = setTimeout(() => next(3), 5000);   // bouquet tabhi auto-aage badhega jab wo screen khuli ho
};
// next(n): sirf tab aage jao jab abhi stage n hi khuli ho (galti se skip nahi hoga)
const next = (from) => { if (current === from) goTo(current + 1); };
const UP = CONFIG.name.toUpperCase();

document.querySelectorAll(".name").forEach(el => el.textContent = UP);
if (CONFIG.introImage) $("#intro").innerHTML = `<img src="${CONFIG.introImage}" alt="">`;
if (CONFIG.finalImage) $("#finalImg").innerHTML = `<img src="${CONFIG.finalImage}" alt="">`;
$(".sub").textContent = CONFIG.finalLine.replace("{name}", UP);

/* ---- Confetti ---- */
const cv = $("#confetti"), ctx = cv.getContext("2d");
let bits = [];
const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
addEventListener("resize", resize); resize();
function burst(x = innerWidth / 2, y = innerHeight / 2, n = 60) {
  const colors = ["#e91e63","#ff9800","#4caf50","#2196f3","#ffeb3b","#9c27b0"];
  for (let i = 0; i < n; i++) bits.push({ x, y, vx:(Math.random()-.5)*10, vy:Math.random()*-9-2,
    g:.28, s:4+Math.random()*5, c:colors[i%colors.length], life:130 });
}
(function loop() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.life-- > 0);
  bits.forEach(b => { b.vy += b.g; b.x += b.vx; b.y += b.vy; ctx.fillStyle = b.c; ctx.fillRect(b.x, b.y, b.s, b.s*.6); });
  requestAnimationFrame(loop);
})();

/* ---- 0: Intro ---- */
/* ---- Music (browser tap ke baad hi play hone deta hai, isliye "Yes!" pe start) ---- */
const bgm = $("#bgm"), musicBtn = $("#musicBtn");
if (CONFIG.song) { bgm.src = CONFIG.song; bgm.volume = 0.5; }
function startMusic() {
  if (!CONFIG.song) return;
  bgm.play().then(() => { musicBtn.classList.remove("hidden"); }).catch(() => {});
}
bgm.addEventListener("error", () => musicBtn.classList.add("hidden"));   // file na mile to button chhup jaye
musicBtn.addEventListener("click", () => {
  if (bgm.paused) { bgm.play(); musicBtn.textContent = "🔊"; }
  else { bgm.pause(); musicBtn.textContent = "🔇"; }
});

$("#yes").addEventListener("click", () => { startMusic(); next(0); });
const no = $("#no");
const dodge = () => { no.style.transform = `translate(${(Math.random()-.5)*160}px,${(Math.random()-.5)*90}px)`; };
no.addEventListener("pointerenter", dodge); no.addEventListener("click", dodge);

/* ---- 1: Balloons (har pop pe ek word) ---- */
let popped = 0;
const box = $("#balloons");
document.querySelectorAll(".balloon").forEach((b, i) => b.addEventListener("click", e => {
  const w = document.createElement("span");
  w.className = "word"; w.textContent = CONFIG.balloonWords[i] || "";
  w.style.left = b.offsetLeft + "px"; w.style.top = b.offsetTop + 20 + "px";
  box.append(w);
  b.classList.add("pop"); burst(e.clientX, e.clientY, 25);
  if (++popped === 4) setTimeout(() => next(1), 2200);
}));

/* ---- 2: Candle -> wish screen ---- */
$("#cake").addEventListener("click", () => {
  $(".flame").classList.add("out");
  setTimeout(() => $("#wish").classList.add("show"), 600);
  setTimeout(() => { $("#wish").classList.remove("show"); next(2); }, 4200);
}, { once: true });

/* ---- 3: Bouquet ---- */
$("#bouquet").addEventListener("click", () => next(3));

/* ---- 4: Photo deck ---- */
const deck = $("#deck");
let seen = 0;
CONFIG.photos.forEach((p, i) => {
  const c = document.createElement("div");
  c.className = "card"; c.style.zIndex = CONFIG.photos.length - i;
  c.style.transform = `rotate(${(i%2?1:-1)*(2+i*2)}deg)`;
  const img = new Image(); img.src = p.src; img.alt = p.caption;
  img.onerror = () => { const ph = document.createElement("div"); ph.className = "ph"; img.replaceWith(ph); };
  c.append(img);
  c.insertAdjacentHTML("beforeend", `<div class="cap">${p.caption}</div>`);
  deck.append(c);
  let sx = null;
  c.addEventListener("pointerdown", e => sx = e.clientX);
  c.addEventListener("pointerup", e => {
    if (sx === null) return;
    const dir = e.clientX - sx >= 0 ? 1 : -1; sx = null;
    c.style.transform = `translateX(${dir*320}px) rotate(${dir*25}deg)`; c.style.opacity = 0;
    setTimeout(() => c.remove(), 350);
    if (++seen === CONFIG.photos.length) $("#photosDone").classList.remove("hidden");
  });
});
$("#photosDone").addEventListener("click", () => next(4));

/* ---- 5: Envelope -> letter ---- */
$("#envelope").addEventListener("click", () => {
  const env = $("#envelope");
  env.classList.add("open"); $("#envHint").classList.add("hidden");
  setTimeout(() => env.classList.add("gone"), 900);
  setTimeout(() => {
    env.classList.add("hidden"); $("#letter").classList.remove("hidden");
    let i = 0; const out = $("#typed"), paper = $("#paper");
    const t = setInterval(() => {
      out.textContent = CONFIG.message.slice(0, ++i);
      paper.scrollTop = paper.scrollHeight;          // letter lamba ho to neeche scroll hota rahe
      if (i >= CONFIG.message.length) { clearInterval(t); $("#msgDone").classList.remove("hidden"); $("#tapHint").classList.remove("hidden"); }
    }, 40);
  }, 1500);
}, { once: true });
$("#msgDone").addEventListener("click", () => next(5));

/* ---- 6: Gift + final card ---- */
$("#gift").addEventListener("click", () => {
  $("#gift").classList.add("hidden"); $("#giftHint").classList.add("hidden"); $("#giftTitle").classList.add("hidden");
  $("#final").classList.remove("hidden");
  burst(innerWidth/2, innerHeight/2, 160);
  setInterval(() => burst(Math.random()*innerWidth, 0, 18), 800);
}, { once: true });
$("#replay").addEventListener("click", () => location.reload());
