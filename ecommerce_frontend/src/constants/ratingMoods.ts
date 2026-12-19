import type {RatingMood} from '../interfaces/types.ts'

// the faces in the testimonial window , the star a shopper clicked picks the face
export const ratingMoods: RatingMood[] = [
    {value:1 , emoji:'😠' , label:'Very unhappy'},
    {value:2 , emoji:'🙁' , label:'Unhappy'},
    {value:3 , emoji:'😐' , label:'Okay'},
    {value:4 , emoji:'🙂' , label:'Happy'},
    {value:5 , emoji:'😍' , label:'Delighted'},
];
