const LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  fatal: 50
}

const DEFAULT_CONTEXT = 'app'

export class Logger {
  constructor(options = {}) {
    this.level = options.level ?? 'info'
    this.context = options.context ?? DEFAULT_CONTEXT
    this.enabled = options.enabled ?? true
  }

  child(context) {
    return new Logger({
      level: this.level,
      enabled: this.enabled,
      context: context ?? this.context
    })
  }

  debug(message, meta) {
    this.log('debug', message, meta)
  }

  info(message, meta) {
    this.log('info', message, meta)
  }

  warn(message, meta) {
    this.log('warn', message, meta)
  }

  error(message, meta) {
    this.log('error', message, meta)
  }

  fatal(message, meta) {
    this.log('fatal', message, meta)
  }

  log(level, message, meta = {}) {
    if (!this.enabled || !this.shouldLog(level)) {
      return
    }

    const payload = {
      timestamp: new Date().toISOString(),
      level,
      context: this.context,
      message,
      ...this.normalizeMeta(meta)
    }

    const output = JSON.stringify(payload)
    this.getWriter(level)(output)
  }

  shouldLog(level) {
    const currentLevel = LEVELS[this.level] ?? LEVELS.info
    const targetLevel = LEVELS[level] ?? LEVELS.info

    return targetLevel >= currentLevel
  }

  getWriter(level) {
    if (level === 'debug') {
      return console.debug
    }

    if (level === 'warn') {
      return console.warn
    }

    if (level === 'error' || level === 'fatal') {
      return console.error
    }

    return console.info
  }

  normalizeMeta(meta) {
    if (meta instanceof Error) {
      return {
        error: this.serializeError(meta)
      }
    }

    if (meta?.error instanceof Error) {
      return {
        ...meta,
        error: this.serializeError(meta.error)
      }
    }

    return meta ?? {}
  }

  serializeError(error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack
    }
  }
}
