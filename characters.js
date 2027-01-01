// Three friendly faces: a sun, a moon, and Puff the cloud for everything else.

// Weather description for each WMO code Open-Meteo returns
const SKY = {
    0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Foggy", 48: "Freezing fog",
    51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle", 56: "Freezing drizzle", 57: "Freezing drizzle",
    61: "Light rain", 63: "Rain", 65: "Heavy rain", 66: "Freezing rain", 67: "Freezing rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Light showers", 81: "Showers", 82: "Heavy showers", 85: "Snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with hail"
};

function pickLook(code, isDay) {
    if (code >= 95) return "storm";
    if ((code >= 71 && code <= 77) || code >= 85) return "snow";
    if (code >= 51) return "rain";
    if (code >= 45) return "fog";
    if (code === 3) return "cloud";
    if (code === 2) return isDay ? "partly" : "cloud";
    return isDay ? "sun" : "moon";
}

const FACE = `<g class="cheeks"><ellipse cx="-34" cy="14" rx="9" ry="6"/><ellipse cx="34" cy="14" rx="9" ry="6"/></g>
    <g class="eyes"><circle cx="-20" r="5.5"/><circle cx="20" r="5.5"/></g>
    <path class="smile" d="M-8 9 Q0 18 8 9"/>`;

const CLOUD = `<path fill="var(--pale, #fff)" d="M58 150 a34 34 0 0 1 2 -68 a46 46 0 0 1 86 -14 a40 40 0 0 1 2 82 Z"/>`;

const PUFF = `${CLOUD}
    <g transform="translate(104 108)">${FACE}</g>`;

const drops = (shape, spots) => spots.map(([x, y], i) =>
    `<g transform="translate(${x} ${y})"><g class="fall" style="animation-delay:${-i * 0.6}s">${shape}</g></g>`).join("");

const ray = (turn, from, to) => Array.from({ length: 12 }, (_, i) =>
    `<path d="M100 ${from} V${to}" transform="rotate(${turn + i * 30} 100 100)"/>`).join("");

// Only worn when it's too sunny
const SHADES = `<g class="hot-only"><path d="M-37 -11 H-5 Q-4 11 -21 11 Q-37 11 -37 -11 Z M5 -11 H37 Q37 11 21 11 Q4 11 5 -11 Z M-7 -9 H7 V-5 H-7 Z" fill="#252536"/>
    <path d="M-29 -5 L-23 4 M13 -5 L19 4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path class="sweat" d="M44 -34 q8 12 0 17 q-8 -5 0 -17" fill="#7FB2FF"/></g>`;

const LOOKS = {
    sun: `<circle class="glow" cx="100" cy="100" r="88" fill="#FFDA67" opacity=".4"/>
        <g class="rays" stroke="#FFCB3D" stroke-width="9" stroke-linecap="round">${ray(0, 30, 17)}</g>
        <circle cx="100" cy="100" r="58" fill="#FFCB3D"/>
        <g transform="translate(100 98)">${FACE}${SHADES}</g>`,
    moon: `<circle class="glow" cx="100" cy="100" r="82" fill="var(--pale, #fff)" opacity=".35"/><circle cx="100" cy="100" r="62" fill="#FFF1BF"/>
        <circle cx="70" cy="66" r="8" fill="#F6DF98"/><circle cx="130" cy="138" r="10" fill="#F6DF98"/><circle cx="92" cy="54" r="4" fill="#F6DF98"/>
        <g transform="translate(100 100)">${FACE}</g>`,
    cloud: PUFF,
    // For when the weather can't be loaded
    sad: `${CLOUD}<g transform="translate(104 108)"><g class="cheeks"><ellipse cx="-34" cy="14" rx="9" ry="6"/><ellipse cx="34" cy="14" rx="9" ry="6"/></g>
        <g class="eyes"><circle cx="-20" r="5.5"/><circle cx="20" r="5.5"/></g><path class="smile" d="M-28 -13 L-15 -16 M28 -13 L15 -16 M-7 18 Q0 10 7 18"/>
        <path class="sweat" d="M24 10 q7 10 0 15 q-7 -5 0 -15" fill="#7F9BF2"/></g>`,
    partly: `<circle cx="146" cy="62" r="38" fill="#FFCB3D"/>${PUFF}`,
    rain: PUFF + drops(`<path d="M0 0 q7 10 0 15 q-7 -5 0 -15" fill="#5268D9"/>`, [[66, 162], [104, 168], [142, 162]]),
    snow: PUFF + drops(`<path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5" stroke="var(--pale, #fff)" stroke-width="3" stroke-linecap="round"/>`, [[66, 168], [104, 174], [142, 168]]),
    storm: `<path d="M110 138 l-18 30 h14 l-8 24 l28 -34 h-15 l10 -20 Z" fill="#FFCB3D"/>${PUFF}`,
    fog: `${PUFF}<path d="M44 166 h92 M70 182 h92" stroke="var(--pale, #fff)" stroke-width="8" stroke-linecap="round"/>`
};

// ---- The sky behind everything ----

const LIGHT = [51, 53, 56, 61, 71, 77, 80, 85];
const HEAVY = [65, 67, 75, 82, 86, 95, 96, 99];
const howMuch = code => LIGHT.includes(code) ? 25 : HEAVY.includes(code) ? 110 : 55;

// "soft" for weak sun, "hot" for too much, "" for a normal sunny day or no sun at all
function sunLevel(look, code, feelsLike, uv) {
    if (look !== "sun") return "";
    if (feelsLike >= 33 || uv >= 8) return "hot";
    return code === 1 || uv < 3 ? "soft" : "";
}

// Negative delays scatter things across the sky from the first frame
function scatter(kind, count, minSeconds, maxSeconds, content = "") {
    return Array.from({ length: count }, () => {
        const near = Math.random(); // nearer things are bigger and faster
        const seconds = maxSeconds - near * (maxSeconds - minSeconds);
        return `<i class="${kind}" style="--x:${(Math.random() * 100).toFixed(1)}%;--y:${(Math.random() * 100).toFixed(1)}%;--size:${(0.5 + near / 2).toFixed(2)};animation-duration:${seconds.toFixed(2)}s;animation-delay:${(-Math.random() * seconds).toFixed(2)}s">${content}</i>`;
    }).join("");
}

function drawScene(look, code, isDay, sun = "") {
    const clouds = count => scatter("cloud", count, 50, 90, `<svg viewBox="20 30 170 130">${CLOUD}</svg>`);
    const stars = isDay ? "" : scatter("star", look === "moon" ? 60 : 15, 2, 5);
    return stars + ({
        sun: () => ({
            soft: () => clouds(2) + scatter("mote", 8, 12, 20),
            hot: () => scatter("heat", 14, 7, 12, `<svg viewBox="0 0 24 60" fill="none" stroke="#FF8A5C" stroke-width="5" stroke-linecap="round"><path d="M12 4 q-12 13 0 26 t0 26"/></svg>`)
        }[sun] ?? (() => scatter("mote", 22, 9, 16)))(),
        partly: () => clouds(3),
        cloud: () => clouds(5),
        fog: () => scatter("mist", 9, 14, 26),
        rain: () => scatter("drop", howMuch(code), 0.6, 1.1),
        snow: () => scatter("flake", howMuch(code), 6, 13),
        storm: () => scatter("drop", howMuch(code), 0.5, 0.9) + `<i class="flash"></i>`
    }[look]?.() ?? "");
}

const draw = look => `<svg viewBox="0 0 200 200" aria-hidden="true">${LOOKS[look]}</svg>`;
