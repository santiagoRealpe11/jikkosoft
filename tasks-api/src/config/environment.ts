export const environment = {
  production: process.env.NODE_ENV === 'production',
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  aws: {
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};
