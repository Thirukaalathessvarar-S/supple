import type {CategoryButtonProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'

export function CategoryButton({useCategory , category , label , image , handleCategory} : CategoryButtonProps){
    return(
        <Button onClick={()=>handleCategory(category)} variant={useCategory===category ? 'btn-plain' : 'outline'} className="category-btn w-[15%] max-[1110px]:w-[14%] max-lg:w-[22%] max-sm:w-[28%] min-w-0 flex flex-col items-center justify-center gap-[5px] text-center">
            <img src={image} alt={label} className='size-[40px] object-contain'></img>
            <span className={`category-label break-words ${useCategory===category ? 'text-[var(--surface)]' : 'text-[var(--muted)]'}`}>{label}</span>
        </Button>
    )
}
