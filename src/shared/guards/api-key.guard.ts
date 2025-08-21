import { CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common'
import { TokenService } from '../services/token.service'
import envConfig from '../config'

export class ApiKeyGuard implements CanActivate {
    constructor(private readonly tokenService: TokenService) {}
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest()
        const xApiKey = request.headers['x-api-key']
        if (xApiKey !== envConfig.SECRET_API_KEY) {
            throw new UnauthorizedException()
        }
        return true
    }
}