import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { ProductClient } from './product-client/product-client.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Controller('orders')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly productClient: ProductClient,
  ) {}

  // 🆕 Create a new order
  @Post()
  async create(@Body() dto: CreateOrderDto) {
    const product = await this.productClient.getProduct(dto.productId);

    if (!product) {
      throw new BadRequestException('Product not found');
    }

    if (product.stock < dto.quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    const totalPrice = product.price * dto.quantity;

    // Optionally decrement stock via Product Service
    await this.productClient.decrementStock(dto.productId, dto.quantity);

    return this.orderService.create({ ...dto, totalPrice });
  }

  // 📋 Get all orders
  @Get()
  async findAll() {
    return this.orderService.findAll();
  }

  // 🔍 Get a single order by ID
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(id);
  }

  // ✏️ Update an order
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderDto,
  ) {
    return this.orderService.update(id, dto);
  }

  // ❌ Delete an order
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.remove(id);
  }

  // ❤️ Health check
  @Get('health')
  health() {
    return { status: 'Order service is healthy' };
  }
}
