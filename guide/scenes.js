// What you can play with in the banner of each help page. acts.py draws them
const set = document.querySelector(".set"), $ = s => set.querySelector(s), $$ = s => [...set.querySelectorAll(s)], topic = set.className.match(/s-(\w+)/)[1]
const say = (n, words) => { const b = $(".b" + n); if (b) { b.hidden = !words; if (b.textContent !== words) b.textContent = words || "" } }, go = $(".go")
// Plays an animation from its start, even when it is the one that played last
const again = (e, name) => { e.classList.remove(name); void e.offsetWidth; e.classList.add(name) }

// Some go from one moment to the next with a single button
if (set.dataset.beats) {
    const beats = JSON.parse(set.dataset.beats); let n = 0, later
    const show = i => { n = i; const b = beats[i]; clearTimeout(later); set.className = `set s-${topic} ${b.cls}`; say(1, b.one); say(2, b.two); go.hidden = !b.go; go.textContent = b.go; if (b.wait) later = setTimeout(() => { const on = document.activeElement === document.body; show(i + 1); if (on) go.focus({ preventScroll: true }) }, calm.matches ? 600 : b.wait) }
    go.addEventListener("click", () => { again(go, "hit"); show((n + 1) % beats.length) }); show(0)
}
const play = {
    // One thing goes in the case, and then somebody has to sit on it
    write() {
        const lid = $(".lid"), sitter = $(".sitter-on"), lines = ["Mmmf", "Nearly", "Packed and checked!"]; let sat
        const start = () => { sat = 0; set.className = "set s-write"; for (const i of $$(".item")) { i.disabled = false; i.classList.remove("in") } go.hidden = true; say(1, "Pack one thing. Just the one") }
        for (const i of $$(".item")) i.addEventListener("click", () => { for (const o of $$(".item")) o.disabled = true; i.classList.add("in"); set.classList.add("full"); say(1, `${i.textContent}? It won't shut`); go.textContent = "Sit on it"; go.hidden = false; go.focus({ preventScroll: true }) })
        go.addEventListener("click", () => { if (sat === 3) return start(); set.classList.remove("s" + sat); set.classList.add("s" + ++sat); again(sitter, "boing"); say(1, lines[sat - 1]); if (sat === 3) go.textContent = "Unpack" }); start()
    },
    ready() {
        const mark = $(".passport .mark"); say(1, "Going anywhere nice?")
        for (const b of $$(".stamp")) b.addEventListener("click", () => { for (const o of $$(".stamp")) o.classList.toggle("on", o === b); mark.textContent = b.dataset.mark; mark.style.setProperty("--c", b.style.getPropertyValue("--c")); again(mark, "thump"); say(1, b.dataset.say) })
    },
    tidy() {
        const all = $$(".ghost"), start = () => { for (const g of all) { g.classList.remove("gone"); g.disabled = false } go.hidden = true; say(1, "Who let this lot in? Press them") }
        for (const g of all) g.addEventListener("click", () => { g.classList.add("gone"); g.disabled = true; again($(".hoover"), "suck"); const left = all.filter(x => !x.disabled).length; say(1, left ? `${left} hidden file${left > 1 ? "s" : ""} to go` : "Spotless. Your song's still here"); go.hidden = left > 0 })
        $(".mine").addEventListener("click", () => { again($(".mine"), "nope"); say(1, "That one's yours. It stays") }); go.addEventListener("click", start); start()
    },
    eject() {
        const apps = $$(".app"), start = () => { set.classList.remove("free"); for (const a of apps) { a.classList.remove("off"); a.disabled = false } say(1, "Just one more song"); say(2, "Let go!"); go.hidden = true }
        for (const a of apps) a.addEventListener("click", () => { a.classList.add("off"); a.disabled = true; const left = apps.filter(x => !x.disabled); if (left.length) { say(1, left[0].dataset.line); say(2, "One down!") } else { say(1, ""); setTimeout(() => { set.classList.add("free"); say(2, "Safe to unplug!"); go.hidden = false }, 450) } })
        go.addEventListener("click", start); start()
    },
    choose() { say(1, "Ask a passenger what they're good for"); for (const b of $$(".seat-b")) b.addEventListener("click", () => { for (const o of $$(".seat-b")) o.classList.toggle("on", o === b); say(1, b.dataset.say) }) },
    // The right answer to the last one is Cancel
    permissions() {
        const asks = [["your Touch ID", "To write to a drive. I guard those", "Ask me again when you write"], ["a look at this drive", "To show you what's on it", "Then it can't show what's on it"], ["a look in Downloads", "To spot the Windows file", "Fine. Choose the file yourself"], ["Touch ID, at 3 in the morning", "Hold on. Did you start that?", "Good eye! You hadn't started anything"]], form = $(".form"), mark = $(".form .mark"); let n = 0, busy
        const show = () => { busy = false; form.hidden = false; go.hidden = true; form.querySelector("b").textContent = asks[n][0]; mark.textContent = ""; mark.classList.remove("thump"); say(1, n ? "Next! Papers, please" : "Papers, please. All of them") }
        for (const b of form.querySelectorAll("button")) b.addEventListener("click", () => { if (busy) return; const yes = !!b.dataset.yes, last = n === 3; say(1, asks[n][yes ? 1 : 2]); if (last && yes) { again(form, "nope"); return }
            busy = true; mark.textContent = yes ? "OK" : "NO"; mark.style.setProperty("--c", yes ? "#0d7a52" : "#c62f3a"); again(mark, "thump"); setTimeout(() => { if (last) { form.hidden = true; go.hidden = false } else { n++; show() } }, 2200) })
        go.addEventListener("click", () => { n = 0; show() }); show()
    },
    // The one in the mirror wears the same. My own is another colour every time
    themes() {
        let turn = 0; say(1, "Does this one suit me?")
        for (const b of $$(".stamp")) b.addEventListener("click", () => { const wears = b.dataset.wears.split(" "), lines = b.dataset.say.split("|"), n = wears.length > 1 ? turn++ % wears.length : 0; for (const o of $$(".stamp")) o.classList.toggle("on", o === b); for (const e of [$(".model"), $(".twin")]) { dress(e, "usb smile " + wears[n]); if (wears[n][0] === "#") e.style.setProperty("--c", wears[n]); again(e, "tada") } say(1, lines[n]) })
    },
    trouble() {
        const desk = JSON.parse(set.dataset.desk), visitor = $(".visitor"); let n = -1, later; say(1, "Hello? Anybody?"); say(2, "Ring the bell, please")
        $(".bell").addEventListener("click", () => { clearTimeout(later); const d = desk[n = (n + 1) % desk.length]; again($(".bell"), "ding"); dress(visitor, d.draw); again(visitor, "come"); say(1, d.one); say(2, "Let me see..."); go.hidden = true; later = setTimeout(() => { say(2, d.two); go.href = d.to; go.hidden = false }, 1100) })
    } }
play[topic]?.()
