/** IY-2586: how long an image story stays on screen. */
export const STORY_IMAGE_MS = 7000;

/** Press-and-hold longer than this pauses the story; a shorter press is a tap. */
export const STORY_HOLD_MS = 250;

/**
 * Pausable one-shot timer: pause keeps the time that is left, resume continues from it.
 * Used by the story viewer to move to the next story.
 */
export class StoryTimer {
  private left: number;
  private startedAt = 0;
  private id: ReturnType<typeof setTimeout> | null = null;
  private done = false;

  constructor(private readonly onDone: () => void, ms: number = STORY_IMAGE_MS) {
    this.left = ms;
  }

  get running(): boolean {
    return this.id !== null;
  }

  /** ms left (live while running). */
  get remaining(): number {
    return this.id === null ? this.left : Math.max(0, this.left - (Date.now() - this.startedAt));
  }

  start(): void {
    if (this.id !== null || this.done) return;
    this.startedAt = Date.now();
    this.id = setTimeout(() => {
      this.id = null;
      this.done = true;
      this.left = 0;
      this.onDone();
    }, this.left);
  }

  pause(): void {
    if (this.id === null) return;
    clearTimeout(this.id);
    this.id = null;
    this.left = Math.max(0, this.left - (Date.now() - this.startedAt));
  }

  resume(): void {
    this.start();
  }

  stop(): void {
    if (this.id !== null) clearTimeout(this.id);
    this.id = null;
    this.done = true;
  }
}
