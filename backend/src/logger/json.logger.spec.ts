import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('.formatMessage()', () => {
    it('should format the message as a JSON string with level, message and optionalParams', () => {
      expect(logger.formatMessage('log', 'hello', 'ctx', 42)).toBe(
        '{"level":"log","message":"hello","optionalParams":["ctx",42]}',
      );
    });

    it('should return empty optionalParams if none were passed', () => {
      expect(logger.formatMessage('log', 'hello')).toBe(
        '{"level":"log","message":"hello","optionalParams":[]}',
      );
    });

    it('should serialize objects as nested JSON', () => {
      expect(logger.formatMessage('log', { id: 1 })).toBe(
        '{"level":"log","message":{"id":1},"optionalParams":[]}',
      );
    });

    it('should serialize errors with name and message', () => {
      const parsed = JSON.parse(
        logger.formatMessage('error', new Error('boom')),
      );

      expect(parsed.message).toMatchObject({ name: 'Error', message: 'boom' });
    });
  });

  describe('log methods', () => {
    it.each([
      ['log', 'log'],
      ['debug', 'log'],
      ['verbose', 'log'],
      ['warn', 'warn'],
      ['error', 'error'],
      ['fatal', 'error'],
    ] as const)(
      '.%s() should write a JSON record with the right level to console.%s',
      (level, consoleMethod) => {
        const spy = jest.spyOn(console, consoleMethod).mockImplementation();

        logger[level]('msg', 'ctx');

        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(
          `{"level":"${level}","message":"msg","optionalParams":["ctx"]}`,
        );
      },
    );
  });
});
