"use client";

import Link from "next/link";
import { Component as ReactComponent, useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ErrorInfo, type ReactNode } from "react";
import { Maximize2, Minimize2, RotateCcw } from "lucide-react";

import { Accordion } from "@/registry/components/accordion/accordion";
import { Button } from "@/registry/components/button/button";
import { Card } from "@/registry/components/card/card";
import { CodeBlock } from "@/registry/components/code-block/code-block";
import SegmentedControl from "@/registry/components/segmented-control/segmented-control";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/components/tabs/tabs";
import { Tooltip } from "@/registry/components/tooltip/tooltip";
import type { Item, NavEntry, PropDoc } from "../lib/catalog";
import { importLine, registryNamespace } from "../lib/catalog";
import type { Demo } from "../lib/demo";
import { demos } from "../generated/demos";
import { Controls, type ControlValues, parseDefault } from "./controls";
import { CopyCommand } from "./copy-command";
import { OnThisPage, type TocEntry } from "./on-this-page";
import { PageBar } from "./page-bar";

type AnyProps = Record<string, unknown>;
type LoadedDemo = Demo<AnyProps>;

const alwaysHidden = new Set(["className", "style", "id", "name", "ref", "key"]);
const autoVariantNames = ["variant", "tone", "size", "appearance", "layout"];

class Boundary extends ReactComponent<{ children: ReactNode; resetKey: string }, { error: Error | null; key: string }> {
  state = { error: null as Error | null, key: this.props.resetKey };
  static getDerivedStateFromError(error: Error) { return { error }; }
  static getDerivedStateFromProps(props: { resetKey: string }, state: { key: string }) { return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(error, info.componentStack); }
  render() { return this.state.error ? <div className="preview-error"><strong>This preview crashed</strong><code>{this.state.error.message}</code></div> : this.props.children; }
}

/** The item's demo module: null while it loads, "missing" when the item has none. The page is keyed by item, so this runs once per item. */
function useDemo(name: string) {
  const load = demos[name];
  const [demo, setDemo] = useState<LoadedDemo | null | "missing">(load ? null : "missing");
  useEffect(() => {
    if (!load) return;
    let live = true;
    load().then(module => { if (live) setDemo(module.default as LoadedDemo); }, () => { if (live) setDemo("missing"); });
    return () => { live = false; };
  }, [load]);
  return demo;
}

function Render({ demo, props }: { demo: LoadedDemo; props: AnyProps }) {
  if (demo.Preview) { const Preview = demo.Preview; return <Preview props={props} />; }
  if (demo.component) { const Component = demo.component as ComponentType<AnyProps>; return <Component {...props} />; }
  return null;
}

/** Renders an example's `render` as a component of its own, so hooks inside it keep a stable identity. */
function ExampleView({ render }: { render: () => ReactNode }) {
  return <>{render()}</>;
}

function Stage({ children, layout = "center", minHeight, toolbar, frame = "full", fullscreen = false }: { children: ReactNode; layout?: "center" | "fill"; minHeight?: number; toolbar?: ReactNode; frame?: "full" | "mobile"; fullscreen?: boolean }) {
  return <div className="stage" data-layout={layout} data-frame={frame} data-fullscreen={fullscreen || undefined} style={minHeight ? { minHeight } : undefined}>
    {toolbar}
    <div className="stage-canvas"><div className="stage-content">{children}</div></div>
  </div>;
}

/** `variant="secondary"`, `loading`, `max={10}`: one JSX attribute for a value. */
function attribute(name: string, value: unknown) {
  if (value === true) return name;
  if (typeof value === "string") return `${name}=${JSON.stringify(value)}`;
  if (typeof value === "number" || value === false) return `${name}={${String(value)}}`;
  return `${name}={${name}}`;
}

function usageFor(item: Item, demo: LoadedDemo, props: AnyProps, docs: PropDoc[]) {
  const parts = item.parts.map(part => part.name);
  const body = demo.usage ?? (() => {
    const defaults = new Map(docs.map(doc => [doc.name, parseDefault(doc.default)]));
    const attributes = Object.entries(props)
      .filter(([name, value]) => name !== "children" && value !== undefined && typeof value !== "function" && defaults.get(name) !== value)
      .map(([name, value]) => attribute(name, value));
    const children = typeof props.children === "string" ? props.children : null;
    const open = [item.exportName, ...attributes].join(" ");
    const line = children ? `<${open}>${children}</${item.exportName}>` : `<${open} />`;
    return line.length > 80 && attributes.length > 1 ? `<${item.exportName}\n${attributes.map(a => `  ${a}`).join("\n")}\n${children ? `>\n  ${children}\n</${item.exportName}>` : "/>"}` : line;
  })();
  const used = parts.filter(name => name === item.exportName || new RegExp(`<${name}[\\s>/]`).test(body));
  const names = used.length ? used : [item.exportName];
  return `${importLine(item, names)}\n\n${body}`;
}

