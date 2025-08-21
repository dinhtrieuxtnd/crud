import {
    Body,
    ClassSerializerInterceptor,
    Controller,
    Post,
    SerializeOptions,
    UseGuards,
    UseInterceptors
} from '@nestjs/common'
import { AuthService } from 'src/routes/auth/auth.service'
import {
    LoginBodyDto,
    LoginResDto,
    RefreshTokenBodyDto,
    RefreshTokenResDto,
    RegisterBodyDto,
    RegisterResDto,
} from './auth.dto'
import {AccessTokenGuard} from "../../shared/guards/access-token.guard";

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @SerializeOptions({ type: RegisterResDto })
    @Post('register')
    async register(@Body() body: RegisterBodyDto) {
        // console.log('controller ...')
        // return new RegisterResDto(await this.authService.register(body))
        return await this.authService.register(body)
    }

    @Post('login')
    async login(@Body() body: LoginBodyDto) {
        return new LoginResDto(await this.authService.login(body))
    }

    @UseGuards(AccessTokenGuard)
    @Post('refresh-token')
    async refreshToken(@Body() body: RefreshTokenBodyDto) {
        return new RefreshTokenResDto(await this.authService.refreshToken(body.refreshToken))
    }
}
