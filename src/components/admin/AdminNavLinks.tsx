"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Tag,
  FolderTree,
  LayoutTemplate,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Image as ImageIcon,
  Star,
  Video,
  Mail,
  Send,
  Users,
  Settings,
} from "lucide-react";
import { useAdminLanguage } from "./AdminLanguageContext";

interface NavSubItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  hasChildren?: boolean;
  children?: NavSubItem[];
}

interface NavGroup {
  groupKey: string;
  label: string;
  items: NavItem[];
}

interface AdminNavLinksProps {
  onNavigate?: () => void;
}

export default function AdminNavLinks({ onNavigate }: AdminNavLinksProps) {
  const pathname = usePathname();
  const { t, isRtl } = useAdminLanguage();

  // Keep content subnav open if currently on any /admin/content path
  const isContentActive = pathname.startsWith("/admin/content");
  const [contentOpen, setContentOpen] = useState(true);

  const isLinkActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    if (
      href === "/admin/content/hero" &&
      (pathname === "/admin/content/hero" || pathname.startsWith("/admin/content/hero-slides"))
    ) {
      return true;
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  const navGroups: NavGroup[] = [
    {
      groupKey: "overview",
      label: t.navigation.groups.overview,
      items: [
        {
          href: "/admin",
          label: t.navigation.dashboard,
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      groupKey: "commerce",
      label: t.navigation.groups.commerce,
      items: [
        {
          href: "/admin/orders",
          label: t.navigation.orders,
          icon: ShoppingBag,
        },
        {
          href: "/admin/products",
          label: t.navigation.products,
          icon: Tag,
        },
        {
          href: "/admin/categories",
          label: t.navigation.categories,
          icon: FolderTree,
        },
      ],
    },
    {
      groupKey: "marketing",
      label: t.navigation.groups.marketing,
      items: [
        {
          href: "/admin/content",
          label: t.navigation.content,
          icon: LayoutTemplate,
          hasChildren: true,
          children: [
            {
              href: "/admin/content/hero",
              label: t.navigation.heroSlides,
              icon: ImageIcon,
            },
            {
              href: "/admin/content/reviews",
              label: t.navigation.reviews,
              icon: Star,
            },
            {
              href: "/admin/content/reels",
              label: t.navigation.instagramReels,
              icon: Video,
            },
          ],
        },
      ],
    },
    {
      groupKey: "inquiries",
      label: t.navigation.groups.inquiries,
      items: [
        {
          href: "/admin/messages",
          label: t.navigation.messages,
          icon: Mail,
        },
        {
          href: "/admin/subscribers",
          label: t.navigation.newsletter,
          icon: Send,
        },
        {
          href: "/admin/customers",
          label: t.navigation.customers,
          icon: Users,
        },
      ],
    },
    {
      groupKey: "system",
      label: t.navigation.groups.system,
      items: [
        {
          href: "/admin/settings/store",
          label: t.navigation.settings,
          icon: Settings,
        },
      ],
    },
  ];

  const ChevronIcon = isRtl
    ? contentOpen
      ? ChevronDown
      : ChevronLeft
    : contentOpen
    ? ChevronDown
    : ChevronRight;

  return (
    <nav aria-label="Admin Navigation" className="space-y-6">
      {navGroups.map((group) => (
        <div key={group.groupKey} className="space-y-1.5">
          {/* Section header */}
          <div className="px-3 text-[10px] font-semibold tracking-[0.15em] uppercase text-[#351E28]/45">
            {group.label}
          </div>

          {/* Group Items */}
          <div className="space-y-1">
            {group.items.map((item) => {
              const active = isLinkActive(item.href, item.exact);
              const Icon = item.icon;

              if (item.hasChildren && item.children) {
                const groupActive = isContentActive;
                return (
                  <div key={item.href} className="space-y-1">
                    {/* Parent item with toggle */}
                    <div
                      className={`flex items-center justify-between rounded-xl transition-all ${
                        groupActive
                          ? "bg-[#351E28]/5 text-[#351E28] font-medium"
                          : "text-[#351E28]/70 hover:text-[#351E28] hover:bg-[#351E28]/5"
                      }`}
                    >
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        className="flex-1 flex items-center gap-3 px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558] rounded-xl"
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            groupActive ? "text-[#B99558]" : "text-[#351E28]/50"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setContentOpen(!contentOpen);
                        }}
                        className="p-2 text-[#351E28]/40 hover:text-[#351E28] transition-colors focus-visible:outline-none"
                        aria-label="Toggle sub-navigation"
                      >
                        <ChevronIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Children sub-navigation */}
                    {contentOpen && (
                      <div
                        className={`space-y-1 ${
                          isRtl
                            ? "pr-4 mr-2 border-r border-[#351E28]/10"
                            : "pl-4 ml-2 border-l border-[#351E28]/10"
                        }`}
                      >
                        {item.children.map((child) => {
                          const childActive = isLinkActive(child.href, true);
                          const ChildIcon = child.icon;
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={onNavigate}
                              className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558] ${
                                childActive
                                  ? "bg-[#351E28] text-[#FFFFF4] font-medium shadow-xs"
                                  : "text-[#351E28]/65 hover:text-[#351E28] hover:bg-[#351E28]/5"
                              }`}
                            >
                              <ChildIcon
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  childActive
                                    ? "text-[#B99558]"
                                    : "text-[#351E28]/40"
                                }`}
                              />
                              <span className="truncate">{child.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558] ${
                    active
                      ? "bg-[#351E28] text-[#FFFFF4] font-medium shadow-xs"
                      : "text-[#351E28]/70 hover:text-[#351E28] hover:bg-[#351E28]/5"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      active ? "text-[#B99558]" : "text-[#351E28]/50"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
