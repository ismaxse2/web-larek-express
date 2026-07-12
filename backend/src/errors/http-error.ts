interface HttpError extends Error {
  statusCode?: number;
}

export default HttpError;
