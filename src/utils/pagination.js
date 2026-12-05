
import AppError, { ErrorDictionary } from './errors.js';

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

// Obtiene y valida los parámetros de paginación.
export function getPagination(query) {
    const page = query.page === undefined
        ? DEFAULT_PAGE
        : Number(query.page);

    const requestedLimit = query.limit === undefined
        ? DEFAULT_LIMIT
        : Number(query.limit);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(requestedLimit) ||
        requestedLimit < 1
    ) {
        throw new AppError(ErrorDictionary.VALIDATION_ERROR, [
            { field: 'page/limit', message: 'Deben ser números enteros positivos' }
        ]);
    }

    const limit = Math.min(requestedLimit, MAX_LIMIT);

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
}

// Construye los metadatos que acompañan al listado.
export function buildPagination(page, limit, total) {
    return {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
    };
}