export interface EncryptedData {
    encrypted: Buffer;
    iv: Buffer;
    salt: Buffer;
    tag: Buffer;
}
export declare class EncryptionService {
    private key;
    constructor(encryptionKey: string);
    /**
     * Encrypts a buffer using AES-256-GCM
     */
    encrypt(data: Buffer): EncryptedData;
    /**
     * Decrypts encrypted data
     */
    decrypt(encryptedData: EncryptedData): Buffer;
    /**
     * Encrypts a file buffer and returns the encrypted data with metadata
     */
    encryptFile(fileBuffer: Buffer, originalName: string, mimeType: string): {
        encryptedData: EncryptedData;
        metadata: {
            originalName: string;
            mimeType: string;
            originalSize: number;
            encryptedSize: number;
            timestamp: Date;
        };
    };
    /**
     * Decrypts a file and returns the original buffer
     */
    decryptFile(encryptedData: EncryptedData): Buffer;
    /**
     * Generates a hash for file integrity verification
     */
    generateHash(data: Buffer): string;
    /**
     * Verifies file integrity using hash
     */
    verifyIntegrity(data: Buffer, expectedHash: string): boolean;
}
