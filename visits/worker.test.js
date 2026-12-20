import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import worker, { VisitLog } from "./worker.js";

const site = "https://www.seanzhangkx.com";

function fixture(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const log = new VisitLog({ storage: { sql: {
    exec: (sql, ...args) => db.prepare(sql).all(...args),
  } } });
  const env = {
    ALLOWED_ORIGINS: site,
    VISITS: { getByName: () => ({ fetch: url => log.fetch(new Request(url)) }) },
  };
  return (country, method = "POST", origin = site, path = "") => {
    const req = new Request("https://example.test/" + path, {
      method, headers: { Origin: origin, "CF-IPCountry": "CA" },
    });
    if (country) req.cf = { country };
    return worker.fetch(req, env);
  };
}

test("only edge regions increment their respective totals", async t => {
  const visit = fixture(t);
  const response = await visit("CN");
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), site);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await response.json(), [{code: "CN", visits: 1}]);
  await Promise.all([visit("US"), visit("CN"), visit("CN")]);
  assert.deepEqual(await (await visit("GB", "GET")).json(), [
    {code: "CN", visits: 3}, {code: "US", visits: 1},
  ]);
});

test("unknown and untrusted locations never create pins", async t => {
  const visit = fixture(t);
  for (const value of ["XX", "T1", "bad", undefined]) {
    assert.deepEqual(await (await visit(value)).json(), []);
  }
  assert.equal((await visit("CN", "OPTIONS")).status, 204);
  assert.equal((await visit("CN", "POST", "https://example.net")).status, 403);
  assert.equal((await visit("CN", "POST", site, "unknown")).status, 404);
  assert.equal((await visit("CN", "PUT")).status, 405);
  assert.deepEqual(await (await visit(null, "GET")).json(), []);
});
