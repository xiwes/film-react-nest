import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('.formatMessage()', () => {
    it('should separate fields with a tab and use key=value pairs', () => {
      expect(logger.formatMessage('log', 'hello', 'ctx')).toBe(
        'level=log\tmessage=hello\toptionalParams=["ctx"]',
      );
    });

    it('should return empty optionalParams if none were passed', () => {
      expect(logger.formatMessage('log', 'hello')).toBe(
        'level=log\tmessage=hello\toptionalParams=[]',
      );
    });

    it('should escape tabs, newlines and backslashes in values', () => {
      expect(logger.formatMessage('log', 'a\tb\nc\\d')).toBe(
        'level=log\tmessage=a\\tb\\nc\\\\d\toptionalParams=[]',
      );
    });

    it('should serialize non-string messages as strings', () => {
      expect(logger.formatMessage('log', { id: 1 })).toBe(
        'level=log\tmessage={"id":1}\toptionalParams=[]',
      );
    });

    it('should serialize errors with name and message', () => {
      const line = logger.formatMessage('error', new Error('boom'));

      expect(line).toContain('"name":"Error"');
      expect(line).toContain('"message":"boom"');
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
      '.%s() should write a TSKV record with the right level to console.%s',
      (level, consoleMethod) => {
        const spy = jest.spyOn(console, consoleMethod).mockImplementation();

        logger[level]('msg', 'ctx');

        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(
          `level=${level}\tmessage=msg\toptionalParams=["ctx"]`,
        );
      },
    );
  });
});
