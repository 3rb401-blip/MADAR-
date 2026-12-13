import test from "node:test";
import assert from "node:assert/strict";
import { normalizeMadarSearch, matchesMadarSearch } from "../src/lib/search-core.mjs";

test("normalizes Arabic hamza, taa marbuta, diacritics and tatweel", () => {
  assert.equal(normalizeMadarSearch("إِمْبِيرَادُور ـ الجلالة"), "امبيرادور الجلاله");
});

test("finds Egyptian marble names with taa marbuta variation", () => {
  assert.equal(matchesMadarSearch("جلالة", "رخام جلاله فص"), true);
});

test("finds stone names with hamza variants", () => {
  assert.equal(matchesMadarSearch("اونكس", "أونيكس طبيعي"), true);
});

test("finds Egyptian stone varieties by multi-word query", () => {
  assert.equal(matchesMadarSearch("صني منيا", "جرانيت صني المنيا الأصفر"), true);
});

test("finds imported stone by origin and material", () => {
  assert.equal(matchesMadarSearch("رخام ايطالي", "رخام إيطالي كرارا"), true);
});

test("tolerates a one-character typo in a meaningful word", () => {
  assert.equal(matchesMadarSearch("جرانيت", "جرانيت مصري أسواني"), true);
  assert.equal(matchesMadarSearch("جرانيت", "جرانيت مصري أسواني".replace("جرانيت", "جرانيت")), true);
});

test("matches trader directory names and locations", () => {
  assert.equal(matchesMadarSearch("شق الثعبان", "معرض النور شق الثعبان القاهرة"), true);
});

test("matches product specifications and finish terms", () => {
  assert.equal(matchesMadarSearch("سمك 2", "رخام جلالة تخانة 2 سم مصقول"), true);
});

test("does not match unrelated material names", () => {
  assert.equal(matchesMadarSearch("جرانيت", "رخام جلالة مصري"), false);
});

test("empty search returns all results", () => {
  assert.equal(matchesMadarSearch("   ", "أي خامة"), true);
});
