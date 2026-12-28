// Adapted from Animate UI's Radix tabs and shared highlight for a static panel.
// https://animate-ui.com/r/primitives-radix-tabs.json
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { useId } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;

export function TabsList(props) {
  const id = useId();
  return <LayoutGroup id={id}><TabsPrimitive.List data-slot="tabs-list" {...props} /></LayoutGroup>;
}

export function TabsTrigger({ active, children, ...props }) {
  const reduced = useReducedMotion();
  return <TabsPrimitive.Trigger data-slot="tabs-trigger" {...props}>
    {active && <motion.span data-slot="tabs-highlight" layoutId={reduced ? undefined : "tab"}
      transition={{ type: "spring", stiffness: 430, damping: 36 }} />}
    {children}
  </TabsPrimitive.Trigger>;
}
