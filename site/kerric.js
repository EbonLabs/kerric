// The banner's game: pick a character up and plug it in somewhere. The stars and the characters are in /shared/banner.js. The page says everything without them.
if (typeof banner !== "undefined") {
    const $ = s => document.querySelector(s), hero = $(".hero"), says = $("#says"), words = $(".hero .in"), all = [...document.querySelectorAll(".place")], tight = () => innerWidth < 1100
    const lines = { tv: "Films, photos and music, in files of any size. You bring the popcorn.", car: "The format car stereos understand best. Shotgun picks the music.", pad: "For films, music and moving files about. Player one is ready.", laptop: "One ordinary drive that works in both. They can stop arguing now.", toaster: "Kerric has looked into this. Nobody wants any toast." }
    const names = { tv: "the TV", car: "the car", pad: "the console", laptop: "the computer", toaster: "the toaster, apparently" }, edge = { tv: 36, car: 58, pad: 16, laptop: 6, toaster: 17 }   // where it goes in, in the drawing's own sizes
    const here = () => all.filter(p => p.offsetWidth), spot = p => { const row = p.parentElement, k = p.offsetWidth / p.dataset.wide; return { p, k, x: row.offsetLeft + p.offsetLeft + p.offsetWidth * (p.dataset.to === "car" ? .43 : p.dataset.to === "toaster" ? .47 : .5), y: row.offsetTop + p.offsetTop + edge[p.dataset.to] * k } }
    for (const p of all) p.dataset.wide = p.querySelector("svg").viewBox.baseVal.width
    const nearest = s => here().map(spot).sort((a, b) => Math.hypot(s.x - a.x, s.y - a.y) - Math.hypot(s.x - b.x, s.y - b.y))[0], NEAR = 130
    let turn = 0, asked = null

    async function go(s, { glide, wait, rand, feel, free, still }) {
        const close = nearest(s), list = here(), { p, k, x, y } = asked ? spot(asked) : Math.hypot(s.x - close.x, s.y - close.y) < NEAR ? close : spot(list[turn++ % list.length]); asked = null
        const to = p.dataset.to, guest = p.querySelector(".guest"), small = Math.min(1, 74 * k / (s.k.w * s.u), 84 * k / (s.k.h * s.u)), tall = s.k.h * s.u * small
        s.el.classList.add("over"); says.textContent = `Getting it ready for ${names[to]}`
        await glide(s, { x, y: y - tall / 2 - 16, r: 0, z: small }, 520); await wait(380); feel(s, "smile"); s.line = y
        await glide(s, { y: to === "car" ? y - tall * .3 : y + tall / 2 + 4 }, 380)
        if (guest) { const size = to === "car" ? s.u * small / k : Math.min(guest.dataset.w / s.k.w, guest.dataset.h / s.k.h); guest.style.setProperty("--c", getComputedStyle(s.el).getPropertyValue("--c")); guest.innerHTML = `<g transform="translate(${guest.dataset.x} ${to === "car" ? (s.y - y) / k + edge.car : guest.dataset.y}) scale(${size})">${s.k.draw("smile")}</g>` }
        s.el.style.opacity = 0; p.classList.add("on"); says.textContent = lines[to]; await wait(to === "toaster" ? 2300 : 3000)
        p.classList.remove("on"); if (guest) guest.innerHTML = ""; s.el.style.opacity = ""
        if (to === "toaster") { feel(s, "o"); p.classList.add("pop"); setTimeout(() => p.classList.remove("pop"), 500) }
        await glide(s, { y: y - tall / 2 - 20 }, to === "toaster" ? 90 : 380); s.line = null; if (!still.matches && to !== "toaster") await glide(s, { z: 1 }, 160)
        const way = x < hero.clientWidth / 2 ? 1 : -1; free(s, way * rand(60, 200), to === "toaster" ? -rand(900, 1100) : -rand(240, 380), to === "toaster" ? way * 240 : rand(-60, 60)); says.textContent = "Ejected properly. Where next?"
    }

    const { violet, pink, teal, amber, blue, coral } = cast.colours
    const tools = banner({ label: "Plug it in somewhere", phone: 4, narrow: 1100, inks: ["--strong", "--icon"], suit: () => { says.textContent = "Plug it in somewhere" },
        near: [["usb", blue, .1, .3, 1.05, "smile"], ["sd", teal, .93, .3, 1, "flat"], ["usb", pink, .12, .52, .95, "o"], ["drive", violet, .88, .5, .95, "smile"], ["floppy", amber, .2, .66, .8, "o"], ["usb", coral, .05, .64, .9, "smile"], ["cd", violet, .95, .66, .8], ["sd", pink, .8, .66, .85, "smile"]],
        far: [["drive", teal, .04, .2, .42, "o"], ["usb", amber, .95, .18, .45, "smile"], ["sd", coral, .17, .4, .42, "smile"], ["floppy", blue, .84, .36, .4, "smile"], ["usb", violet, .1, .8, .42, "o"], ["cd", teal, .97, .84, .4]],
        centre: () => [.5, .42],
        roof: () => tight() ? words.offsetTop + words.offsetHeight - parseFloat(getComputedStyle(words).paddingBottom) - 30 : 0,
        off: (W, H) => { const row = $(".places"), low = [W / 2, H, W * .62, H - row.offsetTop + (tight() ? 30 : 10), 1.2, .6], high = words.offsetHeight - parseFloat(getComputedStyle(words).paddingBottom); return tight() ? [low] : [[W / 2, words.offsetTop + high / 2 + 16, words.offsetWidth * .5, high * .68, 1.3, .3], low] },
        into: { at: s => { const n = nearest(s); return [n.x, n.y] }, near: NEAR, go } })
    // Pressing one of the places sends whoever is closest. A character still in there is left alone
    for (const p of all) p.addEventListener("click", () => { const { x, y } = spot(p), s = tools.here().filter(s => !s.distant && !s.held).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!s || $(".thing.over")) return; asked = p; s.el.click() })
}
