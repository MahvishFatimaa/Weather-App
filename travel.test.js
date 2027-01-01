// Run: node travel.test.js
const assert = require("assert");
const read = file => require("fs").readFileSync(`${__dirname}/${file}`, "utf8");
const { airBand, isSamePlace, whatToPack, travelChanges } = new Function(
    read("characters.js") + read("travel.js") + "; return { airBand, isSamePlace, whatToPack, travelChanges };")();

assert.equal(airBand(50)[1], "Good");
assert.equal(airBand(51)[1], "Okay");
assert.equal(airBand(169)[1], "Unhealthy");
assert.equal(airBand(500)[1], "Hazardous");

const lucknow = { feels: 18, humidity: 54, aqi: 169, code: 0, offset: 19800 };
const titles = there => travelChanges(lucknow, { ...lucknow, ...there }).map(change => change[0]);

assert.deepEqual(titles({}), ["Same warmth", "Similar air", "Same humidity", "Same time"]);
assert.deepEqual(titles({ feels: -1, humidity: 92, aqi: 30, offset: 3600 }), ["19° colder", "Cleaner air", "More humid", "4.5 h behind"]);
assert.deepEqual(titles({ feels: 34, humidity: 20, aqi: null, offset: 23400 }), ["16° warmer", "Air unknown", "Drier", "1 h ahead"]);
const clock = new Date("2027-01-01T07:42:00Z");
assert.deepEqual(travelChanges(lucknow, { ...lucknow, offset: 18000 }, clock)[3], ["30 min behind", "1:12 pm → 12:42 pm"]); // Pakistan
assert.deepEqual(travelChanges(lucknow, { ...lucknow, offset: -28800 }, clock)[3], ["13.5 h behind", "1:12 pm → 11:42 pm"]);

assert.equal(whatToPack({ feels: 6, code: 61, aqi: 210 }), "Pack a warm coat, an umbrella and a mask.");
assert.equal(whatToPack({ feels: 15, code: 0, aqi: 213 }), "Pack a jacket and a mask.");
assert.equal(whatToPack({ feels: 20, code: 0, aqi: null }), "Pack light clothes.");

assert(isSamePlace({ lat: 26.84, lon: 80.92 }, { lat: "26.90", lon: "80.99" }));
assert(!isSamePlace({ lat: 26.84, lon: 80.92 }, { lat: 26.45, lon: 80.35 })); // Kanpur
console.log("travel ok");
