import { useId } from "react";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

// Radix reserves "" for a missing selection. Keep the public query values intact.
const all = "__all__";

export function FilterSelect({ label, value, options, onChange, compact = false }) {
  const id = useId();
  const current = options.find((option) => option.value === value) || options[0];
  return (
    <div className={compact ? "sort-select" : "filter-select"}>
      <span id={id} className={compact ? "sr-only" : "filter-select-label"}>{label}</span>
      <Select.Root value={current.value || all} onValueChange={(next) => onChange(next === all ? "" : next)}>
        <Select.Trigger className={compact ? "sort-button" : "filter-select-trigger"}
          aria-labelledby={`${id} ${id}-value`} title={current.label}>
          <Select.Value id={id + "-value"}>{current.label}</Select.Value>
          <Select.Icon asChild><ChevronDown size={16}/></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content className="filter-select-menu" position="popper" sideOffset={6}
            align={compact ? "end" : "start"} collisionPadding={10} aria-labelledby={id}>
            <Select.Viewport className="filter-select-viewport">
              {options.map((option) => (
                <Select.Item key={option.value} className="filter-select-option" value={option.value || all}>
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator><Check size={16}/></Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
