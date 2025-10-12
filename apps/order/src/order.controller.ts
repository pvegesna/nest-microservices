import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ProductClient } from './product-client/product-client.service';
import { ParseIntPipe } from '@nestjs/common';
import { OrderItemInput } from './order-item.interface';
import { Product } from 'apps/product/src/product.entity';

@Controller('orders')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly productClient: ProductClient,
  ) {}

  @Post()
  async create(@Body() dto: CreateOrderDto) {
    const itemsWithDetails: OrderItemInput[] = [];

    for (const item of dto.items) {
      console.log('Incoming DTO in Controller:', dto);

      console.log('Fetching productId:', item.productId);
      if (!item.productId || isNaN(+item.productId)) {
        throw new BadRequestException('Invalid productId');
      }

      const product: Product = await this.productClient.getProduct(
        item.productId,
      );

      if (!product || product.stock < item.quantity) {
        throw new BadRequestException(
          `Product ${item.productId} not found or insufficient stock`,
        );
      }

      itemsWithDetails.push({
        product,
        quantity: item.quantity,
        totalPrice: product.price * item.quantity,
      });
    }

    const totalPrice = itemsWithDetails.reduce(
      (sum, item) => sum + item.totalPrice,
      0,
    );

    return this.orderService.create({
      items: itemsWithDetails.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
      totalPrice,
    });
  }

  @Get()
  findAll() {
    return this.orderService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOrderDto) {
    return this.orderService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.remove(id);
  }

  @Get('health')
  health() {
    return { status: 'Order service is healthy' };
  }
}
