export const STORAGE_DRIVER = process.env.STORAGE_DRIVER ?? 'disk'

export const STORAGE_DISK_DIR = process.env.STORAGE_DISK_DIR ?? 'storage'

export const STORAGE_S3_REGION = process.env.STORAGE_S3_REGION ?? ''
export const STORAGE_S3_BUCKET = process.env.STORAGE_S3_BUCKET ?? ''
export const STORAGE_S3_ENDPOINT = process.env.STORAGE_S3_ENDPOINT ?? ''
export const STORAGE_S3_FORCE_PATH_STYLE = (process.env.STORAGE_S3_FORCE_PATH_STYLE ?? 'false').toLowerCase() === 'true'
export const STORAGE_S3_ACCESS_KEY_ID = process.env.STORAGE_S3_ACCESS_KEY_ID ?? ''
export const STORAGE_S3_SECRET_ACCESS_KEY = process.env.STORAGE_S3_SECRET_ACCESS_KEY ?? ''
export const STORAGE_S3_PREFIX = process.env.STORAGE_S3_PREFIX ?? ''
