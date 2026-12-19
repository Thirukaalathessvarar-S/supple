// indian grouping , 195140 shows as 1,95,140
export function wholeRupees(amount:number){
    return amount.toLocaleString('en-IN' , {maximumFractionDigits:0});
}

// a price keeps its paise when it has them , 18.99 stays 18.99
export function exactRupees(amount:number){
    return amount.toLocaleString('en-IN' , {maximumFractionDigits:2});
}
