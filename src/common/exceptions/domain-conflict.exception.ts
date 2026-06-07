import { ConflictException } from '@nestjs/common';

export class DomainConflictException extends ConflictException {
  constructor(message: string) {
    super(message);
  }
}
