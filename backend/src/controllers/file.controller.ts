import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { MockIPFSService } from '../services/mockIPFSService.js';
import { apiResponse } from '../utils/apiResponse.js';
import { apiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { loadEnv } from '../loadEnv.js';

const prisma = new PrismaClient();
const env = loadEnv();

// Initialize Mock IPFS service (for development)
const ipfsService = new MockIPFSService(env.ENCRYPTION_KEY);

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email?: string;
    phone?: string;
  };
}

/**
 * Upload a file to IPFS with encryption
 */
export const uploadFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.file) {
    throw apiError.badRequest('No file provided');
  }

  if (!req.user) {
    throw apiError.unauthorized('User not authenticated');
  }

  const { caseId, description, tags } = req.body;
  const file = req.file;

  try {
    // Upload to IPFS
    const uploadResult = await ipfsService.uploadFile(
      file.buffer,
      file.originalname,
      file.mimetype
    );

    // Parse tags if provided
    const fileTags = tags ? tags.split(',').map((tag: string) => tag.trim()) : [];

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

    const response = apiResponse.created({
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
  } catch (error) {
    console.error('File upload error:', error);
    throw apiError.internal('Failed to upload file');
  }
});

/**
 * Download a file from IPFS
 */
export const downloadFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { fileId } = req.params;

  if (!req.user) {
    throw apiError.unauthorized('User not authenticated');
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
      throw apiError.notFound('File not found');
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
  } catch (error) {
    console.error('File download error:', error);
    if (error instanceof apiError) {
      throw error;
    }
    throw apiError.internal('Failed to download file');
  }
});

/**
 * Verify file integrity
 */
export const verifyFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { fileId } = req.params;

  if (!req.user) {
    throw apiError.unauthorized('User not authenticated');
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
      throw apiError.notFound('File not found');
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

    const response = apiResponse.ok({
      fileId: forensicFile.id,
      cid: forensicFile.cid,
      isValid,
      hash: forensicFile.hash,
      verifiedAt: new Date()
    }, isValid ? 'File integrity verified' : 'File integrity check failed');

    res.status(response.statusCode).json(response);
  } catch (error) {
    console.error('File verification error:', error);
    if (error instanceof apiError) {
      throw error;
    }
    throw apiError.internal('Failed to verify file');
  }
});

/**
 * Get file metadata
 */
export const getFileMetadata = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { fileId } = req.params;

  if (!req.user) {
    throw apiError.unauthorized('User not authenticated');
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
      throw apiError.notFound('File not found');
    }

    const response = apiResponse.ok({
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
  } catch (error) {
    console.error('Get file metadata error:', error);
    if (error instanceof apiError) {
      throw error;
    }
    throw apiError.internal('Failed to get file metadata');
  }
});

/**
 * List user's files
 */
export const listFiles = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw apiError.unauthorized('User not authenticated');
  }

  const { page = 1, limit = 10, caseId, tags, mimeType } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  try {
    const where: any = {
      uploadedBy: req.user.id
    };

    if (caseId) {
      where.caseId = caseId;
    }

    if (tags) {
      const tagArray = (tags as string).split(',').map(tag => tag.trim());
      where.tags = {
        hasSome: tagArray
      };
    }

    if (mimeType) {
      where.mimeType = {
        contains: mimeType as string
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

    const response = apiResponse.ok({
      files,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    }, 'Files retrieved successfully');

    res.status(response.statusCode).json(response);
  } catch (error) {
    console.error('List files error:', error);
    throw apiError.internal('Failed to list files');
  }
});

/**
 * Delete a file
 */
export const deleteFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { fileId } = req.params;

  if (!req.user) {
    throw apiError.unauthorized('User not authenticated');
  }

  try {
    const forensicFile = await prisma.forensicFile.findFirst({
      where: {
        id: parseInt(fileId),
        uploadedBy: req.user.id
      }
    });

    if (!forensicFile) {
      throw apiError.notFound('File not found');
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

    const response = apiResponse.ok({
      fileId: forensicFile.id,
      cid: forensicFile.cid,
      deletedAt: new Date()
    }, 'File deleted successfully');

    res.status(response.statusCode).json(response);
  } catch (error) {
    console.error('File deletion error:', error);
    if (error instanceof apiError) {
      throw error;
    }
    throw apiError.internal('Failed to delete file');
  }
});
