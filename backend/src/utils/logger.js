// A simple wrapper that can be expanded later to use Winston or Pino for production logging
const logger = {
  info: (message, meta = {}) => {
    console.log(JSON.stringify({ level: 'info', message, timestamp: new Date(), ...meta }));
  },
  error: (message, meta = {}) => {
    console.error(JSON.stringify({ level: 'error', message, timestamp: new Date(), ...meta }));
  },
  warn: (message, meta = {}) => {
    console.warn(JSON.stringify({ level: 'warn', message, timestamp: new Date(), ...meta }));
  },
  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(JSON.stringify({ level: 'debug', message, timestamp: new Date(), ...meta }));
    }
  }
};

module.exports = logger;
