import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FilterSelect } from "./filter-select.jsx";

// Keep the source selects as the single input to the static page's record filter.
export function AchievementFilters() {
  const [container, setContainer] = useState(null);
  const [filters, setFilters] = useState([]);

  useEffect(() => {
    const root = document.querySelector(".records-filters");
    if (!root) return;
    const fields = [...root.querySelectorAll("label > select")];
    const tools = root.closest(".records-tools");
    const sync = () => setFilters(fields.map((field) => ({
      field,
      label: field.labels[0].querySelector("span").textContent,
      options: [...field.options].map(({ value, label }) => ({ value, label })),
      value: field.value,
    })));
    // Read the values after site.js has handled the reset on the button.
    const afterReset = (event) => {
      if (event.target.closest("[data-achievement-reset]")) sync();
    };
    sync();
    setContainer(root);
    tools?.addEventListener("click", afterReset);
    return () => tools?.removeEventListener("click", afterReset);
  }, []);

  return container && createPortal(filters.map(({ field, label, options, value }) =>
    <FilterSelect key={label} label={label} options={options} value={value}
      onChange={(next) => {
        field.value = next;
        field.dispatchEvent(new Event("change", { bubbles: true }));
        setFilters((items) => items.map((item) => item.field === field ? { ...item, value: next } : item));
      }} />
  ), container);
}
