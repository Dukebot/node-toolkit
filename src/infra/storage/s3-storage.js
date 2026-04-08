/**
 * Thin storage adapter around AWS S3 client.
 *
 * Note: requires @aws-sdk/client-s3 installed when used.
 */
export class S3Storage {
  constructor({ client, bucket, prefix = '' } = {}) {
    if (!client) throw new Error('S3Storage: client is required')
    if (!bucket) throw new Error('S3Storage: bucket is required')

    this.client = client
    this.bucket = bucket
    this.prefix = prefix.replace(/^\/+|\/+$/g, '')
  }

  buildKey(key) {
    return this.prefix ? `${this.prefix}/${key}` : key
  }

  async put(key, data, contentType) {
    const { PutObjectCommand } = await import('@aws-sdk/client-s3')
    const s3Key = this.buildKey(key)

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
        Body: data,
        ContentType: contentType,
      })
    )

    return { key: s3Key }
  }

  async get(key) {
    const { GetObjectCommand } = await import('@aws-sdk/client-s3')
    const s3Key = this.buildKey(key)

    const result = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
      })
    )

    return result.Body
  }

  async delete(key) {
    const { DeleteObjectCommand } = await import('@aws-sdk/client-s3')
    const s3Key = this.buildKey(key)

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
      })
    )

    return { key: s3Key, deleted: true }
  }

  async exists(key) {
    const { HeadObjectCommand } = await import('@aws-sdk/client-s3')
    const s3Key = this.buildKey(key)

    try {
      await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: s3Key,
        })
      )
      return true
    } catch {
      return false
    }
  }
}
