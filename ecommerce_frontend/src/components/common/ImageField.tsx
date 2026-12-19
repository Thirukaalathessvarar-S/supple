import {imageTypes} from '../../utils/imageFile.ts'
import type {ImageFieldProps} from '../../interfaces/types.ts'
import {Input} from './Input.tsx'
import {Button} from './Button.tsx'

// one image upload with its preview and a remove button , the form keeps the file
export function ImageField({label , id , preview , note , isRequired , error , onPick , onRemove} : ImageFieldProps){
    return(
        <div>
            <Input label={label} id={id} type="file" accept={imageTypes} isRequired={isRequired} error={error} note={<p className="small-text muted-soft mt-[4px]">{note}</p>} onChange={(field)=>onPick(field as HTMLInputElement)}></Input>
            {preview!=='' &&
                <div className="mt-[12px] flex items-center gap-[12px]">
                    <img src={preview} alt={`${label} preview`} className="max-h-[120px] max-w-[60%] object-contain rounded-[10px] bg-[var(--tint)]"></img>
                    <Button onClick={onRemove} icon="fa-solid fa-trash" label="Remove" variant="btn-outline" className="gap-[8px]"></Button>
                </div>
            }
        </div>
    )
}
