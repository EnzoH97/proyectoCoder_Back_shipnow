import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import apiRouter, { internalRouter } from './routes/index.js';
import requestLogger from './middlewares/requestLogger.js';
import routeNotFound from './middlewares/routeNotFound.js';
import errorHandler from './middlewares/errorHandler.js';
import logger from './utils/logger.js';
import swaggerSpec from './docs/swagger.config.js';
import config from './config/config.js';

const app = express();

app.use(cors(config.clientUrls.length > 0 ? { origin: config.clientUrls } : undefined));

app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'ShipNow API - Documentación'
}));

app.use(requestLogger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Rutas principales: disponibles en todos los entornos
app.use('/api', apiRouter);

// Rutas internas (mocks y logger de prueba): solamente en desarrollo y test
if (config.nodeEnv !== 'production') {
    app.use('/api', internalRouter);
}

app.get('/api/health', (req, res) => {
    // debug: Docker consulta este endpoint cada 30 s y no queremos llenar los logs
    logger.debug('api health endpoint');

    // 1 = conectado. Solo se informa el estado (connected/disconnected), nunca la URI ni datos de la base.
    const databaseConnected = mongoose.connection.readyState === 1;

    // sin conexión con MongoDB la API no puede atender pedidos: 503 para que Docker la marque como unhealthy
    res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? 'ok' : 'error',
        environment: config.nodeEnv,
        database: databaseConnected ? 'connected' : 'disconnected',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});


//primero rutas no encontradas, después el manejador global de errores
app.use(routeNotFound);
app.use(errorHandler);

export default app;