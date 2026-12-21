import {Link} from 'react-router'
import {SpawnText} from '../../components/common/SpawnText.tsx'
import {letterStep , letterDuration , heroAnchor} from '../../constants/heroBanner.ts'
import type {HeroSlideProps} from '../../interfaces/types.ts'
import {exactRupees} from '../../utils/rupees.ts'

export function HeroSlide({banner , play} : HeroSlideProps){
    const titleLines = [banner.line1 , banner.line2 , banner.line3 , banner.line4];
    // each line starts where the letters of the lines before it end
    const lineStart = (line:number)=>titleLines.slice(0 , line).join('').length;
    // the rest waits until the last letter has landed
    const restDelay = (titleLines.join('').length - 1) * letterStep + letterDuration;
    // the line comes in like one more letter , so it lands before the images
    const lineDelay = titleLines.join('').length * letterStep;

    return(
        // a new play is a new key , so the slide gets fresh elements that aos has not played yet
        <div key={play} className='container flex flex-col max-lg:gap-y-[30px] pt-[48px] max-lg:pt-[40px] max-md:pt-[32px] max-sm:pt-[24px] max-lg:pb-[40px] max-md:pb-[32px] max-sm:pb-[24px]'>
            <div id="hero-title" className="relative flex items-center justify-end items-center gap-x-[36px] max-lg:gap-x-[16px] gap-y-[30px] max-md:gap-[12px] max-sm:gap-x-[8px] max-sm:gap-y-[30px] max-lg:flex-wrap max-lg:justify-start">
                <h1 className='h1-big max-lg:flex max-lg:flex-col'>
                    <SpawnText text={titleLines[0]} start={lineStart(0)}></SpawnText>
                    {/* max-lg : the other lines join this title , so it reads in one piece */}
                    <span className='hidden max-lg:flex flex-col'>
                        <SpawnText text={titleLines[1]} start={lineStart(1)}></SpawnText>
                        <SpawnText text={titleLines[2]} start={lineStart(2)}></SpawnText>
                        <span className='flex gap-[16px] max-md:gap-[12px] max-sm:gap-[8px] items-center'>
                            <SpawnText text={titleLines[3]} start={lineStart(3)}></SpawnText>
                            <span data-aos="fade-left" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={letterDuration} data-aos-delay={lineDelay} className='h-[10px] bg-[#040104] rounded-[10px] w-[100px] max-md:w-[25%]'></span>
                        </span>
                    </span> 
                </h1>
                <div data-aos="fade-down" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={1600} data-aos-delay={restDelay} className='w-[12%] max-lg:w-[20%] ml-[10px] max-lg:ml-[0px] max-[400px]:w-[28%] max-lg:flex-1 max-[400px]:absolute max-[400px]:top-[55px] max-[400px]:right-0 -rotate-15'>
                    <img src={banner.topImage} alt={banner.topImageAlt} className='w-[var(--hero-watch-width)] max-lg:ml-auto animate-float motion-reduce:animate-none'></img>
                </div>
                <div data-aos="fade-left" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={1600} data-aos-delay={restDelay} className='w-[20%] max-lg:w-[60%] max-md:w-[75%] max-sm:w-[100%] flex flex-col gap-y-[8px] max-md:gap-y-[4px]'>
                    <p className='red-text'>{banner.eyebrow}</p>
                    <p className='text-[color:var(--muted)]'>{banner.description}</p>
                </div>
            </div>

            <div id="hero-description" className='max-lg:hidden'>
                <h1 className='h1-big'>
                    <SpawnText text={titleLines[1]} start={lineStart(1)}></SpawnText>
                </h1>
            </div>

            {/* no box image : the chair opens the row , so the slides take turns */}
            <div id="hero-end" className={`relative flex ${banner.boxImage ? '' : 'max-lg:flex-row-reverse'} gap-[16px] max-md:gap-[12px] max-sm:gap-[8px] items-center justify-between`}>
                {/* the box image again , below lg it opens the row */}
                {banner.boxImage &&
                    <div data-aos="fade-right" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={1600} data-aos-delay={restDelay} className='hidden max-lg:block max-lg:w-[28%] max-md:w-[30%]'>
                        <img src={banner.boxImage} alt={banner.boxImageAlt} className='w-[100%] z-[20] animate-float motion-reduce:animate-none'></img>
                    </div>
                }

                {/* below lg the price belongs to the chair , so it sits next to it */}
                <div data-aos="fade-right" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={1600} data-aos-delay={restDelay} className={`flex flex-col justify-between gap-[16px] max-md:gap-[12px] max-sm:gap-[8px] ${banner.boxImage ? 'max-lg:ml-auto max-lg:items-end' : 'max-lg:mr-auto max-lg:items-start'}`}>
                    <p className={`w-[75%] max-lg:w-auto max-sm:w-[100%] red-text text-nowrap ${banner.boxImage ? 'max-lg:text-right' : ''}`}>{banner.tagline}</p>
                    {/* a slide that opens one product shows what it costs today and its offer */}
                    {banner.price &&
                        <p className={`hero-price ${banner.boxImage ? 'max-lg:justify-end' : ''}`}>₹{exactRupees(Math.round(banner.price.price * (100 - banner.price.discount) / 100))}{banner.price.discount > 0 && <><span className='hero-price-was'>₹{exactRupees(banner.price.price)}</span><span className='hero-price-off'>{banner.price.discount}% off</span></>}</p>
                    }
                    <Link to={banner.link || '/#product-listing'} className='btn-outline btn-pill text-nowrap'>Shop now</Link>
                </div>

                <div data-aos="fade-up" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={1600} data-aos-delay={restDelay} className='w-[15%] shrink-0 max-lg:shrink max-lg:w-[28%] max-md:w-[30%]'>
                    <img src={banner.midImage} alt={banner.midImageAlt} className='animate-float-slow motion-reduce:animate-none'></img>
                </div>

                <h1 className='h1-big flex max-lg:hidden flex-col text-nowrap'>
                    <SpawnText text={titleLines[2]} start={lineStart(2)}></SpawnText>
                    {/* spans , a div is not allowed inside an h1 */}
                    <span className='flex gap-[16px] max-md:gap-[12px] max-sm:gap-[8px] items-center'>
                        <SpawnText text={titleLines[3]} start={lineStart(3)}></SpawnText>
                        {/* the line slides in right after the last letter , before the rest */}
                        <span data-aos="fade-left" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={letterDuration} data-aos-delay={lineDelay} className='h-[10px] bg-[#040104] rounded-[10px] w-[200px]'></span>
                    </span>
                </h1>

                {banner.boxImage &&
                    <div data-aos="fade-left" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={1600} data-aos-delay={restDelay} className='w-[15%] absolute right-0 bottom-0 flex max-xl:hidden flex-col justify-center items-center gap-y-[24px] -translate-y-[70%] -translate-x-[5%]'>
                        <img src={banner.boxImage} alt={banner.boxImageAlt} className='w-[90%] z-[20] animate-float motion-reduce:animate-none'></img>
                    </div>
                }
            </div>
        </div>
    )
}
