import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "EDORI Operations",
  url: "http://localhost:3000",
  repository: "https://github.com/edori/edori-platform",
  version: "1.0.0",
  copyright: `© ${currentYear}, EDORI Fintech Platform. Somaliland.`,
  meta: {
    title: "EDORI Operations — Zaad ↔ eDahab Mobile Money Portal",
    description:
      "Administrative command and transaction monitoring portal for Edori mobile money exchange corridors in Somaliland.",
  },
};
