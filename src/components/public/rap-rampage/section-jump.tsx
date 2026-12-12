"use client";

import { useEffect } from "react";
import { showNav, type ShowNavId } from "./content";

const targets: Record<ShowNavId, string> = {
  overview: "about",
  champions: "seasons",
  army: "army",
  studio: "achievements",
  gallery: "in-action",
};

export function SectionJump({ tab }: { tab?: string }) {
  useEffect(() => {
    if (!tab || !showNav.some((item) => item.id === tab)) return;
    if (tab === "overview") return;
    const id = targets[tab as ShowNavId];
    const node = document.getElementById(id);
    if (node) node.scrollIntoView();
  }, [tab]);

  return null;
}
