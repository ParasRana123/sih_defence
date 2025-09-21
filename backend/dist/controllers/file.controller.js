"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteFile = exports.listFiles = exports.getFileMetadata = exports.verifyFile = exports.downloadFile = exports.uploadFile = void 0;
const client_1 = require("@prisma/client");
const mockIPFSService_js_1 = require("../services/mockIPFSService.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
const apiError_js_1 = require("../utils/apiError.js");
const asyncHandler_js_1 = require("../utils/asyncHandler.js");
const loadEnv_js_1 = require("../loadEnv.js");
const prisma = new client_1.PrismaClient();
const env = (0, loadEnv_js_1.loadEnv)();
// Initialize Mock IPFS service (for development)
const ipfsService = new mockIPFSService_js_1.MockIPFSService(env.ENCRYPTION_KEY);
/**
 * Upload a file to IPFS with encryption
 */
exports.uploadFile = (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    if (!req.file) {
        throw apiError_js_1.apiError.badRequest('No file provided');
    }
    if (!req.user) {
        throw apiError_js_1.apiError.unauthorized('User not authenticated');
    }
    const { caseId, description, tags } = req.body;
    const file = req.file;
    try {
        // Upload to IPFS
        const uploadResult = await ipfsService.uploadFile(file.buffer, file.originalname, file.mimetype);
        // Parse tags if provided
        const fileTags = tags ? tags.split(',').map((tag) => tag.trim()) : [];
        // Save to database
        const forensicFile = await prisma.forensicFile.create({
            data: {
                cid: uploadResult.cid,
                originalName: uploadResult.metadata.originalName,
                mimeType: uploadResult.metadata.mimeType,
                originalSize: uploadResult.metadata.originalSize,
                encryptedSize: uploadResult.metadata.encryptedSize,
                hash: uploadResult.metadata.hash,
                uploadedBy: req.user.id,
                caseId: caseId || null,
                description: description || null,
                tags: fileTags,
            }
        });
        // Log access
        await prisma.fileAccessLog.create({
            data: {
                fileId: forensicFile.id,
                userId: req.user.id,
                action: 'upload',
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            }
        });
        const response = apiResponse_js_1.apiResponse.created({
            file: {
                id: forensicFile.id,
                cid: forensicFile.cid,
                originalName: forensicFile.originalName,
                mimeType: forensicFile.mimeType,
                originalSize: forensicFile.originalSize,
                encryptedSize: forensicFile.encryptedSize,
                hash: forensicFile.hash,
                caseId: forensicFile.caseId,
                description: forensicFile.description,
                tags: forensicFile.tags,
                createdAt: forensicFile.createdAt,
            }
        }, 'File uploaded successfully');
        res.status(response.statusCode).json(response);
    }
    catch (error) {
        console.error('File upload error:', error);
        throw apiError_js_1.apiError.internal('Failed to upload file');
    }
});
/**
 * Download a file from IPFS
 */
exports.downloadFile = (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    const { fileId } = req.params;
    if (!req.user) {
        throw apiError_js_1.apiError.unauthorized('User not authenticated');
    }
    try {
        // Get file from database
        const forensicFile = await prisma.forensicFile.findFirst({
            where: {
                id: parseInt(fileId),
                uploadedBy: req.user.id
            }
        });
        if (!forensicFile) {
            throw apiError_js_1.apiError.notFound('File not found');
        }
        // Retrieve from IPFS
        const { fileBuffer, metadata } = await ipfsService.retrieveFile(forensicFile.cid);
        // Log access
        await prisma.fileAccessLog.create({
            data: {
                fileId: forensicFile.id,
                userId: req.user.id,
                action: 'download',
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            }
        });
        // Set headers for file download
        res.setHeader('Content-Type', metadata.mimeType);
        res.setHeader('Content-Disposition', `attachment; filename="${metadata.originalName}"`);
        res.setHeader('Content-Length', metadata.originalSize);
        res.setHeader('X-File-Hash', metadata.hash);
        res.send(fileBuffer);
    }
    catch (error) {
        console.error('File download error:', error);
        if (error instanceof apiError_js_1.apiError) {
            throw error;
        }
        throw apiError_js_1.apiError.internal('Failed to download file');
    }
});
/**
 * Verify file integrity
 */
exports.verifyFile = (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    const { fileId } = req.params;
    if (!req.user) {
        throw apiError_js_1.apiError.unauthorized('User not authenticated');
    }
    try {
        // Get file from database
        const forensicFile = await prisma.forensicFile.findFirst({
            where: {
                id: parseInt(fileId),
                uploadedBy: req.user.id
            }
        });
        if (!forensicFile) {
            throw apiError_js_1.apiError.notFound('File not found');
        }
        // Verify integrity
        const isValid = await ipfsService.verifyFileIntegrity(forensicFile.cid, forensicFile.hash);
        // Log access
        await prisma.fileAccessLog.create({
            data: {
                fileId: forensicFile.id,
                userId: req.user.id,
                action: 'verify',
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            }
        });
        const response = apiResponse_js_1.apiResponse.ok({
            fileId: forensicFile.id,
            cid: forensicFile.cid,
            isValid,
            hash: forensicFile.hash,
            verifiedAt: new Date()
        }, isValid ? 'File integrity verified' : 'File integrity check failed');
        res.status(response.statusCode).json(response);
    }
    catch (error) {
        console.error('File verification error:', error);
        if (error instanceof apiError_js_1.apiError) {
            throw error;
        }
        throw apiError_js_1.apiError.internal('Failed to verify file');
    }
});
/**
 * Get file metadata
 */
