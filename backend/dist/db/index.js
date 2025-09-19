"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPrisma = getPrisma;
exports.connectDatabase = connectDatabase;
exports.disconnectDatabase = disconnectDatabase;
const client_1 = require("@prisma/client");
let prismaClientInstance = null;
function getPrisma() {
    if (!prismaClientInstance) {
        prismaClientInstance = new client_1.PrismaClient();
    }
    return prismaClientInstance;
}
async function connectDatabase() {
    const prisma = getPrisma();
    await prisma.$connect();
}
async function disconnectDatabase() {
    if (prismaClientInstance) {
        await prismaClientInstance.$disconnect();
    }
}
//# sourceMappingURL=index.js.map