import type {ReturnNextSteps , ReturnReason , ReturnReasonOption , ReturnStatus , ReturnStatusOptions , SelectOption} from '../interfaces/types.ts'

// the same reasons the server accepts
export const returnReasons: ReturnReasonOption[] = [
    {value:'damaged' , label:'Item arrived damaged'},
    {value:'wrong_item' , label:'Wrong item received'},
    {value:'not_as_described' , label:'Not as described'},
    {value:'size_fit' , label:'Size or fit'},
    {value:'changed_mind' , label:'Changed my mind'},
    {value:'other' , label:'Other'},
];

export const returnStatusOptions: ReturnStatusOptions = {
    requested:{label:'Requested' , tone:'status-pill' , band:'return-band-live'},
    approved:{label:'Approved' , tone:'status-pill' , band:'return-band-live'},
    rejected:{label:'Not approved' , tone:'status-pill status-pill-cancelled' , band:'return-band-closed'},
    received:{label:'Received' , tone:'status-pill' , band:'return-band-live'},
    refunded:{label:'Refunded' , tone:'status-pill status-pill-done' , band:'return-band-done'},
    cancelled:{label:'Cancelled' , tone:'status-pill status-pill-cancelled' , band:'return-band-closed'},
};

// the steps a return walks through , rejected and cancelled stop it
export const returnSteps: ReturnStatus[] = ['requested' , 'approved' , 'received' , 'refunded'];

// the admin status filter , requested first because those wait for a decision
export const returnStatusFilter: SelectOption[] = [
    {value:'requested' , label:'Requested'},
    {value:'approved' , label:'Approved'},
    {value:'received' , label:'Received'},
    {value:'refunded' , label:'Refunded'},
    {value:'rejected' , label:'Not approved'},
    {value:'cancelled' , label:'Cancelled'},
    {value:'' , label:'All statuses'},
];

// a return only moves forward , rejected , refunded and cancelled are final
export const returnNextSteps: ReturnNextSteps = {
    requested:['approved' , 'rejected'],
    approved:['received'],
    rejected:[],
    received:['refunded'],
    refunded:[],
    cancelled:[],
};

// the same as the server : a full order return for these gives the delivery fee back too
export const shopFaultReasons: ReturnReason[] = ['damaged' , 'wrong_item'];

// a delivered order can be returned this many days after delivery , the same as the server
export const returnWindowDays = 7;
