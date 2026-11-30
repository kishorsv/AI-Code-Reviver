import React, { useState } from "react";
import {
  FolderGit2,
  Plus,
  Search,
  Trash2,
  Play,
  Upload,
} from "lucide-react";
import { Project } from "../types";
import { Collaborator } from "../hooks/useCollaborators";
import { CollaboratorsBadge } from "./CollaboratorsBadge";

interface ProjectsViewProps {
  projects: Project[];
  collaborators: Collaborator[];
  currentUserId: string;
  getProjectCollaborators: (projectId: string) => Collaborator[];
  onOpenProject: (projectId: string) => void;
  onFollowCollaborator: (projectId: string, filePath: string) => void;
  onCreateProject: (project: Partial<Project>) => void;
  onDeleteProject: (projectId: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  collaborators,
  currentUserId,
  getProjectCollaborators,
  onOpenProject,
  onFollowCollaborator,
  onCreateProject,
  onDeleteProject,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);

  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [newProjectLang, setNewProjectLang] = useState("typescript");
  const [newProjectCode, setNewProjectCode] = useState(
    `export function calculateRisk(amount: number, user: any) {\n  if (amount == null) return 0;\n  return amount * 1.15;\n}`
  );

  const filteredProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.language.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    onCreateProject({
      name: newProjectName.trim(),
      description: newProjectDesc.trim() || "Custom code repository",
      language: newProjectLang,
      healthScore: 78,
      securityScore: 80,
      status: "unscanned",
      files: [
        {
          name: newProjectLang === "python" ? "main.py" : "index.ts",
          path: newProjectLang === "python" ? "src/main.py" : "src/index.ts",
          language: newProjectLang,
          content: newProjectCode,
        },
      ],
      activeFile: newProjectLang === "python" ? "src/main.py" : "src/index.ts",
    });

