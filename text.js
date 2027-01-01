const $ = id => document.getElementById(id);
const degrees = c => Math.round(c) + "°";

// What went wrong, and what to do about it
function problem(error) {
    if (!navigator.onLine) return ["You're offline", "Connect to the internet and try again."];
    if (error.fromFetch) return ["Can't see the sky right now", "The weather service isn't answering. Give it a moment."];
    return ["Something went wrong", "Reload the page to try again."];
}

// Before any weather has loaded the message fills the page; after that it's a line under the search box
function say(title, detail = "") {
    $("status").textContent = [title, detail].filter(Boolean).join(". ");
    if (!document.body.classList.contains("waiting") || !title) return;
    $("place").textContent = title;
    $("region").textContent = detail;
}

let latestRequest = 0;
let home = null;  // where you live: { place, now }
let shown = null; // what's on screen: { place, now }

async function getJSON(url, params) {
    try {
        const response = await fetch(`${url}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (cause) {
        throw Object.assign(new Error("Weather service failed", { cause }), { fromFetch: true });
    }
}

async function getWeather({ lat, lon }) {
    const at = { latitude: lat, longitude: lon };
    const [weather, air] = await Promise.all([
        getJSON("https://api.open-meteo.com/v1/forecast", {
            ...at,
            current: "temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m,uv_index",
            hourly: "temperature_2m,weather_code,is_day",
            forecast_hours: 25,
            daily: "weather_code,temperature_2m_max,temperature_2m_min",
            forecast_days: 7,
            timezone: "auto"
        }),
        // The weather is still worth showing without air quality
        getJSON("https://air-quality-api.open-meteo.com/v1/air-quality", { ...at, current: "us_aqi" }).catch(() => null)
    ]);
    return { ...weather, aqi: air?.current.us_aqi ?? null };
}

function setFailed(failed) {
    $("retryBtn").hidden = !failed;
    if (document.body.classList.contains("waiting")) $("mascot").innerHTML = draw(failed ? "sad" : "cloud");
}

// Runs one lookup at a time: a slow response must not overwrite a newer search
async function load(findPlace, { isHome = false } = {}) {
    const request = ++latestRequest;
    say("Looking at the sky...");
    setFailed(false);
    try {
        const place = await findPlace();
        if (request !== latestRequest && !isHome) return;
        if (!place) {
            say("Couldn't find that city.");
            if (document.body.classList.contains("waiting")) $("mascot").innerHTML = draw("sad");
            return;
        }
        const now = await getWeather(place);
        if (isHome) {
            home = { place, now };
            remember();
            showTravel(); // they may already be looking at another city
        }
        if (request !== latestRequest) return;
        say("");
        shown = { place, now };
        show(place, now);
        showTravel();
    } catch (error) {
        console.error(error);
        if (request !== latestRequest) return;
        say(...problem(error));
        setFailed(true);
        $("retryBtn").onclick = () => load(findPlace, { isHome });
    }
}

// A refresh within ten minutes opens straight on the same weather
function remember() {
    try { sessionStorage.setItem("recent-v2", JSON.stringify({ at: Date.now(), home })); } catch { /* storage blocked */ }
}

function recall() {
    try {
        const { at, home } = JSON.parse(sessionStorage.getItem("recent-v2"));
        return Date.now() - at < 10 * 60 * 1000 ? home : null;
    } catch {
        return null;
    }
}

// Compare the city on screen with home
function showTravel() {
    const away = Boolean(home && shown && !isSamePlace(home.place, shown.place));
    $("travel").hidden = !away;
    document.body.classList.toggle("away", away); // compact layout, so a trip fits on one screen
    if (!away) return;
    const feel = ({ current, aqi, utc_offset_seconds }) => ({
        feels: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        code: current.weather_code,
        offset: utc_offset_seconds,
        aqi
    });
    const there = feel(shown.now);
    $("travelTitle").textContent = `Compared to ${home.place.label ?? home.place.name}`;
    $("changes").replaceChildren(...travelChanges(feel(home.now), there).map(([headline, detail]) => {
        const item = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = headline;
        item.append(strong, detail);
        return item;
    }));
    $("pack").textContent = whatToPack(there);
}

setInterval(showTravel, 30000); // keeps the clocks right while the page stays open

$("homeBtn").addEventListener("click", () => {
    home = shown;
    remember();
    try { localStorage.setItem("home", JSON.stringify(home.place)); } catch { /* storage blocked: lasts until reload */ }
    showTravel();
});

// Indian states and cities first, then the rest of the world
async function findCities(name) {
    const local = searchIndia(name);
    const world = await findWorldwide(name).catch(error => {
        if (local.length) return [];
        throw error;
    });
    const found = [...local, ...world];
    return (found.length ? found : searchIndia(name, { loose: true }))
        .filter((city, i, all) => all.findIndex(other => isSamePlace(city, other)) === i);
}

async function findWorldwide(name) {
    const { results = [] } = await getJSON("https://geocoding-api.open-meteo.com/v1/search", { name, count: 5 });
    return results.map(city => ({
        name: city.name,
        region: [city.admin1, city.country].filter(Boolean).join(", "),
        lat: city.latitude,
        lon: city.longitude
    }));
}

function locate(quiet) {
    const request = latestRequest;
    navigator.geolocation?.getCurrentPosition(({ coords }) => {
        if (request !== latestRequest) return; // they searched while we were looking
        // Two decimals is about 1 km: enough for weather, no need to share more
        load(() => ({ name: "Your sky", label: "home", lat: coords.latitude.toFixed(2), lon: coords.longitude.toFixed(2) }), { isHome: true });
    }, () => {
        if (!quiet) say("Couldn't find you. Try searching instead.");
    });
}

function show(place, { current, aqi }) {
    const look = pickLook(current.weather_code, current.is_day);
    document.body.classList.remove("waiting");
    document.body.dataset.sky = look;
    document.body.classList.toggle("night", !current.is_day);
    const sun = sunLevel(look, current.weather_code, current.apparent_temperature, current.uv_index);
    document.body.classList.toggle("hot", sun === "hot");
    document.body.classList.toggle("soft", sun === "soft");
    // Rain and snow lean with the real wind
    $("scene").style.setProperty("--lean", `${Math.min(current.wind_speed_10m, 60) / 3}deg`);
    $("scene").innerHTML = drawScene(look, current.weather_code, current.is_day, sun);
    $("place").textContent = place.name;
    $("region").textContent = place.region ?? "";
    $("mascot").innerHTML = draw(look);
    $("temp").textContent = degrees(current.temperature_2m);
    $("sky").textContent = SKY[current.weather_code] ?? "";
    $("air").hidden = aqi == null;
    if (aqi != null) {
        const [, label, color] = airBand(aqi);
        $("air").textContent = `AQI ${aqi} · ${label}`;
        $("air").style.setProperty("--air", color);
    }
    $("feels").textContent = degrees(current.apparent_temperature);
    $("humidity").textContent = current.relative_humidity_2m + "%";
    $("wind").textContent = Math.round(current.wind_speed_10m) + " km/h";

    showForecast();
    $("details").hidden = false;
}

// ---- Forecast card: the next 24 hours, or the next 7 days ----

let weekly = false;

// Only our own labels, numbers and drawings go in here, never anything typed
const column = (label, code, isDay, temps) => `<li><span>${label}</span>${draw(pickLook(code, isDay))}<p class="sr-only">${SKY[code] ?? ""}</p>${temps}</li>`;

function hourColumns({ hourly, utc_offset_seconds }) {
    // In half-hour time zones such as India's, the list can start with the hour before
    const thisHour = new Date(Date.now() + utc_offset_seconds * 1000).toISOString().slice(0, 13);
    const start = Math.max(0, hourly.time.findIndex(time => time.slice(0, 13) === thisHour));
    return hourly.time.slice(start, start + 24).map((time, n) => {
        const hour = +time.slice(11, 13);
        return column(n ? `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}` : "Now", hourly.weather_code[start + n], hourly.is_day[start + n],
            `<strong>${degrees(hourly.temperature_2m[start + n])}</strong>`);
    });
}

function dayColumns({ daily }) {
    return daily.time.map((date, n) => {
        const weekday = new Date(date + "T00:00Z").toLocaleDateString("en", { weekday: "short", timeZone: "UTC" });
        return column(n ? weekday : "Today", daily.weather_code[n], true,
            `<strong>${degrees(daily.temperature_2m_max[n])}</strong><small>${degrees(daily.temperature_2m_min[n])}</small>`);
    });
}

function showForecast() {
    $("hourList").innerHTML = (weekly ? dayColumns(shown.now) : hourColumns(shown.now)).join("");
    $("hours").classList.toggle("weekly", weekly);
    $("hoursTab").ariaPressed = String(!weekly);
    $("weekTab").ariaPressed = String(weekly);
    $("strip").ariaLabel = weekly ? "Next 7 days, highest and lowest temperature" : "Next 24 hours";
    resetStrip();
}

for (const [id, value] of [["hoursTab", false], ["weekTab", true]]) {
    $(id).addEventListener("click", () => {
        weekly = value;
        showForecast();
    });
}

$("searchForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("searchInput").value.trim();
    if (active >= 0) pick(cities[active]);
    else if (name) {
        closeSuggestions();
        load(async () => (await findCities(name))[0]);
    }
});

// ---- City suggestions ----

let cities = [];
let active = -1;
let typingTimer;
let latestSuggestion = 0;

function closeSuggestions() {
    clearTimeout(typingTimer);
    latestSuggestion++; // ignore any answer still on its way
    cities = [];
    setActive(-1);
    $("suggestions").hidden = true;
    $("searchInput").setAttribute("aria-expanded", "false");
}

function setActive(index) {
    active = index;
    [...$("suggestions").children].forEach((item, i) => item.setAttribute("aria-selected", i === index));
    if (index < 0) $("searchInput").removeAttribute("aria-activedescendant");
    else {
        $("searchInput").setAttribute("aria-activedescendant", `city-${index}`);
        $(`city-${index}`).scrollIntoView({ block: "nearest" });
    }
}

function pick(city) {
    closeSuggestions();
    $("searchInput").value = "";
    $("searchInput").blur();
    load(() => city);
}

async function suggest(text) {
    const request = ++latestSuggestion;
    try {
        const found = (await findCities(text)).slice(0, 8);
        if (request !== latestSuggestion) return;
        if (!found.length) return closeSuggestions();
        cities = found;
        $("suggestions").replaceChildren(...found.map((city, i) => {
            const item = document.createElement("li");
            item.id = `city-${i}`;
            item.role = "option";
            const region = document.createElement("small");
            region.textContent = city.region;
            item.append(city.name, region);
            item.addEventListener("click", () => pick(city));
            return item;
        }));
        setActive(-1);
        $("suggestions").hidden = false;
        $("searchInput").setAttribute("aria-expanded", "true");
    } catch (error) {
        console.error(error); // suggestions are a bonus; pressing Enter still searches
    }
}

$("searchInput").addEventListener("input", () => {
    const text = $("searchInput").value.trim();
    if (text.length < 2) return closeSuggestions();
    clearTimeout(typingTimer);
    typingTimer = setTimeout(suggest, 250, text);
});
$("searchInput").addEventListener("keydown", event => {
    if (event.key === "Escape") closeSuggestions();
    if (!cities.length || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    setActive(active < 0 && step < 0 ? cities.length - 1 : (active + step + cities.length) % cities.length);
});
$("searchInput").addEventListener("blur", closeSuggestions);
// Keep focus in the box so blur doesn't close the list before the click lands
$("suggestions").addEventListener("pointerdown", event => event.preventDefault());
$("suggestions").addEventListener("mousedown", event => event.preventDefault());
$("locationBtn").addEventListener("click", () => locate(false));

// ---- Hours strip: glides slowly by itself, and can be dragged, wheeled or swiped ----

const strip = $("strip");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const hasMouse = matchMedia("(hover: hover)");
const SPEED = 36; // pixels a second
let direction = 1;
let velocity = 0;
let fraction = 0; // browsers round scrolling to whole pixels; the list itself shifts by the rest
let restUntil = 0;
let handled = false;
let lastFrame = 0;

function resetStrip() {
    strip.scrollLeft = 0;
    velocity = 0;
    direction = 1;
    shift(0);
    restUntil = performance.now() + 2000; // time to read "Now" first
}

function shift(amount) {
    fraction = amount;
    $("hourList").style.transform = `translateX(${-amount}px)`;
}

function glide(now) {
    const seconds = Math.min(now - lastFrame, 50) / 1000;
    lastFrame = now;
    const end = strip.scrollWidth - strip.clientWidth;
    if (now >= restUntil) handled = false;
    const resting = now < restUntil || strip.matches(":focus-visible") || (hasMouse.matches && strip.matches(":hover"));
    // Ease towards full speed or a standstill, but let go at once when someone takes over
    velocity = handled || calm.matches ? 0 : velocity + ((resting ? 0 : direction * SPEED) - velocity) * Math.min(1, seconds / 0.4);
    if (Math.abs(velocity) > 0.5 && end > 0) {
        const at = Math.min(end, Math.max(0, strip.scrollLeft + fraction + velocity * seconds));
        strip.scrollLeft = Math.floor(at);
        shift(at - Math.floor(at));
        // Start slowing just before either end, pause, then turn round
        if (!resting && (direction > 0 ? end - at : at) < 15) {
            direction *= -1;
            restUntil = now + 2000;
        }
    }
    requestAnimationFrame(glide);
}
requestAnimationFrame(glide);

for (const type of ["pointerdown", "touchmove", "wheel", "keydown"]) {
    strip.addEventListener(type, () => {
        handled = true;
        restUntil = performance.now() + 3000;
    }, { passive: true });
}
// Touch already swipes natively; this gives a mouse the same
strip.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button === 0) strip.setPointerCapture(event.pointerId);
});
strip.addEventListener("pointermove", event => {
    if (!strip.hasPointerCapture(event.pointerId) || event.pointerType !== "mouse") return;
    strip.scrollLeft -= event.movementX;
    restUntil = performance.now() + 3000;
});
strip.addEventListener("wheel", event => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const end = strip.scrollWidth - strip.clientWidth;
    if (event.deltaY > 0 ? strip.scrollLeft >= end - 1 : strip.scrollLeft <= 0) return; // at either end, let the page scroll
    event.preventDefault();
    // Clicky mouse wheels send big steps: smooth those, and follow trackpads directly
    strip.scrollBy({ left: event.deltaY, behavior: Math.abs(event.deltaY) >= 50 && !calm.matches ? "smooth" : "auto" });
});

// A little squish and blush when petted
$("mascot").addEventListener("click", () => {
    $("mascot").classList.add("petted");
    setTimeout(() => $("mascot").classList.remove("petted"), 600);
});

// Show home straight away: the saved one, or Lucknow until the visitor shares where they are
const recent = recall();
if (recent) {
    home = shown = recent;
    show(recent.place, recent.now);
} else {
    $("scene").innerHTML = drawScene("partly", 2, 1);
    let savedHome = null;
    try { savedHome = JSON.parse(localStorage.getItem("home")); } catch { /* storage blocked */ }
    load(() => savedHome ?? { name: "Lucknow", region: "Uttar Pradesh, India", lat: 26.84, lon: 80.92 }, { isHome: true });
    if (!savedHome) locate(true);
}
