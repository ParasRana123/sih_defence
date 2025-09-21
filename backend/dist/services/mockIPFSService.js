"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockIPFSService = void 0;
const encryption_js_1 = require("../utils/encryption.js");
const apiError_js_1 = require("../utils/apiError.js");
const crypto_1 = __importDefault(require("crypto"));
class MockIPFSService {
    constructor(encryptionKey) {
        this.storage = new Map();
        this.encryptionService = new encryption_js_1.EncryptionService(encryptionKey);
    }
    /**
     * Uploads a file to mock IPFS with encryption
     */
    async uploadFile(fileBuffer, originalName, mimeType) {
        try {
            // Generate hash for integrity verification
            const hash = this.encryptionService.generateHash(fileBuffer);
            // Encrypt the file
            const { encryptedData, metadata } = this.encryptionService.encryptFile(fileBuffer, originalName, mimeType);
            // Add hash to metadata
            const fullMetadata = {
                ...metadata,
                hash
            };
            // Create a combined buffer with metadata and encrypted data
            const combinedData = this.createCombinedBuffer(encryptedData, fullMetadata);
            // Generate a mock CID (Content Identifier)
            const cid = this.generateMockCID(combinedData);
            // Store in memory (in production, this would be IPFS)
            this.storage.set(cid, combinedData);
            console.log(`📁 Mock IPFS: File uploaded with CID: ${cid}`);
            console.log(`📊 Original size: ${fileBuffer.length} bytes`);
            console.log(`🔒 Encrypted size: ${combinedData.length} bytes`);
            return {
                cid,
                metadata: fullMetadata,
                encryptedData
            };
        }
        catch (error) {
            console.error('Mock IPFS upload error:', error);
            throw apiError_js_1.apiError.internal('Failed to upload file to IPFS');
        }
    }
    /**
     * Retrieves and decrypts a file from mock IPFS
     */
    async retrieveFile(cid) {
        try {
            // Retrieve from mock storage
            const combinedBuffer = this.storage.get(cid);
            if (!combinedBuffer) {
                throw apiError_js_1.apiError.notFound('File not found in IPFS');
            }
            // Parse the combined buffer to extract metadata and encrypted data
            const { encryptedData, metadata } = this.parseCombinedBuffer(combinedBuffer);
            // Decrypt the file
            const fileBuffer = this.encryptionService.decryptFile(encryptedData);
            // Verify integrity
            const currentHash = this.encryptionService.generateHash(fileBuffer);
            if (currentHash !== metadata.hash) {
                throw apiError_js_1.apiError.badRequest('File integrity verification failed - file may have been tampered with');
            }
            console.log(`📥 Mock IPFS: File retrieved with CID: ${cid}`);
            console.log(`✅ Integrity verified: ${currentHash === metadata.hash}`);
            return {
                fileBuffer,
                metadata
            };
        }
        catch (error) {
            console.error('Mock IPFS retrieval error:', error);
            if (error instanceof apiError_js_1.apiError) {
                throw error;
            }
            throw apiError_js_1.apiError.internal('Failed to retrieve file from IPFS');
        }
    }
    /**
     * Verifies file integrity without downloading the full file
     */
    async verifyFileIntegrity(cid, expectedHash) {
        try {
            const { metadata } = await this.getFileMetadata(cid);
            return metadata.hash === expectedHash;
        }
        catch (error) {
            console.error('Mock IPFS verification error:', error);
            return false;
        }
    }
    /**
     * Gets file metadata without downloading the full file
     */
    async getFileMetadata(cid) {
        try {
            const combinedBuffer = this.storage.get(cid);
            if (!combinedBuffer) {
                throw apiError_js_1.apiError.notFound('File not found in IPFS');
            }
            // Parse metadata from the first part of the buffer
            const metadataLength = combinedBuffer.readUInt32BE(0);
            const metadataBuffer = combinedBuffer.slice(4, 4 + metadataLength);
            const metadata = JSON.parse(metadataBuffer.toString());
            return { metadata };
        }
        catch (error) {
            console.error('Mock IPFS metadata retrieval error:', error);
            throw apiError_js_1.apiError.internal('Failed to retrieve file metadata from IPFS');
        }
    }
    /**
     * Pins a file to prevent garbage collection (mock implementation)
     */
    async pinFile(cid) {
        console.log(`📌 Mock IPFS: File pinned with CID: ${cid}`);
        // In mock implementation, files are always "pinned" (stored in memory)
    }
    /**
     * Unpins a file (allows garbage collection) (mock implementation)
     */
    async unpinFile(cid) {
        this.storage.delete(cid);
        console.log(`📌 Mock IPFS: File unpinned and removed with CID: ${cid}`);
    }
    /**
     * Generates a mock CID based on content hash
     */
    generateMockCID(data) {
        const hash = crypto_1.default.createHash('sha256').update(data).digest('hex');
        // Create a mock CID format: Qm + first 44 characters of hash
        return `Qm${hash.substring(0, 44)}`;
    }
    /**
     * Creates a combined buffer with metadata and encrypted data
     */
    createCombinedBuffer(encryptedData, metadata) {
        const metadataBuffer = Buffer.from(JSON.stringify(metadata));
        const metadataLength = Buffer.alloc(4);
        metadataLength.writeUInt32BE(metadataBuffer.length, 0);
        // Combine: metadataLength + metadata + encryptedData
        return Buffer.concat([
            metadataLength,
            metadataBuffer,
            encryptedData.encrypted,
            encryptedData.iv,
            encryptedData.salt,
            encryptedData.tag
        ]);
    }
    /**
     * Parses a combined buffer to extract metadata and encrypted data
     */
    parseCombinedBuffer(buffer) {
        // Read metadata length
        const metadataLength = buffer.readUInt32BE(0);
        // Extract metadata
        const metadataBuffer = buffer.slice(4, 4 + metadataLength);
        const metadata = JSON.parse(metadataBuffer.toString());
        // Calculate encrypted data start position
        const encryptedDataStart = 4 + metadataLength;
        // Calculate sizes
        const IV_LENGTH = 16;
        const SALT_LENGTH = 64;
        const TAG_LENGTH = 16;
        const encryptedSize = buffer.length - encryptedDataStart - IV_LENGTH - SALT_LENGTH - TAG_LENGTH;
        // Extract encrypted data components
        const encrypted = buffer.slice(encryptedDataStart, encryptedDataStart + encryptedSize);
        const iv = buffer.slice(encryptedDataStart + encryptedSize, encryptedDataStart + encryptedSize + IV_LENGTH);
        const salt = buffer.slice(encryptedDataStart + encryptedSize + IV_LENGTH, encryptedDataStart + encryptedSize + IV_LENGTH + SALT_LENGTH);
        const tag = buffer.slice(encryptedDataStart + encryptedSize + IV_LENGTH + SALT_LENGTH);
        return {
            encryptedData: {
                encrypted,
                iv,
                salt,
                tag
            },
            metadata
        };
    }
    /**
     * Get storage statistics
     */
    getStorageStats() {
        let totalSize = 0;
        for (const buffer of this.storage.values()) {
            totalSize += buffer.length;
        }
        return {
            fileCount: this.storage.size,
            totalSize
        };
    }
}
exports.MockIPFSService = MockIPFSService;
//# sourceMappingURL=mockIPFSService.js.map