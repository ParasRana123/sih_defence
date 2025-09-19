"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_js_1 = __importDefault(require("./app.js"));
const index_js_1 = require("./db/index.js");
const PORT = Number(process.env.PORT) || 4000;
let server;
async function start() {
    try {
        await (0, index_js_1.connectDatabase)();
        server = app_js_1.default.listen(PORT, () => {
            // eslint-disable-next-line no-console
            console.log(`Server listening on http://localhost:${PORT}`);
        });
    }
    catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}
start();
process.on('uncaughtException', (error) => {
    // eslint-disable-next-line no-console
    console.error('Uncaught Exception:', error);
});
process.on('unhandledRejection', (reason) => {
    // eslint-disable-next-line no-console
    console.error('Unhandled Rejection:', reason);
});
async function shutdown(signal) {
    // eslint-disable-next-line no-console
    console.log(`\n${signal} received, shutting down...`);
    try {
        await (0, index_js_1.disconnectDatabase)();
        server?.close?.(() => process.exit(0));
    }
    catch (err) {
        // eslint-disable-next-line no-console
        console.error('Error during shutdown:', err);
        process.exit(1);
    }
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
exports.default = server;
//# sourceMappingURL=index.js.map