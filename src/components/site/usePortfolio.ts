"use client";

import { useEffect, useState } from "react";
import type { PortfolioEntry } from "@/content/types";
import { demoProject } from "@/content/demo";
import { firebaseEnabled } from "@/lib/env";
import { toPortfolioEntry } from "@/lib/portfolio";

export type Entry = PortfolioEntry & { sample?: boolean };

/** The demo house, shown until real projects are published (or if the database can't be reached). */
export const SAMPLE_ENTRY: Entry = {
  ...toPortfolioEntry(demoProject, "sample"),
  place: demoProject.location,
  blurb: "A two-storey RCC home, recorded stage by stage from the first peg to the walls going up now.",
  sample: true,
};

/** Published portfolio entries, newest first; null while loading. */
export function usePortfolio(): Entry[] | null {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  useEffect(() => {
    let alive = true;
    const done = (list: Entry[]) => alive && setEntries(list.length ? list : [SAMPLE_ENTRY]);
    if (!firebaseEnabled) Promise.resolve().then(() => done([]));
    else
      import("@/lib/db")
        .then(({ listPortfolio }) => listPortfolio())
        .then(done)
        .catch(() => done([]));
    return () => {
      alive = false;
    };
  }, []);
  return entries;
}

export const entryHref = (e: Entry) => (e.sample ? "/demo/" : e.link ? `/p/?id=${e.link}` : null);
