import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';
import { FilmsListDto, FilmScheduleDto } from './dto/films.dto';

describe('FilmsController', () => {
  let filmsController: FilmsController;
  let filmsService: FilmsService;

  const filmsServiceMock = {
    getAllFilms: jest.fn(),
    getSchedule: jest.fn(),
  };

  const filmsList: FilmsListDto = {
    total: 1,
    items: [
      {
        id: 'film-1',
        rating: 8.5,
        director: 'Director',
        tags: ['drama'],
        title: 'Title',
        about: 'About',
        description: 'Description',
        image: '/image.jpg',
        cover: '/cover.jpg',
      },
    ],
  };

  const schedule: FilmScheduleDto = {
    total: 1,
    items: [
      {
        id: 'session-1',
        daytime: '2024-06-28T10:00:53+03:00',
        hall: 2,
        rows: 5,
        seats: 10,
        price: 350,
        taken: ['1:2'],
      },
    ],
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [FilmsService],
    })
      .overrideProvider(FilmsService)
      .useValue(filmsServiceMock)
      .compile();

    filmsController = moduleRef.get<FilmsController>(FilmsController);
    filmsService = moduleRef.get<FilmsService>(FilmsService);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('.getAll()', () => {
    it('should call FilmsService.getAllFilms() once and return its result', async () => {
      filmsServiceMock.getAllFilms.mockResolvedValue(filmsList);

      const result = await filmsController.getAll();

      expect(filmsService.getAllFilms).toHaveBeenCalledTimes(1);
      expect(filmsService.getAllFilms).toHaveBeenCalledWith();
      expect(result).toEqual(filmsList);
    });

    it('should return an empty list if there are no films', async () => {
      filmsServiceMock.getAllFilms.mockResolvedValue({ total: 0, items: [] });

      const result = await filmsController.getAll();

      expect(result).toEqual({ total: 0, items: [] });
    });
  });

  describe('.getSchedule()', () => {
    it('should call FilmsService.getSchedule() with the film id and return its result', async () => {
      filmsServiceMock.getSchedule.mockResolvedValue(schedule);

      const result = await filmsController.getSchedule('film-1');

      expect(filmsService.getSchedule).toHaveBeenCalledTimes(1);
      expect(filmsService.getSchedule).toHaveBeenCalledWith('film-1');
      expect(result).toEqual(schedule);
    });

    it('should pass through the error if the film is not found', async () => {
      filmsServiceMock.getSchedule.mockRejectedValue(
        new NotFoundException('Film with id unknown not found'),
      );

      await expect(filmsController.getSchedule('unknown')).rejects.toThrow(
        NotFoundException,
      );
      expect(filmsService.getSchedule).toHaveBeenCalledWith('unknown');
    });
  });
});
