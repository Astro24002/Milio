import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Command,
  Flame,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from "lucide-react";
import { findModule, modules, type Module, type ModuleId } from "./modules";
import logo from "../assets/milio.svg";
import "./styles.css";

function usePage() {
  const [page, setPage] = useState(() =>
    findModule(window.location.hash.slice(1)),
  );
  useEffect(() => {
    const onHashChange = () =>
      setPage(findModule(window.location.hash.slice(1)));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  useEffect(() => {
    document.title = `${page.name} · 明烛 Milio Workbench`;
  }, [page]);
  return [
    page,
    (id: ModuleId) => {
      window.location.hash = id;
    },
  ] as const;
}

function Sidebar({
  page,
  collapsed,
  navigate,
}: {
  page: Module;
  collapsed: boolean;
  navigate: (id: ModuleId) => void;
}) {
  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <a className="brand" href="#overview" aria-label="明烛 科研工作台首页">
        <img src={logo} alt="" />
        <span>
          <strong>
            明烛<span className="brand-suffix">科研工作台</span>
          </strong>
          <small>Milio Workbench</small>
        </span>
      </a>
      <div className="nav-caption">功能区</div>
      <nav aria-label="功能区">
        {modules.map(({ id, name, icon: Icon }) => (
          <button
            className={`nav-link ${id === page.id ? "active" : ""} ${id === "settings" ? "settings-link" : ""}`}
            key={id}
            onClick={() => navigate(id)}
            aria-label={name}
            aria-current={id === page.id ? "page" : undefined}
            title={collapsed ? name : undefined}
          >
            <Icon size={19} strokeWidth={1.7} />
            <span>{name}</span>
            {id === page.id && <span className="active-dot" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="workspace-avatar">
          <Flame size={20} />
        </div>
        <div>
          <strong>我的科研空间</strong>
          <small>保持好奇，慢慢生长。</small>
        </div>
      </div>
    </aside>
  );
}

function ModuleEntry({
  module,
  navigate,
}: {
  module: Module;
  navigate: (id: ModuleId) => void;
}) {
  const Icon = module.icon;
  return (
    <button className="module-entry" onClick={() => navigate(module.id)}>
      <span className={`module-icon ${module.color}`}>
        <Icon size={24} strokeWidth={1.6} />
      </span>
      <span className="module-label">
        <strong>{module.name}</strong>
        <small>{module.english}</small>
      </span>
      <ArrowRight className="entry-arrow" size={18} strokeWidth={1.6} />
    </button>
  );
}

function Overview({ navigate }: { navigate: (id: ModuleId) => void }) {
  return (
    <>
      <section className="welcome-panel" aria-label="欢迎来到明烛">
        <div>
          <h2>以微光，照见未知。</h2>
          <p>欢迎来到明烛，你的个人科研工作台。</p>
          <div className="welcome-foot">
            <span className="green-dot" />
            从这里，开启新的探索
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="art-flame">
            <Flame size={67} strokeWidth={1.05} />
          </div>
          <span className="orbit-dot" />
          <span className="art-star">✧</span>
        </div>
      </section>
      <section className="modules-section" aria-labelledby="modules-title">
        <div className="section-heading">
          <div>
            <h2 id="modules-title">我的工作空间</h2>
            <p>选择一个功能区，开始你的科研日常。</p>
          </div>
          <span className="section-note">9 个功能入口</span>
        </div>
        <div className="module-grid">
          {modules
            .filter((module) => module.id !== "overview" && module.id !== "settings")
            .map((module) => (
              <ModuleEntry
                key={module.id}
                module={module}
                navigate={navigate}
              />
            ))}
        </div>
      </section>
      <div className="overview-note">
        <span className="note-line" />
        <span>每一份专注，都在让未知更近一点。</span>
        <span className="note-line" />
      </div>
    </>
  );
}

function EmptyModule({
  page,
  navigate,
}: {
  page: Module;
  navigate: (id: ModuleId) => void;
}) {
  const Icon = page.icon;
  return (
    <section className="empty-module" aria-label={`${page.name}内容区`}>
      <div className="empty-topline">
        <span className="green-dot" />
        <span>{page.id === "data" ? "数据看板" : page.name}</span>
        <span className="empty-label">待填充</span>
      </div>
      <div className="empty-body">
        <span className={`empty-icon ${page.color}`}>
          <Icon size={35} strokeWidth={1.25} />
        </span>
        <h2>
          这里，留给你的{page.name === "系统设置" ? "个性化设置" : page.name}。
        </h2>
        <p>页面已就绪，具体内容将在后续逐步完善。</p>
        <button className="back-button" onClick={() => navigate("overview")}>
          <ArrowLeft size={16} />
          返回总览
        </button>
      </div>
      <div className="empty-footer">
        <Flame size={15} strokeWidth={1.5} />
        明烛，陪伴每一次探索。
      </div>
    </section>
  );
}

function QuickNavigation({
  close,
  navigate,
}: {
  close: () => void;
  navigate: (id: ModuleId) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const results = modules.filter((module) =>
    `${module.name} ${module.english} ${module.id === "data" ? "数据看板" : ""}`
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    searchRef.current?.focus();
    return () => previous?.focus();
  }, []);
  function go(id: ModuleId) {
    navigate(id);
    close();
  }
  return (
    <div className="dialog-backdrop" onClick={close}>
      <section
        className="quick-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="navigation-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "Escape") close();
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setSelected((value) => Math.min(value + 1, results.length - 1));
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            setSelected((value) => Math.max(value - 1, 0));
          }
          if (
            event.key === "Enter" &&
            event.target === searchRef.current &&
            results[selected]
          )
            go(results[selected].id);
          if (event.key === "Tab") {
            const items =
              event.currentTarget.querySelectorAll<HTMLElement>(
                "input, button",
              );
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            }
            if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <div className="dialog-search">
          <Search size={20} />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            placeholder="搜索功能区…"
            aria-label="搜索功能区"
          />
          <button
            className="icon-button"
            onClick={close}
            aria-label="关闭快速导航"
          >
            <X size={18} />
          </button>
        </div>
        <h2 id="navigation-title">快速前往</h2>
        <div className="dialog-results">
          {results.length ? (
            results.map((module, index) => (
              <button
                key={module.id}
                className={`dialog-result ${index === selected ? "selected" : ""}`}
                onClick={() => go(module.id)}
                onMouseMove={() => setSelected(index)}
              >
                <module.icon size={18} />
                <span>{module.name}</span>
                <ArrowRight size={15} />
              </button>
            ))
          ) : (
            <p className="no-results">没有找到对应的功能区</p>
          )}
        </div>
        <div className="dialog-footer">
          <span>↑ ↓ 选择</span>
          <span>Enter 前往</span>
          <span>Esc 关闭</span>
        </div>
      </section>
    </div>
  );
}

function App() {
  const [page, navigate] = usePage();
  const [collapsed, setCollapsed] = useState(false);
  const [quickNavigation, setQuickNavigation] = useState(false);
  const contentRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuickNavigation((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  useEffect(() => {
    contentRef.current?.scrollTo(0, 0);
  }, [page.id]);
  const date = new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());
  return (
    <div className="app-shell">
      <Sidebar page={page} collapsed={collapsed} navigate={navigate} />
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button collapse-button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? "展开侧栏" : "收起侧栏"}
            >
              {collapsed ? (
                <PanelLeftOpen size={19} />
              ) : (
                <PanelLeftClose size={19} />
              )}
            </button>
            <span className="breadcrumb-root">工作空间</span>
            <ChevronRight size={14} />
            <strong>{page.name}</strong>
          </div>
          <button
            className="search-button"
            onClick={() => setQuickNavigation(true)}
          >
            <Search size={16} />
            <span>快速导航</span>
            <kbd>Ctrl K</kbd>
          </button>
        </header>
        <main ref={contentRef} className="main-content" id="main-content">
          <div className="content-container">
            <div className="page-heading">
              <div>
                <div className="page-title">
                  <h1>{page.name}</h1>
                  <span className="english-title">{page.english}</span>
                </div>
                <p>
                  {page.id === "overview"
                    ? "有序科研，也认真生活。"
                    : page.id === "data"
                      ? "数据看板"
                      : "你的工作空间，等待新的可能。"}
                </p>
              </div>
              <time className="today">{date}</time>
            </div>
            {page.id === "overview" ? (
              <Overview navigate={navigate} />
            ) : (
              <EmptyModule page={page} navigate={navigate} />
            )}
          </div>
        </main>
        <footer className="statusbar">
          <span>
            <Check size={12} /> 工作空间已就绪
          </span>
          <span>Milio Workbench</span>
          <button onClick={() => setQuickNavigation(true)}>
            <Command size={12} />
            快速导航 <kbd>Ctrl K</kbd>
          </button>
        </footer>
      </div>
      {quickNavigation && (
        <QuickNavigation
          close={() => setQuickNavigation(false)}
          navigate={navigate}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
