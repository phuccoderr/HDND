import { createContext, use, type ReactNode } from "react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useScreenSplit } from "@/hooks/use-screen-split";
import { cn } from "@/lib/utils";

type WorkspaceLayoutMode = "split" | "stack";

const WorkspaceLayoutContext = createContext<WorkspaceLayoutMode>("stack");

export function JsonFormatterFrame({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 sm:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function JsonFormatterWorkspace({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const { isDesktop } = useScreenSplit();

  if (!isDesktop) {
    return (
      <WorkspaceLayoutContext value="stack">
        <div className={cn("flex flex-col gap-4", className)}>{children}</div>
      </WorkspaceLayoutContext>
    );
  }

  return (
    <WorkspaceLayoutContext value="split">
      <ResizablePanelGroup
        orientation="horizontal"
        className={cn("min-h-144 w-full items-stretch", className)}
      >
        {children}
      </ResizablePanelGroup>
    </WorkspaceLayoutContext>
  );
}

export function JsonFormatterPane({
  id,
  defaultSize = "50%",
  minSize = "28%",
  className,
  children,
}: {
  id: string;
  defaultSize?: string;
  minSize?: string;
  className?: string;
  children: ReactNode;
}) {
  const mode = use(WorkspaceLayoutContext);

  if (mode === "stack") {
    return <div className={cn("min-w-0", className)}>{children}</div>;
  }

  return (
    <ResizablePanel
      id={id}
      defaultSize={defaultSize}
      minSize={minSize}
      className={cn("min-w-0", className)}
    >
      {children}
    </ResizablePanel>
  );
}

export function JsonFormatterResizeHandle({
  className,
}: {
  className?: string;
}) {
  const mode = use(WorkspaceLayoutContext);

  if (mode === "stack") {
    return null;
  }

  return (
    <ResizableHandle
      withHandle
      className={cn("mx-2 w-1.5 rounded-full bg-transparent hover:bg-border/60", className)}
    />
  );
}
