import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderItem } from './order-item.entity';
import { ProductClient } from './product-client/product-client.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    private readonly productClient: ProductClient,
  ) {}

  // 🆕 Create a new order
  async create(dto: CreateOrderDto): Promise<Order> {
    console.log('Incoming DTO in Service:', dto);

    const items: OrderItem[] = [];
    let orderTotal = 0;

    for (const entry of dto.items) {
      console.log('Fetching productId:', entry.productId);
      if (!entry.productId || isNaN(+entry.productId)) {
        throw new BadRequestException('Invalid productId');
      }

      const product = await this.productClient.getProduct(entry.productId);

      const itemTotal = product.price * entry.quantity;
      orderTotal += itemTotal;

      const item = this.orderItemRepo.create({
        product: { id: entry.productId }, // or use full product entity
        quantity: entry.quantity,
        totalPrice: itemTotal,
      });

      items.push(item);
    }

    const order = this.repo.create({
      items,
      totalPrice: orderTotal,
    });

    return this.repo.save(order);
  }

  // 📋 Get all orders
  async findAll(): Promise<Order[]> {
    return this.repo.find({
      relations: ['items', 'items.product'], // if you want full product details
      select: {
        id: true,
        totalPrice: true,
        items: {
          product: {
            id: true, // ✅ productId
          },
          quantity: true,
          totalPrice: true,
        },
      },
    });
  }

  // 🔍 Get a single order by ID
  async findOne(id: number): Promise<Order> {
    const order = await this.repo.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }

  // ✏️ Update an order
  async update(id: number, dto: UpdateOrderDto): Promise<Order> {
    const order = await this.findOne(id);
    Object.assign(order, dto);
    return this.repo.save(order);
  }

  // ❌ Delete an order
  async remove(id: number): Promise<void> {
    const order = await this.findOne(id);
    await this.repo.remove(order);
  }
}
