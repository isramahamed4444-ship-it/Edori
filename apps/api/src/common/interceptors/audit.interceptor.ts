import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AuditService } from '../../audit/audit.service';

const MUTATING_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;

    // Only audit mutating operations
    if (!MUTATING_METHODS.includes(method)) {
      return next.handle();
    }

    const userId = request.user?.id || null;
    const path = request.route?.path || request.url;
    const ip = request.ip || request.connection?.remoteAddress;

    return next.handle().pipe(
      tap((responseData) => {
        // Fire-and-forget audit log
        this.auditService
          .log({
            action: `${method} ${path}`,
            entityType: this.extractEntityType(path),
            entityId: request.params?.id || 'N/A',
            userId,
            metadata: {
              body: this.sanitizeBody(request.body),
              params: request.params,
              responseId: (responseData as Record<string, unknown>)?.id,
            },
            ipAddress: ip,
          })
          .catch((err) => console.error('Audit log failed:', err));
      }),
    );
  }

  private extractEntityType(path: string): string {
    const segments = path.split('/').filter(Boolean);
    // Return the main resource name (e.g., 'transactions', 'users')
    return segments.find((s) => !s.startsWith(':') && s !== 'api' && s !== 'admin') || 'unknown';
  }

  private sanitizeBody(body: Record<string, unknown>): Record<string, unknown> {
    if (!body) return {};
    const sanitized = { ...body };
    // Remove sensitive fields
    delete sanitized.password;
    delete sanitized.passwordHash;
    delete sanitized.otp;
    delete sanitized.token;
    delete sanitized.refreshToken;
    return sanitized;
  }
}
