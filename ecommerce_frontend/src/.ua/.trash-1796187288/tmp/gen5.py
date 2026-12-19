import json
F=lambda p:"file:"+p
nodes=[];edges=[]
def fn(path,name,lr,summ,tags,cx="simple"):
    i=f"function:{path}:{name}"
    nodes.append(dict(id=i,type="function",name=name,filePath=path,lineRange=lr,summary=summ,tags=tags,complexity=cx))
    edges.append(dict(source=F(path),target=i,type="contains",direction="forward",weight=1.0))
    edges.append(dict(source=F(path),target=i,type="exports",direction="forward",weight=0.8))
def fl(path,summ,tags,cx="simple",ln=None):
    n=dict(id=F(path),type="file",name=path.split('/')[-1],filePath=path,summary=summ,tags=tags,complexity=cx)
    if ln:n["languageNotes"]=ln
    nodes.append(n)
def e(s,t,ty,w):edges.append(dict(source=s,target=t,type=ty,direction="forward",weight=w))

fl("components/button/CategoryButton.tsx","Category filter button component rendering a category image and label, highlighting itself when it matches the active category on the Home page.",["component","button","category","ui"])
fn("components/button/CategoryButton.tsx","CategoryButton",[3,10],"Renders a clickable category chip that calls handleCategory and styles itself as active when its category equals the current selection.",["component","button","category"])
fl("components/button/SlideArrow.tsx","Custom prev/next arrow button used as react-slick carousel navigation in the Home banner slider.",["component","button","carousel","ui"])
fn("components/button/SlideArrow.tsx","SlideArrow",[4,13],"Renders a directional carousel arrow, forwarding the onClick injected by react-slick.",["component","carousel","navigation"])
fl("components/card/ProductCardSkeleton.tsx","Loading placeholder that mimics a product card layout while product data is being fetched.",["component","skeleton","loading-state","ui"])
fn("components/card/ProductCardSkeleton.tsx","ProductCardSkeleton",[3,21],"Renders a pulsing skeleton block with image, title and price placeholders shaped like a ProductCard.",["component","skeleton","loading-state"])
fl("constants/bannerTheme.ts","Defines light and dark text color class sets for hero banner slides and a resolver that picks one from a banner's textTheme.",["constants","theme","banner","utility"])
fn("constants/bannerTheme.ts","bannerTextTheme",[21,23],"Returns the dark text theme when textTheme is 'dark', otherwise falls back to the light theme.",["utility","theme","banner"])
fl("hooks/UseScroll.ts","Custom React hook managing page scroll on navigation: scrolls to top when no hash is present and smoothly scrolls to the product-listing or trending section refs once content has loaded.",["hook","scroll","navigation","utility"])
fn("hooks/UseScroll.ts","useScroll",[5,27],"Hook that reacts to router location changes, scrolling to top or to hash-targeted section refs, and returns homeRef, exploreRef and trendingRef.",["hook","scroll","react-router"])
fl("pages/Home.tsx","Storefront home page combining a react-slick banner carousel, category filter buttons, a product grid with skeletons and see-more link, a small promo banner and a trending categories section, all driven by Redux thunks.",["page","entry-point","component","carousel","redux"],"complex","Uses a CommonJS interop shim to unwrap react-slick's default export under Vite, and aborts in-flight thunk requests on effect cleanup.")
fn("pages/Home.tsx","Home",[35,279],"Main home page component: dispatches category, banner and product fetches, handles responsive category counts, category/search selection and renders the hero slider, product listing, and nested sections.",["page","component","redux","carousel"],"complex")
fn("pages/Home.tsx","Trending",[281,334],"Section component that fetches trending categories and renders cover-cropped category cards with Explore links.",["component","section","trending","redux"],"moderate")
fn("pages/Home.tsx","SmallBanner",[336,389],"Static promotional banner section showcasing featured products with a Shop now link to the laptops category.",["component","section","banner","marketing"],"moderate")
nodes.append(dict(id=F("store/asyncThunk/productThunk.ts"),type="file",name="productThunk.ts",filePath="store/asyncThunk/productThunk.ts",summary="Redux async thunk fetchProducts that loads products via the search API when a search term is set, otherwise by category.",tags=["redux","async-thunk","api-client","data-fetching"],complexity="simple"))
fl("store/slice/product/productSlice.ts","Redux Toolkit product slice tracking items, loading and error state, reacting to fetchProducts lifecycle and ignoring aborted requests.",["redux","state-management","slice","reducer"])
fl("utils/coverImage.ts","Helper that injects the Cloudinary wide cover crop transform into Cloudinary image URLs and returns other URLs unchanged.",["utility","image","cloudinary","url"])
fn("utils/coverImage.ts","coverImage",[4,9],"Rewrites a Cloudinary upload URL to include CLOUDINARY_COVER_CROP, returning non-Cloudinary or empty URLs as-is.",["utility","image","cloudinary"])

b=[x for x in json.load(open('intermediate/batches.json'))['batches'] if x['batchIndex']==5][0]
n=0
for s,ts in b['batchImportData'].items():
    for t in ts: e(F(s),F(t),"imports",0.7); n+=1
H="function:pages/Home.tsx:"
for t in ["function:components/button/CategoryButton.tsx:CategoryButton","function:components/button/SlideArrow.tsx:SlideArrow","function:components/card/ProductCardSkeleton.tsx:ProductCardSkeleton","function:components/card/ProductCard.tsx:ProductCard","function:components/common/MovingLink.tsx:MovingLink","function:hooks/UseScroll.ts:useScroll","function:constants/bannerTheme.ts:bannerTextTheme","function:utils/bannerBackground.ts:bannerBgClass","function:store/asyncThunk/categoryThunk.ts:fetchCategories","function:store/asyncThunk/bannerThunk.ts:fetchBanners"]:
    e(H+"Home",t,"calls",0.8)
e(H+"Home",H+"Trending","calls",0.8); e(H+"Home",H+"SmallBanner","calls",0.8)
e(H+"Trending","function:store/asyncThunk/categoryThunk.ts:fetchTrendingCategories","calls",0.8)
e(H+"Trending","function:utils/coverImage.ts:coverImage","calls",0.8)
e(H+"Trending","function:components/common/MovingLink.tsx:MovingLink","calls",0.8)
e(F("pages/Home.tsx"),F("store/asyncThunk/productThunk.ts"),"depends_on",0.6)
e(F("store/asyncThunk/productThunk.ts"),"function:helpers/backend_helper.ts:searchProducts","calls",0.8)
e(F("store/asyncThunk/productThunk.ts"),"function:helpers/backend_helper.ts:getProductsByCategory","calls",0.8)
print(len(nodes),len(edges),n)
json.dump(dict(nodes=nodes,edges=edges),open('intermediate/batch-5.json','w'),indent=1)
