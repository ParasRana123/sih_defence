import { PrismaClient } from '@prisma/client';

let prismaClientInstance: PrismaClient | null = null;

export function getPrisma(): PrismaClient {
  if (!prismaClientInstance) {
    prismaClientInstance = new PrismaClient();
  }
  return prismaClientInstance;
}

export async function connectDatabase(): Promise<void> {
  const prisma = getPrisma();
  await prisma.$connect();
}

export async function disconnectDatabase(): Promise<void> {
  if (prismaClientInstance) {
    await prismaClientInstance.$disconnect();
  }
}

