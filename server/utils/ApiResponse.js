export class ApiResponse {
  constructor(
    statusCode,
    message = "somethings went wrong",
    data
  ) {
    this.statusCode = statusCode;
    this.message = message;
    this.success = statusCode < 400;
    this.data = data
  }
}


export class ApiError extends Error {
  constructor(
    statusCode,
    message = "something went wrong",
    errors = [],
    stack = ""
  ) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
    if (stack)
      this.stack = stack
    else
      Error.captureStackTrace(this, this.constructor)
  }
}
