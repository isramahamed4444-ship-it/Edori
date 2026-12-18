import {
  Banknote,
  FolderOpen,
  Gauge,
  LayoutDashboard,
  type LucideIcon,
  MessageSquare,
  ReceiptText,
  Server,
  TrendingUp,
  Users,
} from "lucide-react";

export type NavBadge = "new" | "updated" | "soon";

export interface NavSubItem {
  id: string;
  title: string;
  url: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

interface NavItemBase {
  id: string;
  title: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

export interface NavMainLinkItem extends NavItemBase {
  url: string;
  subItems?: never;
}

export interface NavMainParentItem extends NavItemBase {
  subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "EDORI Operations",
    items: [
      {
        id: "overview",
        title: "Command Center",
        url: "/dashboard/default",
        icon: LayoutDashboard,
      },
      {
        id: "transactions",
        title: "Transactions Ledger",
        url: "/dashboard/transactions",
        icon: ReceiptText,
      },
      {
        id: "rates",
        title: "Corridor Rates (Zaad ↔ eDahab)",
        url: "/dashboard/rates",
        icon: Banknote,
      },
      {
        id: "users",
        title: "Customers & Accounts",
        url: "/dashboard/users",
        icon: Users,
      },
      {
        id: "support",
        title: "Support Desk & Disputes",
        url: "/dashboard/support",
        icon: MessageSquare,
      },
    ],
  },
  {
    id: 2,
    label: "Settlement & Monitoring",
    items: [
      {
        id: "finance",
        title: "Liquidity & Float Pools",
        url: "/dashboard/finance",
        icon: TrendingUp,
      },
      {
        id: "infrastructure",
        title: "Gateways & Connectivity",
        url: "/dashboard/infrastructure",
        icon: Server,
      },
      {
        id: "audit",
        title: "Audit Trails",
        url: "/dashboard/audit",
        icon: FolderOpen,
      },
      {
        id: "settings",
        title: "Circuit Breakers & Parameters",
        url: "/dashboard/settings",
        icon: Gauge,
      },
    ],
  },
];
