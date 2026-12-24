import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { CreateOrderDto, OrderListDto } from './dto/order.dto';

describe('OrderController', () => {
  let orderController: OrderController;
  let orderService: OrderService;

  const orderServiceMock = {
    createOrder: jest.fn(),
  };

  const order: CreateOrderDto = {
    email: 'test@example.com',
    phone: '+79001234567',
    tickets: [
      {
        film: 'film-1',
        session: 'session-1',
        daytime: '2024-06-28T10:00:53+03:00',
        row: 2,
        seat: 3,
        price: 350,
      },
    ],
  };

  const orderResult: OrderListDto = {
    total: 1,
    items: [{ ...order.tickets[0], id: 'ticket-1' }],
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [OrderService],
    })
      .overrideProvider(OrderService)
      .useValue(orderServiceMock)
      .compile();

    orderController = moduleRef.get<OrderController>(OrderController);
    orderService = moduleRef.get<OrderService>(OrderService);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('.create()', () => {
    it('should call OrderService.createOrder() with the order and return its result', async () => {
      orderServiceMock.createOrder.mockResolvedValue(orderResult);

      const result = await orderController.create(order);

      expect(orderService.createOrder).toHaveBeenCalledTimes(1);
      expect(orderService.createOrder).toHaveBeenCalledWith(order);
      expect(result).toEqual(orderResult);
    });

    it('should pass through the error if the order is invalid', async () => {
      orderServiceMock.createOrder.mockRejectedValue(
        new BadRequestException('Seat 2:3 is already taken'),
      );

      await expect(orderController.create(order)).rejects.toThrow(
        BadRequestException,
      );
      expect(orderService.createOrder).toHaveBeenCalledWith(order);
    });
  });
});
