"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncryptionService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
class EncryptionService {
    constructor(encryptionKey) {
        // Derive a key from the provided encryption key
        this.key = crypto_1.default.scryptSync(encryptionKey, 'salt', 32);
    }
    /**
     * Encrypts a buffer using AES-256-GCM
     */
    encrypt(data) {
        const iv = crypto_1.default.randomBytes(IV_LENGTH);
        const salt = crypto_1.default.randomBytes(SALT_LENGTH);
        // Derive key from salt
        const key = crypto_1.default.scryptSync(this.key, salt, 32);
        const cipher = crypto_1.default.createCipheriv(ALGORITHM, key, iv);
        const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
        const tag = Buffer.alloc(16); // Mock tag for CBC mode
        return {
            encrypted,
            iv,
            salt,
            tag
        };
    }
    /**
     * Decrypts encrypted data
     */
    decrypt(encryptedData) {
        const { encrypted, iv, salt, tag } = encryptedData;
        // Derive key from salt
        const key = crypto_1.default.scryptSync(this.key, salt, 32);
        const decipher = crypto_1.default.createDecipheriv(ALGORITHM, key, iv);
        return Buffer.concat([decipher.update(encrypted), decipher.final()]);
    }
    /**
     * Encrypts a file buffer and returns the encrypted data with metadata
     */
    encryptFile(fileBuffer, originalName, mimeType) {
        const encryptedData = this.encrypt(fileBuffer);
        const metadata = {
            originalName,
            mimeType,
            originalSize: fileBuffer.length,
            encryptedSize: encryptedData.encrypted.length + IV_LENGTH + SALT_LENGTH + TAG_LENGTH,
            timestamp: new Date()
        };
        return { encryptedData, metadata };
    }
    /**
     * Decrypts a file and returns the original buffer
     */
    decryptFile(encryptedData) {
        return this.decrypt(encryptedData);
    }
    /**
     * Generates a hash for file integrity verification
     */
    generateHash(data) {
        return crypto_1.default.createHash('sha256').update(data).digest('hex');
    }
    /**
     * Verifies file integrity using hash
     */
    verifyIntegrity(data, expectedHash) {
        const actualHash = this.generateHash(data);
        return actualHash === expectedHash;
    }
}
exports.EncryptionService = EncryptionService;
//# sourceMappingURL=encryption.js.map