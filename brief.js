"use strict";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const section = {
  scope: {
    title: "Product scope",
    item: "requirement",
    prompt: "What should people be able to do?",
    options: ["Must have", "Should have", "Later", "Out of scope"],
  },
  timeline: {
    title: "Launch timeline",
    item: "milestone",
    prompt: "Milestone",
    options: ["Planned", "In progress", "Complete"],
  },
  risks: {
    title: "Risks & mitigations",
    item: "risk",
    prompt: "What might go wrong?",
    options: ["High", "Medium", "Low"],
  },
};
const empty = () => ({
  theme: "Dusk",
  title: "",
  owner: "",
  launch: "",
  phase: "Draft",
  problem: "",
  solution: "",
  metric: "",
  goal: 0,
  scope: [],
  timeline: [],
  risks: [],
});
const example = {
  theme: "Dusk",
  journey: "Open a chart\nSet a threshold\nChoose a channel\nReceive an alert",
  title: "Smart Trading Alerts",
  owner: "Ugur Yavas",
  launch: "Q1 2026",
  phase: "In review",
  problem:
    "Active traders miss price changes when they step away from their screens. In our survey, 68% said they had missed a trade this way.",
  solution:
    "Let traders set a price alert from any chart. When the price crosses their threshold, send a push notification, email or text with a link back to the chart.",
  goal: 40,
  metric: "Users who create an alert in their first week",
  scope: [
    ["Set a price threshold from a chart", "Must have", "Support both upward and downward crossings."],
    ["Choose a delivery channel", "Must have", "Push, email or SMS."],
    ["Pause and resume alerts", "Should have", "Keep settings when an alert is paused."],
    ["Share alerts with other traders", "Later", "Revisit after the beta."],
  ],
  timeline: [
    ["Research & design", "Complete", "Oct 2025"],
    ["Price alerts & delivery", "In progress", "Nov 2025"],
    ["Test with 500 traders", "Planned", "Dec 2025"],
    ["Public launch", "Planned", "Jan 2026"],
  ],
  risks: [
    ["Delayed price feed", "High", "Monitor feed latency and pause stale alerts."],
    ["Notification fatigue", "Medium", "Let users set quiet hours and pause alerts."],
    ["Unexpected SMS costs", "Medium", "Set a spending alert before the beta."],
  ],
};
const key = "brief:projects:1";
let store = { items: [example], active: 0 };
let last = null,
  blocked = false,
  chapter = "overview",
  presenting = false;
