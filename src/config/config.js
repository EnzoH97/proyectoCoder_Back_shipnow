import dotenv from 'dotenv';
import { NODE_ENVS, LOG_LEVELS } from "../constants/constants.js";

// En test se carga .env.test (base de datos y variables propias); en cualquier otro entorno, .env.
// NODE_ENV=test lo define el script "npm test".
const envFile = process.env.NODE_ENV === NODE_ENVS.TEST ? '.env.test' : '.env';
dotenv.config({ path: envFile });

const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET'];

// Se llama al arrancar el servidor (server.js). Si falta algo crítico, el servidor no inicia
// y el motivo queda registrado como fatal en el logger.
export function validateConfig() {
    const problems = [];

    const missing = requiredEnvVars.filter((envVar) => !process.env[envVar]);
    if (missing.length > 0) {
        problems.push(`Falta configurar la variable de entorno: ${missing.join(', ')}`);
    }

    // un NODE_ENV mal escrito (ej. "prod") dejaría la app en modo no productivo
    const validEnvs = Object.values(NODE_ENVS);
    if (process.env.NODE_ENV && !validEnvs.includes(process.env.NODE_ENV)) {
        problems.push(`NODE_ENV inválido ("${process.env.NODE_ENV}"). Valores permitidos: ${validEnvs.join(', ')}`);
    }

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        problems.push('PORT debe ser un número entero entre 1 y 65535');
    }

    if (problems.length > 0) {
        throw new Error(`${problems.join('; ')}\nRevisá el archivo .env (copiado desde .env.example)`);
    }
}

const nodeEnv = process.env.NODE_ENV || NODE_ENVS.DEVELOPMENT;
const port = Number(process.env.PORT || 8080);

const config = {
    port,
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    // origen(es) del frontend permitidos por CORS, separados por coma. Sin definir: se permite cualquier origen
    clientUrls: (process.env.CLIENT_URL || '').split(',').map((url) => url.trim()).filter(Boolean),
    nodeEnv,
    // carpeta donde se guardan los archivos subidos (en test usa otra, para no tocar los de desarrollo)
    uploadsDir: (process.env.UPLOADS_DIR || (nodeEnv === NODE_ENVS.TEST ? 'uploads/test' : 'uploads')).replace(/\\/g, '/'),
    // sin LOG_LEVEL: desarrollo registra todo (debug) y producción desde info
    logLevel: process.env.LOG_LEVEL || (nodeEnv === NODE_ENVS.PRODUCTION ? LOG_LEVELS.INFO : LOG_LEVELS.DEBUG)
};

export default config;