import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Workflow,
  LayoutDashboard,
  Bot,
  SquareTerminal,
  ShieldCheck,
  History,
  Menu,
  X,
  ChevronRight,
  FlaskConical,
} from "lucide-react";
const pages = [
  ["/", "Overview", LayoutDashboard],
  ["/agents", "Agents", Bot],
  ["/playground/marketing", "Playground", SquareTerminal],
  ["/approvals", "Approvals", ShieldCheck],
  ["/history", "History", History],
] as const;
export function Modal({
  title,
  close,
  children,
  side = "",
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  side?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = ref.current!;
    const trigger = document.activeElement;
    d.showModal();
    return () => {
      d.close();
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, []);
  return (
    <dialog className={side} aria-label={title} ref={ref} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Shell({
  children,
  footer,
  count = 0,
}: {
  children: ReactNode;
  footer?: ReactNode;
  count?: number;
}) {
  const [open, set] = useState(false);
  const { pathname } = useLocation();
  const current = pages.find(
    ([url]) => url.split("/")[1] === pathname.split("/")[1],
  )?.[1];
  const nav = (
    <>
      <strong className="brand">
        <Workflow /> AgentFlow <small>AI</small>
      </strong>
      <nav>
        {pages.map(([url, title, Icon]) => (
          <NavLink
            key={url}
            to={title === "Playground" && current === title ? pathname : url}
            className={current === title ? "selected" : ""}
            onClick={() => set(false)}
          >
            <Icon />
            {title}
            {title === "Approvals" && count > 0 && <b>{count}</b>}
          </NavLink>
        ))}
      </nav>
      <div className="foot">{footer}</div>
    </>
  );
  return (
    <>
      <aside>{nav}</aside>
      {open && (
        <Modal title="Navigation" side="left" close={() => set(false)}>
          {nav}
        </Modal>
      )}
      <main>
        <header>
          <button
            className="menu"
            aria-label="Open navigation"
            onClick={() => set(true)}
          >
            <Menu />
          </button>
          Workspace <ChevronRight /> <span>{current ?? "Unknown"}</span>
          <small>
            <FlaskConical />
            Demo mode
          </small>
        </header>
        <article>{children}</article>
      </main>
    </>
  );
}