const current = () => store.items[store.active];
function valid(doc) {
  return (
    doc && (doc.journey === undefined || typeof doc.journey === "string") &&
    Object.keys(empty()).every((k) => {
      if (Object.hasOwn(section, k))
        return (
          Array.isArray(doc[k]) &&
          doc[k].every(
            (row) =>
              Array.isArray(row) &&
              row.length === 3 &&
              row.every((v) => typeof v === "string") &&
              section[k].options.includes(row[1]),
          )
        );
      if (k === "goal") return Number.isInteger(doc.goal) && doc.goal >= 0 && doc.goal <= 100;
      if (k === "theme") return ["Dusk", "Sunrise", "Aurora"].includes(doc.theme);
      if (k === "phase") return ["Draft", "In review", "Approved"].includes(doc.phase);
      return typeof doc[k] === "string";
    })
  );
}
function unsaved(operation, code) {
  blocked = true;
  $("#saved").textContent = "Not saved";
  $("#warning").hidden = false;
  $("#warning").textContent =
    (code === "CHANGED_ELSEWHERE"
      ? "Another tab updated these briefs. "
      : "Local saving is unavailable. ") +
    "Use Save .md before reloading. Existing drafts are untouched.";
  console.error(JSON.stringify({ version: "1.3.0", operation, code }));
}
function load() {
  try {
    last = localStorage.getItem(key);
    if (last === null) return;
    const data = JSON.parse(last);
    if (
      !Array.isArray(data.items) ||
      !Number.isInteger(data.active) ||
      !data.items[data.active] ||
      !data.items.every(valid)
    )
      throw Error();
    store = data;
  } catch {
    unsaved("load", last === null ? "STORAGE_UNAVAILABLE" : "INVALID_BRIEFS");
  }
}
function save() {
  if (blocked) return;
  try {
    if (localStorage.getItem(key) !== last) return unsaved("save", "CHANGED_ELSEWHERE");
    const data = JSON.stringify(store);
    if (last !== data) localStorage.setItem(key, data);
    last = data;
    $("#saved").replaceChildren(icon("tick"), "Saved locally");
  } catch {
    unsaved("save", "STORAGE_UNAVAILABLE");
  }
}
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function icon(id) {
  const ns = "http://www.w3.org/2000/svg";
  const el = document.createElementNS(ns, "svg"),
    use = document.createElementNS(ns, "use");
  el.setAttribute("class", "icon");
  el.setAttribute("aria-hidden", "true");
  use.setAttribute("href", "#" + id);
  el.append(use);
  return el;
}
function button(label, fn, cls) {
  const b = node("button", label, cls);
  b.onclick = fn;
  return b;
}
function fit(el) {
  if (!el.offsetWidth) return;
  el.style.height = "0px";
  el.style.height = el.scrollHeight + "px";
}
function refit() {
  for (const el of $$("textarea")) fit(el);
}
function chart() {
  const g = current().goal;
  $("#amount").replaceChildren(String(g), node("span", "%"));
  $("#goal").style.setProperty("--v", g + "%");
  $$("#overview .waffle i").forEach((el, i) => el.classList.toggle("on", i < g));
}
function status() {
  $(".phase").style.setProperty(
    "--tone",
    { Draft: "#d0baff", "In review": "#ffd591", Approved: "#8eedba" }[current().phase],
  );
}
function forms() {
  const d = current();
  for (const k of Object.keys(empty())) {
    if (k === "theme" || Object.hasOwn(section, k)) continue;
    const el = $("#" + k);
    el.value = d[k];
    el.oninput = () => {
      d[k] = el.type === "range" ? Number(el.value) : el.value;
      if (el.tagName === "TEXTAREA") fit(el);
      if (k === "goal") chart();
      if (k === "phase") status();
      if (k === "title") document.title = (d.title.trim() || "Untitled") + " · Brief";
      save();
    };
  }
  document.title = (d.title.trim() || "Untitled") + " · Brief";
  theme();
  chart();
  status();
  edit();
}
function openProject(i) {
  hideNotice();
  $("#library").open = false;
  store.active = i;
  chapter = "overview";
  forms();
  save();
  $("#title").focus();
  $("#title").select();
}
function library() {
  const list = $("#projects");
  list.replaceChildren();
  store.items.forEach((d, i) => {
    const b = button(d.title.trim() || "Untitled brief", () => openProject(i));
    b.setAttribute("aria-current", String(store.active === i));
    list.append(b);
  });
}
$("#library").ontoggle = () => {
  if ($("#library").open) library();
};
$("#fresh").onclick = $("#create").onclick = () => openProject(store.items.push(empty()) - 1);
function theme() {
  document.body.dataset.theme = current().theme;
  $$("#colors button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.textContent === current().theme)),
  );
}
for (const swatch of $$("#colors button"))
  swatch.onclick = () => {
    current().theme = swatch.textContent;
    theme();
    menusOff();
    $("#colors summary").focus();
    save();
  };
