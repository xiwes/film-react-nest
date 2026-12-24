import { Injectable, LoggerService } from '@nestjs/common';
import { errorReplacer } from './error-replacer';

@Injectable()
export class TskvLogger implements LoggerService {
  private stringify(value: unknown): string {
    return typeof value === 'string'
      ? value
      : JSON.stringify(value, errorReplacer);
  }

  private escapeKey(key: string): string {
    return this.escapeValue(key).replace(/=/g, '\\=');
  }

  private escapeValue(value: string): string {
    return value
      .replace(/\\/g, '\\\\')
      .replace(/\t/g, '\\t')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r');
  }

  formatMessage(level: string, message: unknown, ...optionalParams: unknown[]) {
    const record: Record<string, string> = {
      level,
      message: this.stringify(message),
      optionalParams: this.stringify(optionalParams),
    };

    return Object.entries(record)
      .map(
        ([key, value]) => `${this.escapeKey(key)}=${this.escapeValue(value)}`,
      )
      .join('\t');
  }

  log(message: unknown, ...optionalParams: unknown[]) {
    console.log(this.formatMessage('log', message, ...optionalParams));
  }

  error(message: unknown, ...optionalParams: unknown[]) {
    console.error(this.formatMessage('error', message, ...optionalParams));
  }

  warn(message: unknown, ...optionalParams: unknown[]) {
    console.warn(this.formatMessage('warn', message, ...optionalParams));
  }

  debug(message: unknown, ...optionalParams: unknown[]) {
    console.log(this.formatMessage('debug', message, ...optionalParams));
  }

  verbose(message: unknown, ...optionalParams: unknown[]) {
    console.log(this.formatMessage('verbose', message, ...optionalParams));
  }

  fatal(message: unknown, ...optionalParams: unknown[]) {
    console.error(this.formatMessage('fatal', message, ...optionalParams));
  }
}
