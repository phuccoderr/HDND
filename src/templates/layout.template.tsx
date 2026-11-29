import { SidebarProvider } from "@/components/animate-ui/components/radix/sidebar";
import { AppSidebar } from "./app-sidebar.template";
import { Outlet } from "react-router-dom";
import Header from "./header.template";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Layout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex h-svh min-w-0 flex-1 flex-col overflow-hidden">
        <Header />
        <ScrollArea className="min-h-0 flex-1 [&_[data-radix-scroll-area-viewport]>div]:!block [&_[data-slot=scroll-area-viewport]>div]:!block">
          <Outlet />
        </ScrollArea>
      </main>
    </SidebarProvider>
  );
}
