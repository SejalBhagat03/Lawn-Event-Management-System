/**
 * logger.js
 * 
 * Reusable utility that prevents non-essential console output in production
 * while keeping full visibility in development.
 */

const logger = {
  /**
   * Standard logs (info, debug, trace). 
   * These are HIDDEN in production.
   */
  log: (...args) => {
    if (process.env.NODE_ENV !== 'production') {
      console.log(...args);
    }
  },

  /**
   * Success messages or important info. 
   * These are HIDDEN in production.
   */
  info: (...args) => {
    if (process.env.NODE_ENV !== 'production') {
      console.info(...args);
    }
  },

  /**
   * Critical errors. 
   * These are ALWAYS visible to help diagnose server crashes.
   */
  error: (...args) => {
    console.error(...args);
  },

  /**
   * Warnings. 
   * These are ALWAYS visible.
   */
  warn: (...args) => {
    console.warn(...args);
  }
};

module.exports = logger;
