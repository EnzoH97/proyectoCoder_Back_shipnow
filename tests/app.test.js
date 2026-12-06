import { expect } from 'chai';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { ErrorDictionary } from '../src/utils/errors.js';
import { expectApiError } from './helpers/index.js';

describe('App: endpoints generales', () => {
    describe('GET /api/health', () => {
        it('responde 200 con status ok, base conectada y un timestamp ISO válido', async () => {
            const response = await request(app).get('/api/health');

            expect(response.status).to.equal(200);
            expect(response.headers['content-type']).to.match(/application\/json/);

            expect(response.body).to.have.all.keys(
                'status',
                'timestamp',
                'environment',
                'database',
                'uptime'
            );

            expect(response.body.status).to.equal('ok');
            expect(response.body.database).to.equal('connected');
            expect(new Date(response.body.timestamp).toISOString()).to.equal(response.body.timestamp);
            expect(response.body).to.have.property('environment');
            expect(response.body).to.have.property('uptime');
            expect(response.body.uptime).to.be.a('number');
        });

        it('responde 503 con status error y base desconectada si MongoDB no está conectado, sin exponer datos de la base', async () => {
            // se simula la desconexión solo para este test (se restaura en el finally)
            Object.defineProperty(mongoose.connection, 'readyState', { value: 0, configurable: true });
            try {
                const response = await request(app).get('/api/health');

                expect(response.status).to.equal(503);
                expect(response.body).to.have.all.keys('status', 'timestamp', 'environment', 'database', 'uptime');
                expect(response.body.status).to.equal('error');
                expect(response.body.database).to.equal('disconnected');
                expect(JSON.stringify(response.body)).to.not.include('mongodb');
            } finally {
                delete mongoose.connection.readyState;
            }
        });
    });

    describe('rutas inexistentes', () => {
        it('GET /api/ruta-que-no-existe responde 404 ROUTE_NOT_FOUND con el método y la ruta pedidos', async () => {
            const response = await request(app).get('/api/ruta-que-no-existe');

            const body = expectApiError(response, 404, ErrorDictionary.ROUTE_NOT_FOUND);
            expect(body.details).to.deep.equal([{ method: 'GET', path: '/api/ruta-que-no-existe' }]);
        });

        it('responde 404 ROUTE_NOT_FOUND también fuera de /api', async () => {
            const response = await request(app).get('/no-existe');

            const body = expectApiError(response, 404, ErrorDictionary.ROUTE_NOT_FOUND);
            expect(body.details).to.deep.equal([{ method: 'GET', path: '/no-existe' }]);
        });

        it('responde 404 ROUTE_NOT_FOUND si el método no está definido para una ruta que sí existe', async () => {
            const response = await request(app).delete('/api/users'); // solo existen GET y POST en /api/users

            const body = expectApiError(response, 404, ErrorDictionary.ROUTE_NOT_FOUND);
            expect(body.details).to.deep.equal([{ method: 'DELETE', path: '/api/users' }]);
        });

        it('responde 404 ROUTE_NOT_FOUND ante un recurso inexistente con id', async () => {
            const response = await request(app).get('/api/camiones/123');

            expectApiError(response, 404, ErrorDictionary.ROUTE_NOT_FOUND);
        });
    });
});
