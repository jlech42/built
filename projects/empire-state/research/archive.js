// Dates on published plates refer to the work shown. For the Hine studies
// the exact day is unknown. Keep these out of the dated comparisons.
const journal=(issue,page)=>'https://www.usmodernist.org/AF/AF-'+issue+'.pdf#page='+page
const commons='https://commons.wikimedia.org/wiki/File:'
const plan=n=>commons+'Empire_State_Building_'+n+'_floor_plan.png'
const shl='Shreve, Lamb & Harmon · The Architectural Forum, June 1930, p. 788. Via Wikimedia Commons.'
const met='https://www.metmuseum.org/art/collection/search/265382'
export const sources=[
  ['S','Erection Views, 1929–31','Starrett Brothers & Eken · The Skyscraper Museum, 2002.05','https://old.skyscraper.org/viva2/collections/findingaids/esbb.html'],
  ['A','The Structural Frame','J. L. Edwards · The Architectural Forum, August 1930, pp. 241–246',journal('1930-08-2',49)],
  ['B','Progress photograph, October 16','Knickerbocker · The Architectural Forum, November 1930, p. 644',journal('1930-11',124)],
  ['C','The 34th Street elevation','Shreve, Lamb & Harmon · The Architectural Forum, July 1930, pp. 98–104',journal('1930-07',108)],
  ['D','The General Design','William F. Lamb · The Architectural Forum, January 1931, pp. 1–8',journal('1931-01-1',51)],
  ['D','The Mooring Mast','The Architectural Forum, February 1931, p. 232',journal('1931-02-2',46)],
  ['P','Details of the lower stories','Shreve, Lamb & Harmon · Pencil Points, July 1931, pp. 551–553','https://www.usmodernist.org/PA/PP-1931-07.pdf#page=126'],
  ['K','An airship passes the unfinished mast','Robert A. Kundtsen · Museum of the City of New York, December 16, 1930. Bridgeman Images, MNY91097','https://www.bridgemanimages.com/en/kundtsen/the-empire-state-building-in-the-course-of-construction-with-a-us-navy-airship-j4-flying-above-it/black-and-white-photograph/asset/91097'],
  ['M','Dirigible Docked on Empire State Building','The Metropolitan Museum of Art · A 1930 photographic composite','https://www.metmuseum.org/art/collection/search/294832'],
  ['L','Empire State Building designation report','NYC Landmarks Preservation Commission · LP-2000, pp. 14–17','https://s-media.nyc.gov/agencies/lpc/lp/2000.pdf'],
  ['E','History of the Empire State Building','Empire State Building · Construction and opening chronology','https://www.esbnyc.com/about/history'],
  ['H','Icarus, Empire State Building','Lewis Hine · The Metropolitan Museum of Art, 1930','https://www.metmuseum.org/art/collection/search/265154'],
  ['H','Empire State Building','Lewis Hine · The Metropolitan Museum of Art, 1987.1100.325',met],
  ['H','Jumping the derrick','Lewis Hine · Preus Museum, NMFF.000835','https://www.flickr.com/photos/preusmuseum/6620250731/'],
  ['H','Girders and workers','Lewis Hine · Preus Museum, NMFF.003711','https://www.flickr.com/photos/preusmuseum/6620241865/']
]
export const prints=[
  ['april',1500,1180,'Basement columns','April 7, 1930',
    'Look down between the cables. Broad steel bases, crossed like stacks of railroad ties, sit in the pit. The first columns will soon disappear beneath the street floor.',
    'Knickerbocker · The Architectural Forum, August 1930, p. 241.',journal('1930-08-2',49),407],
  ['june',1664,1912,'The first setback','June 9, 1930',
    'Start at the front corner of the low roof. The stacks and the extent of stonework are estimates. Nearly 30,000 tons of steel were in place by the date of this photograph.',
    'Knickerbocker · The Architectural Forum, August 1930, p. 245.',journal('1930-08-2',53),609],
  ['iron',1680,1336,'Girders and workers','During construction',
    'The rows of holes in the steel mark the next connections. Two men work at a splice while a hook hangs just above them. This study informed the scale and posture of the crew in the column lift.',
    'Lewis Hine · Preus Museum, NMFF.003711. No known copyright restrictions. Via Wikimedia Commons.',commons+'Empire_State_Building_Girders_and_Workers_(6620241865).jpg'],
  ['derrick',1680,1310,'Jumping the derrick','During construction',
    'A worker climbs the open lattice of a boom. When the steel rose beyond reach, crews had to dismantle or lift the machinery that had put it there.',
    'Lewis Hine · Preus Museum, NMFF.000835. No known copyright restrictions. Via Wikimedia Commons.',commons+'%22Jumping_the_derrick%22_(6620250731).jpg'],
  ['october',1215,2655,'Before the mast','October 16, 1930',
    'The stone setters have reached the 81st floor. Near the top, a dark line of scaffold projects beyond the windows. The mast above the observation deck is still to come.',
    'Knickerbocker · The Architectural Forum, November 1930, p. 644.',journal('1930-11',124),1016],
  ['rest',1680,1336,'A break above the city','1930',
    'A worker rests beside a riveted column. Beyond him, the Chrysler Building gives the eye a second measure of height. The photograph records the work site from the workers’ own level.',
    'Lewis Hine · The Metropolitan Museum of Art, 1987.1100.325. CC0. Via Wikimedia Commons.',met],
  ['icarus',1900,1520,'Icarus','1930',
    'Hine frames the worker against open sky. Follow the loop from his hand down past his feet. Far below, Manhattan meets the East River. The model estimates the position of the line and the distant shore.',
    'Lewis Hine · Icarus, Empire State Building. The Metropolitan Museum of Art, 1987.1100.119. CC0. Via Wikimedia Commons.','https://www.metmuseum.org/art/collection/search/265154'],
  ['elevation',1680,2700,'The 34th Street elevation','July 1930',
    'The paired wings step inward as the tower rises. Follow the labels up the drawing from the sixth-floor setback to the observation levels.',
    'Shreve, Lamb & Harmon · The Architectural Forum, July 1930, p. 98.',journal('1930-07',108)],
  ['ground',1700,914,'At street level','June 1930',
    'The building fills a deep site. Entrances on Fifth Avenue and both cross streets feed a bank of elevators at the center of the plan.',shl,plan('ground')],
  ['7th',1730,919,'The seventh floor','June 1930',
    'The tower has already pulled back from the base. The breaks in its long walls let more desks sit close to a window.',shl,plan('7th')],
  ['30th',1323,898,'The thirtieth floor','June 1930',
    'Two wings flank the central elevator core. This narrower outline repeats through much of the office tower.',shl,plan('30th')],
  ['61st',1135,916,'The sixty-first floor','June 1930',
    'Look for the dimensions on the outer edges. The tower measures 185 feet 10 inches by 133 feet 10 inches here. Those lengths anchor the scale of the upper model.',shl,plan('61st')]
].map(([id,width,height,name,date,caption,credit,url,code])=>({
  id,width,height,name,date,caption,credit,url,code,plan:['elevation','ground','7th','30th','61st'].includes(id),src:id==='icarus'?'icarus.jpg':'empire-state/archive/'+id+'.jpg'
}))
