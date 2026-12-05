"use client";

import type { ReactNode } from "react";
import { Icon } from "./Icon";

export type ViewKey =
  | "overview"
  | "trust"
  | "controls"
  | "tasks"
  | "requests"
  | "risks"
  | "vendors"
  | "integrations"
  | "activity";

type NavItem = {
  key: ViewKey;
  label: string;
  icon: string;
  badge?: number;
};

const mainItems: NavItem[] = [
  { key: "overview", label: "Overview", icon: "grid" },
  { key: "trust", label: "Trust center", icon: "shield" },
  { key: "controls", label: "Controls", icon: "check" },
  { key: "tasks", label: "Evidence tasks", icon: "clipboard" },
];

const programItems: NavItem[] = [
  { key: "requests", label: "Auditor requests", icon: "file" },
  { key: "risks", label: "Risk register", icon: "activity" },
  { key: "vendors", label: "Vendors", icon: "cube" },
  { key: "integrations", label: "Integrations", icon: "plug" },
];

export function Sidebar({
  active,
  onNavigate,
  companyName,
  workspaceName,
  taskCount,
  requestCount,
  mobileOpen,
  onClose,
}: {
  active: ViewKey;
  onNavigate: (view: ViewKey) => void;
  companyName: string;
  workspaceName: string;
  taskCount: number;
  requestCount: number;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const withCounts = (items: NavItem[]): NavItem[] =>
    items.map((item) =>
      item.key === "tasks"
        ? { ...item, badge: taskCount }
        : item.key === "requests"
          ? { ...item, badge: requestCount }
          : item,
    );

  const renderItems = (items: NavItem[]): ReactNode =>
    withCounts(items).map((item) => (
      <button
        className={`nav-item ${active === item.key ? "active" : ""}`}
        key={item.key}
        type="button"
        onClick={() => {
          onNavigate(item.key);
          onClose();
        }}
      >
        <Icon name={item.icon} size={17} />
        <span>{item.label}</span>
        {item.badge ? <span className="nav-count">{item.badge}</span> : null}
      </button>
    ));

  return (
    <>
      {mobileOpen ? (
        <button
          aria-label="Close navigation"
          className="mobile-scrim"
          onClick={onClose}
          type="button"
        />
      ) : null}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark">v</div>
          <span className="brand-name">vanta<span>reference</span></span>
          <button
            aria-label="Close navigation"
            className="icon-button mobile-close"
            onClick={onClose}
            type="button"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="workspace-switch" aria-label="Current workspace">
          <span className="workspace-avatar">{companyName.slice(0, 1).toUpperCase()}</span>
          <span className="workspace-copy">
            <strong>{companyName}</strong>
            <small>{workspaceName}</small>
          </span>
          <span className="switch-chevron">⌄</span>
        </div>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          <p className="nav-caption">WORKSPACE</p>
          {renderItems(mainItems)}
          <p className="nav-caption nav-caption-spaced">PROGRAM</p>
          {renderItems(programItems)}
          <p className="nav-caption nav-caption-spaced">HISTORY</p>
          <button
            className={`nav-item ${active === "activity" ? "active" : ""}`}
            onClick={() => {
              onNavigate("activity");
              onClose();
            }}
            type="button"
          >
            <Icon name="clock" size={17} />
            <span>Audit timeline</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="demo-pill"><span />Illustrative demo workspace</div>
          <div className="profile-button" aria-label="Signed in as Jordan Ellis">
            <span className="avatar avatar-sage">JE</span>
            <span className="profile-copy">
              <strong>Jordan Ellis</strong>
              <small>Security lead</small>
            </span>
            <Icon name="dots" size={17} />
          </div>
        </div>
      </aside>
    </>
  );
}
