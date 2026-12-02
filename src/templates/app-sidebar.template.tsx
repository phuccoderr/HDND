import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/animate-ui/components/radix/sidebar";
import bo_cong_an_jpg from "@/assets/bo-cong-an-removebg-preview.png";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlarmClockCheck,
  CalendarSync,
  ChevronRight,
  CirclePlay,
  ClipboardList,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Label } from "@/components/ui/label";

export interface SidebarSubItem {
  title: string;
  url: string;
}

export interface SidebarItem {
  title: string;
  icon?: LucideIcon;
  tooltip?: string;
  url?: string;
  isActive?: boolean;
  items?: SidebarSubItem[];
}

export interface SidebarGroupConfig {
  title: string;
  items: SidebarItem[];
}

// 2. Mảng dữ liệu được gán type
export const sidebarNavItems: SidebarGroupConfig[] = [
  {
    title: "Lịch phân công",
    items: [
      {
        title: "Lịch trực",
        url: "/",
        icon: CalendarSync,
        tooltip: "lịch trực",
        isActive: true,
      },
    ],
  },
  {
    title: "Thành viên",
    items: [
      {
        title: "Thành viên",
        url: "/users",
        icon: User,
        tooltip: "Thành viên",
      },
    ],
  },
  {
    title: "Tệp tin",
    items: [
      {
        title: "Chấm công định lượng",
        url: "/files/timekeeping",
        icon: AlarmClockCheck,
        tooltip: "Chấm công định lượng",
      },
      {
        title: "Kế hoạch tuần tra (KHTTS)",
        url: "/files/khtts",
        icon: ClipboardList,
        tooltip: "Kế hoạch tuần tra kiểm soát bảo vệ mục tiêu",
      },
      {
        title: "Lịch tuần tra (KHTTS)",
        url: "/files/lich-khtts",
        icon: ShieldCheck,
        tooltip: "Lịch tuần tra kiểm soát",
      },
    ],
  },
  {
    title: "Công cụ",
    items: [
      {
        title: "Tải YouTube",
        url: "/tools/youtube",
        icon: CirclePlay,
        tooltip: "Tải nhạc (MP3) hoặc video (MP4) từ YouTube",
      },
    ],
  },
];

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon" className="bg-muted">
      <SidebarHeader className="flex flex-row gap-2 items-center">
        <img
          src={bo_cong_an_jpg}
          alt="Photo"
          className="h-10 w-12  rounded-lg"
        />
        <div className="grid flex-1 text-left leading-tight">
          <Label variant="title" className="font-semibold">
            Hội Đồng Nhân Dân
          </Label>
          <Label>PK02 Mục Tiêu</Label>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {sidebarNavItems.map((group, index) => (
          <SidebarGroup key={index}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item, itemIdx) => {
                const Icon = item.icon;

                // Trường hợp 1: Menu có sub-items (Collapsible)
                if (item.items && item.items.length > 0) {
                  return (
                    <Collapsible
                      key={itemIdx}
                      asChild
                      defaultOpen={item.isActive}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton tooltip={item.tooltip}>
                            {Icon && <Icon />}
                            <Label>{item.title}</Label>
                            <ChevronRight className="ml-auto transition-transform duration-300 group-data-[state=open]/collapsible:rotate-90" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                          <SidebarMenuSub>
                            {item.items.map((subItem, subIdx) => (
                              <SidebarMenuSubItem key={subIdx}>
                                <SidebarMenuSubButton asChild>
                                  <Link to={subItem.url}>
                                    <Label>{subItem.title}</Label>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                // Trường hợp 2: Menu đơn lẻ
                return (
                  <SidebarMenuItem key={itemIdx}>
                    <SidebarMenuButton asChild tooltip={item.tooltip}>
                      <Link to={item.url || "#"}>
                        {Icon && <Icon />}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  );
}
