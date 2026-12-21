import { Body, Controller, Query, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { Get , Post , Delete , Put , Param } from '@nestjs/common';
import { NotFoundException , HttpStatus } from '@nestjs/common';
import mongoose from 'mongoose';
import { createProductDto } from './dto/createProduct.dto.js';
import { createProductSchema } from './dto/createProduct.dto.js';
import { updateProductDto, updateProductSchema } from './dto/updateProductDto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { idsSchema } from '../common/schema/CheckIdsQuery.js';
import { categorySchema } from '../common/schema/checkParamCategory.js';
import { searchSchema } from '../common/schema/CheckSearchQuery.js';
import { selectSchema } from '../common/schema/CheckSelectQuery.js';
import { boughtTogetherLimitSchema } from '../common/schema/CheckLimitQuery.js';
import { skipSchema, pageLimitSchema } from '../common/schema/CheckPageQuery.js';
import { AdminGuard } from '../common/guards/admin.guard.js';
import { listAdminProductDto, listAdminProductSchema } from './dto/listAdminProduct.dto.js';
import { slugSchema } from '../common/schema/checkSlug.js';
import { importProductsDto, importProductsSchema } from './dto/importProducts.dto.js';

@Controller('product')
export class ProductController {
    constructor(private productService : ProductService){}

    @Get()
    getAll(){
        return this.productService.findAll();
    }

    

    // GET /product/category/smartphones?skip=0&limit=8 , skip and limit are optional
    @Get('/category/:category')
    getByCategory(@Param('category' , {schema:categorySchema}) category:string , @Query('skip' , { schema: skipSchema }) skip:number , @Query('limit' , { schema: pageLimitSchema }) limit?:number){
        return this.productService.findProductByCategory(category , skip , limit);
    }

    @Get('/search')
    getProductBySearch(@Query('search' ,  { schema: searchSchema }) search:string , @Query('skip' , { schema: skipSchema }) skip:number , @Query('limit' , { schema: pageLimitSchema }) limit?:number){
        return this.productService.searchProducts(search , skip , limit);
    }

    // GET /product/select?select=title,price
    @Get('/select')
    getProductsWithSelect(@Query('select' , { schema: selectSchema }) select:string){
        return this.productService.selectProducts(select);
    }

    // GET /product/related?ids=<id>,<id>&limit=4 , products like a cart or an order , sits above :id
    @Get('/related')
    getRelatedFor(@Query('ids' , { schema: idsSchema }) ids:string , @Query('limit' , { schema: boughtTogetherLimitSchema }) limit:number){
        return this.productService.findRelatedFor(ids , limit);
    }

    // GET /product/admin?page=1&limit=8&search=desk&category=<id>&stock=low , sits above :id
    @UseGuards(AdminGuard)
    @Get('/admin')
    getAdminPage(@Query({ schema: listAdminProductSchema }) query: listAdminProductDto){
        return this.productService.findAdminPage(query);
    }

    // GET /product/:id/bought-together?limit=4
    // the readable product address , above '/:id'
    @Get('/slug/:slug')
    getBySlug(@Param('slug' , {schema:slugSchema}) slug:string){
        return this.productService.findBySlug(slug);
    }

    @Get('/:id/bought-together')
    getBoughtTogether(@Param('id' , {schema:idSchema}) id:string , @Query('limit' , { schema: boughtTogetherLimitSchema }) limit:number){
        return this.productService.findBoughtTogether(id , limit);
    }

    @Get('/:id')
    getById(@Param('id' , {schema:idSchema}) id:string){
        return this.productService.findOne(id);
    }

    // POST /product/import { csv , dryRun } , dryRun true only checks the rows
    @UseGuards(AdminGuard)
    @Post('/import')
    importProducts(@Body({schema:importProductsSchema}) dto: importProductsDto){
        return this.productService.importProducts(dto);
    }

    @UseGuards(AdminGuard)
    @Post()
    postProduct(@Body({schema:createProductSchema}) dto: createProductDto){
        return this.productService.createProduct(dto);
    }

    @UseGuards(AdminGuard)
    @Delete('/:id')
    deleteById(@Param('id' , {schema:idSchema}) id:string){
        return this.productService.deleteProduct(id);
    }

    @UseGuards(AdminGuard)
    @Put('/:id')
    updateProduct(@Param('id' , {schema:idSchema}) id:string , @Body({schema:updateProductSchema}) dto: updateProductDto){
        return this.productService.updateProduct(id ,dto);
    }
}