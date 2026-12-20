import {useState} from 'react'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {EditUsernameModal} from '../../components/modal/EditUsernameModal.tsx'
import {EditPasswordModal} from '../../components/modal/EditPasswordModal.tsx'
import {DeleteAccountModal} from '../../components/modal/DeleteAccountModal.tsx'
import type {UserProfileProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'

export function UserProfile({onLogout , onDeleted} : UserProfileProps){
    const user = useSelector((state:RootState)=>state.auth);
    const [useAccountModal , setAccountModal] = useState<'username' | 'password' | 'delete' | null>(null);

    return(
        <>
            <div className="card overflow-hidden">
                <div className="card-head">
                    <div>
                        <h3 className="panel-title">Profile</h3>
                        <p className="row-meta mt-[2px]">Your account details</p>
                    </div>
                </div>

                <div className="flex max-sm:flex-col justify-between gap-y-[18px] py-[24px] px-[24px] max-sm:px-[16px]">
                    <div className="w-[28%] max-sm:w-[100%] flex flex-col gap-[4px] overflow-hidden">
                        <p className="eyebrow muted-color">Name</p>
                        <p className="profile-value truncate">{user.username==='' ? '-' : user.username}</p>
                    </div>
                    <div className="w-[44%] max-sm:w-[100%] flex flex-col gap-[4px] overflow-hidden">
                        <p className="eyebrow muted-color">Email</p>
                        <p className="profile-value wrap-anywhere">{user.email==='' ? '-' : user.email}</p>
                    </div>
                    <div className="w-[20%] max-sm:w-[100%] flex flex-col gap-[4px]">
                        <p className="eyebrow muted-color">Password</p>
                        <p className="profile-value tracking-[2px]">••••••••</p>
                    </div>
                </div>

                <div className="profile-foot">
                    <Button onClick={()=>setAccountModal('username')} icon="fa-solid fa-pen" label="Edit name" variant="profile-edit"></Button>
                    <Button onClick={()=>setAccountModal('password')} icon="fa-solid fa-lock" label="Change password" variant="profile-edit"></Button>
                </div>
            </div>

            <div className="card overflow-hidden mt-[24px] max-lg:mt-[20px]">
                <div className="flex max-sm:flex-col justify-between items-center max-sm:items-start gap-[16px] py-[20px] px-[24px] max-sm:px-[16px]">
                    <div className="flex flex-col gap-[4px]">
                        <p className="label">Delete account</p>
                        <p className="text-muted-sm">Remove your profile and saved details for good. Possible once no order or return is in progress.</p>
                    </div>
                    <Button onClick={()=>setAccountModal('delete')} icon="fa-solid fa-trash" label="Delete account" variant="profile-edit profile-edit-danger"></Button>
                </div>
            </div>

            {/* the side menu hides logout on phones , so it sits here at the end of the profile */}
            <Button onClick={onLogout} icon="fa-solid fa-right-from-bracket" label="Logout" variant="profile-edit profile-edit-danger profile-logout"></Button>

            {useAccountModal==='username' && <EditUsernameModal onClose={()=>setAccountModal(null)}></EditUsernameModal>}
            {useAccountModal==='password' && <EditPasswordModal onClose={()=>setAccountModal(null)}></EditPasswordModal>}
            {useAccountModal==='delete' && <DeleteAccountModal onClose={()=>setAccountModal(null)} onDeleted={onDeleted}></DeleteAccountModal>}
        </>
    )
}
