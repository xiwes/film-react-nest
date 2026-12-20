import { createLogger } from './logger.factory';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TskvLogger } from './tskv.logger';

describe('createLogger', () => {
  it('should return JsonLogger for "json"', () => {
    expect(createLogger('json')).toBeInstanceOf(JsonLogger);
  });

  it('should return TskvLogger for "tskv"', () => {
    expect(createLogger('tskv')).toBeInstanceOf(TskvLogger);
  });

  it('should return DevLogger for "dev"', () => {
    expect(createLogger('dev')).toBeInstanceOf(DevLogger);
  });

  it('should return DevLogger by default if the type is unknown or missing', () => {
    expect(createLogger('unknown')).toBeInstanceOf(DevLogger);
    expect(createLogger()).toBeInstanceOf(DevLogger);
  });
});
