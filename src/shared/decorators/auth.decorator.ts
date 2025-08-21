import { AuthTypeType, ConditionGuardType } from '../constants/auth.constant'
import { SetMetadata } from '@nestjs/common'

export const AUTH_TYPE_KEY = 'authType'

export const Auth = (authTypes: AuthTypeType[], option: {condition: ConditionGuardType}) => {
    return SetMetadata(AUTH_TYPE_KEY, { authTypes, option })
}
