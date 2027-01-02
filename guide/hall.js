// The front of the guide: a departures board that can be searched, and a belt that goes through a scanner
const $ = s => document.querySelector(s), topics = JSON.parse($("#topics").textContent), flights = $(".flights"), first = flights.innerHTML, ask = $(".ask input")
$(".ask").hidden = false
if (someone) for (const e of document.querySelectorAll("[data-wings]")) { e.style.setProperty("--c", cast.colours[e.dataset.wings]); e.innerHTML = drawn("usb", "smile").replace(/(<svg[^>]*>)/, '$1<path d="M-10 -14L-34 -44H-20L10 -14Z" fill="#fff"/><path d="M-40 -16L-54 -34H-44L-28 -16Z" fill="#fff"/>').replace("</svg>", '<path d="M-10 12L-30 40H-16L12 12Z" fill="#cfc8de"/></svg>') }

// Looking something up. It finds the parts of a page too, and goes straight to them
let list, asked = 0, search = Promise.resolve(true)   // whether the board has what was typed last
ask.addEventListener("input", () => { search = look() })
async function look() {
    const q = plain(ask.value).split(/\s+/).filter(Boolean), mine = ++asked; if (!q.length) { flights.innerHTML = first; return true }
    try { list ??= (await (await fetch(root + "search.json")).json()).map(r => ({ r, title: plain(r[0]), all: plain(r.slice(0, 3).join(" ")), topic: Object.values(topics).find(t => r[3].startsWith(t.to)) })) } catch { return false }
    if (mine !== asked) return false
    const score = x => q.filter(w => x.title.includes(w)).length * 2 + (x.title.startsWith(q[0]) ? 1 : 0) + (x.r[1] ? 0 : .5), found = list.filter(x => q.every(w => x.all.includes(w))).sort((a, b) => score(b) - score(a)), seen = new Set()
    const rows = found.filter(x => !seen.has(x.r[3]) && seen.add(x.r[3])).slice(0, 6).map(({ r, topic: t }, n) => { const a = document.createElement("a"), i = document.createElement("i"), s = document.createElement("span"), m = document.createElement("small"); a.className = "flight " + t.colour; a.href = root + r[3]; a.style.setProperty("--n", n); i.textContent = t.gate; s.textContent = r[0]; m.textContent = t.status; m.className = t.mood; a.append(i, s, m); return a })
    if (!rows.length) { const p = document.createElement("p"); p.className = "none"; p.textContent = "No flights to there. Try one word, such as password, Windows or slow."; rows.push(p) }
    flights.replaceChildren(...rows); return true
}
ask.addEventListener("keydown", async e => { if (e.key !== "Enter") return; const mine = search; if (await mine && mine === search) flights.querySelector(".flight")?.click() })
addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); ask.focus() } })

// Everybody gets a boarding pass before they go
function print(id, to, title, kind = "usb", mouth = "smile") {
    if ($(".ticket")) return
    const t = topics[id], d = document.createElement("div"), box = document.createElement("div"), a = document.createElement("p"), b = document.createElement("b"), c = document.createElement("p"), pic = document.createElement("span"); d.className = "ticket " + t.colour; d.setAttribute("role", "status")
    a.textContent = `Gate ${t.gate}, now boarding`; b.textContent = title; c.textContent = title === t.title ? t.about : t.title; box.append(a, b, c); pic.style.setProperty("--c", "#fff"); pic.innerHTML = drawn(kind, mouth); d.append(box, pic); $(".board").append(d)
    setTimeout(() => { location.href = to }, calm.matches ? 300 : 1000)
}
flights.addEventListener("click", e => { const a = e.target.closest("a"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); const to = a.getAttribute("href"); print(Object.keys(topics).find(id => to.includes(topics[id].to)), to, a.querySelector("span").textContent) })

