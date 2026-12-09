// Percorso di un file in public/ che rispetta la base della build (vedi vite.config.ts).
export const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`;
