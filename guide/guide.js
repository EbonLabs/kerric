// Search, the steps and the characters. Everything can be read without them.
const root = document.currentScript.dataset.guide
const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "")

// Where a word is in the text itself, as the plain one leaves out apostrophes
function place(text, word) { const n = plain(text).indexOf(word); let i = 0, seen = 0; while (seen < n) seen += plain(text[i++]).length; return n < 0 ? 0 : i }

// A link to something that is folded away opens it
function unfold() {
    let id; try { id = decodeURIComponent(location.hash.slice(1)) } catch { return }   // a mangled link, with a stray % in it
    const e = id && document.getElementById(id)
    const fold = e && e.closest("details"); if (fold) { fold.open = true; e.scrollIntoView() }   // or something inside it, such as one key
}
addEventListener("hashchange", unfold); unfold()

const box = document.querySelector(".search"), field = box?.querySelector("input"), hits = box?.querySelector(".hits")   // the front page has the board instead
if (box) {
let list, asked = 0
box.hidden = false
async function search() {
    const words = plain(field.value).split(/\s+/).filter(Boolean), mine = ++asked
    if (!words.length) { hits.hidden = true; return }
    try { list ??= (await (await fetch(root + "search.json")).json()).map(r => ({ r, title: plain(r[0]), all: plain(r.slice(0, 3).join(" ")) })) } catch { return }
    if (mine !== asked) return
    const found = list.filter(x => words.every(w => x.all.includes(w))).sort((a, b) => score(b) - score(a)).slice(0, 12)
    function score(x) { return words.filter(w => x.title.includes(w)).length * 2 + (x.title.startsWith(words[0]) ? 1 : 0) }
    hits.replaceChildren(...found.map(({ r }) => {
        const a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"); a.href = root + r[3]; b.textContent = r[0]; a.append(b)
        if (r[1]) { const t = document.createElement("small"); t.textContent = r[1]; a.append(t) }
        const at = Math.max(0, place(r[2], words[0]) - 40), from = at ? r[2].indexOf(" ", at) + 1 : 0
        let bit = r[2].slice(from, from + 130); if (r[2].length > from + 130) bit = bit.replace(/[\s,.:;]*\s\S*$/, "") + "…"   // whole words only
        s.textContent = (from ? "…" : "") + bit; a.append(s); return a
    }))
    if (!found.length) { const p = document.createElement("p"); p.textContent = "Nothing in the guide mentions that. Try one word, such as password, Windows or slow."; hits.append(p) }
    hits.hidden = false; hits.scrollTop = 0
}
field.addEventListener("input", search); field.addEventListener("focus", search)
box.addEventListener("keydown", e => {
    const l = [...hits.querySelectorAll("a")], i = l.indexOf(document.activeElement)
    if (e.key === "Escape") { hits.hidden = true; field.blur() }
    else if (e.key === "Enter" && e.target === field && l[0] && !hits.hidden) l[0].click()
    else if (e.key === "ArrowDown" && l.length) { e.preventDefault(); l[Math.min(i + 1, l.length - 1)].focus() }
    else if (e.key === "ArrowUp" && i >= 0) { e.preventDefault(); (l[i - 1] ?? field).focus() }
})
hits.addEventListener("click", () => { hits.hidden = true })
document.addEventListener("click", e => { if (!box.contains(e.target)) hits.hidden = true })
addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); field.focus() } })
}

// Cards that are folded away on a phone are open where there is room
if (matchMedia("(min-width: 641px)").matches) for (const d of document.querySelectorAll("details[data-wide]")) d.open = true
const gates = document.querySelector(".ways details")
if (gates) { document.addEventListener("click", e => { if (!gates.contains(e.target)) gates.open = false }); gates.addEventListener("keydown", e => { if (e.key === "Escape") { gates.open = false; gates.firstElementChild.focus() } }) }

