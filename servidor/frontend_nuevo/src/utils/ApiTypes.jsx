// Este archivo tiene los endpoints

export const BASE_URL = "https://sensores-lrsr.duckdns.org";
// export const BASE_URL = "http://192.168.1.14:8000";

export const API_ENDPOINT_HOURS = `${BASE_URL}/mediciones/horas`;
export const API_ENDPOINT_DESDE = `${BASE_URL}/mediciones/desde`;
export const API_ENDPOINT_MAXMIN = `${BASE_URL}/mediciones/maxmin`;
export const API_ENDPOINT_ULTIMAS_N = `${BASE_URL}/mediciones/n`;

export const API_ENDPOINT_FORMATTED_HOURS = `${BASE_URL}/datos_formateados/horas`;
export const API_ENDPOINT_FORMATTED_DESDE = `${BASE_URL}/datos_formateados/desde`;

export const API_CONTROl = `${BASE_URL}/control`;

export const API_SEMAFOROS = `${BASE_URL}/mediciones/ultimas`;
