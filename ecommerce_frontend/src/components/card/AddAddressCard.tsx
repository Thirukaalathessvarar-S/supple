import type {AddAddressCardProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'

// the dashed first card of an address list , it is disabled once the list is full
export function AddAddressCard({isSelected , isDisabled , onClick} : AddAddressCardProps){
    return(
        <Button onClick={onClick} isDisabled={isDisabled} variant={isSelected ? 'add-address-card address-card-active' : 'add-address-card'}>
            <i className="fa-solid fa-plus add-address-icon"></i>
            <span className="label">{isDisabled ? 'Address limit reached' : 'Add address'}</span>
        </Button>
    )
}
