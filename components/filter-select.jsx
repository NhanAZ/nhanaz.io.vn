import { useEffect, useId, useRef, useState } from "react";
import { normalizeSearch } from "../lib/taxonomy.js";

export function FilterSelect({ label, value, options, onChange }) {
  const id = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const buffer = useRef({ text: "", time: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [placement, setPlacement] = useState({ above: false, height: 280 });
  const selected = Math.max(0, options.findIndex((option) => option.value === value));
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const menuId = `${id}-menu`;

  function measure() {
    const rect = trigger.current?.getBoundingClientRect();
    if (!rect) return;
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const useAbove = below < Math.min(280, options.length * 40 + 12) && above > below;
    setPlacement({ above: useAbove, height: Math.max(64, Math.min(280, useAbove ? above : below)) });
  }
  function show() {
    measure();
    setActive(selected);
    setOpen(true);
  }
  function choose(index) {
    if (!options[index]) return;
    onChange(options[index].value);
    setOpen(false);
    buffer.current = { text: "", time: 0 };
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    const outside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    const resize = () => setOpen(false);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [open]);
  useEffect(() => {
    const list = menu.current;
    const option = list?.children[active];
    if (!open || !list || !option) return;
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [open, active]);

  function onKeyDown(event) {
    const { key } = event;
    if (key === "Escape" || key === "Tab") {
      if (key === "Escape" && open) event.preventDefault();
      setOpen(false);
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      event.preventDefault();
      if (!open) {
        show();
        if (key === "Home") setActive(0);
        if (key === "End") setActive(options.length - 1);
      } else {
        setActive((index) => key === "Home" ? 0 : key === "End" ? options.length - 1
          : Math.max(0, Math.min(options.length - 1, index + (key === "ArrowDown" ? 1 : -1))));
      }
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (open) choose(active);
      else show();
      return;
    }
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const text = (now - buffer.current.time < 700 ? buffer.current.text : "") + normalizeSearch(key);
      buffer.current = { text, time: now };
      const index = options.findIndex((option) => normalizeSearch(option.label).startsWith(text));
      if (index >= 0) {
        event.preventDefault();
        if (!open) show();
        setActive(index);
      }
    }
  }
  return (
    <div className="filter-select" ref={root}>
      <span className="filter-select-label" id={labelId}>{label}</span>
      <button ref={trigger} type="button" className="filter-select-trigger" role="combobox"
        aria-labelledby={`${labelId} ${valueId}`} aria-expanded={open} aria-haspopup="listbox"
        aria-controls={open ? menuId : undefined}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        onKeyDown={onKeyDown} onBlur={(event) => {
          if (!root.current?.contains(event.relatedTarget)) setOpen(false);
        }} onClick={() => open ? setOpen(false) : show()}>
        <span id={valueId}>{options[selected]?.label}</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16">
          <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      {open && <div ref={menu} id={menuId} role="listbox" aria-labelledby={labelId}
        className={`filter-select-menu${placement.above ? " is-above" : ""}`}
        style={{ maxHeight: placement.height }}>
        {options.map((option, index) => (
          <div key={option.value} id={`${id}-option-${index}`} role="option"
            aria-selected={option.value === value} data-active={index === active || undefined}
            className="filter-select-option" onPointerMove={() => setActive(index)}
            onMouseDown={(event) => event.preventDefault()} onClick={() => choose(index)}>
            <span className="filter-select-option-label">{option.label}</span>
            <span className="filter-select-check" aria-hidden="true">
              {option.value === value && <svg viewBox="0 0 16 16" width="16" height="16">
                <path d="m3 8 3.5 3.5L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="square" strokeLinejoin="miter" />
              </svg>}
            </span>
          </div>
        ))}
      </div>}
    </div>
  );
}
