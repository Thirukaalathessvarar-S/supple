import { BadRequestException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Address } from './schema/address.schema.js';
import { createAddressDto } from './dto/createAddress.dto.js';
import { updateAddressDto } from './dto/updateAddress.dto.js';
import { PincodeService } from '../pincode/pincode.service.js';

const maxAddresses = 5;

@Injectable()
export class AddressService {
    constructor(
        @InjectModel(Address.name) private addressModel: any,
        private pincodeService: PincodeService,
    ) {}

    // every route answers with the user's whole list , the default first , then the newest
    async addressList(userId: string) {
        return this.addressModel.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });
    }

    // always by id AND user , someone else's id is 404 so we never reveal that it exists
    async findOwn(userId: string, id: string) {
        const address = await this.addressModel.findOne({ _id: id, user: userId });
        if (!address) {
            throw new NotFoundException('Address not found');
        }
        return address;
    }

    async findAll(userId: string) {
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.addressList(userId),
        };
    }

    async create(userId: string, dto: createAddressDto) {
        const count = await this.addressModel.countDocuments({ user: userId });
        if (count >= maxAddresses) {
            throw new BadRequestException(`You can save up to ${maxAddresses} addresses`);
        }
        await this.pincodeService.check(dto.pincode, dto.state);

        try {
            // the first address becomes the default
            await this.addressModel.create({ ...dto, user: userId, isDefault: count === 0 });
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            throw err;
        }

        return {
            success: true,
            statusCode: HttpStatus.CREATED,
            data: await this.addressList(userId),
            message: 'address saved',
        };
    }

    async update(userId: string, id: string, dto: updateAddressDto) {
        const own = await this.findOwn(userId, id);
        // only a change to the pin code or the state is checked , so an old address can still get a new phone or label
        if (dto.pincode !== undefined || dto.state !== undefined) {
            await this.pincodeService.check(dto.pincode ?? own.pincode, dto.state ?? own.state);
        }
        try {
            await this.addressModel.updateOne({ _id: id, user: userId }, dto, { runValidators: true });
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            throw err;
        }

        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.addressList(userId),
            message: 'address updated',
        };
    }

    async setDefault(userId: string, id: string) {
        await this.findOwn(userId, id);
        // clear every default first , so there is only ever one
        await this.addressModel.updateMany({ user: userId }, { isDefault: false });
        await this.addressModel.updateOne({ _id: id, user: userId }, { isDefault: true });

        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.addressList(userId),
            message: 'default address changed',
        };
    }

    async remove(userId: string, id: string) {
        const address = await this.findOwn(userId, id);
        await this.addressModel.deleteOne({ _id: id, user: userId });

        // the default was deleted , the newest remaining address takes over
        if (address.isDefault) {
            const newest = await this.addressModel.findOne({ user: userId }).sort({ createdAt: -1 });
            if (newest) {
                newest.isDefault = true;
                await newest.save();
            }
        }

        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.addressList(userId),
            message: 'address deleted',
        };
    }
}
