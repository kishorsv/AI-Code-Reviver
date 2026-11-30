import React, { useState, useRef, useEffect } from "react";
import { Users, Check, Copy, ArrowUpRight, Pencil } from "lucide-react";
import { Collaborator, PresenceConnectionState } from "../hooks/useCollaborators";
import { Project } from "../types";

interface CollaboratorsBadgeProps {
  variant: "navbar" | "project";
  collaborators: Collaborator[];
  currentUserId: string;
  currentUserName?: string;
  connectionState?: PresenceConnectionState;
  projects?: Project[];
  projectName?: string;
  onUpdateDisplayName?: (name: string) => void;
  onFollowCollaborator?: (projectId: string, filePath: string) => void;
}

export const CollaboratorsBadge: React.FC<CollaboratorsBadgeProps> = ({
  variant,
  collaborators,
  currentUserId,
  currentUserName,
  connectionState = "connected",
  projects = [],
  projectName,
  onUpdateDisplayName,
  onFollowCollaborator,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(currentUserName || "");
  const [copiedLink, setCopiedLink] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftName(currentUserName || "");
  }, [currentUserName]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setIsEditingName(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftName.trim() && onUpdateDisplayName) {
      onUpdateDisplayName(draftName.trim());
    }
    setIsEditingName(false);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const resolveProjectName = (pId: string) => {
    const found = projects.find((p) => p.id === pId);
    return found ? found.name : pId;
  };

  const visibleAvatars = collaborators.slice(0, 3);
  const overflowCount = Math.max(0, collaborators.length - 3);
  const count = collaborators.length;

  if (variant === "project") {
    return (
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          }}
          className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#DCE3EE] hover:border-[#93C5FD] text-xs transition-colors cursor-pointer whitespace-nowrap"
          title={
            count > 0
              ? `${count} active ${count === 1 ? "collaborator" : "collaborators"} in ${projectName || "this project"}`
              : "No active collaborators in this project"
          }
        >
          {visibleAvatars.length > 0 ? (
            <div className="flex items-center -space-x-1.5">
              {visibleAvatars.map((user) => (
                <span
                  key={user.id}
                  style={{ backgroundColor: user.color }}
                  className="w-5 h-5 rounded-full text-[9px] font-mono font-bold text-white flex items-center justify-center ring-2 ring-white"
                >
                  {user.initials}
                </span>
              ))}
              {overflowCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#E2E8F0] text-[#334155] text-[9px] font-mono font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                  +{overflowCount}
                </span>
              )}
            </div>
          ) : (
            <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
          )}
          <span className="font-medium text-[#334155] tabular-nums">
            Collaborators · {count}
          </span>
        </button>

        {isOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 mt-2 w-72 bg-white border border-[#DCE3EE] rounded-xl shadow-xl p-3 z-40"
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#EEF2F7]">
              <span className="text-xs font-semibold text-[#0F172A]">
                Active in {projectName || "Project"}
              </span>
              <span className="text-[11px] font-mono text-[#1D4ED8] tabular-nums">
                {count} online
              </span>
            </div>

            {count === 0 ? (
              <p className="text-xs text-[#64748B] py-3 text-center">
                No teammates currently inside this project. Open it to join.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-52 overflow-y-auto">
                {collaborators.map((user) => {
                  const isSelf = user.id === currentUserId;
                  return (
                    <div
                      key={user.id}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#F8FAFC] border border-[#EEF2F7]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          style={{ backgroundColor: user.color }}
                          className="w-6 h-6 rounded-full text-[10px] font-mono font-bold text-white flex items-center justify-center shrink-0"
                        >
                          {user.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0F172A] truncate">
                            {user.name}{" "}
                            {isSelf && (
                              <span className="text-[#64748B] font-normal">(You)</span>
                            )}
                          </div>
                          <div className="text-[10px] font-mono text-[#64748B] truncate">
                            {user.activeFile}
                          </div>
                        </div>
                      </div>
                      {!isSelf && onFollowCollaborator && (
                        <button
                          type="button"
                          onClick={() => {
                            onFollowCollaborator(user.projectId, user.activeFile);
                            setIsOpen(false);
                          }}
                          className="p-1 rounded hover:bg-[#EFF6FF] text-[#1D4ED8] cursor-pointer shrink-0"
                          title={`Jump to ${user.activeFile}`}
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Navbar variant
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#F6F8FB] hover:bg-[#EEF2F7] border border-[#DCE3EE] text-xs font-medium text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        title="Active collaborators in shared workspace"
      >
        <div className="flex items-center -space-x-1.5">
          {visibleAvatars.length > 0 ? (
            visibleAvatars.map((user) => (
              <span
                key={user.id}
                style={{ backgroundColor: user.color }}
                className="w-5 h-5 rounded-full text-[9px] font-mono font-bold text-white flex items-center justify-center ring-2 ring-white"
              >
                {user.initials}
              </span>
            ))
          ) : (
            <Users className="w-3.5 h-3.5 text-[#1D4ED8]" />
          )}
          {overflowCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-[#E2E8F0] text-[#334155] text-[9px] font-mono font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
              +{overflowCount}
            </span>
          )}
        </div>
        <span className="hidden lg:inline text-[#334155]">Collaborators</span>
        <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
          {count}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-[#DCE3EE] rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#0F172A]">
                Shared Workspace Collaborators
              </div>
              <div className="text-[11px] text-[#64748B] flex items-center gap-1.5 mt-0.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    connectionState === "connected"
                      ? "bg-[#16A34A]"
                      : "bg-[#D97706]"
                  }`}
                />
                <span>
                  {connectionState === "connected"
                    ? `${count} active ${count === 1 ? "session" : "sessions"} synced live`
                    : "Reconnecting live presence..."}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
            {collaborators.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#64748B]">
                Connecting to shared session...
              </div>
            ) : (
              collaborators.map((user) => {
                const isSelf = user.id === currentUserId;
                return (
                  <div
                    key={user.id}
                    className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#EEF2F7] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: user.color }}
                        className="w-7 h-7 rounded-full text-[11px] font-mono font-bold text-white flex items-center justify-center shrink-0"
                      >
                        {user.initials}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#0F172A] truncate flex items-center gap-1">
                          <span className="truncate">{user.name}</span>
                          {isSelf && (
                            <span className="text-[11px] font-normal text-[#64748B]">
                              (You)
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-[#64748B] truncate">
                          {resolveProjectName(user.projectId)} · {user.activeFile}
                        </div>
                      </div>
                    </div>

                    {isSelf ? (
                      <button
                        type="button"
                        onClick={() => setIsEditingName((prev) => !prev)}
                        className="p-1.5 rounded-md hover:bg-[#EEF2F7] text-[#64748B] hover:text-[#0F172A] cursor-pointer shrink-0"
                        title="Edit your display name"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      onFollowCollaborator && (
                        <button
                          type="button"
                          onClick={() => {
                            onFollowCollaborator(user.projectId, user.activeFile);
                            setIsOpen(false);
                          }}
                          className="px-2 py-1 rounded-md bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-semibold cursor-pointer shrink-0"
                        >
                          Follow
                        </button>
                      )
                    )}
                  </div>
                );
              })
            )}

            {isEditingName && (
              <form
                onSubmit={handleSaveName}
                className="p-2.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Your display name"
                  className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#DCE3EE] rounded-md text-[#0F172A] outline-none focus:border-[#1D4ED8]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
              </form>
            )}
          </div>

          <div className="px-3 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#64748B]">
              Open another tab to test live sync
            </span>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="px-2.5 py-1 rounded-md bg-white hover:bg-[#EEF2F7] border border-[#DCE3EE] text-[#0F172A] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3 h-3 text-[#15803D]" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-[#1D4ED8]" /> Share Link
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
