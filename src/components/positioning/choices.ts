// Helpers for the test's multiple-choice answers, kept apart from the
// components in shared.tsx so React's fast refresh keeps working there.

// Stable per-question shuffle, so the correct answer (options[0] in the data)
// lands in a different place each time but identically on server and client.
export function seededOrder(id: string, n = 4): number[] {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export const optionClass = (selected: boolean) =>
  `text-left px-4 py-3.5 rounded-xl border-2 font-body text-base transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
    selected ? 'border-accent bg-accent/10 text-primary font-semibold' : 'border-border hover:border-primary/40 hover:bg-muted/60 text-foreground'
  }`;
