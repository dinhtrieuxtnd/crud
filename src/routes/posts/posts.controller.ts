import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common'
import { PostsService } from 'src/routes/posts/posts.service'
// import { AccessTokenGuard } from '../../shared/guards/access-token.guard'
// import { ApiKeyGuard } from '../../shared/guards/api-key.guard'
import { Auth } from '../../shared/decorators/auth.decorator'
import { AuthType, ConditionGuard } from '../../shared/constants/auth.constant'
import { AuthenticationGuard } from '../../shared/guards/authentication.guard'

@Controller('posts')
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    // @UseGuards(AccessTokenGuard)
    // @UseGuards(ApiKeyGuard)
    @Auth([AuthType.Bearer, AuthType.ApiKey], { condition: ConditionGuard.Or })
    @UseGuards(AuthenticationGuard)
    @Get()
    getPosts() {
        return this.postsService.getPosts()
    }

    @Post()
    createPost(@Body() body: any) {
        return this.postsService.createPost(body)
    }

    @Get(':id')
    getPost(@Param('id') id: string) {
        return this.postsService.getPost(id)
    }

    @Put(':id')
    updatePost(@Body() body: any, @Param('id') id: string) {
        return this.postsService.updatePost(id, body)
    }

    @Delete(':id')
    deletePost(@Param('id') id: string) {
        return this.postsService.deletePost(id)
    }
}
