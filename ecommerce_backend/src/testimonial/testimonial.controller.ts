import { Body, Controller, Param } from '@nestjs/common';
import { Get, Post , Put , Req } from '@nestjs/common';
import { TestimonialService } from './testimonial.service.js';
import { createTestimonialDto, createTestimonialSchema } from './dto/createTestimonial.dto.js';
import { updateTestimonialStatusDto, updateTestimonialStatusSchema } from './dto/updateTestimonialStatus.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('testimonial')
export class TestimonialController {
    constructor(private testimonialService : TestimonialService){}

    // every status , so admins only (the home page reads approved ones from /latest)
    @UseGuards(AdminGuard)
    @Get()
    getAll(){
        return this.testimonialService.getAll();
    }

    @Get('latest')
    getLatest(){
        return this.testimonialService.getThree();
    }

    // true when 30 days have passed since this shopper's last testimonial and they did not choose don't ask me again
    @UseGuards(JwtAuthGuard)
    @Get('eligibility')
    getEligibility(@Req() req: any){
        return this.testimonialService.getEligibility(req.user);
    }

    // don't ask me again , saved on the account so every browser agrees
    @UseGuards(JwtAuthGuard)
    @Put('prompt-off')
    turnPromptOff(@Req() req: any){
        return this.testimonialService.turnPromptOff(req.user);
    }

    @UseGuards(JwtAuthGuard)
    @Post()
    postTestimonial(@Body({schema:createTestimonialSchema}) dto:createTestimonialDto , @Req() req: any){
        return this.testimonialService.postTestimonial(dto,req.user);
    }

    @UseGuards(AdminGuard)
    @Put(':id/status')
    updateStatus(@Param('id' , {schema:idSchema}) id: string, @Body({ schema: updateTestimonialStatusSchema }) dto: updateTestimonialStatusDto){
        return this.testimonialService.updateStatus(id, dto.status);
    }

}
