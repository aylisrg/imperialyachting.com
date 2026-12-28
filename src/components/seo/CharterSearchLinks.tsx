import Link from "next/link";

export function CharterSearchLinks() {
  const linkClass = "text-gold-400 underline underline-offset-4 hover:text-gold-300";

  return (
    <p className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
      <Link href="/services/charter" className={linkClass}>yacht rental Dubai</Link>
      <Link href="/services/charter" className={linkClass}>yacht charter Dubai</Link>
    </p>
  );
}
