import { Injectable, Logger } from '@nestjs/common';
import { AuditLog } from '../schemas/audit-log.schema';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  record(log: AuditLog): void {
    this.logger.debug(`Audit event: ${log.action} ${log.resource}`);
  }
}
