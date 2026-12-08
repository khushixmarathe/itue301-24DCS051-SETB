const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedNs = process.hrtime.bigint() - startTime;
    const elapsedMs = (Number(elapsedNs) / 1e6).toFixed(2);
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${elapsedMs} ms]`);
  });

  next();
};

module.exports = requestLogger;
