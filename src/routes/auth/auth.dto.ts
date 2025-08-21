import { IsNumber, IsString, Length } from 'class-validator'
import { Exclude, Expose, Type } from 'class-transformer'
import { SuccessResDto } from '../../shared/share.dto'
import { Match } from '../../shared/decorators/custom-validator.decorator'

export class LoginBodyDto {
    @IsString()
    email: string

    @IsString()
    @Length(6, 20, { message: 'Mật khẩu phải từ 6 đến 20 ký tự' })
    password: string
}

export class LoginResDto {
    @IsString() accessToken: string
    @IsString() refreshToken: string

    constructor(partial: Partial<LoginResDto>) {
        Object.assign(this, partial)
    }
}

export class RegisterBodyDto extends LoginBodyDto {
    @IsString({ message: 'Tên phải là chuỗi' })
    name: string

    @IsString()
    @Match('password')
    confirmPassword: string
}

class RegisterData {
    constructor(partial: Partial<RegisterData>) {
        Object.assign(this, partial)
    }

    @IsNumber() id: number
    @IsString() name: string
    @IsString() email: string
    @Exclude() password: string
    createdAt: Date
    updatedAt: Date

    @Expose()
    get emailName() {
        return `${this.name} <${this.email}>`
    }
}

export class RegisterResDto extends SuccessResDto {
    @Type(() => RegisterData)
    data: RegisterData

    constructor(partial: Partial<RegisterResDto>) {
        super(partial)
        Object.assign(this, partial)
    }
}

export class RefreshTokenBodyDto {
    @IsString() refreshToken: string
}

export class RefreshTokenResDto extends LoginResDto {}
