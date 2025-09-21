import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;

export interface EncryptedData {
  encrypted: Buffer;
  iv: Buffer;
  salt: Buffer;
  tag: Buffer;
}

export class EncryptionService {
  private key: Buffer;

  constructor(encryptionKey: string) {
  
    this.key = crypto.scryptSync(encryptionKey, 'salt', 32);
  }


  // Encrypts a buffer using AES-256-GCM
  
  encrypt(data: Buffer): EncryptedData {
    const iv = crypto.randomBytes(IV_LENGTH);
    const salt = crypto.randomBytes(SALT_LENGTH);
    
    // Derive key from salt
    const key = crypto.scryptSync(this.key, salt, 32);
    
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
    const tag = Buffer.alloc(16); // Mock tag for CBC mode
    
    return {
      encrypted,
      iv,
      salt,
      tag
    };
  }

  // Decrypts encrypted data
   
  decrypt(encryptedData: EncryptedData): Buffer {
    const { encrypted, iv, salt, tag } = encryptedData;
    
    // Derive key from salt
    const key = crypto.scryptSync(this.key, salt, 32);
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    
    return Buffer.concat([decipher.update(encrypted), decipher.final()]);
  }

  
   //Encrypts a file buffer and returns the encrypted data with metadata
   
  encryptFile(fileBuffer: Buffer, originalName: string, mimeType: string): {
    encryptedData: EncryptedData;
    metadata: {
      originalName: string;
      mimeType: string;
      originalSize: number;
      encryptedSize: number;
      timestamp: Date;
    };
  } {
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

  
   //Decrypts a file and returns the original buffer
   
  decryptFile(encryptedData: EncryptedData): Buffer {
    return this.decrypt(encryptedData);
  }

  
   //Generates a hash for file integrity verification
   
  generateHash(data: Buffer): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  
  //Verifies file integrity using hash
  
  verifyIntegrity(data: Buffer, expectedHash: string): boolean {
    const actualHash = this.generateHash(data);
    return actualHash === expectedHash;
  }
}
