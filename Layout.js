
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, History, Search, BarChart3 } from "lucide-react";

const navigationItems = [
  { name: "Log", icon: Home, url: createPageUrl("Home") },
  { name: "Timeline", icon: History, url: createPageUrl("Timeline") },
  { name: "Search", icon: Search, url: createPageUrl("Search") },
  { name: "Stats", icon: BarChart3, url: createPageUrl("Stats") },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-yellow-50">
      {/* Header */}
      <header className="bg-black text-white border-b-4 border-black sticky top-0 z-50">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between max-w-md mx-auto">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-yellow-400 border-2 border-black transform rotate-3"></div>
              <h1 className="font-black text-lg tracking-tight">LIFELOG AI</h1>
            </div>
            <div className="w-6 h-6 bg-red-500 border-2 border-white transform -rotate-12"></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-4 border-black">
        <div className="flex justify-around items-center px-2 py-3 max-w-md mx-auto">
          {navigationItems.map((item) => {
            const isActive = location.pathname === item.url;
            return (
              <Link
                key={item.name}
                to={item.url}
                className={`flex flex-col items-center gap-1 px-3 py-2 transition-all transform hover:scale-105 ${
                  isActive
                    ? "bg-yellow-400 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-1"
                    : "hover:bg-gray-100 border-2 border-transparent"
                }`}
              >
                <item.icon className="w-5 h-5" strokeWidth={3} />
                <span className="text-xs font-black tracking-wide">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
