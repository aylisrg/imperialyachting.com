import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoryTimer, STORY_IMAGE_MS } from "../story-timer";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("StoryTimer", () => {
  it("fires once after 7 s", () => {
    const f = vi.fn();
    new StoryTimer(f).start();
    vi.advanceTimersByTime(STORY_IMAGE_MS - 1);
    expect(f).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(f).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(20000);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("pause keeps the remaining time and nothing fires while held", () => {
    const f = vi.fn();
    const t = new StoryTimer(f);
    t.start();
    vi.advanceTimersByTime(3000);
    t.pause();
    expect(t.remaining).toBe(4000);
    vi.advanceTimersByTime(60000);
    expect(f).not.toHaveBeenCalled();
    t.resume();
    vi.advanceTimersByTime(3999);
    expect(f).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("several pauses add up", () => {
    const f = vi.fn();
    const t = new StoryTimer(f);
    t.start();
    vi.advanceTimersByTime(2000); t.pause(); vi.advanceTimersByTime(5000); t.resume();
    vi.advanceTimersByTime(2000); t.pause(); vi.advanceTimersByTime(5000); t.resume();
    vi.advanceTimersByTime(2999);
    expect(f).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("stop cancels it, and resume after stop does nothing", () => {
    const f = vi.fn();
    const t = new StoryTimer(f);
    t.start(); t.stop(); t.resume();
    vi.advanceTimersByTime(10000);
    expect(f).not.toHaveBeenCalled();
  });
  it("a finished timer does not restart (last story closes once)", () => {
    const f = vi.fn();
    const t = new StoryTimer(f);
    t.start();
    vi.advanceTimersByTime(7000);
    t.resume(); t.start();
    vi.advanceTimersByTime(7000);
    expect(f).toHaveBeenCalledTimes(1);
  });
});
