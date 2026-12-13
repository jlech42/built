import {liftStart,liftEnd} from '../construction/timeline.js'
import {external} from '../../../engine/interface/ui.js'
import {momentAt} from '../cinematography/moments.js'
import {fracture,replaced} from '../construction/ceremony.js'

// These descriptions refer to what is visible in a directed close-up.
export function detailCaption(t){
 const shot=momentAt(t)?.key
 if(t>=41.307&&t<41.812)return 'Suspender ropes loop over the bolted band.'
 if(shot==='cables')return 'Follow the wire around the wheel. Below, workers adjust the parallel wires in the growing cable.'
 if(shot!=='rivet'||t<52.332)return null
 if(t<fracture)return 'The gun meets the ceremonial gold rivet.'
 if(t<replaced)return 'The gold breaks apart. The remnant is illustrative.'
 return 'A steel rivet takes its place. Its shape is illustrative.'
}

export const chapters=[
[.13,'The strait','Before the bridge, ferries carried people and automobiles between San Francisco and Marin. On January 5, crews began work on the new crossing.',
'The path across the water','The hardest part of the crossing was the shipping channel. Even after construction, large vessels had to be able to sail into the bay. A suspension bridge could carry a roadway across 4,200 feet of open water with no support in between.',
'The weight of the road travels up the vertical suspenders into two curved cables. The towers carry the downward force. At each end, a massive concrete anchorage resists the pull of the cables.'],
[2.12,'Foundations','A timber trestle reaches out from Fort Point. The San Francisco tower needs a foundation more than a thousand feet offshore.',
'Building on the seabed','On the Marin side, rock lay close to shore. Across the strait, divers had to prepare the seabed in powerful currents. Crews built a concrete enclosure called a fender around the future south pier, one section at a time.',
'A ship collision and two storms broke the trestle in 1933. Once the fender was complete in October 1934, workers pumped out about 9.4 million gallons of water. The enclosure still guards the pier against ships.'],
[10.2,'Raising the towers','Two derricks between the legs of the Marin tower hoist its first steel plates. The platform climbs with the tower.',
'Steel cells and rivets','The tower legs are hollow. Each leg is built from steel cells about 3½ feet wide. Some cells end at the crossbeams, narrowing the legs as they rise. More than a million rivets per tower hold the pieces together. From water to summit each tower rises 746 feet.',
'Architect Irving Morrow refined the silhouette. The openings between the legs grow shorter toward the top, and vertical ribs catch the light on the horizontal struts. The steel’s reddish primer helped inspire his choice of International Orange.'],
[31.04,'A path in the sky','With both towers standing, crews draw the first tramway cable across the channel. Narrow catwalks will follow its curve.',
'A temporary crossing','How could a crew build a mile-long cable in midair? First they made a path to work from. A line carried across the strait in August 1935 enabled heavier ropes to be pulled between the towers.',
'By September 27, workers could walk from anchorage to anchorage on narrow suspended footbridges. The catwalks followed the sag of the future main cables, putting the wire within reach.'],
[33,'Spinning the cables','Spinning wheels shuttle back and forth across the strait, laying thousands of parallel steel wires along the catwalks.',
'Inside a main cable','A finished main cable was far too heavy to lift into position. Instead, spinning wheels carried loops of wire across the strait. Workers adjusted the wires so that each would carry its share of the load.',
'Each of the two cables contains 27,572 wires in 61 strands. Hydraulic compressors squeezed each bundle into a round section. Together the cables contain about 80,000 miles of wire.'],
[41.55,'Hanging the roadway','Cranes lift steel on both sides of each tower to keep the spans in balance.',
'Keeping the load in balance','Clamps grip the main cables. Suspender ropes loop over them and descend to the steel floor beams. Along both edges of the roadway, triangulated trusses 25 feet deep spread the weight of traffic and stiffen the deck.',
'A safety net stretched beneath the work. It saved 19 men, who became known as the Half Way to Hell Club. On October 21, 1936, a traveling derrick overturned, killing Kermit Moore. He was the first worker to die on the project.'],
[46.57,'Closing the gap','The two arms of steel meet above the channel. Crews can now turn the open grid into a road.',
'From truss to roadway','The suspended structure took shape in less than six months. Paving began in January 1937. The original concrete road surface sat on the network of steel beams, with sidewalks along the outside edges.',
'On February 17, a scaffold collapsed and tore through the safety net. Ten workers died, bringing the construction death toll to eleven. Crews completed paving on April 19.'],
[52.84,'Opening day','On May 27, 1937, people take over the roadway. For one day, the entire crossing belongs to pedestrians.',
'From shore to shore','The 4,200-foot main span was the longest suspension span in the world when the bridge opened. Two suspended side spans add 1,125 feet each. With the approaches, the entire crossing measures 8,981 feet.',
'On May 28 at noon, President Franklin D. Roosevelt signaled the opening to vehicles by telegraph. Sirens, whistles and foghorns sounded across San Francisco. The bridge had taken just over four years to build.']
]
export const events=[
[6,'The Marin pier is ready. Across the strait, crews build a protective wall around the south pier site.'],
[7.42,'In thick fog, a freighter strikes the San Francisco trestle. Crews must repair about 400 feet of it.'],
[9.96,'A storm tears away the end of the trestle and three of five fender sections.'],
[11.39,'A second storm wrecks 800 feet of the trestle. On the opposite shore, the Marin tower continues to rise.'],
[14.22,'The San Francisco trestle is back in service. Crews resume work on the concrete fender.'],
[15.05,'A hoist raises another section. Hollow steel cells form each leg, stepping back as the tower climbs.'],
[16.22,'Above Fort Point, huge concrete pylons take shape on either side of the future roadway. The brick fort will stay in place beneath the approach.'],
[17.87,'The Marin tower reaches its full height, 746 feet above the water.'],
[18.11,'The first two sections of the south fender surfaced in July. Section by section, the wall rises 15 feet above the water.'],
[21.74,'The wall is complete. As pumps empty the enclosure, the concrete floor emerges 35 feet below the water outside.'],
[22.84,'Pumps have removed 9.4 million gallons of water. Crews can now build the concrete pier inside the wall.'],
[24.22,'The San Francisco pier is ready. Steelworkers have just under six months of work ahead to match the height of the Marin tower.'],
[26.2,'The erection crew works from a platform called a traveler. Riveters follow below, working from scaffolds wrapped around the steel legs.'],
[liftStart,'A derrick swings a 45-foot section of steel over the open cells of the San Francisco tower.'],
[liftEnd,'Once the joint is secure, the traveler can climb again. The crew repeats this work all the way to the top.'],
[29.74,'The south tower is complete. The two towers stand 4,200 feet apart, ready for the first line across the strait.'],
[32.84,'The catwalks are ready. Cable workers can now walk the route from shore to shore.'],
[36,'Each main cable takes 61 strands, averaging 452 parallel wires apiece. Crews adjust the wires to share the load.'],
[38.58,'As cable spinning continues, crews begin the approach viaduct on the Marin shore.'],
[39.42,'On the catwalks, crews adjust each strand so it will carry its share of the load.'],
[40.68,'The last wire is in place. Hydraulic compressors squeeze the strands into round cables before crews attach the suspender ropes.'],
[42.37,'A derrick raises a floor beam. Work begins on the 320-foot arch over Fort Point.'],
[43,'Crews work outward from both towers. Every 50 feet, a new pair of suspender ropes supports another steel floor beam.'],
[43.97,'A safety net now stretches below the steelwork. Over the course of construction, it will catch 19 men.'],
[44.7,'The steel floor is still an open grid. Barges bring more beams as the gap narrows.'],
[45.65,'A traveling derrick overturns on October 21. Kermit Moore is the project’s first fatality.'],
[46,'The gap narrows to one beam. This lift from a barge is illustrative. Accounts disagree on the closing date.'],
[47.42,'The steel floor now crosses the strait. The roadway still needs concrete, railings and lights.'],
[48.58,'Crews begin paving the roadway. The steel skeleton will carry a concrete road 60 feet wide between the sidewalks.'],
[49.52,'On February 17, a scaffold falls through the safety net. Ten workers die. Eleven men lost their lives building the bridge.'],
[50.48,'Crews spread concrete over the steel mesh. A straightedge levels the wet surface behind them.'],
[51.58,'Paving is complete. With the road in place, the bridge stands just weeks from its public opening.'],
[51.84,'Hundreds gather at midspan for the last rivet. The ceremonial gold breaks apart under the hammer. Steel takes its place.'],
[52.87,'At noon on May 28, the bridge opens to vehicles. Whistles and foghorns sound across the bay as cars roll onto the span.']
]

