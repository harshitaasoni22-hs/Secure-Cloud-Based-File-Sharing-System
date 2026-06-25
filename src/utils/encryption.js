const forge = require('node-forge');

// Generate RSA key pair for a user
const generateKeyPair = () => {
  const keypair = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });
  const publicKey = forge.pki.publicKeyToPem(keypair.publicKey);
  const privateKey = forge.pki.privateKeyToPem(keypair.privateKey);
  return { publicKey, privateKey };
};

// Encrypt data using RSA public key
const encryptWithPublicKey = (publicKeyPem, data) => {
  const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
  const encrypted = publicKey.encrypt(forge.util.encodeUtf8(data), 'RSA-OAEP', {
    md: forge.md.sha256.create(),
  });
  return forge.util.encode64(encrypted);
};

// Decrypt data using RSA private key
const decryptWithPrivateKey = (privateKeyPem, encryptedData) => {
  const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
  const decoded = forge.util.decode64(encryptedData);
  const decrypted = privateKey.decrypt(decoded, 'RSA-OAEP', {
    md: forge.md.sha256.create(),
  });
  return forge.util.decodeUtf8(decrypted);
};

// Generate SHA-256 checksum of file buffer
const generateChecksum = (fileBuffer) => {
  const md = forge.md.sha256.create();
  md.update(fileBuffer.toString('binary'));
  return md.digest().toHex();
};

module.exports = {
  generateKeyPair,
  encryptWithPublicKey,
  decryptWithPrivateKey,
  generateChecksum,
};