exports.getFileMetadata = (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    const { fileId } = req.params;
    if (!req.user) {
        throw apiError_js_1.apiError.unauthorized('User not authenticated');
    }
    try {
        const forensicFile = await prisma.forensicFile.findFirst({
            where: {
                id: parseInt(fileId),
                uploadedBy: req.user.id
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                accessLogs: {
                    orderBy: {
                        timestamp: 'desc'
                    },
                    take: 10,
                    select: {
                        action: true,
                        timestamp: true,
                        ipAddress: true
                    }
                }
            }
        });
        if (!forensicFile) {
            throw apiError_js_1.apiError.notFound('File not found');
        }
        const response = apiResponse_js_1.apiResponse.ok({
            file: {
                id: forensicFile.id,
                cid: forensicFile.cid,
                originalName: forensicFile.originalName,
                mimeType: forensicFile.mimeType,
                originalSize: forensicFile.originalSize,
                encryptedSize: forensicFile.encryptedSize,
                hash: forensicFile.hash,
                caseId: forensicFile.caseId,
                description: forensicFile.description,
                tags: forensicFile.tags,
                isPinned: forensicFile.isPinned,
                uploadedBy: forensicFile.user,
                createdAt: forensicFile.createdAt,
                updatedAt: forensicFile.updatedAt,
                recentAccess: forensicFile.accessLogs
            }
        }, 'File metadata retrieved successfully');
        res.status(response.statusCode).json(response);
    }
    catch (error) {
        console.error('Get file metadata error:', error);
        if (error instanceof apiError_js_1.apiError) {
            throw error;
        }
        throw apiError_js_1.apiError.internal('Failed to get file metadata');
    }
});
/**
 * List user's files
 */
exports.listFiles = (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw apiError_js_1.apiError.unauthorized('User not authenticated');
    }
    const { page = 1, limit = 10, caseId, tags, mimeType } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    try {
        const where = {
            uploadedBy: req.user.id
        };
        if (caseId) {
            where.caseId = caseId;
        }
        if (tags) {
            const tagArray = tags.split(',').map(tag => tag.trim());
            where.tags = {
                hasSome: tagArray
            };
        }
        if (mimeType) {
            where.mimeType = {
                contains: mimeType
            };
        }
        const [files, total] = await Promise.all([
            prisma.forensicFile.findMany({
                where,
                skip,
                take: Number(limit),
                orderBy: {
                    createdAt: 'desc'
                },
                select: {
                    id: true,
                    cid: true,
                    originalName: true,
                    mimeType: true,
                    originalSize: true,
                    encryptedSize: true,
                    hash: true,
                    caseId: true,
                    description: true,
                    tags: true,
                    isPinned: true,
                    createdAt: true,
                    updatedAt: true
                }
            }),
            prisma.forensicFile.count({ where })
        ]);
        const response = apiResponse_js_1.apiResponse.ok({
            files,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / Number(limit))
            }
        }, 'Files retrieved successfully');
        res.status(response.statusCode).json(response);
    }
    catch (error) {
        console.error('List files error:', error);
        throw apiError_js_1.apiError.internal('Failed to list files');
    }
});
/**
 * Delete a file
 */
exports.deleteFile = (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    const { fileId } = req.params;
    if (!req.user) {
        throw apiError_js_1.apiError.unauthorized('User not authenticated');
    }
    try {
        const forensicFile = await prisma.forensicFile.findFirst({
            where: {
                id: parseInt(fileId),
                uploadedBy: req.user.id
            }
        });
        if (!forensicFile) {
            throw apiError_js_1.apiError.notFound('File not found');
        }
        // Unpin from IPFS
        await ipfsService.unpinFile(forensicFile.cid);
        // Delete from database
        await prisma.forensicFile.delete({
            where: {
                id: forensicFile.id
            }
        });
        // Log access
        await prisma.fileAccessLog.create({
            data: {
                fileId: forensicFile.id,
                userId: req.user.id,
                action: 'delete',
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            }
        });
        const response = apiResponse_js_1.apiResponse.ok({
            fileId: forensicFile.id,
            cid: forensicFile.cid,
            deletedAt: new Date()
        }, 'File deleted successfully');
        res.status(response.statusCode).json(response);
    }
    catch (error) {
        console.error('File deletion error:', error);
        if (error instanceof apiError_js_1.apiError) {
            throw error;
        }
        throw apiError_js_1.apiError.internal('Failed to delete file');
    }
});
//# sourceMappingURL=file.controller.js.map