import { Project, ProjectFile } from "../types";

export interface FileJumpTarget {
  projectId: string;
  filePath: string;
  lineNumber?: number;
  column?: number;
  matchLength?: number;
  query?: string;
}

export interface FileSearchMatch {
  type: "file";
  id: string;
  projectId: string;
  projectName: string;
  file: ProjectFile;
  lineCount: number;
  score: number;
}

export interface CodeContextLine {
  lineNumber: number;
  text: string;
}

export interface CodeSearchMatch {
  type: "code";
  id: string;
  projectId: string;
  projectName: string;
  file: ProjectFile;
  lineNumber: number;
  column: number;
  matchLength: number;
  lineText: string;
  matchText: string;
  contextBefore: CodeContextLine[];
  contextAfter: CodeContextLine[];
  totalMatchesInFile: number;
}

export interface GlobalSearchOptions {
  caseSensitive?: boolean;
  useRegex?: boolean;
  projectFilterId?: string;
  maxCodeMatchesPerFile?: number;
  maxTotalCodeMatches?: number;
  contextLines?: number;
}

export interface GlobalSearchResults {
  files: FileSearchMatch[];
  codeMatches: CodeSearchMatch[];
  totalFilesScanned: number;
  totalCodeMatchesFound: number;
  regexError: string | null;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildSearchRegex(
  query: string,
  caseSensitive: boolean,
  useRegex: boolean
): { regex: RegExp | null; error: string | null } {
  const trimmed = query.trim();
  if (!trimmed) {
    return { regex: null, error: null };
  }

  const flags = caseSensitive ? "g" : "gi";
  try {
    const pattern = useRegex ? trimmed : escapeRegExp(trimmed);
    const regex = new RegExp(pattern, flags);
    return { regex, error: null };
  } catch (err) {
    return {
      regex: null,
      error: err instanceof Error ? err.message : "Invalid regular expression",
    };
  }
}

export function searchProjectsAndCode(
  projects: Project[],
  query: string,
  options: GlobalSearchOptions = {}
): GlobalSearchResults {
  const {
    caseSensitive = false,
    useRegex = false,
    projectFilterId = "ALL",
    maxCodeMatchesPerFile = 6,
    maxTotalCodeMatches = 60,
    contextLines = 4,
  } = options;

  const targetProjects =
    projectFilterId === "ALL"
      ? projects
      : projects.filter((p) => p.id === projectFilterId);

  const totalFilesScanned = targetProjects.reduce(
    (sum, p) => sum + p.files.length,
    0
  );

  const trimmed = query.trim();
  const { regex, error } = buildSearchRegex(trimmed, caseSensitive, useRegex);

  if (error) {
    return {
      files: [],
      codeMatches: [],
      totalFilesScanned,
      totalCodeMatchesFound: 0,
      regexError: error,
    };
  }

  const fileMatches: FileSearchMatch[] = [];
  const codeMatches: CodeSearchMatch[] = [];
  let totalCodeMatchesFound = 0;

  const normalizedQuery = caseSensitive ? trimmed : trimmed.toLowerCase();

  for (const project of targetProjects) {
    for (const file of project.files) {
      const lines = file.content.split("\n");

      // 1. File Matching (when query is empty, list all files for quick browsing)
      if (!trimmed) {
        fileMatches.push({
          type: "file",
          id: `file:${project.id}:${file.path}`,
          projectId: project.id,
          projectName: project.name,
          file,
          lineCount: lines.length,
          score: 1,
        });
      } else {
        const hayName = caseSensitive ? file.name : file.name.toLowerCase();
        const hayPath = caseSensitive ? file.path : file.path.toLowerCase();
        const hayLang = caseSensitive ? file.language : file.language.toLowerCase();
        const hayProj = caseSensitive ? project.name : project.name.toLowerCase();
        const combined = `${hayProj}/${hayPath}`;

        let score = 0;
        if (useRegex && regex) {
          regex.lastIndex = 0;
          if (regex.test(file.name)) score = 100;
          else {
            regex.lastIndex = 0;
            if (regex.test(file.path) || regex.test(combined)) score = 70;
            else {
              regex.lastIndex = 0;
              if (regex.test(file.language)) score = 40;
            }
          }
        } else {
          if (hayName === normalizedQuery) score = 120;
          else if (hayName.startsWith(normalizedQuery)) score = 100;
          else if (hayName.includes(normalizedQuery)) score = 85;
          else if (hayPath.includes(normalizedQuery)) score = 65;
          else if (combined.includes(normalizedQuery)) score = 50;
          else if (hayLang.includes(normalizedQuery)) score = 35;
        }

        if (score > 0) {
          fileMatches.push({
            type: "file",
            id: `file:${project.id}:${file.path}`,
            projectId: project.id,
            projectName: project.name,
            file,
            lineCount: lines.length,
            score,
          });
        }
      }

      // 2. Code Snippet Matching (line-by-line)
      if (trimmed && regex) {
        const fileLineMatches: {
          lineIdx: number;
          column: number;
          matchLength: number;
          matchText: string;
        }[] = [];

        for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
          const lineText = lines[lineIdx];
          regex.lastIndex = 0;
          const match = regex.exec(lineText);
          if (match && match[0].length > 0) {
            fileLineMatches.push({
              lineIdx,
              column: match.index + 1,
              matchLength: match[0].length,
              matchText: match[0],
            });
          }
        }

        totalCodeMatchesFound += fileLineMatches.length;

        const limitedForFile = fileLineMatches.slice(0, maxCodeMatchesPerFile);
        for (const m of limitedForFile) {
          if (codeMatches.length >= maxTotalCodeMatches) break;

          const startCtx = Math.max(0, m.lineIdx - contextLines);
          const endCtx = Math.min(lines.length - 1, m.lineIdx + contextLines);

          const contextBefore: CodeContextLine[] = [];
          for (let i = startCtx; i < m.lineIdx; i++) {
            contextBefore.push({ lineNumber: i + 1, text: lines[i] });
          }

          const contextAfter: CodeContextLine[] = [];
          for (let i = m.lineIdx + 1; i <= endCtx; i++) {
            contextAfter.push({ lineNumber: i + 1, text: lines[i] });
          }

          codeMatches.push({
            type: "code",
            id: `code:${project.id}:${file.path}:${m.lineIdx + 1}:${m.column}`,
            projectId: project.id,
            projectName: project.name,
            file,
            lineNumber: m.lineIdx + 1,
            column: m.column,
            matchLength: m.matchLength,
            lineText: lines[m.lineIdx],
            matchText: m.matchText,
            contextBefore,
            contextAfter,
            totalMatchesInFile: fileLineMatches.length,
          });
        }
      }
    }
  }

  fileMatches.sort((a, b) => b.score - a.score || a.file.name.localeCompare(b.file.name));

  return {
    files: fileMatches,
    codeMatches,
    totalFilesScanned,
    totalCodeMatchesFound,
    regexError: null,
  };
}
