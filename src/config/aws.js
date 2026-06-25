const AWS = require('aws-sdk');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

const uploadToS3 = async (fileBuffer, fileName, mimeType) => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: `uploads/${fileName}`,
    Body: fileBuffer,
    ContentType: mimeType,
    ServerSideEncryption: 'AES256',
  };
  const result = await s3.upload(params).promise();
  return result.Location;
};

const deleteFromS3 = async (fileName) => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: `uploads/${fileName}`,
  };
  await s3.deleteObject(params).promise();
};

const getSignedUrl = (fileName, expiresIn = 3600) => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: `uploads/${fileName}`,
    Expires: expiresIn,
  };
  return s3.getSignedUrl('getObject', params);
};

module.exports = { s3, uploadToS3, deleteFromS3, getSignedUrl };