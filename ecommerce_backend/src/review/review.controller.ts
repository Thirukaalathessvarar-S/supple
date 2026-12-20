import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ReviewService } from './review.service.js';
import { createReviewDto, createReviewSchema } from './dto/createReview.dto.js';
import { updateReviewDto, updateReviewSchema } from './dto/updateReview.dto.js';
import { updateReviewStatusDto, updateReviewStatusSchema } from './dto/updateReviewStatus.dto.js';
import { updateReviewsStatusDto, updateReviewsStatusSchema } from './dto/updateReviewsStatus.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('review')
export class ReviewController {
    constructor(private reviewService: ReviewService) {}

    // every status and the reviewer emails , so admins only (the shop reads approved reviews from /product)
    @UseGuards(AdminGuard)
    @Get()
    getAll() {
        return this.reviewService.findAll();
    }

    // public , the home page reviews , above ':id' , otherwise ':id' catches "latest"
    @Get('latest')
    getLatest() {
        return this.reviewService.findLatest();
    }

    @UseGuards(AdminGuard)
    @Get(':id')
    getById(@Param('id' , {schema:idSchema}) id: string) {
        return this.reviewService.findOne(id);
    }

    // req.user is the logged in user { userId, role }, set by JwtAuthGuard
    @UseGuards(JwtAuthGuard)
    @Post()
    postReview(@Body({ schema: createReviewSchema }) dto: createReviewDto, @Req() req: any) {
        return this.reviewService.createReview(dto, req.user);
    }

    // many at once , above ':id' , otherwise ':id' catches "status"
    @UseGuards(AdminGuard)
    @Put('status')
    updateManyStatus(@Body({ schema: updateReviewsStatusSchema }) dto: updateReviewsStatusDto) {
        return this.reviewService.updateManyStatus(dto.ids, dto.status);
    }

    @UseGuards(AdminGuard)
    @Put(':id/status')
    updateStatus(@Param('id' , {schema:idSchema}) id: string, @Body({ schema: updateReviewStatusSchema }) dto: updateReviewStatusDto) {
        return this.reviewService.updateStatus(id, dto.status);
    }

    @UseGuards(JwtAuthGuard)
    @Put(':id')
    updateReview(@Param('id' , {schema:idSchema}) id: string, @Body({ schema: updateReviewSchema }) dto: updateReviewDto, @Req() req: any) {
        return this.reviewService.updateReview(id, dto, req.user);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    deleteById(@Param('id' , {schema:idSchema}) id: string, @Req() req: any) {
        return this.reviewService.deleteReview(id, req.user);
    }
}
