// Latest reels: one big player plus a strip that scrolls across the page.
// reels.json is rebuilt every morning from the latest posts.

const PLAT = { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok", linkedin: "LinkedIn" };
const PROFILE = {
  instagram: "https://www.instagram.com/quietlymemorable/",
  tiktok: "https://www.tiktok.com/@quietly.memorable",
  youtube: "https://www.youtube.com/@quietlymemorable/shorts",
};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const day = iso => iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

let reels = [], i = 0;
const player = document.getElementById("player");
const sound = document.getElementById("sound");

function show(n) {
  i = (n + reels.length) % reels.length;
  const r = reels[i];
  player.poster = r.poster || "";
  if (r.video) { player.src = r.video; player.play().catch(() => {}); } else player.removeAttribute("src");
  document.getElementById("f-date").textContent = day(r.date);
  document.getElementById("f-title").textContent = r.title;
  document.getElementById("f-caption").textContent = r.caption.replace(r.title, "").trim();
  const links = Object.entries(r.links || {}).map(([p, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">Watch on ${PLAT[p] || p} ↗</a>`);
  for (const p of ["instagram", "tiktok", "youtube"]) if (!(r.links || {})[p]) links.push(`<a class="quiet" href="${PROFILE[p]}" target="_blank" rel="noopener">${PLAT[p]} ↗</a>`);
  document.getElementById("f-links").innerHTML = links.join("");
  document.getElementById("count").textContent = `${i + 1} of ${reels.length}`;
  document.querySelectorAll(".track .card").forEach(c => c.classList.toggle("on", Number(c.dataset.i) === i));
}

sound.addEventListener("click", () => {
  player.muted = !player.muted;
  sound.textContent = player.muted ? "Tap for sound 🔊" : "Mute 🔇";
  if (!player.muted) player.play().catch(() => {});
});
document.getElementById("prev").onclick = () => show(i - 1);
document.getElementById("next").onclick = () => show(i + 1);

fetch("/reels.json", { cache: "no-cache" }).then(r => r.json()).then(d => {
  reels = (d.reels || []).filter(r => r.video || r.poster);
  if (!reels.length) return;
  document.getElementById("reels").hidden = false;
  // Repeat the cards so the strip is always wider than the screen, then twice more for a seamless loop.
  const one = reels.map((r, n) => `<button type="button" class="card" data-i="${n}" aria-label="${esc(r.title)}">
      <img loading="lazy" src="${esc(r.poster || "")}" alt=""><span>${esc(r.title)}</span></button>`).join("");
  const reps = Math.max(1, Math.ceil(10 / reels.length));
  const half = one.repeat(reps);
  const track = document.getElementById("track");
  track.innerHTML = half + half;
  track.style.setProperty("--dur", `${reels.length * reps * 6}s`);
  track.addEventListener("click", e => {
    const c = e.target.closest(".card");
    if (!c) return;
    show(Number(c.dataset.i));
    document.querySelector(".feature").scrollIntoView({ behavior: "smooth", block: "center" });
  });
  show(0);
}).catch(() => {});
