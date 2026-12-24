import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Hero } from "../Hero";

/**
 * IY-3371: WebKit stops decoding a clip that left the screen but keeps `paused === false`,
 * so it never starts again by itself and `play()` alone is a no-op. The hero has to
 * pause() it when it leaves the screen and play() it when it comes back.
 */
describe("Hero video", () => {
  let emit: (isIntersecting: boolean) => void;
  const play = vi.fn(() => Promise.resolve());
  const pause = vi.fn();
  const realObserver = globalThis.IntersectionObserver;

  beforeEach(() => {
    window.innerWidth = 1440;
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        emit = (isIntersecting) =>
          cb([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    play.mockClear();
    pause.mockClear();
    globalThis.IntersectionObserver = realObserver;
  });

  it("pauses the clip off screen and plays it again on return", () => {
    render(<Hero />);
    play.mockClear();

    act(() => emit(false));
    expect(pause).toHaveBeenCalledTimes(1);
    expect(play).not.toHaveBeenCalled();

    act(() => emit(true));
    expect(play).toHaveBeenCalledTimes(1);
  });
});
