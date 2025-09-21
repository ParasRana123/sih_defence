/**
 * Upload a file to IPFS with encryption
 */
export declare const uploadFile: import("express").RequestHandler<import("express").ParamsDictionary, any, any, ParsedQs, Record<string, any>>;
/**
 * Download a file from IPFS
 */
export declare const downloadFile: import("express").RequestHandler<import("express").ParamsDictionary, any, any, ParsedQs, Record<string, any>>;
/**
 * Verify file integrity
 */
export declare const verifyFile: import("express").RequestHandler<import("express").ParamsDictionary, any, any, ParsedQs, Record<string, any>>;
/**
 * Get file metadata
 */
export declare const getFileMetadata: import("express").RequestHandler<import("express").ParamsDictionary, any, any, ParsedQs, Record<string, any>>;
/**
 * List user's files
 */
export declare const listFiles: import("express").RequestHandler<import("express").ParamsDictionary, any, any, ParsedQs, Record<string, any>>;
/**
 * Delete a file
 */
export declare const deleteFile: import("express").RequestHandler<import("express").ParamsDictionary, any, any, ParsedQs, Record<string, any>>;
