/**
 * Shared design tokens for Filing Desk India (Web + Android reference).
 * Matches DESIGN_SYSTEM.md and the approved Bloomberg-inspired palette.
 */

export type ThemeMode = "light" | "dark" | "system";
export type DensityMode = "comfortable" | "compact";

export const designTokens = {
  brand: {
    name: "Filing Desk India",
    shortName: "Filing Desk",
    tagline: "Financial Markets. Simplified.",
  },
  colors: {
    dark: {
      bgMain: "#080D12",
      bgSecondary: "#101820",
      bgCard: "#141E27",
      bgHover: "#1B2933",
      border: "#26343F",
      accentPrimary: "#00E676",
      accentSecondary: "#00B86B",
      accentSoft: "rgba(0, 230, 118, 0.12)",
      textPrimary: "#F5F7FA",
      textSecondary: "#94A3B8",
      marketUp: "#00D775",
      marketUpBg: "rgba(0, 215, 117, 0.14)",
      marketDown: "#FF4D57",
      marketDownBg: "rgba(255, 77, 87, 0.14)",
      warning: "#F5B942",
      warningBg: "rgba(245, 185, 66, 0.14)",
      info: "#60A5FA",
      infoBg: "rgba(96, 165, 250, 0.14)",
    },
    light: {
      bgMain: "#F3F6F8",
      bgSecondary: "#E9EFF4",
      bgCard: "#FFFFFF",
      bgHover: "#EEF3F7",
      border: "#DCE4EA",
      accentPrimary: "#007A4D",
      accentSecondary: "#00613D",
      accentSoft: "#E6F4EE",
      textPrimary: "#101820",
      textSecondary: "#526475",
      marketUp: "#007A4D",
      marketUpBg: "#E6F4EE",
      marketDown: "#C92A35",
      marketDownBg: "#FDECEC",
      warning: "#9A5B00",
      warningBg: "#FEF4E0",
      info: "#1D4ED8",
      infoBg: "#EFF6FF",
    },
  },
  radii: {
    sm: 6,
    md: 8,
    lg: 10,
    xl: 12,
  },
  density: {
    comfortable: {
      panelPad: 18,
      panelHeadHeight: 48,
      rowPadY: 10,
      gridGap: 16,
      tableCellY: 10,
      tableCellX: 12,
    },
    compact: {
      panelPad: 12,
      panelHeadHeight: 40,
      rowPadY: 7,
      gridGap: 12,
      tableCellY: 6,
      tableCellX: 10,
    },
  },
  breakpoints: {
    mobileSm: 360,
    mobile: 390,
    tablet: 768,
    desktop: 1280,
    desktopWide: 1440,
    desktopFull: 1920,
  },
} as const;
