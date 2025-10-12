import { Product } from 'apps/product/src/product.entity';

export interface OrderItemInput {
  product: Product;
  quantity: number;
  totalPrice: number;
}
