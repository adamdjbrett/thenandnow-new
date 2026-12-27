// node _worker/test.js
import assert from "node:assert";
import worker from "./index.js";

const asked = [];
globalThis.fetch = async (request) => {
  asked.push(request.url);
  return request.url.endsWith("/about")
    ? new Response(null, { status: 301, headers: { location: "https://derryveagh.com/about/" } })
    : new Response("page", { status: 200 });
};
const get = (url) => worker.fetch(new Request(url));

assert.equal((await get("https://www.derryveagh.com/about/?q=1")).status, 200);
assert.equal((await get("https://derryveagh.com/about/?q=1")).status, 200);
assert.equal(asked[0], asked[1]); // same cache key
assert.equal((await get("https://www.derryveagh.com/about")).headers.get("location"), "https://www.derryveagh.com/about/");
assert.equal((await get("https://derryveagh.com/about")).headers.get("location"), "https://derryveagh.com/about/");
console.log("worker ok");
