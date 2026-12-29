// Serialized into the browser bundle. Only one simulator may replace the stage at a time.
export function bindMatchups(stage, choices, load, hooks) {
  let busy = false, queued;
  const version = stage.querySelector('script[src*="/assets/lapsim-client.js"]')?.src;
  async function select(choice) {
    const previous = stage.dataset.rival;
    stage.dataset.rival = new URL(choice.href).searchParams.get("vs");
    try {
      try {
        await load(choice.dataset.preview + (version ? new URL(version).search : ""));
      } catch {
        await load(choice.href);
      }
    } catch {
      if (previous === undefined) delete stage.dataset.rival;
      else stage.dataset.rival = previous;
      hooks.failed(choice);
      return;
    }
    for (const item of choices) item.setAttribute("aria-current", String(item === choice));
    hooks.ready(choice);
  }
  for (const link of choices) link.onclick = async event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !hooks.available()) return;
    event.preventDefault();
    if (!busy && link.getAttribute("aria-current") === "true") return;
    queued = link;
    for (const item of choices) item.toggleAttribute("data-pending", item === link);
    hooks.pending(link);
    if (busy) return;
    busy = true;
    stage.setAttribute("aria-busy", "true");
    stage.inert = true;
    try {
      while (queued) {
        const next = queued;
        queued = null;
        if (next.getAttribute("aria-current") !== "true") await select(next);
      }
    } finally {
      stage.inert = false;
      stage.removeAttribute("aria-busy");
      for (const item of choices) item.removeAttribute("data-pending");
      busy = false;
    }
  };
}