if (someone) {
    // The belt. Everybody rides it, and the scanner shows what is inside whoever is in front of it
    const line = $(".line"), belt = $(".belt"), scan = $(".scan"), ray = $(".ray"), says = $(".scan p"), title = $(".scan h2"); scan.hidden = false
    const sq = (x, y, c, s = 15) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" fill="${c}"/>`
    const guts = {
        eject: sq(-27, -12, "#ff7eb6", 24) + sq(3, -12, "#7dffa8", 24) + '<path d="M-18 6V-4L-9 -6V4M8 -5H22M8 0H22M8 5H17" fill="none" stroke="#05202c" stroke-width="3" stroke-linecap="round"/>',
        normal: sq(-32, -15, "#6cb6ff", 13) + sq(-17, -15, "#6cb6ff", 13) + sq(-32, 0, "#6cb6ff", 13) + sq(-17, 0, "#6cb6ff", 13),
        run: '<g fill="#ff7eb6"><circle cx="-8" cy="2" r="7"/><circle cx="8" cy="2" r="7"/><circle cx="0" cy="-5" r="7"/><circle cx="0" cy="12" r="7"/><circle cx="0" cy="3" r="7"/></g><path d="M0 -11Q-12 -24 -15 -13Q-8 -8 0 -11Q12 -24 15 -13Q8 -8 0 -11" fill="#7dffa8"/>',
        write: '<rect x="-32" y="-13" width="42" height="26" rx="6" fill="none" stroke="#ffd166" stroke-width="3" stroke-dasharray="6 6"/>',
        tidy: [[-20, -14], [12, -20], [-4, 12]].map(([x, y]) => `<path d="M${x - 10} ${y + 12}V${y}a10 10 0 0 1 20 0v12l-5 -4l-5 4l-5 -4z" fill="#dff6ff"/><circle cx="${x - 3}" cy="${y}" r="2" fill="#05202c"/><circle cx="${x + 4}" cy="${y}" r="2" fill="#05202c"/>`).join(""),
        start: '<path d="M-24 -22H-8L-24 -4H-8M4 -28H15L4 -16H15" fill="none" stroke="#ffd166" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' }
    const people = [["drive", "flat", "blue", 1.08, "eject", "I can't leave", "Two apps hanging on"], ["usb", "o", "pink", 1.15, "normal", "I've gone tiny", "Windows was in here"], ["sd", "smile", "teal", 1.05, "run", "Off to live in a Pi", "One raspberry"], ["usb", "smile", "violet", 1.15, "write", "I'm empty", "Nothing. Not a sausage"], ["floppy", "o", "amber", .9, "tidy", "I play songs twice", "Ghosts. Lots of them"], ["laptop", "flat", "coral", .95, "start", "The PC ignores me", "Fast asleep"]]
    const riders = people.map(([kind, mouth, colour, size, id, tag, found], i) => { const k = cast.kinds[kind], a = document.createElement("a"), ghost = document.createElement("div"); a.className = "rider"; a.href = topics[id].to; a.draggable = false; a.style.setProperty("--c", cast.colours[colour]); a.style.setProperty("--d", `${-i * .8}s`); a.setAttribute("aria-label", `${tag}. ${topics[id].title}`); a.innerHTML = drawn(kind, mouth) + `<span class="tag">${tag}</span>`; line.append(a)
        ghost.className = "in"; ghost.innerHTML = drawn(kind, mouth).replace("<svg", `<svg class="skin"`) + `<svg class="guts" style="position:absolute;inset:0;height:100%" viewBox="${-k.w / 2} ${-k.h / 2} ${k.w} ${k.h}">${guts[id]}</svg>`; ghost.querySelector(".eyes")?.remove(); ghost.querySelector(".mouth")?.remove(); ray.append(ghost); ghost.style.setProperty("--c", "#2f9fd0")
        return { a, ghost, tag, label: a.lastChild, k, size, i, id, kind, mouth, colour, found, x: 0, y: 0, held: false, going: false } })
    let W = 0, small = 1, gap = 0, roll = 0, stop = false, box = null
    function measure() { W = line.clientWidth; small = innerWidth < 640 ? .74 : 1; gap = Math.max(W < 640 ? 176 : 232, (W + 240) / riders.length); for (const r of riders) { r.w = r.k.w * r.size * small; r.a.style.setProperty("--w", r.w + "px"); r.ghost.style.setProperty("--w", r.w + "px") } const l = line.getBoundingClientRect(), b = ray.getBoundingClientRect(); box = { l: b.left - l.left + 5, r: b.right - l.left - 5, mid: b.left - l.left + b.width / 2 } }
    const put = r => { r.a.style.transform = `translate(${r.x - r.w / 2}px, ${r.y}px)`; r.ghost.style.transform = `translate(${r.x - box.l - r.w / 2}px, 0)` }
    function step(t) {
        if (!stop) roll += t * 46; belt.style.setProperty("--roll", `${roll}px`); const all = gap * riders.length; let near = null
        for (const r of riders) { if (!r.held && !r.going) { const to = ((roll + r.i * gap + box.mid) % all + all) % all - 130; if (r.back) { r.back = Math.max(0, r.back - t * 3); r.x = to + (r.fx - to) * r.back ** 2; r.y = r.fy * r.back ** 2 } else { r.x = to; r.y = 0 } } put(r); r.ghost.hidden = r.held && r.y < -60 || !r.going && riders.some(o => o.going); if (Math.abs(r.x - box.mid) < 76 && !r.held && !near?.going) near = r }
        const s = near ? near.found : "Next, please"; if (says.textContent !== s) { says.textContent = s; title.textContent = near ? `"${near.tag}"` : "Stick check" }
        for (const r of riders) { const room = Math.abs(r.x - box.mid) - scan.offsetWidth / 2 - r.label.offsetWidth / 2, o = r.held ? 1 : Math.max(0, Math.min(1, room / 14)); if (o !== r.o) r.label.style.opacity = r.o = o } scan.classList.toggle("hit", !!near && near.going)
    }
    back = () => { for (const r of riders) if (r.going) { r.going = false; r.a.style.opacity = "" } stop = false }
    function check(r) { if (riders.some(o => o.going)) return; stop = r.going = true; const x = r.x, y = r.y, s = performance.now(), ms = calm.matches ? 1 : 420; (function go(now) { const k = Math.min(1, (now - s) / ms), e = 1 - (1 - k) ** 3; r.x = x + (box.mid - x) * e; r.y = y * (1 - e) - Math.sin(k * Math.PI) * 30; put(r); if (k < 1) requestAnimationFrame(go); else { r.y = 0; step(0); setTimeout(() => print(r.id, topics[r.id].to, topics[r.id].title, r.kind, r.mouth), calm.matches ? 200 : 1100) } })(s) }
    for (const r of riders) { let from, moved
        r.a.addEventListener("dragstart", e => e.preventDefault())
        r.a.addEventListener("pointerdown", e => { if (e.button || r.going) return; from = [e.clientX - r.x, e.clientY - r.y]; moved = 0; r.held = stop = true; r.a.classList.add("held"); r.a.setPointerCapture(e.pointerId) })
        r.a.addEventListener("pointermove", e => { if (!r.held) return; const x = e.clientX - from[0], y = e.clientY - from[1]; moved += Math.hypot(x - r.x, y - r.y); r.x = x; r.y = y; put(r) })
        const drop = () => { if (!r.held) return; r.held = false; r.a.classList.remove("held"); stop = false; if (moved > 8 && Math.abs(r.x - box.mid) < 170 && r.y > -230) check(r); else if (moved > 8) { r.back = 1; r.fx = r.x; r.fy = r.y } }
        r.a.addEventListener("pointerup", drop); r.a.addEventListener("pointercancel", drop); r.a.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (!(moved > 8)) check(r); moved = 0 }) }
    measure(); addEventListener("resize", () => { measure(); step(0) }); step(0); let was = 0; if (!calm.matches) requestAnimationFrame(function f(now) { const t = Math.min(.05, (now - was) / 1000); was = now; step(t); requestAnimationFrame(f) })
}
var back
addEventListener("pageshow", e => { if (e.persisted) { $(".ticket")?.remove(); back?.() } })   // coming back to the page finds the next flight boarding
