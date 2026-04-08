import {
  STORAGE_DISK_DIR,
  STORAGE_DRIVER,
  STORAGE_S3_ACCESS_KEY_ID,
  STORAGE_S3_BUCKET,
  STORAGE_S3_ENDPOINT,
  STORAGE_S3_FORCE_PATH_STYLE,
  STORAGE_S3_PREFIX,
  STORAGE_S3_REGION,
  STORAGE_S3_SECRET_ACCESS_KEY,
} from '#config'

import { DiskStorage } from './disk-storage.js'
import { S3Storage } from './s3-storage.js'

export async function createStorage() {
  const driver = String(STORAGE_DRIVER || 'disk').toLowerCase()

  if (driver === 's3') {
    if (!STORAGE_S3_BUCKET) throw new Error('STORAGE_S3_BUCKET is required when STORAGE_DRIVER=s3')
    if (!STORAGE_S3_REGION) throw new Error('STORAGE_S3_REGION is required when STORAGE_DRIVER=s3')

    let S3Client
    try {
      ;({ S3Client } = await import('@aws-sdk/client-s3'))
    } catch {
      throw new Error(
        'S3 storage selected but @aws-sdk/client-s3 is not installed. Run: npm i @aws-sdk/client-s3'
      )
    }

    const client = new S3Client({
      region: STORAGE_S3_REGION,
      endpoint: STORAGE_S3_ENDPOINT || undefined,
      forcePathStyle: STORAGE_S3_FORCE_PATH_STYLE,
      credentials:
        STORAGE_S3_ACCESS_KEY_ID && STORAGE_S3_SECRET_ACCESS_KEY
          ? {
              accessKeyId: STORAGE_S3_ACCESS_KEY_ID,
              secretAccessKey: STORAGE_S3_SECRET_ACCESS_KEY,
            }
          : undefined,
    })

    return new S3Storage({
      client,
      bucket: STORAGE_S3_BUCKET,
      prefix: STORAGE_S3_PREFIX,
    })
  }

  return new DiskStorage({ baseDir: STORAGE_DISK_DIR })
}

export const storage = await createStorage()

export { DiskStorage } from './disk-storage.js'
export { S3Storage } from './s3-storage.js'
