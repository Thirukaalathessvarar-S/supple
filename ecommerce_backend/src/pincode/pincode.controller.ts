import { Controller, Get, Param } from '@nestjs/common';
import { PincodeService } from './pincode.service.js';
import { pincodeParamSchema } from './dto/pincodeParam.dto.js';

@Controller('pincode')
export class PincodeController {
    constructor(private pincodeService: PincodeService) {}

    // no login , the address form and the product page ask before the shopper has an account
    @Get(':pincode')
    getOne(@Param('pincode', { schema: pincodeParamSchema }) pincode: string) {
        return this.pincodeService.findOne(pincode);
    }
}
