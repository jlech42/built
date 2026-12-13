import {createClock} from '../../../engine/timeline/clock.js'

// Calendar year and reading time. Fractional dates are pacing anchors.
export const chapters=[
 [1875,7,'France · 1875','A hollow giant','In this demonstration, each blow presses copper into a wooden form. The skin is just 3/32 of an inch thick. How will a hollow figure 46 meters tall stand up to a harbor wind?'],
 [1876.5,8,'Philadelphia · 1876','A hand in the air','The right hand and torch travel to Philadelphia. Visitors to the Centennial Exhibition can climb into the torch before the body exists.'],
 [1878.45,8,'Paris · 1878','Face to face','At the Paris exposition, visitors stand beneath Liberty’s head and shoulders. The seven rays of her crown reach out over the path.'],
 [1881,9,'Paris · 1881–83','Inside the robe','In the workshop yard, timber scaffolding surrounds a rising iron pylon. Gustave Eiffel’s frame carries the weight of the copper.'],
 [1883,9,'Paris · 1883–84','Fitting the skin','The timber decks give workers access to the folds of the robe. Compare the earlier yard photograph to find the head and torch still waiting below.'],
 [1884.51,7,'Paris · July 4, 1884','A gift, assembled','France formally presents the statue to the United States. Now the workers have to take it apart.'],
 [1885.04,7,'France · 1885','Packed for sea','The workshop dismantles the figure in sections. The parts are packed into 214 wooden cases for the voyage to New York.'],
 [1885.37,7,'Atlantic Ocean · 1885','Across the Atlantic','The French ship Isère carries the dismantled monument across the Atlantic. In New York, its pedestal is still unfinished.'],
 [1885.458,8,'Bedloe’s Island · June 17, 1885','A waiting island','The Isère reaches New York. The statue must wait in storage while donations from readers of Joseph Pulitzer’s newspaper help pay for the unfinished pedestal.'],
 [1885.8,8,'New York · 1885–86','An anchor in stone','Inside the granite walls, two squares of iron girders sit 55 feet apart. Vertical ties connect them to the statue above. The cutaway traces this hidden connection.'],
 [1886.304,7,'New York · April 22, 1886','The last stone','As the last block swings into place, workers toss silver coins into the mortar. From ground level to the top of the pedestal measures 154 feet.'],
 [1886.34,10,'New York · Spring 1886','Raising the pylon','Four iron legs rise above the pedestal. Diagonal braces stiffen the tower as it climbs. Unlike the Paris crew, these workers have no enclosing scaffold.'],
 [1886.44,8,'New York · 1886','Beyond the shoulder','An iron truss branches out from the central pylon. Follow its bend up the inside of the raised arm to the point where it will support the torch.'],
 [1886.5,10,'New York · Summer 1886','The first folds','Steam-powered derricks lift the copper. Watch the gap beside the hanging sheet narrow as it reaches the frame. The lift paths and order are illustrative.'],
 [1886.585,9,'New York · Summer 1886','A flexible skin','Look through the opening beside the hanging sheet. Curved iron bars follow the folds of the robe. Choose Cutaway to see how far the copper sits from the tower.'],
 [1886.68,9,'New York · Autumn 1886','Above the harbor','The folds close around the shoulders while the truss still projects above them. The order of work on the head and raised arm is uncertain.'],
 [1886.77,8,'New York · October 15, 1886','A grip on the torch','Workers fit the remaining fingers around the handle. The torch will hold electric lights behind openings in its copper flame.'],
 [1886.80,7,'New York · October 20–23, 1886','Behind the canvas','On October 20, a heavy canvas covers the face. Three days later the statue is complete. Visitors must wait until the dedication to see her expression.'],
 [1886.82,10,'New York · October 28, 1886','Liberty unveiled','Bartholdi releases the French flag covering Liberty’s face. Hundreds of vessels pass in rain and fog. It will take decades for the copper to turn its familiar green.']
]
export const clock=createClock([...chapters.map(([t,s])=>[t,s]),[1886.83,0]])
// The opening blows use seconds. Later contacts use fractions of a chapter.
export const blows=[1.29,1.76,2.15,4.16,4.54,4.89,5.35,5.64]
// Hold the exterior while the camera studies the connection.
export const jointStart=116.55,jointEnd=118.2
export const jointProgress=p=>(p*clock.duration-jointStart)/(jointEnd-jointStart)
export const jointStudy=(p,story=true,cut=false)=>story&&!cut&&jointProgress(p)>=0&&jointProgress(p)<1
export const jointCaption='Schematic detail · A copper saddle holds the curved bar. A flat tie connects it to the frame.'
export const stoneSeat=.79, unveil=.32
export const picks=i=>i===13?2:3
export const usingDerrick=s=>s.i>=13&&(s.i<16||s.i===16&&s.u<2/3)
export const ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
export function stage(p){
 const t=clock.at(p), i=chapters.findLastIndex(([start])=>t>=start-1e-8)
 const ny=i>=8, paris=i>=3&&i<=6
 const frame=ny?.72*ramp(t,1886.34,1886.44)+.28*ramp(t,1886.44,1886.5):ramp(t,1881,1883.55)*(1-ramp(t,1885.18,1885.36))
 const scaffold=paris?1-ramp(t,1884.38,1884.5)+ramp(t,1884.96,1885.08)-ramp(t,1885.26,1885.36):0
 const u=ramp(t,chapters[i][0],chapters[i+1]?.[0]??1886.83)
 // Hold the completed torch for the pullback after the tackle clears.
 const skin=ny
   ? Math.min(1,.82*ramp(t,1886.5,1886.77)+.22*ramp(t,1886.77,1886.80))
   : ramp(t,1881.5,1884.41)*(1-ramp(t,1885.04,1885.24))
 const veil=i===17?ramp(u,0,.2):i===18?1-ramp(u,.08,unveil):0
 return {i,t,u,veil,ny,paris,frame,skin,scaffold,base:ny?.52+.48*ramp(t,1885.458,1886.304):0}
}
