import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { WakePost } from "../WakePost";
import type { BlogPost } from "@/data/posts";

vi.mock("@/components/wake/WakePage", () => ({ WakePage: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock("@/components/home/HomeVideo", () => ({ HomeVideo: () => null }));

const post = (category: string): BlogPost => ({
  slug: "proba",
  title: "Title",
  description: "Lead",
  datePublished: "2026-12-11",
  dateModified: "2026-12-11",
  author: "Imperial Yachting Team",
  category,
  readingMinutes: 1,
  sections: [],
});

function crumb(category: string) {
  const { container } = render(<WakePost post={post(category)} related={[]} />);
  return container.querySelector(".crumb")?.textContent;
}

describe("Article breadcrumb (IY-2586)", () => {
  it.each(["Journal", "journal", " Journal ", ""])("does not repeat the section for category %j", (category) => {
    expect(crumb(category)).toBe("Home / Journal");
  });

  it("keeps a real category", () => {
    expect(crumb("Planning")).toBe("Home / Journal / Planning");
  });
});
