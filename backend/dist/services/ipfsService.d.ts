import { EncryptedData } from '../utils/encryption.js';
export interface FileMetadata {
    originalName: string;
    mimeType: string;
    originalSize: number;
    encryptedSize: number;
    timestamp: Date;
    hash: string;
}
export interface IPFSUploadResult {
    cid: string;
    metadata: FileMetadata;
    encryptedData: EncryptedData;
}
export declare class IPFSService {
    private ipfs;
    private encryptionService;
    constructor(ipfsUrl: string, encryptionKey: string);
    /**
     * Uploads a file to IPFS with encryption
     */
    uploadFile(fileBuffer: Buffer, originalName: string, mimeType: string): Promise<IPFSUploadResult>;
    /**
     * Retrieves and decrypts a file from IPFS
     */
    retrieveFile(cid: string): Promise<{
        fileBuffer: Buffer;
        metadata: FileMetadata;
    }>;
    /**
     * Verifies file integrity without downloading the full file
     */
    verifyFileIntegrity(cid: string, expectedHash: string): Promise<boolean>;
    /**
     * Gets file metadata without downloading the full file
     */
    getFileMetadata(cid: string): Promise<{
        metadata: FileMetadata;
    }>;
    /**
     * Pins a file to prevent garbage collection
     */
    pinFile(cid: string): Promise<void>;
    /**
     * Unpins a file (allows garbage collection)
     */
    unpinFile(cid: string): Promise<void>;
    /**
     * Creates a combined buffer with metadata and encrypted data
     */
    private createCombinedBuffer;
    /**
     * Parses a combined buffer to extract metadata and encrypted data
     */
    private parseCombinedBuffer;
}
