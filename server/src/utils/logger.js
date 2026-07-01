/**
 * Structured logger — uses console in development, JSON in production.
 * Drop-in compatible with winston / pino if you want to upgrade later.
 */

const IS_PROD = process.env.NODE_ENV === 'production';
const IS_TEST = process.env.NODE_ENV === 'test';

const LEVELS = { error: 0, warn: 1, info: 2, http: 3, debug: 4 };
const CURRENT_LEVEL = IS_PROD ? LEVELS.info : LEVELS.debug;

const colours = {
  reset: '\x1b[0m',
  red:   '\x1b[31m',
  yellow:'\x1b[33m',
  cyan:  '\x1b[36m',
  gray:  '\x1b[90m',
  white: '\x1b[37m',
};

const levelColour = {
  error: colours.red,
  warn:  colours.yellow,
  info:  colours.cyan,
  http:  colours.gray,
  debug: colours.gray,
};

function timestamp() {
  return new Date().toISOString();
}

function format(level, message, meta) {
  if (IS_PROD) {
    // Structured JSON — parseable by Datadog / Render log drains
    return JSON.stringify({
      ts: timestamp(),
      level,
      msg: message,
      ...(meta && Object.keys(meta).length ? { meta } : {}),
    });
  }
  const col = levelColour[level] || colours.white;
  const tag = `${col}[${level.toUpperCase().padEnd(5)}]${colours.reset}`;
  const ts  = `${colours.gray}${timestamp()}${colours.reset}`;
  const metaStr = meta && Object.keys(meta).length
    ? `\n${colours.gray}${JSON.stringify(meta, null, 2)}${colours.reset}`
    : '';
  return `${ts} ${tag} ${message}${metaStr}`;
}

function log(level, message, meta) {
  if (IS_TEST) return;                          // silence during tests
  if (LEVELS[level] > CURRENT_LEVEL) return;   // respect log level

  const output = format(level, message, meta);
  if (level === 'error' || level === 'warn') {
    console.error(output);
  } else {
    console.log(output);
  }
}

const logger = {
  error: (message, meta) => log('error', message, meta),
  warn:  (message, meta) => log('warn',  message, meta),
  info:  (message, meta) => log('info',  message, meta),
  http:  (message, meta) => log('http',  message, meta),
  debug: (message, meta) => log('debug', message, meta),

  /** Morgan stream adapter */
  stream: {
    write: (message) => log('http', message.trim()),
  },
};

export default logger;
