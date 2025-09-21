"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IPFSService = void 0;
// @ts-ignore
const ipfs_http_client_1 = require("ipfs-http-client");
const encryption_js_1 = require("../utils/encryption.js");
const apiError_js_1 = require("../utils/apiError.js");
class IPFSService {
    constructor(ipfsUrl, encryptionKey) {
        this.ipfs = (0, ipfs_http_client_1.create)({ url: ipfsUrl });
        this.encryptionService = new encryption_js_1.EncryptionService(encryptionKey);
    }
    /**
     * Uploads a file to IPFS with encryption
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
            // Upload to IPFS
            const result = await this.ipfs.add(combinedData, {
                pin: true, // Pin the file to prevent garbage collection
                cidVersion: 1 // Use CIDv1 for better compatibility
            });
            return {
                cid: result.cid.toString(),
                metadata: fullMetadata,
                encryptedData
            };
        }
        catch (error) {
            console.error('IPFS upload error:', error);
            throw apiError_js_1.apiError.internal('Failed to upload file to IPFS');
        }
    }
    /**
     * Retrieves and decrypts a file from IPFS
     */
    async retrieveFile(cid) {
        try {
            // Retrieve from IPFS
            const chunks = [];
            for await (const chunk of this.ipfs.cat(cid)) {
                chunks.push(chunk);
            }
            const combinedBuffer = Buffer.concat(chunks);
            // Parse the combined buffer to extract metadata and encrypted data
            const { encryptedData, metadata } = this.parseCombinedBuffer(combinedBuffer);
            // Decrypt the file
            const fileBuffer = this.encryptionService.decryptFile(encryptedData);
            // Verify integrity
            const currentHash = this.encryptionService.generateHash(fileBuffer);
            if (currentHash !== metadata.hash) {
                throw apiError_js_1.apiError.badRequest('File integrity verification failed - file may have been tampered with');
            }
            return {
                fileBuffer,
                metadata
            };
        }
        catch (error) {
            console.error('IPFS retrieval error:', error);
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
            console.error('IPFS verification error:', error);
            return false;
        }
    }
    /**
     * Gets file metadata without downloading the full file
     */
    async getFileMetadata(cid) {
        try {
            // Retrieve only the first chunk which contains metadata
            const chunks = [];
            let chunkCount = 0;
            for await (const chunk of this.ipfs.cat(cid)) {
                chunks.push(chunk);
                chunkCount++;
                if (chunkCount === 1)
                    break; // Only get first chunk for metadata
            }
            const firstChunk = Buffer.concat(chunks);
            // Parse metadata from the first chunk
            const metadataLength = firstChunk.readUInt32BE(0);
            const metadataBuffer = firstChunk.slice(4, 4 + metadataLength);
            const metadata = JSON.parse(metadataBuffer.toString());
            return { metadata };
        }
        catch (error) {
            console.error('IPFS metadata retrieval error:', error);
            throw apiError_js_1.apiError.internal('Failed to retrieve file metadata from IPFS');
        }
    }
    /**
     * Pins a file to prevent garbage collection
     */
    async pinFile(cid) {
        try {
            await this.ipfs.pin.add(cid);
        }
        catch (error) {
            console.error('IPFS pin error:', error);
            throw apiError_js_1.apiError.internal('Failed to pin file in IPFS');
        }
    }
    /**
     * Unpins a file (allows garbage collection)
     */
    async unpinFile(cid) {
        try {
            await this.ipfs.pin.rm(cid);
        }
        catch (error) {
            console.error('IPFS unpin error:', error);
            throw apiError_js_1.apiError.internal('Failed to unpin file from IPFS');
        }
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
}
exports.IPFSService = IPFSService;
//# sourceMappingURL=ipfsService.js.map