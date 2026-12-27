// The parts to try. The page says everything without them.
{
    // Where the stick is going
    const stage = document.querySelector(".stage"), stick = stage.querySelector(".stick"), says = stage.querySelector(".says"), all = [...stage.querySelectorAll("[data-to]")]; stage.hidden = false
    const lines = { tv: "Films, photos and music, in files of any size. You bring the popcorn.", car: "The format car stereos understand best. Shotgun picks the music.", pad: "For films, music and moving files about. Player one is ready.", laptop: "One ordinary drive that works in both. They can stop arguing now.", toaster: "Kerric has looked into this. Nobody wants any toast." }
    const hop = b => { const s = stage.getBoundingClientRect(), r = b.getBoundingClientRect(); stick.style.transform = `translate(${r.left - s.left + r.width / 2 - stick.offsetWidth / 2}px, ${r.top - s.top - stick.offsetHeight * .62}px) rotate(${b.dataset.to === "toaster" ? 168 : 8}deg)` }
    let at = null, turn = 0
    for (const b of all) b.addEventListener("click", () => { at = b; const mine = ++turn; for (const o of all) { o.classList.remove("on"); o.setAttribute("aria-pressed", o === b) } hop(b); says.textContent = "Getting it ready"; setTimeout(() => { if (mine !== turn) return; b.classList.add("on"); says.textContent = lines[b.dataset.to] }, 650) })
    addEventListener("resize", () => { if (at) hop(at) })
}
