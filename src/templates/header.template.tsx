import { Fragment, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { CalendarClock, Menu, Moon, Search, Sun } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "./theme-provider.template";
import { useSidebar } from "@/components/animate-ui/components/radix/sidebar";
import { sidebarNavItems } from "./app-sidebar.template";
import { useStoreButtonHeader } from "@/stores/work-space.store";
import { useCurrentCommandQuery } from "@/apis/commands.api";
import { useCurrentDutyQuery } from "@/apis/duties.api";
import { Label } from "@/components/ui/label";

const DISCHARGE_DATE_UTC = Date.UTC(2028, 2, 5); // 05/03/2028
const MS_PER_DAY = 86_400_000;

function getRemainingDischargeDays(now: Date): number {
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((DISCHARGE_DATE_UTC - todayUtc) / MS_PER_DAY));
}

const DischargeCountdown = () => {
  const [remainingDays, setRemainingDays] = useState(() =>
    getRemainingDischargeDays(new Date()),
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingDays(getRemainingDischargeDays(new Date()));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Badge
      variant="secondary"
      className="shrink-0 whitespace-nowrap tabular-nums"
      title="Đếm ngược đến ngày ra quân 05/03/2028"
    >
      <CalendarClock data-icon="inline-start" />
      {remainingDays > 0
        ? `Còn ${remainingDays} ngày ra quân`
        : "Đã đến ngày ra quân"}
    </Badge>
  );
};

const SidebarSearchCommand = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelect = (url: string) => {
    setOpen(false);
    navigate(url);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="text-muted-foreground gap-2"
        aria-label="Tìm kiếm menu"
      >
        <Search data-icon="inline-start" />
        <Label className="hidden sm:inline">Tìm kiếm...</Label>
        <kbd className="pointer-events-none hidden h-5 items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground select-none sm:inline-flex">
          Ctrl K
        </kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Tìm kiếm điều hướng"
        description="Tìm kiếm và chuyển nhanh đến các mục trong thanh bên"
      >
        <Command>
          <CommandInput placeholder="Tìm trang trong thanh bên..." />
          <CommandList>
            <CommandEmpty>Không tìm thấy mục phù hợp.</CommandEmpty>
            {sidebarNavItems.map((group, groupIdx) => (
              <Fragment key={group.title}>
                {groupIdx > 0 && <CommandSeparator />}
                <CommandGroup heading={group.title}>
                  {group.items.map((item) => {
                    const Icon = item.icon;

                    if (item.items && item.items.length > 0) {
                      return item.items.map((subItem) => (
                        <CommandItem
                          key={subItem.url}
                          value={`${group.title} ${item.title} ${subItem.title}`}
                          onSelect={() => handleSelect(subItem.url)}
                        >
                          {Icon && <Icon />}
                          <span>
                            {item.title} — {subItem.title}
                          </span>
                        </CommandItem>
                      ));
                    }

                    if (!item.url) return null;

                    return (
                      <CommandItem
                        key={item.url}
                        value={`${group.title} ${item.title}`}
                        onSelect={() => handleSelect(item.url!)}
                      >
                        {Icon && <Icon />}
                        <span>{item.title}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </Fragment>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
};

const Header = () => {
  const { toggleSidebar } = useSidebar();
  const { theme, setTheme } = useTheme();
  const { open, handleClick } = useStoreButtonHeader();
  const { data: command } = useCurrentCommandQuery();
  const { data: duty } = useCurrentDutyQuery();

  const toggleTheme = () => {
    // Nếu đang là dark thì đổi thành light, và ngược lại
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="sticky top-0 z-20 border-b  bg-background/70 backdrop-blur-md ">
      <div className="flex justify-between p-2 items-center">
        <div className="flex gap-2">
          <Button onClick={toggleSidebar} variant="outline" size="icon-sm">
            <Menu />
          </Button>
          <div className="flex flex-col text-xs gap-1">
            <Label>Chỉ huy: {command?.employee?.full_name}</Label>
            <Label>Trực ban: {duty?.employee?.full_name}</Label>
          </div>
        </div>
        {/* Countdown, Search & Theme */}
        <div className="flex items-center gap-2">
          <DischargeCountdown />
          <SidebarSearchCommand />
          {open && <Button onClick={() => handleClick()}>Lưu</Button>}
          <Button onClick={toggleTheme} variant="outline" size="icon-sm">
            <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Header;
