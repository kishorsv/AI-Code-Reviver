import React from "react";
import { Search } from "lucide-react";
import { CollaboratorsBadge } from "./CollaboratorsBadge";
import { Collaborator, PresenceConnectionState } from "../hooks/useCollaborators";
import { Project } from "../types";

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenCommandPalette: () => void;
  activeProjectName?: string;
  collaborators: Collaborator[];
  currentUserId: string;
  currentUserName: string;
  connectionState: PresenceConnectionState;
  projects: Project[];
  onUpdateDisplayName: (name: string) => void;
  onFollowCollaborator: (projectId: string, filePath: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenCommandPalette,
  collaborators,
  currentUserId,
  currentUserName,
  connectionState,
  projects,
  onUpdateDisplayName,
  onFollowCollaborator,
}) => {
  const navLinks = [
    { id: "landing", label: "Home" },
    { id: "dashboard", label: "Dashboard" },
    { id: "projects", label: "Projects" },
    { id: "workspace", label: "Workspace" },
    { id: "architecture", label: "Architecture" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0E11]/92 backdrop-blur-md border-b border-[#242C35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("landing")}
          className="font-display text-lg font-bold tracking-tight text-[#F3F6F9] hover:text-[#34D399] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#10B981] rounded"
        >
          AI Code Reviver
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {navLinks.map((link) => {
            const isActive = currentView === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`relative py-2 text-sm font-medium tracking-[0.01em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#10B981] rounded ${
                  isActive
                    ? "text-[#34D399] font-semibold"
                    : "text-[#B4C0CC] hover:text-[#F3F6F9]"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#10B981]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Collaborators Badge & Primary Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <CollaboratorsBadge
            variant="navbar"
            collaborators={collaborators}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            connectionState={connectionState}
            projects={projects}
            onUpdateDisplayName={onUpdateDisplayName}
            onFollowCollaborator={onFollowCollaborator}
          />

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2 px-3 py-2 bg-[#13171C] hover:bg-[#1A2026] border border-[#242C35] rounded-lg text-[#B4C0CC] hover:text-[#F3F6F9] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
            title="Global Search & Command Palette (Ctrl/Cmd + K)"
          >
            <Search className="w-3.5 h-3.5 text-[#34D399]" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-mono bg-[#0B0E11] text-[#7D8B99] border border-[#242C35] rounded">
              ⌘K
            </kbd>
          </button>

          {currentView === "landing" && (
            <button
              type="button"
              onClick={() => onNavigate("workspace")}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#10B981] hover:bg-[#34D399] text-[#04150E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
            >
              Open Workspace
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-4 overflow-x-auto px-4 py-2 border-t border-[#1E252D] bg-[#0B0E11]"
      >
        {navLinks.map((link) => {
          const isActive = currentView === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`text-xs font-medium whitespace-nowrap shrink-0 py-1 cursor-pointer ${
                isActive
                  ? "text-[#34D399] font-semibold"
                  : "text-[#B4C0CC]"
              }`}
            >
              {link.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
