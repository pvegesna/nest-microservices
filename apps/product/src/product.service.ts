import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './product.entity';

@Injectable()
export class ProductService {
  constructor(@InjectRepository(Product) private repo: Repository<Product>) {}

  create(dto: CreateProductDto) {
    return this.repo.save(this.repo.create(dto));
  }

  async findAll({
    page = 1,
    limit = 10,
    search,
    sortBy = 'id',
    sortOrder = 'ASC',
  }: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }) {
    const query = this.repo.createQueryBuilder('product');

    if (search) {
      query.where(
        'product.name ILIKE :search OR product.description ILIKE :search',
        {
          search: `%${search}%`,
        },
      );
    }

    const validSortFields: (keyof Product)[] = ['id', 'name', 'price', 'stock'];
    const safeSortBy: keyof Product = validSortFields.includes(
      sortBy as keyof Product,
    )
      ? (sortBy as keyof Product)
      : 'id';

    query.orderBy(`product.${safeSortBy}`, sortOrder);
    query.skip((page - 1) * limit).take(limit);

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  update(id: number, dto: UpdateProductDto) {
    return this.repo.save({ ...dto, id });
  }

  remove(id: number) {
    return this.repo.delete(id);
  }

  async decrementStock(productId: number, quantity: number): Promise<Product> {
    const product = await this.repo.findOne({ where: { id: productId } });

    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for product ID ${productId}`,
      );
    }

    product.stock -= quantity;
    return this.repo.save(product);
  }
}
