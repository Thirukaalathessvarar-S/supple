import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Testimonial } from './schema/testimonial.schema.js';
import { createTestimonialDto } from './dto/createTestimonial.dto.js';
import { User } from '../user/schema/user.schema.js';
import { HttpStatus } from '@nestjs/common';

// a shopper can share a new testimonial once this many days have passed since the last one
const TESTIMONIAL_COOLDOWN_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

@Injectable()
export class TestimonialService {
    constructor(
        @InjectModel(Testimonial.name) private testimonialModel: Model<Testimonial>,
        @InjectModel(User.name) private userModel: Model<User>,
    ){}

    async getAll(){
        const data = await this.testimonialModel.find();
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:data
        }
    }

    async getThree(){
        // only approved testimonials reach the home page , the newest three
        const filteredData = await this.testimonialModel.find({ status: 'approved' }).sort({ createdAt: -1 }).limit(3);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: filteredData,
        };
    }

    async updateStatus(id: string, status: 'approved' | 'rejected'){
        const testimonial = await this.testimonialModel.findByIdAndUpdate(id, { status }, { returnDocument: 'after' });
        if(!testimonial){
            throw new NotFoundException('Testimonial not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: testimonial,
            message: 'status updated',
        };
    }

    // when this shopper may post again , null when they may post now
    private async nextPostDate(userId: string): Promise<Date | null> {
        const latest = await this.testimonialModel.findOne({ user: userId }).sort({ createdAt: -1 }).select('createdAt');
        if(!latest){
            return null;
        }
        const nextDate = new Date(latest.createdAt.getTime() + TESTIMONIAL_COOLDOWN_DAYS * DAY);
        return nextDate.getTime() > Date.now() ? nextDate : null;
    }

    // the order page asks this before it opens the testimonial window , canAsk is false inside the 30 days and for a shopper who chose don't ask me again
    async getEligibility(currentUser: any){
        const user = await this.userModel.findById(currentUser.userId).select('testimonialPromptOff');
        if(!user){
            throw new NotFoundException('User not found');
        }
        const nextDate = await this.nextPostDate(currentUser.userId);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { canAsk: nextDate === null && !user.testimonialPromptOff, nextDate },
        };
    }

    // don't ask me again , it hides the window and the link for good , it does not stop a post
    async turnPromptOff(currentUser: any){
        const user = await this.userModel.findByIdAndUpdate(currentUser.userId, { testimonialPromptOff: true });
        if(!user){
            throw new NotFoundException('User not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            message: 'we will not ask again',
        };
    }

    async postTestimonial({location , rating, comment} : createTestimonialDto , currentUser: any){
        const user = await this.userModel.findById(currentUser.userId);
        if(!user){
            throw new NotFoundException('User not found');
        }

        const nextDate = await this.nextPostDate(currentUser.userId);
        if(nextDate){
            const when = nextDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            throw new HttpException(`You can share another testimonial on ${when}`, HttpStatus.TOO_MANY_REQUESTS);
        }

        const data = await this.testimonialModel.create({user:currentUser.userId, name:user.name, location,rating,comment});
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: data,
        };
    }
}