const matrix = $("#overview .waffle");
matrix.addEventListener("click", (e) => {
  if (e.target.tagName !== "I") return;
  $("#goal").value = [...matrix.children].indexOf(e.target) + 1;
  $("#goal").dispatchEvent(new Event("input"));
});
function menusOff() {
  for (const menu of $$("details")) menu.open = false;
}
document.addEventListener("click", (e) => {
  for (const menu of $$("details[open]")) if (!menu.contains(e.target)) menu.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("details[open]")) {
    $("details[open] summary").focus();
    menusOff();
  }
});
let timeout;
function hideNotice() {
  clearTimeout(timeout);
  $("#notice").hidden = true;
}
function toast(s, undo) {
  hideNotice();
  const el = $("#notice");
  el.replaceChildren(s);
  if (undo)
    el.append(
      button("Undo", () => {
        undo();
        hideNotice();
      }),
    );
  el.hidden = false;
  timeout = setTimeout(hideNotice, 6500);
}
function edit() {
  presenting = false;
  $("#editor").hidden = false;
  $("#preview").hidden = true;
  $("#preview").replaceChildren();
  $(".cover").classList.remove("reading");
  for (const el of $$(".cover textarea,.cover input")) el.readOnly = false;
  $("#phase").disabled = false;
  $("#view").setAttribute("aria-pressed", "false");
  $("#edit").setAttribute("aria-pressed", "true");
  showChapter(chapter);
}
// The overview follows the author's order, including free-form dates.
function launchPath() {
  const path = $("#launch-overview");
  const rows = current().timeline;
  path.replaceChildren();
  if (!rows.length) {
    path.append(button("Add the first milestone", () => {
      showChapter("timeline");
      $(".section-title button").click();
    }, "start-path"));
    return;
  }
  const heading = node("div", undefined, "launch-heading");
  heading.append(node("h2", "Launch timeline"),
    node("span", rows.filter(r => r[1] === "Complete").length + " of " + rows.length + " complete"));
  const line = node("div", undefined, "launch-path");
  rows.forEach(([title, state, when], i) => {
    const step = button("", () => {
      showChapter("timeline");
      $$(".entry textarea:first-child")[i].focus();
    });
    step.dataset.stage = state;
    step.append(node("small", when.trim() || "Date to set"),
      node("b", title.trim() || "Untitled milestone"), node("span", state));
    line.append(step);
  });
  path.append(heading, line);
}
function stepsFor(d) {
  return (d.journey || "").split("\n").map(value => value.trim()).filter(Boolean);
}
function userFlow(d, editable) {
  const area = node("section", undefined, "flow-studio");
  const head = node("div", undefined, "flow-heading");
  const status = node("span");
  head.append(node("h3", "User flow"), status);
  const path = node("ol", undefined, "journey");
  area.append(head);
  function refresh() {
    const steps = stepsFor(d);
    path.replaceChildren(...steps.map((title, i) => {
      const item = node("li");
      item.append(node("span", String(i+1).padStart(2, "0")), node("b", title));
      return item;
    }));
    path.hidden = !steps.length;
  }
  function coverage() {
    const scope = d.scope.filter(r => r[1] === "Must have");
    const covered = scope.filter(r => r[2].trim()).length;
    status.textContent = scope.length ? covered+" / "+scope.length+" must-haves with criteria" : "No must-haves";
    status.classList.toggle("missing", covered < scope.length);
  }
  if (editable) {
    const input = node("textarea");
    input.setAttribute("aria-label", "User flow");
    input.rows = 3;
    input.value = d.journey || "";
    input.placeholder = "Open the dashboard\nChoose a threshold\nConfirm the alert";
    input.oninput = () => {
      if (input.value) d.journey = input.value;
      else delete d.journey;
      fit(input);
      refresh();
      save();
    };
    area.append(node("small", "One step per line. The diagram follows the order you enter."), input);
  }
  area.append(path);
  refresh();
  coverage();
  return { area, coverage };
}
function showChapter(k, addFocus = false) {
  chapter = k;
  $$("nav button").forEach((el) => el.setAttribute("aria-current", String(el.dataset.chapter === k)));
  const list = $("#list"),
    overview = k === "overview";
  $("#overview").hidden = !overview;
  list.hidden = overview;
  $("#launch-overview").hidden = !overview;
  if (overview) launchPath();
  $("#help").textContent = overview
    ? "Edit the text directly. Briefs stay in this browser."
    : "Click any field to edit it. Changes stay in this browser.";
  if (!overview) {
    const spec = section[k],
      rows = current()[k];
    const header = node("div", undefined, "section-title");
    const add = button(
      "Add " + spec.item,
      () => {
        rows.push(["", spec.options[0], ""]);
        save();
        showChapter(k, true);
      },
      "solid",
    );
    add.prepend(icon("plus"));
    header.append(node("h2", spec.title), add);
    list.replaceChildren(header);
    const flow = k === "scope" && userFlow(current(), true);
    if (flow) list.append(flow.area);
    if (!rows.length) list.append(node("p", "Add the first " + spec.item + " to this brief.", "zero"));
    for (const [i, row] of rows.entries()) {
      const card = node("div", undefined, "row " + k);
      const mark = node("span", String(i + 1).padStart(2, "0"), "index");
      const stack = node("div", undefined, "entry");
      const field = (j, placeholder, label) => {
        const el = node("textarea");
        el.rows = 1;
        el.value = row[j];
        el.placeholder = placeholder;
        el.setAttribute("aria-label", label);
        el.oninput = () => {
          row[j] = el.value;
          if (flow && j===2) flow.coverage();
          fit(el);
          save();
        };
        return el;
      };
      const kind = spec.item[0].toUpperCase() + spec.item.slice(1);
      stack.append(
        field(0, spec.prompt, kind + " name"),
        field(
          2,
          { risks: "Mitigation", scope: "Acceptance criteria", timeline: "Date or period" }[k],
          kind + " details",
        ),
      );
      const pick = node("select");
      pick.setAttribute(
        "aria-label",
        kind + " " + (k === "risks" ? "severity" : k === "scope" ? "priority" : "status"),
      );
      spec.options.forEach((opt) => pick.append(node("option", opt)));
      pick.value = row[1];
      const color = () =>
        (card.dataset.color = {
          risks: ["red", "gold", "green"],
          timeline: ["gray", "purple", "green"],
          scope: ["purple", "green", "gold", "gray"],
        }[k][pick.selectedIndex]);
      pick.onchange = () => {
        row[1] = pick.value;
        if (flow) flow.coverage();
        color();
        save();
      };
      color();
      const remove = button(
        "",
        () => {
          rows.splice(i, 1);
          save();
          showChapter(k);
          const after = $$(".remove");
          (after[i] || after.at(-1) || $(".section-title button")).focus();
          toast(kind + " removed", () => {
            rows.splice(i, 0, row);
            save();
            if (!presenting) showChapter(chapter);
            else preview();
          });
        },
        "remove",
      );
      remove.setAttribute("aria-label", "Remove " + spec.item + " " + (i + 1));
      remove.append(icon("close"));
      card.append(mark, stack, pick, remove);
      list.append(card);
    }
    if (addFocus) $$(".entry textarea:first-child").at(-1).focus();
  }
  refit();
}
for (const el of $$("nav button")) el.onclick = () => showChapter(el.dataset.chapter);
function preview() {
  presenting = true;
  $("#editor").hidden = true;
  $("#preview").hidden = false;
  $(".cover").classList.add("reading");
  $(".cover h1").textContent = current().title || "Untitled brief";
  for (const name of ["owner", "launch"]) {
    const label = $("#" + name).parentElement;
    label.querySelector("span").textContent = current()[name] || "—";
  }
  $("#view").setAttribute("aria-pressed", "true");
  $("#edit").setAttribute("aria-pressed", "false");
  for (const el of $$(".cover textarea,.cover input")) el.readOnly = true;
  $("#phase").disabled = true;
  const panel = $("#preview"),
    d = current();
  panel.replaceChildren();
  const div = node("div", undefined, "lead"),
    prose = node("div");
  for (const [k, label] of [
    ["problem", "The problem"],
    ["solution", "Proposed solution"],
  ]) {
    prose.append(node("h2", label), node("p", d[k] || "—"));
  }
  const metric = node("section", undefined, "metric");
  const score = node("div", d.goal + "%", "big");
  const dots = $(".waffle").cloneNode(true);
  metric.append(dots, node("h2", "Success metric"), score, node("p", d.metric || "—"));
  div.append(prose, metric);
  panel.append(div);
  if (stepsFor(d).length) panel.append(userFlow(d,false).area);
  for (const [k, s] of Object.entries(section)) {
    if (!d[k].length) continue;
    const part = node("section", undefined, "summary");
    part.append(node("h2", s.title));
    for (const [name, level, details] of d[k]) {
      const row = node("div", undefined, "summary-row");
      row.append(node("strong", name || "—"), node("p", details), node("span", level));
      part.append(row);
    }
    panel.append(part);
  }
  $("#help").textContent = "Export this brief as Markdown or print it to PDF.";
  refit();
}
$("#edit").onclick = edit;
$("#view").onclick = preview;
function markdown(d = current()) {
  const esc = (v) =>
    v
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replace(/[\\`*_{}\[\]()#+.!|~=-]/g, "\\$&")
      .replace(/\r?\n/g, " ");
  const lines = [
    "# " + esc(d.title || "Untitled brief"),
    "",
    "**Status**  " + d.phase,
    "",
    "**Owner**  " + esc(d.owner),
    "",
    "**Launch**  " + esc(d.launch),
    "",
  ];
  for (const [k, heading] of [
    ["problem", "Problem statement"],
    ["solution", "Proposed solution"],
  ]) {
    lines.push("## " + heading, "", ...d[k].split("\n").map(esc), "");
  }
  lines.push("## Success metric", "", d.goal + "% · " + esc(d.metric), "");
  const steps = stepsFor(d);
  if (steps.length) lines.push("## User flow", "", ...steps.map((v,i)=>(i+1)+". "+esc(v)), "");
  for (const [k, s] of Object.entries(section)) {
    if (!d[k].length) continue;
    lines.push("## " + s.title, "");
    for (const [name, level, detail] of d[k]) {
      const line = "- **" + esc(name || "Untitled") + "** (" + level + ")";
      if (k === "scope" && level !== "Out of scope") {
        lines.push(line);
        for (const check of detail.split("\n").map(v => v.trim()).filter(Boolean))
          lines.push("  - [ ] " + esc(check));
      } else lines.push(line + (detail ? " — " + esc(detail) : ""));
    }
    lines.push("");
  }
  return lines.join("\n");
}
// Only read this editor's own Markdown dialect. Refuse partial imports.
function readExport(source) {
  const doc = empty();
  const raw = s => s.replace(/\\([\\`*_{}\[\]()#+.!|~=-])/g, "$1")
    .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const lines = source.split("\n");
  let i = 0;
  function take(prefix) {
    const line = lines[i++];
    if (!line?.startsWith(prefix)) throw Error("Missing section");
    return raw(line.slice(prefix.length));
  }
  doc.title = take("# ");
  i++;
  doc.phase = take("**Status**  ");
  i++;
  doc.owner = take("**Owner**  ");
  i++;
  doc.launch = take("**Launch**  ");
  i++;
  for (const k of ["problem", "solution"]) {
    i += 2;
    const start = i;
    while (i < lines.length && !lines[i].startsWith("## ")) i++;
    doc[k] = raw(lines.slice(start, i-1).join("\n"));
  }
  i += 2;
  const score = take("").match(/^(\d+)% · (.*)$/);
  doc.goal = Number(score[1]);
  doc.metric = score[2];
  i++;
  if (lines[i] === "## User flow") {
    i += 2;
    const steps = [];
    while (lines[i]) steps.push(take((steps.length+1) + ". "));
    doc.journey = steps.join("\n");
    i++;
  }
  for (const [k, spec] of Object.entries(section)) {
    if (lines[i] !== "## " + spec.title) continue;
    i += 2;
    while (lines[i]) {
      const [, name, level, detail] = lines[i++].match(/^- \*\*(.*?)\*\* \(([^)]+)\)(?: — (.*))?$/);
      const checks = [];
      while (lines[i]?.startsWith("  - [ ] ")) checks.push(take("  - [ ] "));
      doc[k].push([raw(name), level, checks.length ? checks.join("\n") : raw(detail || "")]);
    }
    i++;
  }
  if (!valid(doc) || markdown(doc) !== source) throw Error("Unsupported Markdown");
  return doc;
}
$("#import-md").onclick = () => $("#read-md").click();
$("#read-md").onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  try {
    if (file.size > 1024 * 1024) throw Error("Too large");
    const doc = readExport((await file.text()).replaceAll("\r\n", "\n"));
    openProject(store.items.push(doc) - 1);
    toast("Opened as a new brief");
  } catch {
    console.error(JSON.stringify({ version:"1.3.0", operation:"import", code:"UNSUPPORTED_FILE" }));
    toast("Choose an unmodified Brief Markdown export up to 1 MB.");
  }
};
function download() {
  const file = new Blob([markdown()], { type: "text/markdown;charset=utf-8" });
  const a = node("a");
  a.href = URL.createObjectURL(file);
  a.download =
    (current()
      .title.trim()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .slice(0, 65) || "Brief") + ".md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$("#save-md").onclick = $("#download").onclick = () => {
  menusOff();
  download();
};
$("#copy").onclick = async () => {
  menusOff();
  try {
    await navigator.clipboard.writeText(markdown());
    toast("Markdown copied");
  } catch {
    download();
    toast("Clipboard unavailable. Markdown downloaded.");
  }
};
$("#print").onclick = () => {
  menusOff();
  preview();
  window.print();
};
let returnToEdit = false;
window.addEventListener("beforeprint", () => {
  if (!presenting) {
    returnToEdit = true;
    preview();
  }
});
window.addEventListener("afterprint", () => {
  if (returnToEdit) {
    returnToEdit = false;
    edit();
  }
  refit();
});
window.addEventListener("resize", refit);
window.addEventListener("storage", (e) => {
  if (e.key === key && e.newValue !== last && !blocked) unsaved("save", "CHANGED_ELSEWHERE");
});
for (let i = 0; i < 100; i++) $(".waffle").append(node("i"));
// Consume the link once so a refresh resumes the document being edited.
function startFromLink() {
  if (location.hash !== "#new") return false;
  history.replaceState(history.state, "", location.href.split("#")[0]);
  const blank = empty();
  const serialized = JSON.stringify(blank);
  const existing = store.items.findIndex((doc) => JSON.stringify(doc) === serialized);
  openProject(existing < 0 ? store.items.push(blank) - 1 : existing);
  return true;
}
load();
if (!startFromLink()) {
  forms();
  save();
}
window.addEventListener("hashchange", startFromLink);
document.fonts.ready.then(refit);
