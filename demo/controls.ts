// The small parts the demo and the builder share: a row of choices and a copy that falls back to a selected field.

export function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing page element #${id}`);
  return found as T;
}

/** A row of buttons with one pressed. Returns the way to press another. */
export function choiceRow(row: HTMLElement, chosen: (value: string) => void): (value: string) => void {
  const press = (value: string) => {
    for (const button of row.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset.value === value));
  };
  row.addEventListener("click", (event) => {
    const button = (event.target as Element).closest("button");
    if (button?.dataset.value === undefined) return;
    press(button.dataset.value);
    chosen(button.dataset.value);
  });
  return press;
}

/** Ink and paper that cannot be told apart are moved apart: the other colour changes. */
export function readable(ink: string, paper: string, changed: "ink" | "paper"): { ink: string; paper: string } {
  const dark = (value: string) => value === "14110f" || value === "101d29";
  if (dark(paper) && (ink === "" || dark(ink)))
    return changed === "paper" ? { ink: "ffffff", paper } : { ink, paper: ink === "" ? paper : "fffdf5" };
  const light = (value: string) => value === "ffffff" || value === "fffdf5";
  if (ink === "ffffff" && (paper === "" || light(paper)))
    return changed === "ink" ? { ink, paper: "101d29" } : { ink: paper === "" ? ink : "", paper };
  // With no background of its own the page shows through, and a fixed dark ink would be lost on a dark page.
  if (paper === "" && ink !== "") return changed === "ink" ? { ink, paper: "fffdf5" } : { ink: "", paper };
  if (paper !== "" && !dark(paper) && ink === "") return { ink: "14110f", paper };
  return { ink, paper };
}

export async function copy(text: string, status: HTMLElement, done: string, failed: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = done;
  } catch {
    const fallback = document.createElement("textarea");
    fallback.className = "fam-field";
    fallback.readOnly = true;
    fallback.value = text;
    fallback.setAttribute("aria-label", label);
    status.replaceChildren(`${failed} `, fallback);
    fallback.select();
  }
}
