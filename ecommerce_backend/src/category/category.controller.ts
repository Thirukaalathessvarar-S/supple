import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { CategoryService } from './category.service.js';
import { createCategoryDto, createCategorySchema } from './dto/createCategory.dto.js';
import { updateCategoryDto, updateCategorySchema } from './dto/updateCategory.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('category')
export class CategoryController {
    constructor(private categoryService: CategoryService) {}

    @Get()
    getAll() {
        return this.categoryService.findAll();
    }

    // above ':id' , otherwise ':id' catches "trending"
    @Get('trending')
    getTrending() {
        return this.categoryService.findTrending();
    }

    @Get(':id')
    getById(@Param('id' , {schema:idSchema}) id: string) {
        return this.categoryService.findOne(id);
    }

    @UseGuards(AdminGuard)
    @Post()
    postCategory(@Body({ schema: createCategorySchema }) dto: createCategoryDto) {
        return this.categoryService.createCategory(dto);
    }

    @UseGuards(AdminGuard)
    @Put(':id')
    updateCategory(@Param('id' , {schema:idSchema}) id: string, @Body({ schema: updateCategorySchema }) dto: updateCategoryDto) {
        return this.categoryService.updateCategory(id, dto);
    }

    @UseGuards(AdminGuard)
    @Delete(':id')
    deleteById(@Param('id' , {schema:idSchema}) id: string) {
        return this.categoryService.deleteCategory(id);
    }
}
