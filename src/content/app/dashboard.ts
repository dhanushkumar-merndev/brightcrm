import { BarChart3, CreditCard, FileClock, FileSpreadsheet, LayoutDashboard, LayoutTemplate, Settings, Users } from "lucide-react";
export const dashboardNavigation = [
  ["Overview", "/dashboard", LayoutDashboard], ["Process File", "/dashboard/process", FileSpreadsheet], ["Templates", "/dashboard/templates", LayoutTemplate], ["History", "/dashboard/history", FileClock], ["Analytics", "/dashboard/analytics", BarChart3], ["Billing", "/dashboard/billing", CreditCard], ["Community", "/dashboard/community", Users], ["Settings", "/dashboard/settings", Settings],
] as const;
