import {letterStep , letterDuration , heroAnchor} from '../../constants/heroBanner.ts'
import type {SpawnTextProps} from '../../interfaces/types.ts'

// writes a word letter by letter , each letter waits for the one before it
export function SpawnText({text , start} : SpawnTextProps){
    return(
        <span className='flex'>
            {text.split('').map((letter , index)=>(
                <span key={index} data-aos="fade-left" data-aos-anchor={heroAnchor} data-aos-once={true} data-aos-duration={letterDuration} data-aos-delay={(start + index) * letterStep}>{letter === ' ' ? ' ' : letter}</span>
            ))}
        </span>
    )
}
