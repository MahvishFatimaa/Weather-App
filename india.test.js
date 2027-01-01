// Run: node india.test.js
const assert = require("assert");
const { INDIA, searchIndia } = new Function(
    require("fs").readFileSync(__dirname + "/india.js", "utf8") + "; return { INDIA, searchIndia };")();
const names = (...args) => searchIndia(...args).map(city => city.name);

assert(names("Karnataka").includes("Bengaluru") && names("karnat").includes("Mysuru"));
assert(names("Kerala").includes("Kochi") && names("kerala").includes("Munnar"));
assert.equal(names("Bangalore")[0], "Bengaluru");
assert.equal(names("Wayanad")[0], "Kalpetta");
assert.equal(searchIndia("Kochi")[0].region, "Kerala, India");
assert.deepEqual(names("karanataka"), []);
assert(names("karanataka", { loose: true }).includes("Bengaluru"));
assert.deepEqual(names("London"), []);

assert.equal(Object.keys(INDIA).length, 36); // 28 states and 8 union territories
for (const [state, cities] of Object.entries(INDIA)) {
    for (const [name, lat, lon] of cities) assert(lat > 6 && lat < 37 && lon > 68 && lon < 98, `${name}, ${state}`);
}
console.log("india ok");
