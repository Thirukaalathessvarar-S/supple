import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {Link} from 'react-router'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchShowcase} from '../../store/asyncThunk/showcaseThunk.ts'
import {fetchAdminProducts} from '../../store/asyncThunk/adminProductThunk.ts'
import {firstWords , lastWord} from '../../utils/lastWord.ts'
import {productPath} from '../../utils/productPath.ts'
import {ShowcasePrice} from '../../components/card/ShowcasePrice.tsx'

export function Showcase(){
    const dispatch = useDispatch<AppDispatch>();
    const showcase = useSelector((state:RootState)=>state.showcase.showcase);
    // the same light product list the admin forms use , read here only for the prices
    const products = useSelector((state:RootState)=>state.adminProduct.items);

    useEffect(()=>{
        dispatch(fetchShowcase());
        dispatch(fetchAdminProducts());
    },[])

    // the product a tile opens , when it opens one
    function tileProduct(link:string | undefined){
        return products.find((product)=>productPath(product._id , product.slug)===link);
    }

    if(!showcase){
        return null;
    }

    return(
        <section id="showcase" className="overflow-hidden py-[120px] max-lg:py-[90px] max-sm:py-[60px]">
            <div className="container contents max-md:block overflow-hidden">
                <div className="flex max-lg:flex-col">
                    <div className="w-[50%] max-lg:w-[100%] flex flex-col">
                        {/* each tile opens the page the admin picked */}
                        <Link data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} to={showcase.link1 || '/#product-listing'} className="flex items-end justify-start bg-[var(--bg-soft)] cursor-pointer transition-opacity hover:opacity-90">
                            <div className="shrink-0">
                                <img src={showcase.image1} alt={showcase.imageAlt1} className="w-[240px] max-md:w-[180px]"></img>
                            </div>
                            <div className="pt-[10px] pr-[10px] pb-[10px] pl-[0px] self-center">
                                <p className="showcase-title">{showcase.title1}</p>
                                <p className="showcase-text">{showcase.description1}</p>
                                <ShowcasePrice product={tileProduct(showcase.link1)}></ShowcasePrice>
                            </div>
                        </Link>

                        <div className="flex flex-1 max-md:flex-col">
                            <Link data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} to={showcase.link2 || '/#product-listing'} className="w-[50%] max-md:w-[100%] flex items-center justify-start gap-[20px] bg-[#EDEDED] cursor-pointer transition-opacity hover:opacity-90">
                                <div className="shrink-0">
                                    <img src={showcase.image2} alt={showcase.imageAlt2} className="w-[104px]"></img>
                                </div>
                                <div className="p-[10px]">
                                    <p className="showcase-small-title text-[#262626]">{firstWords(showcase.title2)} <span className="font-medium text-[#000000]">{lastWord(showcase.title2)}</span></p>
                                    <p className="showcase-text">{showcase.description2}</p>
                                    <ShowcasePrice product={tileProduct(showcase.link2)}></ShowcasePrice>
                                </div>
                            </Link>

                            <Link data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} to={showcase.link3 || '/#product-listing'} className="w-[50%] max-md:w-[100%] flex items-center justify-start gap-[16px] bg-[#353535] cursor-pointer transition-opacity hover:opacity-90">
                                <div className="shrink-0">
                                    <img src={showcase.image3} alt={showcase.imageAlt3} className="w-[110px] max-md:w-[104px]"></img>
                                </div>
                                <div className="p-[10px]">
                                    <p className="showcase-small-title text-[#ffffff]">{firstWords(showcase.title3)} <span className="font-medium">{lastWord(showcase.title3)}</span></p>
                                    <p className="showcase-text">{showcase.description3}</p>
                                    <ShowcasePrice product={tileProduct(showcase.link3)} isLight={true}></ShowcasePrice>
                                </div>
                            </Link>
                        </div>
                    </div>

                    <div data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="w-[50%] max-lg:w-[100%] flex items-center justify-between gap-[16px] py-[44px] pl-[56px] max-md:py-[30px] max-md:pl-[20px]">
                        <div className="flex flex-col items-start gap-[16px] max-md:p-[10px]">
                            <p className="showcase-big-title">{firstWords(showcase.title4)} <span className="block font-medium">{lastWord(showcase.title4)}</span></p>
                            <p className="showcase-text">{showcase.description4}</p>
                            <ShowcasePrice product={tileProduct(showcase.link)}></ShowcasePrice>
                            <Link to={showcase.link} className="btn-new">Shop now</Link>
                        </div>
                        <div className="shrink-0">
                            <img src={showcase.image4} alt={showcase.imageAlt4} className="w-[210px] max-xl:w-[160px] max-md:w-[120px]"></img>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
