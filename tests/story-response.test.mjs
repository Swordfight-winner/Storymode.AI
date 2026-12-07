import test from "node:test";
import assert from "node:assert/strict";
import { parseStoryResponse, readGeneratedText } from "../story-response.mjs";

test("parses JSON responses with prose around the object", () => {
  const result = parseStoryResponse(
    'Here is the story: {"chapter":"Mira found a hidden door.","continuation_options":["Open it","Call for help","Walk away"]}',
  );

  assert.equal(result.chapter, "Mira found a hidden door.");
  assert.deepEqual(result.continuation_options, ["Open it", "Call for help", "Walk away"]);
});

test("parses the plain-text chapter and numbered ideas format", () => {
  const result = parseStoryResponse(
    "CHAPTER:\nMira found a hidden door.\nNEXT IDEAS:\n1. Open it.\n2. Call for help.\n3. Walk away.",
  );

  assert.equal(result.chapter, "Mira found a hidden door.");
  assert.deepEqual(result.continuation_options, ["Open it.", "Call for help.", "Walk away."]);
});

test("keeps a usable chapter when the model omits continuation ideas", () => {
  const result = parseStoryResponse("CHAPTER 1:\nMira found a hidden door.");

  assert.equal(result.chapter, "Mira found a hidden door.");
  assert.deepEqual(result.continuation_options, []);
});

test("recovers a chapter from truncated JSON", () => {
  const result = parseStoryResponse('{"chapter":"Mira found a hidden door and heard');

  assert.equal(result.chapter, "Mira found a hidden door and heard");
  assert.deepEqual(result.continuation_options, []);
});

test("does not mistake the echoed prompt for generated text", () => {
  const prompt = "Write a story.";

  assert.equal(
    readGeneratedText([{ generated_text: `${prompt}Mira found a hidden door.` }], prompt),
    "Mira found a hidden door.",
  );
});
