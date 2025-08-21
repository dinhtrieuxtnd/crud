import { ConflictException, Injectable, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { HashingService } from 'src/shared/services/hashing.service'
import { PrismaService } from 'src/shared/services/prisma.service'
import { LoginBodyDto } from './auth.dto'
import { TokenService } from '../../shared/services/token.service'
import { isNotFoundPrismaError, isUniqueConstraintPrismaError } from '../../shared/helpers'

@Injectable()
export class AuthService {
    constructor(
        private readonly hashingService: HashingService,
        private readonly prismaService: PrismaService,
        private readonly tokenService: TokenService,
    ) {}

    async register(body: any) {
        try {
            const hashedPassword = await this.hashingService.hash(body.password)
            const user = await this.prismaService.user.create({
                data: {
                    email: body.email,
                    password: hashedPassword,
                    name: body.name,
                },
            })
            return user
        } catch (error) {
            if (isUniqueConstraintPrismaError(error)) {
                throw new ConflictException('Email already exists')
            }
            throw error
        }
    }

    async login(body: LoginBodyDto) {
        const user = await this.prismaService.user.findUnique({
            where: {
                email: body.email,
            },
        })
        if (!user) {
            throw new UnauthorizedException('Account is not exist')
        }

        const isPasswordMatch = await this.hashingService.compare(body.password, user.password)
        if (!isPasswordMatch) {
            throw new UnprocessableEntityException([
                {
                    field: 'password',
                    error: 'Passwords is incorrect',
                },
            ])
        }

        const token = await this.generateTokens({ userId: user.id })
        return token
    }

    async generateTokens(payload: { userId: number }) {
        const [accessToken, refreshToken] = await Promise.all([
            this.tokenService.signAccessToken(payload),
            this.tokenService.signRefreshToken(payload),
        ])
        const decodedRefreshToken = await this.tokenService.verifyRefreshToken(refreshToken)
        await this.prismaService.refreshToken.create({
            data: {
                userId: payload.userId,
                token: refreshToken,
                expiresAt: new Date(decodedRefreshToken.exp * 1000),
            },
        })
        return { accessToken, refreshToken }
    }

    async refreshToken(refreshToken: string) {
        try {
            const { userId } = await this.tokenService.verifyRefreshToken(refreshToken)
            await this.prismaService.refreshToken.findUniqueOrThrow({
                where: {
                    token: refreshToken,
                },
            })
            await this.prismaService.refreshToken.delete({
                where: {
                    token: refreshToken,
                },
            })
            return await this.generateTokens({ userId })
        } catch (error) {
            if (isNotFoundPrismaError(error)) {
                throw new UnauthorizedException('Refresh token has been revoked')
            }
            throw new UnauthorizedException(error)
        }
    }
}
