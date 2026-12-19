import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { CategoryService } from './category.service.js';
import { Category } from './schema/category.schema.js';
import { Product } from '../product/schema/product.schema.js';

describe('CategoryService', () => {
  let service: CategoryService;
  const categoryModel = {
    aggregate: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  };
  const productModel = { updateMany: vi.fn(), countDocuments: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoryService,
        { provide: getModelToken(Category.name), useValue: categoryModel },
        { provide: getModelToken(Product.name), useValue: productModel },
      ],
    }).compile();

    service = module.get<CategoryService>(CategoryService);
  });

  it('counts products by the category id', async () => {
    categoryModel.aggregate.mockResolvedValue([]);

    await service.findAll();

    const lookup = categoryModel.aggregate.mock.calls[0][0][0].$lookup;
    expect(lookup.let).toEqual({ categoryId: '$_id' });
    expect(lookup.pipeline[0].$match).toEqual({ $expr: { $eq: ['$category', '$$categoryId'] } });
  });

  it('a duplicate name is a 409', async () => {
    categoryModel.create.mockRejectedValue(Object.assign(new Error('dup'), { code: 11000 }));

    await expect(service.createCategory({ name: 'Beauty', image: 'https://x.co/a.png' })).rejects.toBeInstanceOf(ConflictException);
  });

  it('a rename leaves the products alone , they point to the id', async () => {
    categoryModel.findById.mockResolvedValue({ _id: 'c1', name: 'Home Decoration' });
    categoryModel.findByIdAndUpdate.mockResolvedValue({ _id: 'c1', name: 'Home Decor' });

    await service.updateCategory('c1', { name: 'Home Decor' });

    expect(productModel.updateMany).not.toHaveBeenCalled();
  });

  it('an image only edit leaves the products alone', async () => {
    categoryModel.findById.mockResolvedValue({ _id: 'c1', name: 'Beauty' });
    categoryModel.findByIdAndUpdate.mockResolvedValue({ _id: 'c1', name: 'Beauty' });

    await service.updateCategory('c1', { image: 'https://x.co/b.png' });

    expect(productModel.updateMany).not.toHaveBeenCalled();
  });

  it('a rename to a used name is a 409 and moves nothing', async () => {
    categoryModel.findById.mockResolvedValue({ _id: 'c1', name: 'Beauty' });
    categoryModel.findByIdAndUpdate.mockRejectedValue(Object.assign(new Error('dup'), { code: 11000 }));

    await expect(service.updateCategory('c1', { name: 'Laptops' })).rejects.toBeInstanceOf(ConflictException);
    expect(productModel.updateMany).not.toHaveBeenCalled();
  });

  it('updating an unknown category is a 404', async () => {
    categoryModel.findById.mockResolvedValue(null);

    await expect(service.updateCategory('c1', { name: 'X' })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('delete checks products by the category id', async () => {
    categoryModel.findById.mockResolvedValue({ _id: 'c1', name: 'Men Shirts' });
    productModel.countDocuments.mockResolvedValue(2);

    await expect(service.deleteCategory('c1')).rejects.toBeInstanceOf(ConflictException);
    expect(productModel.countDocuments).toHaveBeenCalledWith({ category: 'c1' });
  });
});