const loc='https://www.loc.gov/item/',na='https://catalog.archives.gov/id/',commons='https://commons.wikimedia.org/wiki/File:'
const district='https://www.goldengate.org/'
export const sources={
 key:district+'bridge/history-research/moments-events/key-dates/',
 build:district+'bridge/history-research/bridge-construction/construction/',
 stats:district+'bridge/history-research/statistics-data/design-construction-stats/',
 drawings:district+'assets/1/6/suicide-deterrent-historic-resources-evaluation-report.pdf#page=155',
 tower:'https://www.usmodernist.org/WCN/WCN-1935-07.pdf#page=41',
 fender:'https://www.usmodernist.org/WCN/WCN-1935-01.pdf#page=39',
 patent:'https://www.historicbridges.org/california/goldengate/patent.pdf',
 reel:'https://archive.org/details/GoldenGa1936'
}
export const photos=[
 {id:1,date:'c. 1933',title:'From the Presidio',text:'Three onlookers stand above Fort Point. Beyond the fort, two railway tracks lead out over the water. The trestle carried construction equipment to the site of the south pier.',source:'National Park Service',url:commons+'Fort_Point_and_Golden_Gate_Bridge_construction.jpg',t:7,ratio:1050/819},
 {id:6,date:'January 5, 1934',title:'The first tower',text:'One year into the job, the Marin tower has just reached the level of the future road. Look for the two derricks above the steel and the white buildings at Lime Point.',source:'National Archives · 23935579',url:na+'23935579',t:12.13,ratio:1580/1228,crop:[.094,.084,.831,.875],split:48},
 {id:8,split:44,crop:[.033,.042,.928,.897],date:'May 31, 1934',title:'Fort Point',text:'A pair of concrete shafts rises beside the brick fort. The arch that will pass over the roof is still two years away. The Marin tower is visible through the opening at left.',source:'Roger Sturtevant · Library of Congress',url:loc+'ca0649/',t:16.98,ratio:1024/733},
 {id:7,date:'June 1, 1934',title:'A line off the shore',text:'Follow the trestle from the staging yard to the offshore cranes. Crews are still building most of the south foundation underwater. Across the channel, the Marin tower is almost at full height.',source:'National Archives · 23935583',url:na+'23935583',t:17.01,ratio:1580/1228,crop:[.087,.082,.835,.886],split:45},
 {id:2,date:'July 16, 1934',title:'One tower stands',text:'The Marin tower reached its full height in June. In the foreground, the south tower site barely breaks the surface. The new concrete pylons by the fort mark the end of the suspended span.',source:'Charles M. Hiller · Library of Congress',url:loc+'99403559/',t:18.485,ratio:1500/1199,split:34},
 {id:3,date:'May 19, 1936',title:'Before the roadway',text:'The curved lines crossing the strait are the cable works and their narrow footbridges. Their shadows fall across the water. The straight timber trestle still runs out to the nearer tower.',source:'National Archives · 7455640',url:na+'7455640',t:40.58,ratio:1500/1165,split:54},
 {id:4,date:'November 12, 1936',title:'The last gap',text:'Two derricks face each other over the last stretch of open water. The steel will meet in about a week. The photograph records a fleet passage. The model shows the bridge works without the visiting fleet.',source:'U.S. Navy · NH 51386',url:commons+'US_Navy_aircraft_carriers_passing_under_the_Golden_Gate_Bridge_in_November_1936.jpg',t:46.3667,ratio:1500/1186,crop:[.024,.45,.41,.337],split:50},
 {id:5,date:'September 3, 1937',title:'The finished span',text:'From the Pacific side, the two towers frame the rising curve of the road. At right, the arch clears Fort Point. This photograph postdates the opening by three months. The model shows May 28.',source:'P. M. Bruner · Library of Congress',url:loc+'90707017/',t:52.91,ratio:1550/1173,split:39}
]
export const references=[
 ['Plan and elevation, 1937',sources.drawings],['The offshore foundation, 1935',sources.fender],
 ['Tower design and erection, 1935',sources.tower],['Footwalks and cable work',district+'exhibits/spinning-the-main-cables/'],
 ['Spinning the main cables',district+'exhibits/spinning-the-main-cables/'],['Hanging the roadway',district+'exhibits/hanging-the-roadway-deck/'],
 ['Construction chronology',sources.build],['Key dates and opening records',sources.key]
]
export const link=(label,url)=>external(url,label)
export const about=`<h3>How do you build a road over open water?</h3><p>Follow the crews from a timber trestle to a narrow catwalk and finally a steel roadway. Open Chapters to jump to a close-up. In Story view, time slows in spring 1935 to follow one lift. Choose a fixed camera to see the rest of the bridge during that interval. Turn on Dimensions to measure the work.</p>
<h4>How it was built</h4><p>The Three.js model uses the chief engineer’s 1937 elevation, contemporary construction reports and the dimensions published by the Bridge District. The towers, steelwork, cable equipment and approaches were checked against historic photographs.</p>
<p>In the archive, the camera positions are estimated from the locations of towers, piers and approach pylons in surviving photographs. Drag the divider to compare the same scene. Seven views have a photographic match. The early Presidio photograph stands alone because its date and camera position are less certain.</p>
<h4>What is approximate</h4><p>The dated milestones follow the historical record. Progress between them is interpolated. The moving cranes show representative lifts. The close view of the tower crew uses the equipment and methods described in the July 1935 issue of <i>Western Construction News</i>. The particular load, crew positions and April timing are an interpretation. Their speeds and individual loads are illustrative. The District’s sources give November 18, 19 or 20 for the 1936 midspan connection. The animation uses November 18.</p>
<p>The April 1937 ceremony is staged at midspan. The exact joint, its position on the railing, the people and the brief slow motion are illustrative. The District describes the gold breaking apart. Marin County’s archive records the difficulty driving it and its eventual replacement with steel.</p>
<p>The views interpret the colors, weather, people, vessels, temporary equipment and fine details. The opening ferry is based on the paddle steamer <i>Eureka</i>. Ship movements are illustrative. Modern elevation data sets the terrain. The May 1936 aerial helped place the wharves, trace the Presidio shoreline and locate roads and groups of trees. The surrounding neighborhoods are simplified. The title shows the 3D reconstruction in autumn 1936. The photographs and film in the archive are historical records.</p>`
export const credits=`<h4>Plans and records</h4>`+link('Explore the Golden Gate archive','archive.html')+[
 ['The chief engineer’s 1937 plan',sources.drawings],
 ['Original 60-foot roadway and widening · page 128',sources.drawings.replace('#page=155','#page=128')],
 ['Fender construction · January 1935',sources.fender],
 ['Tower erection · July 1935',sources.tower],
 ['Joseph Strauss’s 1936 tower patent',sources.patent],
 ['Historic American Engineering Record',loc+'ca1355/'],
 ['Last rivet ceremony · Marin County Free Library','https://contentdm.marinlibrary.org/digital/collection/ggb/id/0/'],
 ['April 27 ceremony · photographs and witness account','https://medium.com/anne-t-kent-california-room-community-newsletter/the-last-rivet-symbolizes-the-completion-of-the-golden-gate-bridge-e0bfbd75e073'],
 ['Bridge District key dates',sources.key],['Construction chronology',sources.build],
 ['Design and construction statistics',sources.stats],
 ['Steel towers and original construction film',district+'exhibits/worlds-tallest-bridge-towers/'],
 ['Spinning the main cables',district+'exhibits/spinning-the-main-cables/'],
 ['Hanging the roadway',district+'exhibits/hanging-the-roadway-deck/'],
 ['The Fort Point arch',district+'exhibits/fort-point-arch/'],
 ['Fort Point survey and floor plan · National Park Service','https://www.nps.gov/goga/learn/historyculture/upload/2006-fopo-hsr.pdf#page=129'],
 ['USGS and USDA aerial views · The National Map','https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer'],
 ['Steam ferry Eureka · National Park Service','https://www.nps.gov/safr/learn/historyculture/eureka.htm'],
 ['Opening reel · Prelinger Archives',sources.reel]
].map(a=>'<p class="source">'+link(...a)+'</p>').join('')+`
<h4>Landscape and materials</h4><p>United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data courtesy of NOAA. Distributed through ${link('Mapzen terrain tiles','https://registry.opendata.aws/terrain-tiles/')}.</p>
<p>Cloud panorama and surface textures from ${link('Poly Haven','https://polyhaven.com/')} under CC0. The reconstruction uses Kloppenheim 06 Pure Sky, Aerial Grass Rock, Aerial Ground Rock, Coast Land Rocks 01, Rock Face 04, Concrete Wall 004, Rusty Metal 02 and Weathered Planks.</p>
<h4>Sound</h4><p>The sounds of the strait, the crews and the opening are reconstructions made with field recordings, film effects and synthesis.</p>
<p class="source">${link('Sound credits','sound-credits.html')}</p>`
