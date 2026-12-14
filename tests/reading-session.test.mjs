import test from "node:test";
import assert from "node:assert/strict";
import { loadReadingSession, saveReadingSession } from "../src/readingSession.ts";

test("free reading restores every whole percentage from 0 to 20, including values between labels", t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });

  const text = "Test passage. ".repeat(50);
  const progress = { seconds: 42, tapped: [], lookedAt: [], marked: [], passageTop: 0, pageTop: 0, ratio: 50 };
  for (let percent = 0; percent <= 20; percent++) {
    assert.ok(saveReadingSession("free", text, { ...progress, percent }));
    assert.equal(loadReadingSession("free", text)?.percent, percent);
  }
  for (const percent of [-1, 21, 4.5, "7", null]) {
    assert.ok(saveReadingSession("free", text, { ...progress, percent }));
    assert.equal(loadReadingSession("free", text), null);
  }
});
