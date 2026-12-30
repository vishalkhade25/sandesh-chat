const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.log(err);
  }

  res
    .status(statusCode)
    .json({
      success: false,
      message: statusCode >= 500 ? "Something went wrong" : err.message,
    });
};

export default errorHandler;
