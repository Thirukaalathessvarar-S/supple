import type {ShowcaseTileProp} from '../interfaces/types.ts'

// the four tiles of the home page showcase , in the order they show
export const showcaseTiles: ShowcaseTileProp[] = [
    {image:'image1' , imageAlt:'imageAlt1' , title:'title1' , description:'description1' , label:'Tile 1 , wide top tile' , titleNote:'The whole title shows in one weight' , hasLink:false},
    {image:'image2' , imageAlt:'imageAlt2' , title:'title2' , description:'description2' , label:'Tile 2 , small light tile' , titleNote:'The last word shows a little bolder' , hasLink:false},
    {image:'image3' , imageAlt:'imageAlt3' , title:'title3' , description:'description3' , label:'Tile 3 , small dark tile' , titleNote:'The last word shows a little bolder' , hasLink:false},
    {image:'image4' , imageAlt:'imageAlt4' , title:'title4' , description:'description4' , label:'Tile 4 , big tile with the button' , titleNote:'The last word shows a little bolder , on its own line' , hasLink:true},
];
