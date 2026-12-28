import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "./button.jsx";
import { cn } from "../../lib/utils.js";

export const Dialog = DialogPrimitive.Root;
export const DialogTitle = DialogPrimitive.Title;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogDescription = DialogPrimitive.Description;

export function DialogContent({ children, className, closeLabel, ...props }) {
  return <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay data-slot="dialog-overlay" className="dialog-overlay" />
    <DialogPrimitive.Content data-slot="dialog-content" className={cn("dialog-panel", className)} {...props}>
      {children}
      <DialogPrimitive.Close asChild>
        <Button variant="ghost" size="icon" className="dialog-close" aria-label={closeLabel}><X size={19} /></Button>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>;
}
