import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { CommandPalette, FileJumpTarget } from "./components/CommandPalette";
import { MarketingPage } from "./components/MarketingPage";
import { DashboardView } from "./components/DashboardView";
import { WorkspaceView } from "./components/WorkspaceView";
import { ProjectsView } from "./components/ProjectsView";
import { ArchitectureView } from "./components/ArchitectureView";
import { HistoryView } from "./components/HistoryView";
import { ApiPlatformView } from "./components/ApiPlatformView";
import { SettingsView } from "./components/SettingsView";
import { SAMPLE_PROJECTS } from "./data/sampleProjects";
import { Project, AnalysisResult } from "./types";
import { useCollaborators } from "./hooks/useCollaborators";

export default function App() {
  // Navigation View State — starts on the redesigned Front Page
  const [currentView, setCurrentView] = useState<string>("landing");

  // Projects State
  const [projects, setProjects] = useState<Project[]>(SAMPLE_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>("payment-service-demo");

  // Global Search jump target & workspace quick action triggers
  const [editorJumpTarget, setEditorJumpTarget] = useState<
    (FileJumpTarget & { nonce: number }) | null
  >(null);
  const [workspaceAction, setWorkspaceAction] = useState<{
    type: "analyze" | "refactor" | "tests" | "security";
    nonce: number;
  } | null>(null);

  // Command Palette Open State
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Global Keyboard Shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];

  // Real-time WebSocket Collaborators Presence
  const {
    collaborators,
    currentUserId,
    currentUserName,
    connectionState,
    updateDisplayName,
    getProjectCollaborators,
  } = useCollaborators({
    projectId: activeProject?.id || activeProjectId,
    activeFile: activeProject?.activeFile || activeProject?.files[0]?.path || "src/payment.ts",
    currentView,
  });

  // Open Project & Navigate to Workspace
  const handleOpenProject = (projectId: string) => {
    setActiveProjectId(projectId);
    setEditorJumpTarget(null);
    setCurrentView("workspace");
  };

  // Open specific File & optional Line/Column from Global Search or Collaborator Follow
  const handleOpenFile = (target: FileJumpTarget) => {
    setProjects((prevProjects) =>
      prevProjects.map((p) =>
        p.id === target.projectId ? { ...p, activeFile: target.filePath } : p
      )
    );
    setActiveProjectId(target.projectId);
    setEditorJumpTarget({ ...target, nonce: Date.now() });
    setCurrentView("workspace");
  };

  // Sync active file in project state (updates live collaborator presence)
  const handleActiveFileChange = (filePath: string) => {
    setProjects((prevProjects) =>
      prevProjects.map((p) =>
        p.id === activeProjectId ? { ...p, activeFile: filePath } : p
      )
    );
  };

  // Trigger Workspace Action from CommandPalette
  const handleWorkspaceAction = (
    type: "analyze" | "refactor" | "tests" | "security"
  ) => {
    setCurrentView("workspace");
    setWorkspaceAction({ type, nonce: Date.now() });
  };

  // Create Project
  const handleCreateProject = (newProjData: Partial<Project>) => {
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      name: newProjData.name || "Untitled Project",
      description: newProjData.description || "Custom repository",
      language: newProjData.language || "typescript",
      healthScore: newProjData.healthScore || 80,
      securityScore: newProjData.securityScore || 85,
      status: newProjData.status || "unscanned",
      files: newProjData.files || [],
      activeFile: newProjData.activeFile || newProjData.files?.[0]?.path || "src/index.ts",
      history: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProjects([newProj, ...projects]);
    setActiveProjectId(newProj.id);
    setCurrentView("workspace");
  };

  // Delete Project
  const handleDeleteProject = (projectId: string) => {
    setProjects(projects.filter((p) => p.id !== projectId));
    if (activeProjectId === projectId && projects.length > 1) {
      const remaining = projects.filter((p) => p.id !== projectId);
      setActiveProjectId(remaining[0].id);
    }
  };

  // Update Project Code
  const handleUpdateProjectCode = (filePath: string, newCode: string) => {
    setProjects((prevProjects) =>
      prevProjects.map((p) => {
        if (p.id !== activeProjectId) return p;
        const updatedFiles = p.files.map((f) =>
          f.path === filePath ? { ...f, content: newCode } : f
        );
        return {
          ...p,
          files: updatedFiles,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  // Update Project Analysis Results
  const handleUpdateProjectAnalysis = (analysis: AnalysisResult) => {
    setProjects((prevProjects) =>
      prevProjects.map((p) => {
        if (p.id !== activeProjectId) return p;
        const criticals = analysis.findings.filter((f) => f.severity === "Critical").length;
        return {
          ...p,
          healthScore: analysis.healthScore.overallScore,
          securityScore: analysis.healthScore.breakdown.security,
          status: criticals > 0 ? "at_risk" : "revived",
          lastAnalysis: analysis,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] text-[#F3F6F9] flex flex-col font-sans selection:bg-[#10B981]/30 selection:text-[#ECFDF5]">
      {/* Global Navigation Bar */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        activeProjectName={activeProject?.name}
        collaborators={collaborators}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
        connectionState={connectionState}
        projects={projects}
        onUpdateDisplayName={updateDisplayName}
        onFollowCollaborator={(projectId, filePath) =>
          handleOpenFile({ projectId, filePath })
        }
      />

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={handleOpenProject}
        onOpenFile={handleOpenFile}
        onNavigate={(view) => setCurrentView(view)}
        onRunAnalysis={() => handleWorkspaceAction("analyze")}
        onRefactor={() => handleWorkspaceAction("refactor")}
        onGenerateTests={() => handleWorkspaceAction("tests")}
        onOpenSecurity={() => handleWorkspaceAction("security")}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {(currentView === "landing" || currentView === "marketing") && (
          <MarketingPage
            onStartAnalyzing={() => setCurrentView("workspace")}
            onExploreDemo={() => setCurrentView("dashboard")}
            onNavigate={(view) => setCurrentView(view)}
            onOpenSearch={() => setIsCommandPaletteOpen(true)}
          />
        )}

        {currentView === "dashboard" && (
          <DashboardView
            projects={projects}
            onOpenProject={handleOpenProject}
            onNavigate={(view) => setCurrentView(view)}
            onRunScratchpadAnalysis={() => {
              setActiveProjectId("payment-service-demo");
              setCurrentView("workspace");
            }}
          />
        )}

        {currentView === "workspace" && activeProject && (
          <WorkspaceView
            project={activeProject}
            jumpTarget={editorJumpTarget}
            workspaceAction={workspaceAction}
            onUpdateProjectCode={handleUpdateProjectCode}
            onUpdateProjectAnalysis={handleUpdateProjectAnalysis}
            onActiveFileChange={handleActiveFileChange}
            onNavigate={(view) => setCurrentView(view)}
          />
        )}

        {currentView === "projects" && (
          <ProjectsView
            projects={projects}
            collaborators={collaborators}
            currentUserId={currentUserId}
            getProjectCollaborators={getProjectCollaborators}
            onOpenProject={handleOpenProject}
            onFollowCollaborator={(projectId, filePath) =>
              handleOpenFile({ projectId, filePath })
            }
            onCreateProject={handleCreateProject}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {currentView === "architecture" && <ArchitectureView />}

        {currentView === "history" && <HistoryView />}

        {currentView === "api" && <ApiPlatformView />}

        {currentView === "settings" && <SettingsView />}
      </main>
    </div>
  );
}
