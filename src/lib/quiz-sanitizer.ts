export interface QuizSecurityReport {
  sanitized: boolean;
  blockedPatterns: string[];
  sandboxMode: "csp-locked-iframe";
}

const MAX_QUIZ_HTML_BYTES = 512 * 1024; // 512 KB max

const BLOCKED_EXFIL_PATTERNS: { name: string; regex: RegExp; replacement: string }[] = [
  {
    name: "External script src",
    regex: /<script\b[^>]*\bsrc\s*=\s*["'][^"']*["'][^>]*>[\s\S]*?<\/script>/gi,
    replacement: "<!-- blocked external script -->",
  },
  {
    name: "Nested iframe/object/embed/applet",
    regex: /<(iframe|object|embed|applet|frame|frameset)\b[\s\S]*?<\/\1>|<(iframe|object|embed|applet|frame|frameset)\b[^>]*\/?>/gi,
    replacement: "<!-- blocked embedded frame -->",
  },
  {
    name: "Base tag hijacking",
    regex: /<base\b[^>]*\/?>/gi,
    replacement: "",
  },
  {
    name: "Meta refresh redirect",
    regex: /<meta\b[^>]*http-equiv\s*=\s*["']?\s*refresh\b[^>]*>/gi,
    replacement: "",
  },
  {
    name: "External form action",
    regex: /(<form\b[^>]*)\baction\s*=\s*["']\s*(?:https?:)?\/\/[^"']*["']/gi,
    replacement: '$1action="#"',
  },
  {
    name: "Cookie access (document.cookie)",
    regex: /document\s*\.\s*cookie/gi,
    replacement: "''/*blocked_cookie_access*/",
  },
  {
    name: "Parent/top window traversal",
    regex: /(?:window|self|globalThis)\s*\.\s*(?:parent|top|opener)\b|\bparent\s*\.\s*document\b|\btop\s*\.\s*document\b/gi,
    replacement: "null/*blocked_parent_access*/",
  },
  {
    name: "Browser storage access",
    regex: /\b(?:localStorage|sessionStorage|indexedDB)\b/gi,
    replacement: "undefined/*blocked_storage*/",
  },
  {
    name: "Network exfiltration (fetch/XHR/beacon/WebSocket)",
    regex: /\b(?:navigator\s*\.\s*sendBeacon|new\s+WebSocket|new\s+EventSource|new\s+XMLHttpRequest)\b|\bfetch\s*\(/gi,
    replacement: "void(/*blocked_network*/0)(",
  },
  {
    name: "Dynamic code execution (eval/Function)",
    regex: /\beval\s*\(|new\s+Function\s*\(/gi,
    replacement: "void(/*blocked_eval*/0)(",
  },
  {
    name: "External stylesheet/import link",
    regex: /<link\b[^>]*href\s*=\s*["']\s*(?:https?:)?\/\/[^"']*["'][^>]*>/gi,
    replacement: "<!-- blocked external link -->",
  },
];

export function sanitizeTextField(input: unknown, maxLen = 120): string {
  return String(input ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function sanitizeQuizHtml(rawHtml: string): {
  html: string;
  report: QuizSecurityReport;
} {
  if (typeof rawHtml !== "string" || !rawHtml.trim()) {
    throw new Error("Quiz HTML content cannot be empty.");
  }
  const byteSize = Buffer.byteLength(rawHtml, "utf8");
  if (byteSize > MAX_QUIZ_HTML_BYTES) {
    throw new Error("Quiz HTML file exceeds the 512 KB maximum size limit.");
  }

  let cleaned = rawHtml.replace(/\u0000/g, "");
  const blockedPatterns: string[] = [];

  for (const rule of BLOCKED_EXFIL_PATTERNS) {
    if (rule.regex.test(cleaned)) {
      blockedPatterns.push(rule.name);
      rule.regex.lastIndex = 0;
      cleaned = cleaned.replace(rule.regex, rule.replacement);
    }
  }

  // Strip existing CSP meta tags so our enforced CSP cannot be weakened
  cleaned = cleaned.replace(
    /<meta\b[^>]*http-equiv\s*=\s*["']?\s*Content-Security-Policy\b[^>]*>/gi,
    ""
  );

  return {
    html: cleaned,
    report: {
      sanitized: true,
      blockedPatterns,
      sandboxMode: "csp-locked-iframe",
    },
  };
}

/**
 * Wraps sanitized quiz HTML with a strict Content-Security-Policy that blocks
 * all outbound network connections, external scripts/images, form submissions,
 * and parent framing while allowing self-contained quiz UI & inline scripts.
 */
export function buildSandboxedQuizDoc(sanitizedHtml: string): string {
  const cspMeta =
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\';">';
  const baseStyle =
    "<style>html,body{margin:0;padding:12px;font-family:system-ui,-apple-system,sans-serif;background:#ffffff;color:#0f172a;box-sizing:border-box;}</style>";

  if (/<head[^>]*>/i.test(sanitizedHtml)) {
    return sanitizedHtml.replace(/<head([^>]*)>/i, `<head$1>${cspMeta}${baseStyle}`);
  }
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">${cspMeta}${baseStyle}</head><body>${sanitizedHtml}</body></html>`;
}