    setIsNewProjectModalOpen(false);
    setNewProjectName("");
    setNewProjectDesc("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setNewProjectCode(content);
      if (!newProjectName) {
        setNewProjectName(file.name.replace(/\.[^/.]+$/, ""));
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#242C35]">
        <div>
          <p className="text-xs font-medium text-[#34D399] mb-1 tabular-nums">
            Repositories · {projects.length} total · {collaborators.length} active{" "}
            {collaborators.length === 1 ? "collaborator" : "collaborators"}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F6F9] tracking-tight">
            Projects & Codebases
          </h1>
          <p className="text-sm text-[#B4C0CC] mt-1">
            Manage source repositories, inspect live team presence, or import local code files.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewProjectModalOpen(true)}
          className="px-4 py-2.5 rounded-lg font-semibold text-xs bg-[#10B981] hover:bg-[#34D399] text-[#04150E] transition-colors inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#13171C] px-3.5 py-2.5 rounded-xl border border-[#242C35] focus-within:border-[#10B981] transition-colors">
        <Search className="w-4 h-4 text-[#7D8B99] shrink-0" />
        <input
          type="text"
          placeholder="Filter projects by name, language, or keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-transparent border-none outline-none text-sm text-[#F3F6F9] placeholder-[#7D8B99]"
        />
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="p-12 text-center bg-[#13171C] rounded-2xl border border-[#242C35]">
          <p className="text-sm font-semibold text-[#F3F6F9]">
            No projects match "{searchQuery}"
          </p>
          <p className="text-xs text-[#7D8B99] mt-1">
            Clear your search filter or create a new project repository.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="p-6 rounded-2xl bg-[#13171C] border border-[#242C35] hover:border-[#10B981]/50 transition-colors flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#10B981]/12 border border-[#10B981]/25 flex items-center justify-center text-[#34D399] shrink-0">
                      <FolderGit2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-base text-[#F3F6F9] group-hover:text-[#34D399] transition-colors truncate">
                        {project.name}
                      </h2>
                      <div className="flex items-center gap-1.5 text-xs text-[#7D8B99]">
                        <span className="capitalize">{project.language}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {project.files.length}{" "}
                          {project.files.length === 1 ? "file" : "files"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-medium capitalize shrink-0 ${
                      project.status === "revived"
                        ? "text-[#4ADE80]"
                        : project.status === "at_risk"
                        ? "text-[#F87171]"
                        : "text-[#7D8B99]"
                    }`}
                  >
                    {project.status.replace("_", " ")}
                  </span>
                </div>

                <p className="text-sm text-[#B4C0CC] leading-relaxed mb-6 line-clamp-2">
                  {project.description}
                </p>

                {/* Metrics row without nested card clutter */}
                <div className="grid grid-cols-2 gap-4 py-3.5 border-y border-[#1E252D] mb-5 font-mono tabular-nums">
                  <div>
                    <div className="text-[11px] font-sans text-[#7D8B99]">
                      Health Score
                    </div>
                    <div className="text-lg font-bold text-[#F3F6F9] mt-0.5">
                      {project.healthScore} / 100
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-sans text-[#7D8B99]">
                      Security Posture
                    </div>
                    <div
                      className={`text-lg font-bold mt-0.5 ${
                        project.securityScore >= 85
                          ? "text-[#4ADE80]"
                          : "text-[#F87171]"
                      }`}
                    >
                      {project.securityScore}%
                    </div>
                  </div>
                </div>

                {/* Collaborators Presence Row */}
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="text-xs text-[#7D8B99]">Shared Session</span>
                  <CollaboratorsBadge
                    variant="project"
                    collaborators={getProjectCollaborators(project.id)}
                    currentUserId={currentUserId}
                    projectName={project.name}
                    onFollowCollaborator={onFollowCollaborator}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="px-4 py-2 rounded-lg bg-[#10B981]/12 hover:bg-[#10B981]/22 text-[#34D399] border border-[#10B981]/25 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Open Workspace
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteProject(project.id)}
                  className="p-2 rounded-lg text-[#7D8B99] hover:text-[#F87171] hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
                  title="Delete Project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Project Modal */}
      {isNewProjectModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          onClick={() => setIsNewProjectModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#13171C] border border-[#313B47] rounded-2xl shadow-2xl overflow-hidden text-[#F3F6F9]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#242C35] flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F3F6F9]">
                  Create New Code Project
                </h3>
                <p className="text-xs text-[#7D8B99] mt-0.5">
                  Paste source code, upload a local file, or start a fresh module.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewProjectModalOpen(false)}
                className="text-[#7D8B99] hover:text-[#F3F6F9] text-sm cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[#B4C0CC] font-semibold mb-1.5">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. order-service-v2"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#242C35] text-[#F3F6F9] placeholder-[#64748B] focus:border-[#10B981] outline-none text-xs"
                />
              </div>

              <div>
                <label className="block text-[#B4C0CC] font-semibold mb-1.5">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Core microservice for order processing"
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#242C35] text-[#F3F6F9] placeholder-[#64748B] focus:border-[#10B981] outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#B4C0CC] font-semibold mb-1.5">
                    Language
                  </label>
                  <select
                    value={newProjectLang}
                    onChange={(e) => setNewProjectLang(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#242C35] text-[#F3F6F9] focus:border-[#10B981] outline-none text-xs"
                  >
                    <option value="typescript">TypeScript</option>
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="go">Go</option>
                    <option value="rust">Rust</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#B4C0CC] font-semibold mb-1.5">
                    Upload Existing File
                  </label>
                  <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#10B981]/12 border border-[#10B981]/30 hover:bg-[#10B981]/20 text-[#34D399] cursor-pointer font-semibold">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose File</span>
                    <input type="file" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[#B4C0CC] font-semibold mb-1.5">
                  Initial Source Code
                </label>
                <textarea
                  rows={6}
                  value={newProjectCode}
                  onChange={(e) => setNewProjectCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#242C35] text-[#F3F6F9] font-mono text-xs focus:border-[#10B981] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#242C35]">
                <button
                  type="button"
                  onClick={() => setIsNewProjectModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#1A2026] text-[#B4C0CC] text-xs font-semibold hover:bg-[#242C35] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#10B981] hover:bg-[#34D399] text-[#04150E] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Create & Open Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
