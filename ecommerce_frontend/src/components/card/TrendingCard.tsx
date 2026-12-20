import {motion , MotionConfig} from 'motion/react'
import type {TrendingCardProps} from '../../interfaces/types.ts'
import {Link} from 'react-router'

export function TrendingCard({eyebrow , title , image , alt , tone , to , isOpen , onOpen} : TrendingCardProps){
    // a word longer than the column holds shrinks the title to fit
    const longestWord = Math.max(...title.split(' ').map((word)=>word.length));
    const lettersThatFit = isOpen ? 7.2 : 8.5;
    const scale = Math.floor(Math.min(1 , lettersThatFit / longestWord) * 10 + 0.001) * 10;
    const titleSize = scale < 100 ? `trending-title-${Math.max(scale , 50)}` : '';

    return(
        <MotionConfig transition={{duration:0.5 , ease:[0.22 , 1 , 0.36 , 1]}}>
            <motion.div
                layout
                onHoverStart={onOpen}
                onTap={onOpen}
                className={`trending-card relative trending-tone-${tone} ${isOpen ? 'trending-card-open flex-row flex-1 max-lg:flex-none max-lg:w-[48%] max-md:w-[100%]' : 'flex-col shrink-0 w-[24%] aspect-[8/9]'}`}
                >
                {/* max-[820px] , narrow tablets need a wider text column for the title */}
                <motion.div layout="position" className={`relative z-[1] ${isOpen ? 'w-[45%] max-[820px]:w-[50%] max-sm:w-[55%] max-lg:self-center' : ''}`}>
                    <p className="trending-eyebrow">{eyebrow}</p>
                    <h2 className={`trending-title ${titleSize}`}>{title}</h2>
                    {isOpen && <Link to={to} className="btn trending-btn animate-fade-in">SHOP NOW<i className="fa-solid fa-arrow-right trending-btn-icon"></i></Link>}
                </motion.div>

                {/* desktop rows take their height from the 8:9 closed cards */}
                <div className={`relative ${isOpen ? 'flex-1 max-lg:aspect-square max-lg:self-center' : 'flex-1'}`}>
                    <motion.div layout className={`absolute ${isOpen ? 'top-[0px] bottom-[0px] right-[0px] w-[115%]' : 'top-[0px] right-[0px] bottom-[0px] left-[0px]'}`}>
                        {/* h-full is the one exception , the picture fits a box whose height comes from the row */}
                        <motion.img layout src={image} alt={alt} className="w-[100%] h-full object-contain"></motion.img>
                    </motion.div>
                </div>
            </motion.div>
        </MotionConfig>
    )
}
