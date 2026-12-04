import Link from "next/link";

/** IY-2798: links to the charter page with the search phrases as anchors (home and /fleet). */
export function CharterSearchLinks() {
  return (
    <span className="charter-links">
      <Link href="/services/charter">yacht rental Dubai</Link>{" "}
      <Link href="/services/charter">yacht charter Dubai</Link>
    </span>
  );
}
