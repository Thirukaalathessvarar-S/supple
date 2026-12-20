import {useState} from 'react'
import useScroll from '../../hooks/UseScroll.ts'
import usePageTitle from '../../hooks/UsePageTitle.ts'
import {HeroBanner} from './HeroBanner.tsx'
import {TrustStrip} from './TrustStrip.tsx'
import {ProductListing} from './ProductListing.tsx'
import {Showcase} from './Showcase.tsx'
import {Trending} from './Trending.tsx'
import {Sale} from './Sale.tsx'
import {Reviews} from './Reviews.tsx'

export function Home(){
    usePageTitle('');
    const [hasLoaded , setHasLoaded] = useState<boolean>(false);   // true after the first product load , never goes back
    // the header links to /#product-listing and /#special-category , the page scrolls there once loaded
    const {homeRef , exploreRef , trendingRef} = useScroll(hasLoaded);

    return(
        <>
            <HeroBanner homeRef={homeRef}></HeroBanner>
            <TrustStrip></TrustStrip>
            <ProductListing exploreRef={exploreRef} onLoaded={()=>setHasLoaded(true)}></ProductListing>
            <Showcase></Showcase>
            <Trending trendingRef={trendingRef}></Trending>
            <Reviews></Reviews>
            <Sale></Sale>
        </>
    )
}
