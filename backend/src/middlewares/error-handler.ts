import { NextFunction, Request, Response } from 'express';
import HttpError from '../errors/http-error';

const errorHandler = (
  error: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const { statusCode = 500, message } = error;

  if (statusCode === 500) {
    res.status(500).send({
      message: 'На сервере произошла ошибка',
    });

    return;
  }

  res.status(statusCode).send({
    message,
  });
};

export default errorHandler;