/** `Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onDrag">` reads as the base type plus what it leaves out. */
function describeExtends(text: string) {
  const omit = text.match(/^Omit<(.+), ((?:"[^"]+"(?: \| )?)+)>$/);
  if (!omit) return <code>{text}</code>;
  return <><code>{omit[1]}</code>, except {omit[2]!.split(" | ").map((name, index) => <span key={name}>{index ? ", " : ""}<code>{name.replace(/"/g, "")}</code></span>)}</>;
}

export function ItemPage({ item, related }: { item: Item; related: NavEntry[] }) {
  const demo = useDemo(item.name);
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [frame, setFrame] = useState<"full" | "mobile">("full");
  const [fullscreen, setFullscreen] = useState(false);
  const [replay, setReplay] = useState(0);
  const [values, setValues] = useState<ControlValues>({});
  const [events, setEvents] = useState<{ id: number; name: string; detail: string }[]>([]);
  const eventId = useRef(0);
  const ready = demo && demo !== "missing" ? demo : null;

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setFullscreen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const baseProps = useMemo(() => (ready?.props ?? {}) as AnyProps, [ready]);

  // Controls: the simple props the source declares, plus any primitive base prop (such as string children) it does not.
  const controls = useMemo(() => {
    if (!ready) return [] as PropDoc[];
    const hidden = new Set([...alwaysHidden, ...(ready.hideControls ?? [])]);
    const declared = item.props.filter(doc => doc.control && doc.control.kind !== "function" && !(ready.hideControls ?? []).includes(doc.name) && (doc.required || !hidden.has(doc.name)));
    const extra: PropDoc[] = Object.entries(baseProps)
      .filter(([name, value]) => !hidden.has(name) && !declared.some(doc => doc.name === name) && ["string", "number", "boolean"].includes(typeof value))
      .map(([name, value]) => ({ name, type: typeof value, required: false, default: null, description: "", control: { kind: typeof value as "string" | "number" | "boolean" } }));
    return [...extra, ...declared];
  }, [ready, item.props, baseProps]);

  const log = useCallback((name: string, args: unknown[]) => {
    const detail = args.map(arg => {
      if (arg && typeof arg === "object" && "nativeEvent" in arg) return `${(arg as { type?: string }).type ?? "event"} event`;
      if (arg instanceof Element) return `<${arg.tagName.toLowerCase()}>`;
      try { const text = JSON.stringify(arg); return text && text.length > 60 ? text.slice(0, 57) + "…" : text ?? String(arg); } catch { return String(arg); }
    }).join(", ");
    setEvents(list => [{ id: ++eventId.current, name, detail }, ...list].slice(0, 6));
  }, []);

  // Callbacks report to the event log, then call the demo's own handler. Without a demo handler only notifications are wrapped:
  // some components change behaviour when a callback is present at all (an onUpload makes a dropzone upload).
  const callbacks = useMemo(() => {
    const wrapped: AnyProps = {};
    for (const doc of item.props) {
      if (doc.control?.kind !== "function" || !/^on[A-Z]/.test(doc.name)) continue;
      const own = baseProps[doc.name];
      if (typeof own !== "function" && !/(Change|Commit|Select|Click|Open|Close|Dismiss|Toggle|Intent|Focus|Blur)$/.test(doc.name)) continue;
      wrapped[doc.name] = (...args: unknown[]) => { log(doc.name, args); return typeof own === "function" ? own(...args) : undefined; };
    }
    return wrapped;
  }, [item.props, baseProps, log]);

  const merged = useMemo(() => {
    const result: AnyProps = { ...baseProps, ...callbacks };
    for (const [name, value] of Object.entries(values)) if (value !== undefined) result[name] = value;
    return result;
  }, [baseProps, callbacks, values]);

  // Props read only on mount (defaultValue, defaultOpen) need a fresh mount to show a change.
  const mountKey = `${item.name}:${replay}:${Object.entries(values).filter(([name]) => /^default[A-Z]/.test(name)).map(([, value]) => String(value)).join(",")}`;

  const variantProps = useMemo(() => {
    if (!ready) return [] as PropDoc[];
    const wanted = ready.variants ?? (item.kind === "block" ? [] : autoVariantNames);
    return controls.filter(doc => doc.control?.kind === "enum" && wanted.includes(doc.name));
  }, [ready, controls, item.kind]);

  const hasExamples = !!ready && (variantProps.length > 0 || (ready.examples?.length ?? 0) > 0);
  const hasApi = item.parts.some(part => part.props.length || part.extends);
  const install = `npx shadcn@latest add ${registryNamespace}/${item.name}`;
  const ownFiles = item.files.filter(file => file.own);
  const sharedFiles = item.files.filter(file => !file.own);
  const [activeFile, setActiveFile] = useState(0);
  const files = [...ownFiles, ...sharedFiles];
  const file = files[activeFile] ?? files[0];

  const usage = ready
    ? usageFor(item, ready, Object.fromEntries(Object.entries(merged).filter(([name]) => name in values || name === "children" || ["string", "number", "boolean"].includes(typeof baseProps[name]))), item.props)
    : importLine(item);

  const toc: TocEntry[] = [
    ...(hasExamples ? [{ id: "examples", title: "Examples" }] : []),
    ...(hasApi ? [{ id: "api", title: "API reference" }] : []),
    { id: "installation", title: "Installation" },
    ...(related.length ? [{ id: "related", title: "Related" }] : []),
  ];

  const layout = ready?.stage?.layout ?? (item.kind === "block" ? "fill" : "center");
  const viewSwitch = <div className="stage-view"><SegmentedControl size="xs" label="View" value={tab} onValueChange={value => setTab(value as "preview" | "code")} options={[{ value: "preview", label: "Preview" }, { value: "code", label: "Code" }]} /></div>;
  const toolbar = <div className="stage-toolbar">
    {viewSwitch}
    <SegmentedControl size="xs" className="stage-width" label="Preview width" value={frame} onValueChange={value => setFrame(value as "full" | "mobile")} options={[{ value: "full", label: "Desktop" }, { value: "mobile", label: "Phone" }]} />
    <Tooltip content="Replay"><Button variant="ghost" size="sm" onClick={() => setReplay(n => n + 1)} aria-label="Replay"><RotateCcw size={14} aria-hidden="true" /></Button></Tooltip>
    <Tooltip content={fullscreen ? "Exit full screen" : "Full screen"}><Button variant="ghost" size="sm" onClick={() => setFullscreen(!fullscreen)} aria-label={fullscreen ? "Exit full screen" : "Full screen"}>{fullscreen ? <Minimize2 size={14} aria-hidden="true" /> : <Maximize2 size={14} aria-hidden="true" />}</Button></Tooltip>
  </div>;

  const manual = <ol className="steps">
    {item.dependencies.length > 0 && <li><p>Install the dependencies.</p><CopyCommand command={`npm install ${item.dependencies.join(" ")}`} block /></li>}
    {item.registryDependencies.length > 0 && <li><p>Add the Silicon UI items it uses: {item.registryDependencies.map((name, index) => <span key={name}>{index ? ", " : ""}<Link href={`/${name}`}>{name}</Link></span>)}.</p></li>}
    <li><p>Copy these files into your project. Shared files are skipped if you already have them.</p>
      <Tabs value={file?.path} onValueChange={path => setActiveFile(Math.max(0, files.findIndex(entry => entry.path === path)))} className="file-tabs">
        <TabsList aria-label="Files">
          {files.map(entry => <TabsTrigger key={entry.path} value={entry.path}>{entry.target.split("/").pop()}</TabsTrigger>)}
        </TabsList>
        {files.map(entry => <TabsContent key={entry.path} value={entry.path}>
          <CodeBlock code={entry.content} filename={entry.target} language={entry.path.split(".").pop() === "css" ? "css" : "tsx"} maxLines={24} />
        </TabsContent>)}
      </Tabs>
    </li>
    <li><p>Install the foundation once per app, for the design and motion tokens.</p><CopyCommand command={`npx shadcn@latest add ${registryNamespace}/silicon-foundation`} block /></li>
  </ol>;

  return <>
    <PageBar title={item.title} heading={false} trail={[item.kind === "block" ? "Blocks" : "Components", item.category, ...(item.group ? [item.group] : [])]} />
    <div className="page">
    <article className="content item">
      <header className="item-intro">
        <h1>{item.title}</h1>
        <p>{item.description}</p>
      </header>

      {/* The preview, with the Preview | Code switch on its top-left and the tools on its top-right; the props under it. */}
      <section id="preview" className="item-preview" aria-label="Preview">
        {tab === "preview"
          ? <Stage layout={layout} minHeight={ready?.stage?.minHeight} toolbar={toolbar} frame={frame} fullscreen={fullscreen}>
              {demo === "missing" ? <p className="muted">There is no demo for {item.title} yet. Add one in <code>site/demos/{item.name}.tsx</code>.</p> : ready ? <Boundary resetKey={mountKey}><Render key={mountKey} demo={ready} props={merged} /></Boundary> : null}
            </Stage>
          : <div className="item-code">{viewSwitch}<CodeBlock code={usage} language="tsx" /></div>}
        {ready && (controls.length > 0 || Object.keys(callbacks).length > 0) && <Controls docs={controls} base={baseProps} values={values} onChange={setValues} events={events} hasCallbacks={Object.keys(callbacks).length > 0} onClearEvents={() => setEvents([])} />}
      </section>

      {hasExamples && ready && <Chapter id="examples" title="Examples">
        {variantProps.map(doc => <Group key={doc.name} title={doc.name}>
          <div className="variant-strip">
            {(doc.control?.kind === "enum" ? doc.control.options : []).map(option => {
              const value = doc.control?.kind === "enum" && doc.control.numeric ? Number(option) : option;
              return <figure key={option} className="variant-cell">
                <div className="variant-render"><Boundary resetKey={`${item.name}:${doc.name}:${option}`}><Render demo={ready} props={{ ...merged, [doc.name]: value }} /></Boundary></div>
                <figcaption><code>{option}</code></figcaption>
              </figure>;
            })}
          </div>
        </Group>)}
        {ready.examples?.map(example => <Group key={example.title} title={example.title} note={example.description}>
          <Stage layout={example.stage?.layout ?? layout} minHeight={example.stage?.minHeight}><Boundary resetKey={`${item.name}:${example.title}`}><ExampleView render={example.render} /></Boundary></Stage>
        </Group>)}
      </Chapter>}

      {hasApi && <Chapter id="api" title="API reference">
        {item.parts.filter(part => part.props.length || part.extends).map(part => <Group key={part.name} title={item.parts.length > 1 ? part.name : "Props"}>
          {part.props.length > 0 && <div className="table-wrap"><table className="api-table">
            <thead><tr><th>Prop</th><th>Type</th><th>Default</th></tr></thead>
            <tbody>{part.props.map(doc => <tr key={doc.name}>
              <td><code className="prop-name">{doc.name}{doc.required && <span className="required" title="Required">*</span>}</code>{doc.description && <p>{doc.description}</p>}</td>
              <td><code className="prop-type">{doc.type}</code>{doc.control?.kind === "enum" && !doc.type.includes("\"") && !doc.type.includes("'") && <p className="enum-values">{doc.control.options.map(option => <code key={option}>{doc.control?.kind === "enum" && doc.control.numeric ? option : `"${option}"`}</code>)}</p>}</td>
              <td>{doc.default ? <code>{doc.default}</code> : <span className="muted">—</span>}</td>
            </tr>)}</tbody>
          </table></div>}
          {part.extends && <p className="muted extends">{part.props.length ? "Also accepts" : "Accepts"} the props of {describeExtends(part.extends)}.</p>}
        </Group>)}
      </Chapter>}

      <Chapter id="installation" title="Installation">
        <Group title="With the shadcn CLI"><CopyCommand command={install} block /></Group>
        <Group title="Manually"><Accordion defaultOpen={-1} items={[{ title: `Copy ${files.length} ${files.length === 1 ? "file" : "files"} by hand`, content: manual }]} /></Group>
      </Chapter>

      {related.length > 0 && <Chapter id="related" title="Related">
        <div className="related-grid">{related.map(entry => <Link key={entry.name} href={`/${entry.name}`} className="related-link"><Card title={entry.title} description={entry.description} /></Link>)}</div>
      </Chapter>}
    </article>
    <OnThisPage entries={toc} />
    </div>
  </>;
}

/** One part of the page: its name, then its groups, as Foundation draws its chapters. */
function Chapter({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="fd-chapter item-chapter" aria-labelledby={`${id}-title`}>
    <header className="fd-chapter-head"><h2 id={`${id}-title`}>{title}</h2></header>
    <div className="fd-groups">{children}</div>
  </section>;
}

/** A group: its label (and a line on it), then what it shows. */
function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return <div className="fd-group">
    <div className="item-group-head"><h3>{title}</h3>{note ? <p>{note}</p> : null}</div>
    <div className="fd-group-body">{children}</div>
  </div>;
}
