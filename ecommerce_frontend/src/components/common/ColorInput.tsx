import {useState} from 'react'
import {HexColorPicker , HexColorInput} from 'react-colorful'
import type {ColorInputProps} from '../../interfaces/types.ts'
import {Button} from './Button.tsx'

// a colour field , the swatch opens the picker , the box takes a typed hex too
export function ColorInput({label , name , defaultValue , isRequired , error , note , onChange} : ColorInputProps){
    const [useColor , setColor] = useState<string>(defaultValue);
    const [isOpen , setOpen] = useState<boolean>(false);

    function handleColor(color:string){
        setColor(color);
        onChange();
    }

    return(
        <div>
            <label htmlFor={name} className="block eyebrow">{label}{isRequired && <> <span className="red-text">*</span></>}</label>
            <div className="relative mt-[8px]">
                {/* the colour is any colour , so the swatch can only be painted inline */}
                <Button onClick={()=>setOpen(!isOpen)} title="Pick a colour" variant="color-swatch"><span style={{backgroundColor:useColor}} className="color-swatch-fill"></span></Button>
                <HexColorInput id={name} name={name} color={useColor} onChange={handleColor} prefixed={true} className="input input-icon uppercase"></HexColorInput>
            </div>
            {isOpen &&
                <div className="color-popover">
                    <HexColorPicker color={useColor} onChange={handleColor}></HexColorPicker>
                    <Button onClick={()=>setOpen(false)} label="Done" variant="btn-outline"></Button>
                </div>
            }
            {error && <p className="red-text">{error}</p>}
            {note}
        </div>
    )
}
