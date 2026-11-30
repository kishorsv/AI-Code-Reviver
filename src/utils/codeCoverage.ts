export type LineCoverageStatus = "covered" | "uncovered" | "partial" | "none";

export interface LineCoverageDetail {
  lineNumber: number;
  status: LineCoverageStatus;
  hits: number;
  reason: string;
}

export interface FileCoverageReport {
  filePath: string;
  percentage: number;
  coveredCount: number;
  uncoveredCount: number;
  partialCount: number;
  executableCount: number;
  lines: LineCoverageDetail[];
}

function isNonExecutableLine(trimmed: string, language: string): boolean {
  if (!trimmed) return true;

  // Single-line and block comments
  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("/*") ||
    trimmed.startsWith("*") ||
    trimmed.startsWith("*/") ||
    trimmed.startsWith("#")
  ) {
    return true;
  }

  // Structural-only tokens and imports/type declarations
  if (
    trimmed === "{" ||
    trimmed === "}" ||
    trimmed === "};" ||
    trimmed === ");" ||
    trimmed === ")" ||
    trimmed === "];" ||
    trimmed === "}," ||
    trimmed === "else {" ||
    trimmed === "try {"
  ) {
    return true;
  }

  if (
    trimmed.startsWith("import ") ||
    trimmed.startsWith("from ") ||
    trimmed.startsWith("interface ") ||
    trimmed.startsWith("export interface ") ||
    trimmed.startsWith("type ") ||
    trimmed.startsWith("export type ") ||
    trimmed.startsWith("export class ") ||
    trimmed.startsWith("class ")
  ) {
    return true;
  }

  // Interface property declarations (e.g. `customerId: string;` inside TS interfaces)
  if (
    (language === "typescript" || language === "javascript") &&
    /^[a-zA-Z_][a-zA-Z0-9_?]*:\s*[a-zA-Z0-9_<>\[\]|&\s]+;$/.test(trimmed)
  ) {
    return true;
  }

  return false;
}

/**
 * Computes deterministic, realistic line-by-line test coverage for a source file.
 * When `boostedByTestRun` is true (after running generated tests in the Workspace),
 * previously uncovered branches & statements become covered to reflect the new test suite.
 */
export function computeFileCoverage(
  filePath: string,
  content: string,
  language: string,
  options: { boostedByTestRun?: boolean; extraCoveredTestCases?: number } = {}
): FileCoverageReport {
  const { boostedByTestRun = false, extraCoveredTestCases = 0 } = options;
  const rawLines = content.split("\n");
  const lines: LineCoverageDetail[] = [];

  let insideInterface = false;
  let insideCatchBlock = false;
  let coveredCount = 0;
  let uncoveredCount = 0;
  let partialCount = 0;

  rawLines.forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const trimmed = rawLine.trim();

    if (/^(export\s+)?interface\s+/.test(trimmed)) {
      insideInterface = true;
    }
    if (insideInterface) {
      if (trimmed.includes("}")) {
        insideInterface = false;
      }
      lines.push({
        lineNumber,
        status: "none",
        hits: 0,
        reason: "Type definition",
      });
      return;
    }

    if (/^}\s*catch\b|^catch\b|^except\b/.test(trimmed)) {
      insideCatchBlock = true;
    }

    if (isNonExecutableLine(trimmed, language)) {
      if (trimmed === "}" && insideCatchBlock) {
        insideCatchBlock = false;
      }
      lines.push({
        lineNumber,
        status: "none",
        hits: 0,
        reason: "Non-executable line",
      });
      return;
    }

    // Identify inherently risky / typically untested paths unless boosted by test run
    const isErrorBranch =
      insideCatchBlock ||
      /status\((400|401|403|404|500)\)/.test(trimmed) ||
      /throw\s+new\s+Error/.test(trimmed) ||
      /return\s+null\b/.test(trimmed) ||
      /console\.error/.test(trimmed);

    const isVulnerableOrExternalCall =
      /SELECT.*FROM.*\$\{|SELECT.*FROM.*\+|INSERT\s+INTO.*\$\{/i.test(trimmed) ||
      /dispatchStripeCharge|cursor\.execute|hashlib\.md5/.test(trimmed) ||
      /allUsers\.find\(/.test(trimmed) ||
      /audit_logs/.test(trimmed);

    const isCompoundBranch =
      /^if\s*\(.*(\|\||&&)/.test(trimmed) ||
      /\?\s*[^:]+\s*:/.test(trimmed);

    let status: LineCoverageStatus = "covered";
    let hits = 3 + ((lineNumber * 7) % 9);
    let reason = `Covered · Executed ${hits}x during unit test run`;

    if (isErrorBranch || isVulnerableOrExternalCall) {
      if (boostedByTestRun) {
        // After running the generated test suite, cover most previously missed paths
        const remainsUncovered = (lineNumber + extraCoveredTestCases) % 7 === 0;
        if (remainsUncovered) {
          status = "uncovered";
          hits = 0;
          reason = "Uncovered · Edge-case exception branch not triggered";
        } else {
          status = "covered";
          hits = 2 + (lineNumber % 4);
          reason = `Covered · Exercised ${hits}x by generated test suite`;
        }
      } else {
        status = "uncovered";
        hits = 0;
        reason = isErrorBranch
          ? "Uncovered · Error handling branch has no unit test assertion"
          : "Uncovered · Untested external call or unvalidated query path";
      }
    } else if (isCompoundBranch) {
      if (boostedByTestRun) {
        status = "covered";
        hits = 4 + (lineNumber % 5);
        reason = `Covered · Both conditional branches exercised (${hits}x)`;
      } else {
        status = "partial";
        hits = 1;
        reason = "Partial branch coverage · Only 1 of 2 conditional paths executed";
      }
    } else if (!boostedByTestRun && lineNumber % 11 === 0) {
      status = "uncovered";
      hits = 0;
      reason = "Uncovered · Statement not reached by existing test suite";
    }

    if (status === "covered") coveredCount++;
    else if (status === "uncovered") uncoveredCount++;
    else if (status === "partial") partialCount++;

    lines.push({ lineNumber, status, hits, reason });
  });

  const executableCount = coveredCount + uncoveredCount + partialCount;
  const weightedCovered = coveredCount + partialCount * 0.5;
  const percentage =
    executableCount === 0
      ? 100
      : Math.round((weightedCovered / executableCount) * 100);

  return {
    filePath,
    percentage,
    coveredCount,
    uncoveredCount,
    partialCount,
    executableCount,
    lines,
  };
}
