// Air quality labels, and what will feel different when you travel.

// US AQI bands
const AIR = [
    [50, "Good", "#6DB04A"],
    [100, "Okay", "#F2B51D"],
    [150, "Poor", "#F58A3C"],
    [200, "Unhealthy", "#E5533D"],
    [300, "Severe", "#A14FB5"],
    [Infinity, "Hazardous", "#8A1F3D"]
];
const airBand = aqi => AIR.find(([limit]) => aqi <= limit);

// Within about 30 km counts as the same place: nothing to compare
function isSamePlace(a, b) {
    const north = a.lat - b.lat;
    const east = (a.lon - b.lon) * Math.cos(a.lat * Math.PI / 180);
    return Math.hypot(north, east) < 0.27;
}

function whatToPack({ feels, code, aqi }) {
    const look = pickLook(code, true);
    const bag = [feels < 8 ? "a warm coat" : feels < 18 ? "a jacket" : "light clothes"];
    if (feels >= 27) bag.push("a water bottle");
    if (look === "rain" || look === "storm") bag.push("an umbrella");
    if (look === "snow") bag.push("shoes with grip");
    if (aqi > 150) bag.push("a mask");
    return `Pack ${new Intl.ListFormat("en-GB").format(bag)}.`;
}

// home and there: { feels, humidity, aqi, code, offset (seconds from UTC) }, now: Date
// Returns four [headline, detail] pairs
function travelChanges(home, there, now = new Date()) {
    const from = Math.round(home.feels), to = Math.round(there.feels);
    const worse = there.aqi - home.aqi;
    const damper = there.humidity - home.humidity;
    const minutes = (there.offset - home.offset) / 60;
    const gap = Math.abs(minutes) < 60 ? `${Math.abs(minutes)} min` : `${Math.abs(minutes) / 60} h`;
    // From the real clock: the weather data's own timestamp can be 15 minutes old
    const clock = ({ offset }) => {
        const [hour, minute] = new Date(now.getTime() + offset * 1000).toISOString().slice(11, 16).split(":");
        return `${hour % 12 || 12}:${minute} ${hour < 12 ? "am" : "pm"}`;
    };
    return [
        [Math.abs(to - from) < 2 ? "Same warmth" : `${Math.abs(to - from)}° ${to > from ? "warmer" : "colder"}`, `feels ${from}° → ${to}°`],
        home.aqi == null || there.aqi == null ? ["Air unknown", "no AQI right now"]
            : [Math.abs(worse) < 20 ? "Similar air" : worse > 0 ? "Dirtier air" : "Cleaner air", `AQI ${home.aqi} → ${there.aqi}`],
        [Math.abs(damper) < 10 ? "Same humidity" : damper > 0 ? "More humid" : "Drier", `${home.humidity}% → ${there.humidity}%`],
        [minutes ? `${gap} ${minutes > 0 ? "ahead" : "behind"}` : "Same time", `${clock(home)} → ${clock(there)}`]
    ];
}
