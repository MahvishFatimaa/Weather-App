// Run: node characters.test.js
const assert = require("assert");
const { SKY, LOOKS, pickLook, howMuch, sunLevel, drawScene } = new Function(
    require("fs").readFileSync(__dirname + "/characters.js", "utf8") + "; return { SKY, LOOKS, pickLook, howMuch, sunLevel, drawScene };")();

const cases = [[0, 1, "sun"], [1, 0, "moon"], [2, 1, "partly"], [2, 0, "cloud"], [3, 1, "cloud"], [45, 1, "fog"],
    [63, 1, "rain"], [73, 1, "snow"], [81, 0, "rain"], [86, 1, "snow"], [95, 1, "storm"]];
for (const [code, isDay, look] of cases) assert.equal(pickLook(code, isDay), look);
for (const code of Object.keys(SKY)) assert(LOOKS[pickLook(+code, 1)] && LOOKS[pickLook(+code, 0)]);

const count = (html, kind) => html.split(`class="${kind}"`).length - 1;
assert(howMuch(61) < howMuch(63) && howMuch(63) < howMuch(65));
assert.equal(count(drawScene("rain", 65, 1), "drop"), howMuch(65));
assert.equal(count(drawScene("snow", 71, 1), "flake"), howMuch(71));
assert.equal(count(drawScene("storm", 95, 1), "flash"), 1);
assert(count(drawScene("sun", 0, 1, "hot"), "heat") > 0 && count(drawScene("sun", 0, 1), "mote") > 0);
assert(count(drawScene("moon", 0, 0), "star") > 0 && count(drawScene("rain", 61, 1), "star") === 0);
assert.equal(sunLevel("sun", 0, 36, 5), "hot");
assert.equal(sunLevel("sun", 0, 25, 9), "hot");
assert.equal(sunLevel("sun", 0, 22, 4), "");
assert.equal(sunLevel("sun", 1, 22, 4), "soft");
assert.equal(sunLevel("sun", 0, 10, 1), "soft");
assert.equal(sunLevel("rain", 61, 40, 9), "");

console.log("characters ok");
