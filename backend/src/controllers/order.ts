import { faker } from '@faker-js/faker';
import { NextFunction, Request, Response } from 'express';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

interface ICreateOrderBody {
  payment: 'card' | 'online';
  email: string;
  phone: string;
  address: string;
  total: number;
  items: string[];
}

const createOrder = async (
  req: Request<Record<string, never>, unknown, ICreateOrderBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { total, items } = req.body;

    const products = await Product.find({
      _id: {
        $in: items,
      },
    });

    const uniqueItemIds = [...new Set(items)];

    if (products.length !== uniqueItemIds.length) {
      throw new BadRequestError('Один или несколько товаров не найдены');
    }

    const unavailableProduct = products.find(
      (product) => product.price === null,
    );

    if (unavailableProduct) {
      throw new BadRequestError(
        `Товар «${unavailableProduct.title}» не продаётся`,
      );
    }

    const productsById = new Map(
      products.map((product) => [product._id.toString(), product]),
    );

    const calculatedTotal = items.reduce((sum, itemId) => {
      const product = productsById.get(itemId);

      return sum + (product?.price ?? 0);
    }, 0);

    if (calculatedTotal !== total) {
      throw new BadRequestError(
        'Сумма заказа не совпадает со стоимостью товаров',
      );
    }

    res.send({
      id: faker.string.uuid(),
      total: calculatedTotal,
    });
  } catch (error) {
    next(error);
  }
};

export default createOrder;
