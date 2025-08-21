import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { AUTH_TYPE_KEY } from '../decorators/auth.decorator'

@Injectable()
export class AuthenticationGuard implements CanActivate {
    constructor(private refletor: Reflector) {}
    canActivate(context: ExecutionContext): boolean {
        const authTypeValue = this.refletor.getAllAndOverride<boolean>(AUTH_TYPE_KEY, [
            context.getHandler(),
            context.getClass(),
        ])
        console.log('authTypeValue', authTypeValue)
        return true;
    }
}