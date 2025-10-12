import { Injectable, HttpException, BadRequestException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ProductClient {
  private readonly baseUrl = 'http://product-service:3001/api/products';

  async getProduct(productId: number): Promise<any> {
    try {
      console.log('Fetching productId:', productId);

      if (!productId || isNaN(+productId)) {
        throw new BadRequestException('Invalid productId');
      }

      const response = await axios.get(`${this.baseUrl}/${productId}`);
      return response.data;
    } catch (error) {
      console.error(
        'ProductClient error:',
        error.response?.data || error.message,
      );
      throw new HttpException('Product not found or unreachable', 404);
    }
  }

  async decrementStock(productId: number, quantity: number): Promise<any> {
    try {
      const response = await axios.patch(
        `${this.baseUrl}/${productId}/decrement`,
        {
          quantity,
        },
      );
      return response.data;
    } catch (error) {
      throw new HttpException('Failed to decrement stock', 400);
    }
  }
}
