/**
 * Static project list. Edit freely — the GitHub auto-sync appends any
 * other public repo from the profile as an extra row (see src/lib/github.ts).
 */

export interface Project {
  id: string;
  /** Project name, shown in large serif. */
  name: string;
  /** One-line stack / summary shown under the name. */
  stackLine: string;
  /** Optional longer description shown when expanded. */
  summary?: string;
  /** Optional bullet list shown when expanded. */
  bullets?: string[];
  repoUrl: string;
  /** True for rows appended from the GitHub API. */
  isSynced?: boolean;
  /** Synced rows only. */
  language?: string | null;
  stars?: number;
}

export const projects: Project[] = [
  {
    id: "grocerymart",
    name: "GroceryMart",
    stackLine: "React, Vite, JavaScript. Runs fully in the browser.",
    summary: "A grocery management app built solo. Works offline with no backend.",
    bullets: [
      "Customers: add, edit, delete with validation and a duplicate-phone check",
      "Search, sort and paginate by name, spend, bill count or outstanding dues",
      "Customer profiles with lifetime spend, balance and full billing history",
      "Invoices with automatic totals, tax, discounts and payments, plus printing",
      "CSV export; past bills stay intact when a customer is deleted",
    ],
    repoUrl: "https://github.com/knightking18-kss/GROCERY-MANAGMENT-SYSTEM-",
  },
  {
    id: "msm-entertainment",
    name: "MSM Entertainment website",
    stackLine: "Agency marketing site with a motion-led redesign.",
    bullets: [
      "Short skippable intro that plays once per session",
      "Scroll-driven section reveals, magnetic buttons, custom cursor, count-up stats",
      "Floating-label contact form with an animated success state",
      "Self-hosted fonts, AVIF and WebP responsive images, lazy loading",
    ],
    repoUrl: "https://github.com/knightking18-kss/Agency-Marketing-website",
  },
  {
    id: "receipt-ocr",
    name: "Receipt OCR to dataframe",
    stackLine: "Python, Jupyter, Ollama.",
    summary:
      "A notebook that reads receipts with OCR through Ollama and turns them into a pandas dataframe.",
    repoUrl: "https://github.com/knightking18-kss/FIRST-ONE",
  },
];
