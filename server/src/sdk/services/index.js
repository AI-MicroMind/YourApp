/**
 * Services - Main Export (lazy)
 *
 * Services are exposed as LAZY getters: a service module is only `require()`d the
 * first time it is accessed (e.g. `sdk.services.pdf`), then cached. This keeps
 * `require('../sdk')` cheap at boot and means optional/heavy dependencies
 * (puppeteer, openai, ioredis, @sendgrid/mail) are never loaded unless the
 * corresponding service is actually used. See sdk/README.md → "Optional services".
 *
 * @module sdk/services
 */

const LAZY = {
    email: './emailService',
    file: './fileService',
    pdf: './pdfService',
    excel: './excelService',
    ai: './aiService',
    import: './importService',
    sql: './sqlService',
    audit: './auditService',
    cache: './cacheService'
};

const services = {};

for (const [key, path] of Object.entries(LAZY)) {
    Object.defineProperty(services, key, {
        enumerable: true,
        configurable: true,
        get() {
            const mod = require(path);
            // Cache: replace the getter with the resolved module for direct access.
            Object.defineProperty(services, key, {
                value: mod,
                enumerable: true,
                configurable: true,
                writable: false
            });
            return mod;
        }
    });
}

module.exports = services;
