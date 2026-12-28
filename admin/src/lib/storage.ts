// Uploaded files are served by the API as static files at /files/public/*.
const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;

export const getPublicUrl = (path: string): string => `${FILE_BASE_URL}/files/public/${path}`;
