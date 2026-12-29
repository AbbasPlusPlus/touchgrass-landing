import type { Metadata } from "next";
import Link from "next/link";
import { draftRobots } from "@/lib/shared/facts";

export const metadata: Metadata = { title: "TouchGrass · the drafts", robots: draftRobots };

const DRAFTS = [
  { href: "/4", name: "The mix", idea: "After dark, in broad daylight, with the words from Broad daylight." },
  { href: "/1", name: "Broad daylight", idea: "A sunny lawn you can run your hand through." },
  { href: "/2", name: "It grows while you stare", idea: "The longer you look, the taller it gets." },
  { href: "/3", name: "After dark", idea: "Black, quiet, and lit wherever you point." },
];

export default function VariantsPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="text-3xl font-semibold">The drafts</h1>
      <ul className="mt-8">
        {DRAFTS.map((d) => (
          <li key={d.href} className="border-t border-stone">
            <Link href={d.href} className="block py-6 hover:underline">
              <span className="text-xl font-semibold">
                {d.href.slice(1)}. {d.name}
              </span>
              <span className="mt-1 block text-ink-2">{d.idea}</span>
            </Link>
          </li>
        ))}
        <li className="border-t border-stone">
          <Link href="/" className="block py-6 text-ink-2 hover:underline">
            The page as it is today
          </Link>
        </li>
      </ul>
    </main>
  );
}
