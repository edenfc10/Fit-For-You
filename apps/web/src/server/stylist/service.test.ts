import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BEACH_WEDDING } from "@/lib/look/demo";
import { askStylist } from "./service";
import { turn } from "./turn.fixture";

const good = { type: "look", look: BEACH_WEDDING };
const noShoes = {
  type: "look",
  look: { ...BEACH_WEDDING, pieces: BEACH_WEDDING.pieces.filter(({ slot }) => slot !== "shoes") },
};
const log = vi.spyOn(console, "error");
beforeEach(() => void log.mockReset());
afterEach(() => vi.useRealTimers());

describe("askStylist", () => {
  it("passes a valid answer through", async () => {
    const provider = vi.fn().mockResolvedValue(good);
    expect(await askStylist(turn("חתונה"), provider)).toEqual({ reply: good, unavailable: false });
    expect(provider).toHaveBeenCalledTimes(1);
  });
  it("asks once more after an incomplete look, and says what was wrong", async () => {
    const provider = vi.fn().mockResolvedValueOnce(noShoes).mockResolvedValueOnce(good);
    expect((await askStylist(turn("חתונה"), provider)).unavailable).toBe(false);
    expect(provider.mock.calls[1][1].problem).toContain("shoes");
  });
  it("falls back after a second bad answer", async () => {
    const provider = vi.fn().mockResolvedValue({ type: "html", html: "<b>x</b>" });
    const { reply, unavailable } = await askStylist(turn("חתונה"), provider);
    expect(unavailable).toBe(true);
    expect(reply.type).toBe("look");
    expect(provider).toHaveBeenCalledTimes(2);
  });
  it("falls back at once when the provider fails, without logging the conversation", async () => {
    const provider = vi.fn().mockRejectedValue(new Error("quota exceeded"));
    expect((await askStylist(turn("סוד פרטי"), provider)).unavailable).toBe(true);
    expect(provider).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(log.mock.calls)).not.toContain("סוד");
  });
  it("gives up at the deadline", async () => {
    const hangs = (_: unknown, { signal }: { signal: AbortSignal }) =>
      new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
    expect((await askStylist(turn("חתונה"), hangs, 20)).unavailable).toBe(true);
  });
  it("works without a provider", async () => {
    expect((await askStylist(turn("חתונה"), null)).reply.type).toBe("look");
  });
});
