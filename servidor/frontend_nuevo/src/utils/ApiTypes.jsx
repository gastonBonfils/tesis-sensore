// Este archivo tiene los endpoints

export const BASE_URL = "https://api-sensores-lrsr.duckdns.org";
// export const BASE_URL = "http://localhost:8000";

// export const API_ENDPOINT_HOURS = `${BASE_URL}/mediciones/horas`;
// export const API_ENDPOINT_DESDE = `${BASE_URL}/mediciones/desde`;
// export const API_ENDPOINT_MAXMIN = `${BASE_URL}/mediciones/maxmin`;
// export const API_ENDPOINT_ULTIMAS_N = `${BASE_URL}/mediciones/n`;

// export const API_ENDPOINT_FORMATTED_HOURS = `${BASE_URL}/datos_formateados/horas`;
// export const API_ENDPOINT_FORMATTED_DESDE = `${BASE_URL}/datos_formateados/desde`;
// export const API_ENDPOINT_FORMATTED_ENTRE = `${BASE_URL}/datos_formateados/entre`;

// Apis para los datos definitivas
export const API_ENDPOINT_DATOS_LAST_N_HOURS = `${BASE_URL}/datos/horas`;
export const API_ENDPOINT_DATOS_BETWEEN_DATES = `${BASE_URL}/datos/entre`;
export const API_ENDPOINT_DATOS_SINCE_FECHA_RECIBIDO = `${BASE_URL}/datos/desde`;

// Endpoint sin usar
export const API_CONTROl = `${BASE_URL}/control`;

//Usado para semaforos, capaz se puede reciclar con el dashboard
export const API_IDS_ACTIVAS = `${BASE_URL}/control/semaforo/ids`;
export const API_SEMAFOROS = `${BASE_URL}/control/semaforo/full`;
export const API_DASHBOARD = `${BASE_URL}/mediciones/dashboard`;

//Apis ajustes
export const API_SUBIR_AJUSTES = `${BASE_URL}/ajustes/subir`;
export const API_PEDIR_AJUSTES = `${BASE_URL}/ajustes/pedir`;
export const API_PEDIR_DATOS_PRUEBA = `${BASE_URL}/ajustes/datos_prueba`;

export const API_VALIDAR_AJUSTE = `${BASE_URL}/ajustes/validar_expresion`;

export const API_DESCARGAR_DATOS = `${BASE_URL}/datos/txt`;
