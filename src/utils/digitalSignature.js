const forge = require('node-forge');

// Sign data using RSA private key
const signData = (privateKeyPem, data) => {
  const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
  const md = forge.md.sha256.create();
  md.update(data, 'utf8');
  const signature = privateKey.sign(md);
  return forge.util.encode64(signature);
};

// Verify signature using RSA public key
const verifySignature = (publicKeyPem, data, signatureBase64) => {
  try {
    const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
    const md = forge.md.sha256.create();
    md.update(data, 'utf8');
    const signature = forge.util.decode64(signatureBase64);
    return publicKey.verify(md.digest().bytes(), signature);
  } catch (error) {
    return false;
  }
};

module.exports = { signData, verifySignature };