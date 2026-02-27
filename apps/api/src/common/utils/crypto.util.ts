import { createHash, createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const IV_LENGTH = 12;

export class CryptoUtil {
  static getKey() {
    const key = process.env.ENCRYPTION_KEY ?? '';
    if (key.length !== 32) {
      throw new Error('ENCRYPTION_KEY deve ter 32 caracteres para AES-256-GCM.');
    }
    return Buffer.from(key);
  }

  static encrypt(plain: string): string {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv('aes-256-gcm', this.getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
  }

  static decrypt(payload: string): string {
    const [ivB64, tagB64, dataB64] = payload.split(':');
    const decipher = createDecipheriv('aes-256-gcm', this.getKey(), Buffer.from(ivB64, 'base64'));
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, 'base64')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  }

  static hashDeterministic(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }
}
