import { Module } from '@nestjs/common';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Order } from './order.entity';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { ProductClient } from './product-client/product-client.service';
import { Product } from 'apps/product/src/product.entity';
import { OrderItem } from './order-item.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (
        config: ConfigService,
      ): Promise<TypeOrmModuleOptions> => {
        const dbConfig: TypeOrmModuleOptions = {
          type: 'postgres',
          host: config.get<string>('DB_HOST'),
          port: config.get<number>('DB_PORT'),
          username: config.get<string>('DB_USER'),
          password: config.get<string>('DB_PASS'),
          database: config.get<string>('DB_NAME'),
          entities: [Order, OrderItem, Product],
          synchronize: config.get<boolean>('DB_SYNC') ?? false,
          retryAttempts: config.get<number>('DB_RETRY_ATTEMPTS') ?? 10,
          retryDelay: config.get<number>('DB_RETRY_DELAY') ?? 3000,
          ssl: config.get<boolean>('DB_SSL') ?? false,
        };

        console.log('🔍 Order Service TypeORM DB Config:', dbConfig);
        return dbConfig;
      },
    }),

    TypeOrmModule.forFeature([Order, OrderItem]),
  ],
  controllers: [OrderController],
  providers: [OrderService, ProductClient],
})
export class OrderModule {}
