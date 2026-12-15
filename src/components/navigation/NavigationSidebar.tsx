import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { NavLink, useNavigate } from "react-router";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Command,
  LogOut,
  Search,
  X,
} from "lucide-react";
import {
  isNavigationPathActive,
  searchNavigationItems,
  type NavigationGroup,
  type NavigationItem,
  type NavigationLink,
  type NavigationSearchResult,
} from "./navigationModel";

interface NavigationSidebarProps {
  items: readonly NavigationItem[];
  pathname: string;
  collapsed: boolean;
  mobileOpen: boolean;
  isMobile: boolean;
  searchRef: RefObject<HTMLInputElement | null>;
  sidebarRef: RefObject<HTMLElement | null>;
  displayName: string;
  onToggleCollapsed: () => void;
  onExpand: () => void;
  onCloseMobile: () => void;
  onNavigate: () => void;
  onLogout: () => void;
}

function getGroupForPath(
  items: readonly NavigationItem[],
  pathname: string,
): NavigationGroup | undefined {
  return items.find(
    (item): item is NavigationGroup =>
      item.kind === "group" &&
      item.children.some((child) =>
        isNavigationPathActive(pathname, child.to),
      ),
  );
}

function NavigationLinkItem({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavigationLink;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  return (
    <NavLink
      className={({ isActive }) =>
        `nav-link${isActive ? " active" : ""}`
      }
      to={item.to}
      end={item.to === "/"}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
    >
      <Icon aria-hidden="true" size={18} />
      <span className="nav-link-label">{item.label}</span>
    </NavLink>
  );
}

function SearchResults({
  results,
  activeIndex,
  onNavigate,
  onActiveIndexChange,
}: {
  results: NavigationSearchResult[];
  activeIndex: number;
  onNavigate: (to: string) => void;
  onActiveIndexChange: (index: number) => void;
}) {
  if (!results.length) {
    return (
      <p className="navigation-search-empty" role="status">
        No authorized modules match your search.
      </p>
    );
  }

  return (
    <ul className="navigation-search-results" aria-label="Navigation results">
      {results.map((result, index) => {
        const Icon = result.icon;
        return (
          <li key={result.id}>
            <button
              className={`navigation-search-result${activeIndex === index ? " is-highlighted" : ""}`}
              type="button"
              onMouseEnter={() => onActiveIndexChange(index)}
              onClick={() => onNavigate(result.to)}
            >
              <Icon aria-hidden="true" size={17} />
              <span>
                <b>{result.label}</b>
                {result.parentLabel && <small>{result.parentLabel}</small>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function NavigationSidebar({
  items,
  pathname,
  collapsed,
  mobileOpen,
  isMobile,
  searchRef,
  sidebarRef,
  displayName,
  onToggleCollapsed,
  onExpand,
  onCloseMobile,
  onNavigate,
  onLogout,
}: NavigationSidebarProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set(),
  );
  const [openFlyout, setOpenFlyout] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [activeResultIndex, setActiveResultIndex] = useState(0);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const flyoutTriggerRef = useRef<HTMLButtonElement>(null);
  const brandId = useId();
  const navigate = useNavigate();
  const isCollapsed = collapsed && !isMobile;
  const hasQuery = Boolean(query.trim());
  const activeGroup = getGroupForPath(items, pathname);
  const results = useMemo(
    () => searchNavigationItems(items, query),
    [items, query],
  );

  useEffect(() => {
    if (activeGroup) {
      setExpandedGroups((current) => new Set(current).add(activeGroup.id));
    }
  }, [activeGroup?.id]);

  useEffect(() => {
    if (isCollapsed) {
      setQuery("");
      setOpenFlyout(null);
    }
  }, [isCollapsed]);

  useEffect(() => {
    if (!openFlyout) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !flyoutRef.current?.contains(event.target)
      ) {
        setOpenFlyout(null);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenFlyout(null);
        flyoutTriggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openFlyout]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((current) => {
      const next = new Set(current);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  const navigateTo = (to: string) => {
    navigate(to);
    onNavigate();
    setOpenFlyout(null);
    setQuery("");
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActiveResultIndex((current) => (current + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActiveResultIndex(
        (current) => (current - 1 + results.length) % results.length,
      );
    } else if (
      event.key === "Enter" &&
      results[activeResultIndex] &&
      query.trim()
    ) {
      event.preventDefault();
      navigateTo(results[activeResultIndex].to);
    } else if (event.key === "Escape" && query) {
      event.preventDefault();
      setQuery("");
    }
  };

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const renderGroup = (group: NavigationGroup) => {
    const Icon = group.icon;
    const isOpen = expandedGroups.has(group.id);
    const hasActiveChild = group.children.some((child) =>
      isNavigationPathActive(pathname, child.to),
    );
    const flyoutIsOpen = openFlyout === group.id;

    return (
      <div
        className={`nav-group${flyoutIsOpen ? " flyout-open" : ""}`}
        key={group.id}
        ref={flyoutIsOpen ? flyoutRef : undefined}
        onMouseEnter={() => {
          if (isCollapsed) setOpenFlyout(group.id);
        }}
        onMouseLeave={() => {
          if (isCollapsed) setOpenFlyout(null);
        }}
      >
        <button
          aria-controls={
            isCollapsed
              ? `navigation-flyout-${group.id}`
              : `navigation-group-${group.id}`
          }
          aria-expanded={isCollapsed ? flyoutIsOpen : isOpen}
          aria-haspopup={isCollapsed ? "true" : undefined}
          aria-label={isCollapsed ? group.label : undefined}
          className={`nav-parent${hasActiveChild ? " has-active-child" : ""}${flyoutIsOpen ? " flyout-open" : ""}`}
          ref={isCollapsed && flyoutIsOpen ? flyoutTriggerRef : undefined}
          onClick={() => {
            if (isCollapsed) {
              setOpenFlyout(group.id);
            } else {
              toggleGroup(group.id);
            }
          }}
          title={isCollapsed ? group.label : undefined}
          type="button"
        >
          <Icon aria-hidden="true" size={18} />
          <span className="nav-parent-label">{group.label}</span>
          <ChevronDown
            aria-hidden="true"
            className="nav-chevron"
            size={16}
          />
        </button>
        {isCollapsed ? (
          flyoutIsOpen && (
            <div
              className="navigation-flyout"
              id={`navigation-flyout-${group.id}`}
              role="group"
              aria-label={group.label}
            >
              <h2>{group.label}</h2>
              {group.children.map((child) => (
                <NavigationLinkItem
                  item={child}
                  key={child.id}
                  collapsed={false}
                  onNavigate={() => {
                    onNavigate();
                    setOpenFlyout(null);
                  }}
                />
              ))}
            </div>
          )
        ) : (
          <div
            aria-hidden={!isOpen}
            className={`nav-children-region${isOpen ? " is-open" : ""}`}
            id={`navigation-group-${group.id}`}
            inert={!isOpen}
          >
            <div className="nav-children">
              {group.children.map((child) => (
                <NavigationLinkItem
                  item={child}
                  key={child.id}
                  collapsed={false}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {isMobile && mobileOpen && (
        <button
          aria-label="Close navigation"
          aria-hidden="true"
          className="sidebar-scrim"
          onClick={onCloseMobile}
          tabIndex={-1}
          type="button"
        />
      )}
      <aside
        aria-hidden={isMobile && !mobileOpen ? true : undefined}
        aria-label={isMobile && mobileOpen ? undefined : "Primary navigation"}
        aria-labelledby={isMobile && mobileOpen ? brandId : undefined}
        aria-modal={isMobile && mobileOpen ? true : undefined}
        className={`sidebar${isCollapsed ? " sidebar-collapsed" : ""}${mobileOpen ? " sidebar-open" : ""}`}
        ref={sidebarRef}
        role={isMobile && mobileOpen ? "dialog" : "complementary"}
      >
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Command size={19} />
          </div>
          <div className="brand-copy">
            <strong id={brandId}>Northstar</strong>
            <span>School operations</span>
          </div>
          {isMobile ? (
            <button
              aria-label="Close navigation"
              className="icon-button drawer-close"
              onClick={onCloseMobile}
              type="button"
            >
              <X size={18} />
            </button>
          ) : (
            <button
              aria-label={
                isCollapsed ? "Expand navigation" : "Collapse navigation"
              }
              aria-keyshortcuts="Control+B Meta+B"
              className="icon-button sidebar-collapse-button"
              onClick={onToggleCollapsed}
              title="Toggle sidebar (Ctrl/⌘+B)"
              type="button"
            >
              {isCollapsed ? (
                <ChevronRight size={18} />
              ) : (
                <ChevronLeft size={18} />
              )}
            </button>
          )}
        </div>

        <div className="school-switcher" title="Northstar Academy">
          <span className="school-avatar" aria-hidden="true">
            NS
          </span>
          <span className="school-switcher-copy">
            <b>Northstar Academy</b>
            <small>Academic year 2025-26</small>
          </span>
          <ChevronDown aria-hidden="true" size={15} />
        </div>

        <div className="sidebar-navigation">
          <div className="nav-search-area">
            {isCollapsed ? (
              <button
                aria-keyshortcuts="Control+K Meta+K"
                aria-label="Quick Jump (Ctrl/⌘+K)"
                className="nav-search-collapsed"
                onClick={() => {
                  onExpand();
                  requestAnimationFrame(() => searchRef.current?.focus());
                }}
                title="Quick Jump (Ctrl/⌘+K)"
                type="button"
              >
                <Search aria-hidden="true" size={18} />
              </button>
            ) : (
              <label className="nav-search">
                <Search aria-hidden="true" size={17} />
                <input
                  aria-controls={hasQuery ? "navigation-search-results" : undefined}
                  aria-expanded={hasQuery}
                  aria-label="Search authorized modules"
                  aria-keyshortcuts="Control+K Meta+K"
                  autoComplete="off"
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveResultIndex(0);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Quick Jump"
                  ref={searchRef}
                  type="search"
                  value={query}
                />
                {query ? (
                  <button
                    aria-label="Clear navigation search"
                    className="nav-search-clear"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                    type="button"
                  >
                    <X aria-hidden="true" size={15} />
                  </button>
                ) : (
                  <kbd>Ctrl/⌘ K</kbd>
                )}
              </label>
            )}
          </div>

          <div className="sidebar-nav-scroll">
            {hasQuery ? (
              <div id="navigation-search-results">
                <SearchResults
                  activeIndex={activeResultIndex}
                  onActiveIndexChange={setActiveResultIndex}
                  onNavigate={navigateTo}
                  results={results}
                />
              </div>
            ) : (
              <>
                <p className="nav-label">Workspace</p>
                <nav aria-label="Workspace" className="primary-nav">
                  {items.map((item) =>
                    item.kind === "link" ? (
                      <NavigationLinkItem
                        collapsed={isCollapsed}
                        item={item}
                        key={item.id}
                        onNavigate={onNavigate}
                      />
                    ) : (
                      renderGroup(item)
                    ),
                  )}
                </nav>
              </>
            )}
          </div>
        </div>

        <div className="sidebar-bottom">
          <div
            className="help-note"
            title="System status: all services operational"
          >
            <span className="help-dot" aria-hidden="true" />
            <span className="help-copy">
              System status<strong>All services operational</strong>
            </span>
          </div>
          <button
            aria-label={isCollapsed ? `Sign out as ${displayName}` : undefined}
            className="profile-row"
            onClick={onLogout}
            title={isCollapsed ? `Sign out as ${displayName}` : undefined}
            type="button"
          >
            <span className="profile-avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="profile-copy">
              <b>{displayName}</b>
              <small>Sign out</small>
            </span>
            <LogOut aria-hidden="true" size={16} />
          </button>
        </div>
      </aside>
    </>
  );
}
