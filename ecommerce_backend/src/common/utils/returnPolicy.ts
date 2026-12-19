// a delivered order can be returned this many days after delivery
export const returnWindowDays = 7;

export const returnReasons = ['damaged', 'wrong_item', 'not_as_described', 'size_fit', 'changed_mind', 'other'];

// on a full order return for these reasons the delivery fee is refunded too , the fault was the shop's
export const shopFaultReasons = ['damaged', 'wrong_item'];
