// Difference Atlas: all nine twin-tricks get a named badge — vanished,
// appeared, recolored, moved, grew, pattern-flipped, tilted, shadow-stolen,
// stripe-painted. Found tricks collect into the atlas tray under the panels;
// the level recap replays the full set, so a player learns what kinds of
// differences are still hiding.

export const DIFF_KIND_META = {
  removed: { icon: "👻", verb: "VANISHED", color: "#9fd8e8" },
  added: { icon: "✨", verb: "APPEARED", color: "#3fd68f" },
  recolored: { icon: "🎨", verb: "RECOLORED", color: "#ef7aa5" },
  moved: { icon: "🧭", verb: "MOVED", color: "#ffd23f" },
  resized: { icon: "🔎", verb: "GREW", color: "#f2a65a" },
  pattern: { icon: "🌀", verb: "FLIPPED", color: "#7a5fd0" },
  rotated: { icon: "🔄", verb: "TILTED", color: "#2ea8c9" },
  shadowless: { icon: "🌑", verb: "NO SHADOW", color: "#b8c4d8" },
  striped: { icon: "🦓", verb: "STRIPED", color: "#ff8f6b" },
};

export function diffKindMeta(kind) {
  return DIFF_KIND_META[kind] || { icon: "✓", verb: "FOUND", color: "#3fd68f" };
}

export function atlasChipHtml(diff, found) {
  if (!found) {
    return '<span class="atlasChip hiddenChip" title="Still hiding">? ? ?</span>';
  }
  const meta = diffKindMeta(diff.kind);
  return (
    '<span class="atlasChip" style="border-color:' + meta.color + '">' +
    meta.icon + " " + meta.verb + "</span>"
  );
}

// Tray shows only the tricks already caught, one headline row — the full
// set with names replays in the level recap, so the play screen stays clean.
export function renderAtlasTray(trayElement, differences, foundSet) {
  const foundCount = foundSet.size;
  let html =
    '<span class="atlasTitle">📖 DIFF ATLAS ' + foundCount + "/" + differences.length + "</span>";
  if (foundCount === 0) {
    html += '<span class="atlasChip hiddenChip">catch a trick to collect it</span>';
  }
  differences.forEach((diff, index) => {
    if (foundSet.has(index)) html += atlasChipHtml(diff, true);
  });
  trayElement.innerHTML = html;
}

export function renderAtlasRecap(recapElement, differences) {
  let html = '<div class="atlasTitle">📖 DIFF ATLAS — every trick this island played</div>';
  html += '<div class="recapChips">';
  for (const diff of differences) {
    const meta = diffKindMeta(diff.kind);
    html +=
      '<span class="atlasChip bigChip" style="border-color:' + meta.color + '">' +
      meta.icon + " " + diff.label.replace(/^the |^a new /, "") + "</span>";
  }
  html += "</div>";
  recapElement.innerHTML = html;
}

export function atlasKindsCollected(differences, foundSet) {
  const kinds = new Set();
  differences.forEach((diff, index) => {
    if (foundSet.has(index)) kinds.add(diff.kind);
  });
  return kinds.size;
}