// The characters. Without /shared/cast.js the pictures are only emptier
const calm = matchMedia("(prefers-reduced-motion: reduce)"), someone = typeof cast !== "undefined"
function drawn(kind, mouth) { if (!someone) return ""; const k = cast.kinds[kind]; return `<svg viewBox="${-k.w / 2} ${-k.h / 2} ${k.w} ${k.h}" aria-hidden="true">${k.draw(mouth)}</svg>` }
function dress(e, what) { const [kind, mouth, colour] = what.split(" "); if (!someone) return; e.querySelector("svg:not(.cap)")?.remove(); e.style.setProperty("--c", cast.colours[colour]); e.style.setProperty("--d", -Math.random() * 5 + "s"); e.insertAdjacentHTML("afterbegin", drawn(kind, mouth)) }
for (const e of document.querySelectorAll("[data-draw]")) dress(e, e.dataset.draw)
let eye, due
addEventListener("pointermove", e => { eye = e; due ||= requestAnimationFrame(() => { due = 0; for (const p of document.querySelectorAll(".rider .pupils, .set .pupils")) { const b = p.ownerSVGElement.getBoundingClientRect(), a = Math.atan2(eye.clientY - b.top - b.height / 2, eye.clientX - b.left - b.width / 2); p.setAttribute("transform", `translate(${(Math.cos(a) * 2.6).toFixed(1)} ${(Math.sin(a) * 2.6).toFixed(1)})`) } }) }, { passive: true })

// Steps can be ticked off, and stay ticked until the tab is closed. The drive rides to the gate, and there is a party when it gets there
document.querySelectorAll("ol.acts").forEach((list, n) => {
    const key = "steps " + location.pathname + " " + n, items = [...list.children], gauge = list.parentNode.querySelector(".gauge"), party = document.querySelector(".party"); let did = []
    try { did = JSON.parse(sessionStorage.getItem(key)) ?? [] } catch {}
    gauge.hidden = false
    const ticks = items.map((li, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "tick"; b.setAttribute("aria-label", `Done that, step ${i + 1}`); li.querySelector(".txt").append(b); b.addEventListener("click", () => { did = did.includes(i) ? did.filter(x => x !== i) : [...did, i]; show() }); return b })
    function show() {
        items.forEach((li, i) => { const on = did.includes(i); li.classList.toggle("did", on); ticks[i].setAttribute("aria-pressed", on); ticks[i].textContent = on ? "Done!" : "Done that" })
        try { sessionStorage.setItem(key, JSON.stringify(did)) } catch {}
        const full = did.length === items.length; gauge.style.setProperty("--p", did.length / items.length); gauge.firstElementChild.textContent = full ? "You're there!" : `${gauge.dataset.name}: ${did.length} of ${items.length}`
        if (!party || party.hidden === !full) return
        party.hidden = !full; for (const x of party.querySelectorAll(".confetti, button")) x.remove(); if (!full) return
        const guests = party.querySelector(".guests"); guests.replaceChildren(...(someone ? [["usb", "pink"], ["drive", "blue"], ["sd", "violet"], ["floppy", "amber"]] : []).map(([kind, colour], i) => { const g = document.createElement("i"); g.style.cssText = `--w:${cast.kinds[kind].w}px;--n:${i}`; dress(g, `${kind} smile ${colour}`); return g }))
        const b = document.createElement("button"); b.type = "button"; b.className = "tick"; b.textContent = "Start again"; b.addEventListener("click", () => { did = []; show(); list.scrollIntoView(); ticks[0].focus({ preventScroll: true }) }); party.querySelector("p").after(b)
        if (!calm.matches) for (let i = 0; i < 30; i++) { const c = document.createElement("i"); c.className = "confetti"; c.style.cssText = `--x:${Math.random() * 100}%;--t:${-Math.random() * 2.4}s;--c:${["#a78bfa", "#ff7eb6", "#ffb454", "#6cb6ff", "#ff8a70", "#fff"][i % 6]}`; party.append(c) }
    }
    show()
})
