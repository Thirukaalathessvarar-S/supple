import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { RewardPoint } from './schema/rewardPoint.schema.js';
import { pointsValidMonths } from '../common/utils/rewardPoints.js';

// where a spent point came from , a cancelled order gives each one back to its own batch
export type PointSource = { batch: any; points: number };

@Injectable()
export class RewardPointService {
    constructor(@InjectModel(RewardPoint.name) private pointModel: any) {}

    // the batches that can still be spent , the one expiring first is first
    private live(userId: string) {
        return this.pointModel.find({ user: userId, remaining: { $gt: 0 }, expiresAt: { $gt: new Date() } }).sort({ expiresAt: 1 });
    }

    // expired batches are just left out here , no job has to clean them
    async usable(userId: string) {
        const batches = await this.live(userId);
        return batches.reduce((sum: number, batch: any) => sum + batch.remaining, 0) as number;
    }

    // the usable points and when the soonest ones expire
    async summary(userId: string) {
        const batches = await this.live(userId);
        const usable = batches.reduce((sum: number, batch: any) => sum + batch.remaining, 0) as number;
        const next = batches[0] ? { points: batches[0].remaining as number, expiresAt: batches[0].expiresAt as Date } : null;
        // every batch with its own date , so the account page can say when each one goes
        const expiries = batches.map((batch: any) => ({ points: batch.remaining as number, expiresAt: batch.expiresAt as Date }));
        return { usable, next, expiries };
    }

    // a delivered order's points start their own clock
    async credit(order: any) {
        const expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + pointsValidMonths);
        await this.pointModel.create({ user: order.user, order: order._id, points: order.pointsEarned, remaining: order.pointsEarned, expiresAt });
    }

    // takes the points from the batches expiring first , each batch is taken from only if it still holds enough
    async spend(userId: string, wanted: number) {
        const sources: PointSource[] = [];
        let need = wanted;
        for (const batch of await this.live(userId)) {
            if (need <= 0) {
                break;
            }
            const take = Math.min(batch.remaining, need);
            const result = await this.pointModel.updateOne({ _id: batch._id, remaining: { $gte: take }, expiresAt: { $gt: new Date() } }, { $inc: { remaining: -take } });
            if (result.modifiedCount === 0) {
                await this.refund(sources);
                throw new BadRequestException('Your points changed , please try again');
            }
            sources.push({ batch: batch._id, points: take });
            need -= take;
        }
        if (need > 0) {
            await this.refund(sources);
            throw new BadRequestException('You do not have enough points');
        }
        return sources;
    }

    // gives the points back to the batches they came from , a batch that has expired since stays expired
    async refund(sources: PointSource[]) {
        for (const source of sources) {
            await this.pointModel.updateOne({ _id: source.batch }, { $inc: { remaining: source.points } });
        }
    }
}
