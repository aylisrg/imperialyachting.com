import Link from "next/link";

const TABS = [
  { href: "/admin/content", label: "Места на главной" },
  { href: "/admin/content/blog", label: "Блог" },
  { href: "/admin/content/preview", label: "Предпросмотр" },
];

export function ContentNav({ current }: { current: string }) {
  return (
    <nav className="flex gap-2 mb-6">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`px-4 py-2 rounded-lg text-sm font-medium border ${
            current === t.href ? "bg-gold-500/10 border-gold-500/30 text-gold-400" : "border-white/10 text-white/60 hover:text-white hover:bg-white/5"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
