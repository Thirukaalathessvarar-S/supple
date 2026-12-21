import {useState , useEffect} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import toast from 'react-hot-toast'
import useScrollLock from '../../../hooks/UseScrollLock.ts'
import {runProductImport} from '../../../store/asyncThunk/adminProductThunk.ts'
import {resetImport} from '../../../store/slice/adminProductPage/adminProductPageSlice.ts'
import {IMPORT_MAX_LENGTH , IMPORT_TEMPLATE_PATH} from '../../../constants/adminProducts.ts'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import type {ImportProductsModalProps} from '../../../interfaces/types.ts'
import {Button} from '../../../components/common/Button.tsx'
import {Input} from '../../../components/common/Input.tsx'
import {ConfirmModal} from '../../../components/modal/ConfirmModal.tsx'
import {exactRupees} from '../../../utils/rupees.ts'

// many new products from one csv : the file is checked first , nothing is added until the admin confirms
export function ImportProductsModal({onClose , onImported} : ImportProductsModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const {importStatus , importResult , importError} = useSelector((state:RootState)=>state.adminProductPage);
    const [useCsv , setCsv] = useState<string>('');
    const [useFileName , setFileName] = useState<string>('');
    const [isConfirm , setConfirm] = useState<boolean>(false);
    const isBusy = importStatus==='checking' || importStatus==='adding';
    const isDone = importStatus==='added';
    const ready = importResult?.ready ?? 0;
    // after the import only the rows that were not added are listed
    const rows = (importResult?.rows ?? []).filter((row)=>!isDone || row.errors.length > 0);

    // an old file's preview must not show when the window opens again
    useEffect(()=>{
        dispatch(resetImport());
        return ()=>{
            dispatch(resetImport());
        };
    },[])

    async function handleFile(field:HTMLInputElement){
        const file = field.files?.[0];
        if(!file){
            return;
        }
        const text = await file.text();
        if(text.length > IMPORT_MAX_LENGTH){
            toast.error('the file is too long , split it into smaller files');
            return;
        }
        setCsv(text);
        setFileName(file.name);
        dispatch(runProductImport({body:{csv:text , dryRun:true} , token:auth.accessToken ?? ''}));
    }

    async function handleImport(){
        try{
            await dispatch(runProductImport({body:{csv:useCsv , dryRun:false} , token:auth.accessToken ?? ''})).unwrap();
            onImported();
        }
        catch{
            // the slice keeps the message , the window shows it
        }
    }

    return(
        <>
            {createPortal(
                <div className="modal-overlay">
                    <div className="card modal-scroll my-auto w-[100%] max-w-[760px] flex flex-col text-[var(--ink)]">
                        <div className="card-head">
                            <div className="flex flex-col gap-[4px]">
                                <h3 className="panel-title">Import products from a CSV</h3>
                                <p className="text-muted-sm">Add many products at once. Every row is checked before anything is added.</p>
                            </div>
                            <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                        </div>

                        <div className="flex flex-col gap-[16px] p-[24px] max-sm:p-[16px]">
                            {!isDone &&
                                <div className="flex flex-col gap-[8px]">
                                    <Input label="CSV file" id="import-file" type="file" accept=".csv,text/csv" isDisabled={isBusy} onChange={(field)=>handleFile(field as HTMLInputElement)} note={<p className="small-text muted-soft mt-[4px]">Use the template's columns. Category is a category name from your store , separate several images or tags with | . Titles already in the store are skipped</p>}></Input>
                                    <a href={IMPORT_TEMPLATE_PATH} download className="link self-start">Download the template</a>
                                </div>
                            }

                            {importStatus==='checking' && <p className="text-muted-sm">Checking {useFileName}</p>}
                            {importStatus==='adding' && <p className="text-muted-sm">Adding {ready} products</p>}
                            {importError!=='' && <p className="red-text">{importError}</p>}

                            {importResult && !isBusy &&
                                <p className="label">{isDone ? `${importResult.added} products added${rows.length > 0 ? ` , ${rows.length} rows were not added` : ''}` : `${ready} of ${importResult.rows.length} rows are ready to add`}</p>
                            }

                            {rows.length > 0 && !isBusy &&
                                <div className="flex flex-col card">
                                    {rows.map((row)=>(
                                        <div key={row.row} className="import-row">
                                            {row.image!=='' ? <img src={row.image} alt={row.title} className="import-thumb"></img> : <span className="import-thumb"></span>}
                                            <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                                                <p className="card-title truncate">Row {row.row} · {row.title || 'no title'}</p>
                                                <p className="text-muted-sm">{row.category || 'no category'}{row.price!==undefined && ` · ₹${exactRupees(row.price)}`}{row.discount ? ` · ${row.discount}% off` : ''}{row.stock!==undefined && ` · ${row.stock} in stock`}</p>
                                                {row.errors.map((error)=>(
                                                    <p key={error} className="red-text small-text">{error}</p>
                                                ))}
                                            </div>
                                            {row.errors.length===0 && <span className="badge-discount whitespace-nowrap">Ready</span>}
                                        </div>
                                    ))}
                                </div>
                            }
                        </div>

                        <div className="modal-foot">
                            {isDone ?
                                <Button onClick={onClose} label="Done"></Button>
                                : <>
                                    <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                                    <Button onClick={()=>setConfirm(true)} isDisabled={isBusy || importStatus!=='checked' || ready===0} label={importStatus==='adding' ? 'Adding...' : `Add ${ready} products`} className="disabled:opacity-40"></Button>
                                </>
                            }
                        </div>
                    </div>
                </div>
            , document.body)}

            {isConfirm && <ConfirmModal icon="fa-file-csv" title={`Add ${ready} products?`} text="They go live in the shop at once. Rows with errors are left out." label="Add products" action={handleImport} onClose={()=>setConfirm(false)}></ConfirmModal>}
        </>
    )
}
