// a title shown with its last word a little bolder , like Apple AirPods Max
export function firstWords(text:string){
    return text.split(' ').slice(0 , -1).join(' ');
}

export function lastWord(text:string){
    return text.split(' ').slice(-1).join('');
}
