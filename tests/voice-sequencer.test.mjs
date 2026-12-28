import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile("site/js/voice-sequencer.js", "utf8");
const { createVoiceClipSequencer } = await import(
  "data:text/javascript;base64," + Buffer.from(source, "utf8").toString("base64")
);

const makeClips = (durations) => durations.map((duration, index) => ({
  id: "clip-" + index,
  duration
}));

test("the first isolated jiggle selects the shortest decoded clip", () => {
  const sequencer = createVoiceClipSequencer();
  const clips = makeClips([2.4, 0.35, 1.2, 0.7]);

  const selected = sequencer.next(clips, 100);

  assert.equal(selected.buffer.duration, 0.35);
  assert.equal(selected.burstCount, 1);
});

test("successive jiggles progress monotonically from shorter to longer clips", () => {
  const sequencer = createVoiceClipSequencer();
  const clips = makeClips(Array.from({ length: 15 }, (_, index) => index + 0.25));
  const selected = [0, 300, 600, 900, 1200].map(time =>
    sequencer.next(clips, time).buffer.duration
  );

  assert.deepEqual(selected, [0.25, 4.25, 7.25, 11.25, 14.25]);
  for (let index = 1; index < selected.length; index += 1) {
    assert.ok(selected[index] > selected[index - 1]);
  }
});

test("a pause resets the next sequence to its shortest clip", () => {
  const sequencer = createVoiceClipSequencer({ resetAfterMs: 1400 });
  const clips = makeClips([0.3, 0.8, 1.4, 2.1, 3.2, 4.4]);

  sequencer.next(clips, 0);
  sequencer.next(clips, 300);
  sequencer.next(clips, 600);
  const restarted = sequencer.next(clips, 2201);

  assert.equal(restarted.burstCount, 1);
  assert.equal(restarted.buffer.duration, 0.3);
});

test("once the build reaches its longest stage, variation stays in the long-clip tier", () => {
  const sequencer = createVoiceClipSequencer({ random: () => 0.5 });
  const clips = makeClips(Array.from({ length: 10 }, (_, index) => index + 1));

  for (let index = 0; index < 5; index += 1) {
    sequencer.next(clips, index * 250);
  }
  const sixth = sequencer.next(clips, 1250);
  const seventh = sequencer.next(clips, 1500);

  assert.ok(sixth.buffer.duration >= 7);
  assert.ok(seventh.buffer.duration >= 7);
  assert.notEqual(sixth.buffer.id, seventh.buffer.id);
});

test("empty or invalid clip banks safely return no selection", () => {
  const sequencer = createVoiceClipSequencer();
  assert.equal(sequencer.next([], 0), null);
  assert.equal(sequencer.next([{ duration: NaN }, { duration: 0 }], 100), null);
});
