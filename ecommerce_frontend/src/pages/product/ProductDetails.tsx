import {useState} from 'react'
import type {ProductDetailsProps , DetailTab} from '../../interfaces/types.ts'
import {detailTabs , returnFaqs} from '../../constants/productDetailTabs.ts'
import {Button} from '../../components/common/Button.tsx'
import {ProductReviews} from './ProductReviews.tsx'

export function ProductDetails({item , productExtra} : ProductDetailsProps){
    const [activeTab , setActiveTab] = useState<DetailTab>('description');
    const {width , height , depth} = productExtra.dimensions;

    const infoRows = [
        {label:'SKU' , value:productExtra.sku || '-'},
        {label:'Category' , value:item.category?.name ?? '-'},
        {label:'Weight' , value:productExtra.weight ? `${productExtra.weight} kg` : '-'},
        {label:'Dimensions' , value:width ? `${width} × ${height} × ${depth}` : '-'},
    ];

    return(
        <section id="details" className="py-[90px] max-md:py-[60px]">
            <div data-aos="fade-up" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="container card overflow-hidden">
                {/* the tabs are the card's header band */}
                <div className="detail-tabs">
                    {detailTabs.map((tab)=>(
                        <Button key={tab.tab} onClick={()=>setActiveTab(tab.tab)} variant={tab.tab===activeTab ? 'detail-tab detail-tab-active' : 'detail-tab'}>
                            <span className="max-md:hidden">{tab.label}</span>
                            <span className="hidden max-md:inline">{tab.shortLabel}</span>
                            {tab.tab==='reviews' && ` (${productExtra.reviews.length})`}
                        </Button>
                    ))}
                </div>

                {/* reviews need the full card width for the two columns , the text tabs stay narrow */}
                <div className="w-[100%] flex flex-col gap-[16px] py-[40px] px-[24px] max-md:py-[28px] max-sm:px-[16px]">
                    {activeTab==='description' &&
                        <div className="flex flex-col gap-[16px]">
                            <h3 className="panel-title">Product specifications</h3>
                            <p className="text-muted-sm regular-weight">{productExtra.description || 'No description added for this product yet.'}</p>
                        </div>
                    }

                    {activeTab==='info' &&
                        <div className="info-table">
                            {infoRows.map((row)=>(
                                <div key={row.label} className="info-row">
                                    <p className="overview-label info-cell info-cell-label">{row.label}</p>
                                    <p className="overview-value info-cell regular-weight wrap-anywhere">{row.value}</p>
                                </div>
                            ))}
                        </div>
                    }

                    {activeTab==='returns' &&
                        <>
                            <h3 className="panel-title">Our returns policy</h3>
                            <div className="flex flex-col gap-[20px]">
                                {returnFaqs.map((faq)=>(
                                    <div key={faq.question} className="flex flex-col gap-[6px]">
                                        <p className="overview-value">{faq.question}</p>
                                        <p className="text-muted-sm regular-weight">{faq.answer}</p>
                                    </div>
                                ))}
                            </div>
                        </>
                    }

                    {activeTab==='reviews' && <ProductReviews item={item} productExtra={productExtra}></ProductReviews>}
                </div>
            </div>
        </section>
    )
}
