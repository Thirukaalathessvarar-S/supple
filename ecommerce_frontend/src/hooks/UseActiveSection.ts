import {useState , useEffect} from 'react'
import type {HomeSection} from '../interfaces/types.ts'
import {homeSections} from '../constants/homeSections.ts'

// on home , the section whose top has passed the upper third of the screen is the active one
export default function useActiveSection(isHome:boolean){
    const [activeSection , setActiveSection] = useState<HomeSection>('banner');

    useEffect(()=>{
        if(!isHome){
            return;
        }

        function handleScroll(){
            const line = window.innerHeight / 3;
            let current:HomeSection = 'banner';
            for(const id of homeSections){
                const section = document.getElementById(id);
                if(section && section.getBoundingClientRect().top <= line){
                    current = id;
                }
            }
            setActiveSection(current);
        }

        handleScroll();
        window.addEventListener('scroll' , handleScroll , {passive:true});
        window.addEventListener('resize' , handleScroll);
        return ()=>{
            window.removeEventListener('scroll' , handleScroll);
            window.removeEventListener('resize' , handleScroll);
        };
    } , [isHome])

    return activeSection;
}
