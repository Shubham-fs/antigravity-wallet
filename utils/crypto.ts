import { ethers } from 'ethers';
import * as bip39 from 'bip39';
import { scrypt } from 'scrypt-js';
import { Buffer } from 'buffer';

// Polyfill Buffer
if (typeof window !== 'undefined' && !window.Buffer) {
  window.Buffer = Buffer;
}

export const generateMnemonic = (): string => {
  return bip39.generateMnemonic();
};

export const validateMnemonic = (mnemonic: string): boolean => {
  return bip39.validateMnemonic(mnemonic);
};

export interface DerivedAccount {
  address: string;
  privateKey: string;
  path: string;
  index: number;
}

export const deriveAccount = (mnemonic: string, index: number = 0): DerivedAccount => {
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  // @ts-ignore
  const hdNode = ethers.HDNodeWallet.fromSeed(seed);

  const path = `m/44'/60'/0'/0/${index}`;
  const wallet = hdNode.derivePath(path);

  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    path,
    index,
  };
};

// Encryption Constants
const SCRYPT_PARAMS = {
  N: 16384, // CPU cost
  r: 8,     // Block size
  p: 1,     // Parallelization
  dkLen: 32 // Key length
};

export const encryptData = async (data: string, password: string): Promise<string> => {
  const salt = ethers.randomBytes(16);
  const iv = ethers.randomBytes(12);

  const passwordBuffer = Buffer.from(password.normalize('NFKC'));
  const saltBuffer = Buffer.from(salt);

  const key = await scrypt(passwordBuffer, saltBuffer, SCRYPT_PARAMS.N, SCRYPT_PARAMS.r, SCRYPT_PARAMS.p, SCRYPT_PARAMS.dkLen);

  const aesKey = new Uint8Array(key);

  const cryptoKey = await window.crypto.subtle.importKey(
    'raw',
    aesKey as any,
    'AES-GCM',
    false,
    ['encrypt']
  );

  const encrypted = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as any },
    cryptoKey,
    new TextEncoder().encode(data)
  );

  // Combine salt + iv + ciphertext
  const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(encrypted), salt.length + iv.length);

  return ethers.hexlify(combined);
};

export const decryptData = async (encryptedHex: string, password: string): Promise<string> => {
  const data = ethers.getBytes(encryptedHex);

  // Extract parts
  const salt = data.slice(0, 16);
  const iv = data.slice(16, 28);
  const ciphertext = data.slice(28);

  const passwordBuffer = Buffer.from(password.normalize('NFKC'));
  const saltBuffer = Buffer.from(salt);

  const key = await scrypt(passwordBuffer, saltBuffer, SCRYPT_PARAMS.N, SCRYPT_PARAMS.r, SCRYPT_PARAMS.p, SCRYPT_PARAMS.dkLen);
  const aesKey = new Uint8Array(key);

  const cryptoKey = await window.crypto.subtle.importKey(
    'raw',
    aesKey as any,
    'AES-GCM',
    false,
    ['decrypt']
  );

  const decrypted = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as any },
    cryptoKey,
    ciphertext as any
  );

  return new TextDecoder().decode(decrypted);
};
