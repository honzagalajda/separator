/** The backend services Separate needs awake, shown in the "starting up" checklist, each with the URL that pings it. */
export const SERVICES = [
  {
    label: "Download service",
    url: `${import.meta.env.VITE_DOWNLOAD_SERVICE_URL}/health`,
  },
  {
    label: "Separation service",
    url: `${import.meta.env.VITE_SEPARATION_SERVICE_URL}/health`,
  },
  // It has no /health; its root answers {"status":"running"}.
  {
    label: "VOISEN Storage service",
    url: import.meta.env.VITE_STORAGE_SERVICE_URL,
  },
];
