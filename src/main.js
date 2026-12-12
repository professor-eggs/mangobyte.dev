import { Html, BrowserHost } from "@effect/ui/html";
import { UiSchema } from "@effect/ui";
import { Effect, Layer, Schema } from "effect";
import { entries, renderNode } from "./content.js";
import "./style.css";

const iconNames = {
  home: "home",
  projects: "projects",
  network: "network",
  tabletop: "board",
  bookshelf: "reading",
  vault: "vault",
};
const label = (id) =>
  ({ home: "Home", projects: "Projects", vault: "Locked folder" })[id] ||
  entries.get(id)?.title;
const icon = (h, id) =>
  h.img.attrs({
    src:
      "/assets/" +
      (iconNames[id] || (entries.get(id)?.children ? "projects" : "file")) +
      ".png",
    alt: "",
  });
const M = UiSchema.TaggedEnum({
  Open: { id: Schema.String },
  Close: { id: Schema.String },
  Minimise: { id: Schema.String },
  Promote: { id: Schema.String },
  Maximise: { id: Schema.String },
  Menu: {},
  Guess: { word: Schema.String },
});
const model = Schema.Struct({
  windows: Schema.Array(Schema.String),
  hidden: Schema.Array(Schema.String),
  active: Schema.String,
  zoom: Schema.Boolean,
  menu: Schema.Boolean,
  unlocked: Schema.Boolean,
  feedback: Schema.String,
});
function away(state, id, close) {
  const windows = state.windows.filter((key) => !close || key !== id);
  const hidden = state.hidden.filter((key) => key !== id);
  if (!close) hidden.push(id);
  const active =
    state.active === id
      ? windows.find((key) => !hidden.includes(key)) || ""
      : state.active;
  return { ...state, windows, hidden, active, zoom: false };
}
function open(state, id) {
  if (!entries.has(id) && id !== "vault") return state;
  return {
    ...state,
    windows: [...new Set([...state.windows, id])],
    hidden: state.hidden.filter((k) => k !== id),
    active: id,
    menu: false,
  };
}
function tileContent(h, id, state) {
  const entry = entries.get(id);
  if (id === "vault")
    return h.article
      .class("article")
      .children(
        h.h2.children(state.unlocked ? "The jam files" : "Locked folder"),
        ...(state.unlocked
          ? [
              h.p.children("Why do mangoes make terrible passwords?"),
              h.details.children(
                h.summary.children("Read the punchline"),
                h.p.children("They end up in a jam."),
              ),
            ]
          : [
              h.p.children(
                "Three little words you say to a locked door. All lowercase. No spaces.",
              ),
              h.input.attrs({
                id: "passphrase",
                type: "password",
                placeholder: "Passphrase",
                "aria-label": "Passphrase",
                autocomplete: "off",
              }),
              h.button
                .on("click", () =>
                  M.Guess({
                    word:
                      document.querySelector("#passphrase").value === "letmein"
                        ? "correct"
                        : "",
                  }),
                )
                .children("Unlock folder"),
              h.p.attr("role", "status").children(state.feedback),
            ]),
      );
  if (id === "home")
    return h.section.class("welcome").children(
      h.div
        .class("picture")
        .children(
          h.div
            .class("monitor")
            .children(
              renderNode(h, entry.doc.querySelector("img")),
              h.div
                .class("screen")
                .attr("aria-hidden", "true")
                .children(
                  h.div
                    .class("mango-spin")
                    .children(
                      ...[0, 1, 2, 3, 4].map((depth) =>
                        h.img
                          .class(depth % 4 ? "layer" : "layer face")
                          .attrs({
                            src: "/assets/mango-sunset.svg",
                            alt: "",
                            style: "--depth:" + depth,
                          }),
                      ),
                    ),
                ),
            ),
        ),
      h.div.class("intro").children(
        h.p.class("kicker").children(entry.summary),
        h.h1.children(entry.title),
        ...Array.from(entry.doc.children)
          .filter((el) => !el.querySelector("img"))
          .map((el) => renderNode(h, el)),
        h.button
          .class("raised")
          .on("click", M.Open({ id: "projects" }))
          .children("Open Projects"),
      ),
    );
  if (entry.children)
    return h.section.class("directory").children(
      h.p.class("path").children("~/" + id),
      h.h2.children(entry.title),
      h.div.class("filelist").children(
        ...entry.children.map((key) =>
          h.button
            .class("file-row")
            .on("click", M.Open({ id: key }))
            .children(
              icon(h, key),
              h.span.children(
                h.b.children(entries.get(key).title),
                h.small.children(entries.get(key).summary || "Folder"),
              ),
            ),
        ),
      ),
    );
  return h.article
    .class("article")
    .children(
      h.p.class("path").children("~/" + entry.parent),
      h.h2.children(entry.title),
      h.p.class("meta").children(entry.summary),
      ...Array.from(entry.doc.children, (el) => renderNode(h, el)),
    );
}
function windowView(h, state, id, index, count) {
  const action = (name, glyph, message) =>
    h.button
      .class("tb-btn")
      .attrs({ title: name, "aria-label": name + " " + label(id) })
      .on("click", message({ id }))
      .children(glyph);
  return h.section
    .key(id)
    .class("window" + (state.active === id ? " active" : ""))
    .attrs({
      "aria-label": label(id),
      style:
        "grid-column:" +
        (index ? 3 : 1) +
        ";grid-row:" +
        (index || "1 / span " + Math.max(count - 1, 1)),
    })
    .children(
      h.div
        .class("titlebar")
        .children(
          h.button
            .class("win-title")
            .on("click", M.Open({ id }))
            .children(icon(h, id), label(id)),
          ...(index ? [action("Make main tile", "⇤", M.Promote)] : []),
          action("Minimise", "−", M.Minimise),
          action("Maximise", "□", M.Maximise),
          action("Close", "×", M.Close),
        ),
      h.div.class("content").children(tileContent(h, id, state)),
      h.div
        .class("statusline")
        .children(
          h.span.children(
            entries.get(id)?.children
              ? entries.get(id).children.length + " items"
              : id === "home"
                ? "Home disk"
                : id === "vault"
                  ? "Secret disk"
                  : "Markdown",
          ),
          h.span.children("mangobyte.dev"),
        ),
    );
}
const Desktop = Html.component({ name: "MangoByte", model, message: M }).make({
  init: () => ({
    windows: ["home", "projects"],
    active: "home",
    hidden: [],
    zoom: false,
    menu: false,
    unlocked: false,
    feedback: "",
  }),
  update: {
    Open: ($, { id }) => open($.model, id),
    Close: ($, { id }) => away($.model, id, true),
    Minimise: ($, { id }) => away($.model, id, false),
    Promote: ($, { id }) => ({
      ...$.model,
      active: id,
      windows: [id, ...$.model.windows.filter((k) => k !== id)],
    }),
    Maximise: ($, { id }) => ({ ...$.model, active: id, zoom: !$.model.zoom }),
    Menu: ($) => ({ ...$.model, menu: !$.model.menu }),
    Guess: ($, { word }) => ({
      ...$.model,
      unlocked: word === "correct",
      feedback: "Still locked. Try “let me in” as one word.",
    }),
  },
  view: (h, state) => {
    const visible = state.windows.filter((id) => !state.hidden.includes(id));
    const tab = (id, cls) =>
      h.button
        .key(id)
        .class(cls)
        .attrs({
          "aria-pressed": String(state.active === id),
          title: label(id),
        })
        .on("click", M.Open({ id }))
        .children(icon(h, id), h.span.children(label(id)));
    const folders = entries.get("").children.filter((id) => id !== "home");
    return h.div.attr("id", "device").children(
      h.header
        .class("controls")
        .children(
          h.div.class("brand").children(icon(h, "home"), "MangoByte"),
          h.span.class("path").children("~/workstation"),
        ),
      h.nav.class("folder-nav").attr("aria-label", "Browse folders").children(
        ...["home", ...folders].map((id) => tab(id, "folder-link")),
      ),
      h.div.attr("id", "desktop").children(
        h.nav
          .class("switcher")
          .attr("aria-label", "Window tabs")
          .children(...visible.map((id) => tab(id, "tab"))),
        h.div
          .attr("id", "windows")
          .class(
            (visible.length > 1 ? "multi" : "solo") +
              (state.zoom ? " zoomed" : ""),
          )
          .children(
            h.input.attrs({
              id: "divider",
              type: "range",
              min: "35",
              max: "65",
              "aria-label": "Main tile width",
              style: "grid-row:1 / span " + Math.max(1, visible.length - 1),
            }),
            ...visible.map((id, i) =>
              windowView(h, state, id, i, visible.length),
            ),
            ...(!visible.length
              ? [
                  h.button
                    .class("raised")
                    .on("click", M.Open({ id: "home" }))
                    .children("Open Home"),
                ]
              : []),
          ),
      ),
      ...(state.menu
        ? [
            h.nav
              .attrs({ id: "launcher", "aria-label": "Start menu" })
              .children(
                h.strong.children("MangoByte"),
                h.div
                  .class("places")
                  .children(
                    ...[
                      "home",
                      ...folders,
                      "vault",
                    ].map((id) => tab(id, "place")),
                  ),
              ),
          ]
        : []),
      h.footer.children(
        h.button
          .attrs({ id: "start", "aria-expanded": String(state.menu) })
          .on("click", M.Menu())
          .children(icon(h, "home"), "Browse folders"),
        h.div
          .attr("id", "tasks")
          .children(
            ...state.windows.map((id) =>
              tab(id, "task" + (state.hidden.includes(id) ? " asleep" : "")),
            ),
          ),
      ),
    );
  },
});
function resize() {
  const small = matchMedia("(max-width:710px)").matches;
  document.body.classList.toggle("compact", small);
}
resize();
matchMedia("(max-width:710px)").addEventListener("change", resize);
function split(value) {
  const ratio = Math.max(35, Math.min(65, value));
  document.body.style.setProperty("--ratio", ratio + "fr");
  document.body.style.setProperty("--other", 100 - ratio + "fr");
  document.querySelector("#divider").value = ratio;
}
document.addEventListener("input", (e) => {
  if (e.target.id === "divider") split(Number(e.target.value));
});
document.addEventListener("pointerdown", (e) => {
  if (e.target.id !== "divider") return;
  e.preventDefault();
  const divider = e.target,
    rect = divider.parentElement.getBoundingClientRect();
  divider.setPointerCapture(e.pointerId);
  divider.onpointermove = (event) =>
    split(((event.clientX - rect.left) * 100) / rect.width);
  divider.onlostpointercapture = () => {
    divider.onpointermove = null;
  };
});
Layer.launch(
  BrowserHost.mount(Desktop, {}, document.querySelector("#root")),
).pipe(Effect.runFork);
