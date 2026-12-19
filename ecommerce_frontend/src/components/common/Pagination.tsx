import type {PaginationProps} from '../../interfaces/types.ts'
import {Button} from './Button.tsx'

// the row under a paged list : what is shown , then previous , the page numbers and next
export function Pagination({currentPage , totalPages , start , shown , total , onPage} : PaginationProps){
    return(
        <div className="flex flex-wrap justify-between items-center gap-[12px] py-[16px] px-[24px] max-sm:px-[16px] border-solid border-[1px_0px_0px_0px] border-[var(--line)]">
            <p className="text-muted-sm">Showing {total===0 ? 0 : start + 1}–{start + shown} of {total}</p>
            <div className="flex flex-wrap gap-[8px]">
                <Button onClick={()=>onPage(currentPage - 1)} isDisabled={currentPage===1} title="Previous page" icon="fa-solid fa-chevron-left" variant="btn-outline" className="disabled:opacity-40 disabled:cursor-not-allowed"></Button>
                {Array.from({length:totalPages}).map((_ , i)=>(
                    <Button key={i} onClick={()=>onPage(i + 1)} label={String(i + 1)} variant={currentPage===i + 1 ? 'btn' : 'btn-outline'}></Button>
                ))}
                <Button onClick={()=>onPage(currentPage + 1)} isDisabled={currentPage===totalPages} title="Next page" icon="fa-solid fa-chevron-right" variant="btn-outline" className="disabled:opacity-40 disabled:cursor-not-allowed"></Button>
            </div>
        </div>
    )
}
