// Editorial catalogue. Records can exist before a camera, chapter or player does.
const district='Golden Gate Bridge, Highway and Transportation District'
const site='https://www.goldengate.org/'
const history=site+'bridge/history-research/bridge-construction/'
const loc='Library of Congress'
const nara='National Archives'
const hiller='Charles M. Hiller'
const federal='Federal work, public domain per Wikimedia Commons.'
const advisory='The Library reports no known publication restrictions and no renewal.'
const army='War Department · Army Air Forces series'
const scan='Western Construction News'
const construction=history+'construction/'
const dates=site+'bridge/history-research/moments-events/key-dates/'
const stats=site+'bridge/history-research/statistics-data/design-construction-stats/'
const spinning=site+'exhibits/spinning-the-main-cables/'
const vault='https://www.sfchronicle.com/chronicle_vault/article/1930s-Golden-Gate-Bridge-construction-photos-12934634.php'
const hillerNote='The Library records a 1934 copyright by Associated Oil Company. The day of exposure is unknown.'
const title='Golden Gate Bridge'

// Date labels describe the subject unless the locator or note specifies publication.
const records=[
  {id:'strait',title:'The Golden Gate and Mt. Tamalpais',type:'Print',date:'c. 1900',precision:'approximate',
    creator:'Detroit Photographic Co.',holder:loc,locator:'Photochrom Print Collection · LC-DIG-ppmsca-18302',
    url:'https://www.loc.gov/item/2008679703/',image:'golden-gate/ppmsca-18302.jpg',
    rights:'The Library reports no known restrictions on publication.',
    text:'Start with the ship on the right. Its masts are some of the few vertical lines that interrupt the long band of water. Across the strait the Marin hills stretch almost the width of the print.',
    note:'A photochrom is a color print made from a photographic image. Treat its palette as a printmaker’s interpretation.',
    related:['proposal','presidio']},
  {id:'proposal',title:'The bridge that almost was',type:'Drawing',date:'June 28, 1921',precision:'day',
    creator:'Joseph B. Strauss',holder:district,locator:'Concept for a Bridge · Preliminary design by Strauss',
    url:history+'concept-for-a-bridge/',
    text:'Follow the outline inward from each shore. Rigid cantilevers reach toward a suspended center. Strauss submitted this hybrid proposal with an estimate of $17 million. The bridge that stands today has an entirely different silhouette.',
    note:'Date of submission. The District reproduces the early design alongside its successor.',related:['bonds','span-plan','finished']},
  {id:'bonds',title:'What did voters stand to lose?',type:'History',date:'November 4, 1930',precision:'day',
    creator:district,holder:district,locator:'Bond Measure Passes · Election results',url:history+'bond-measure-passes/',
    text:'The $35 million question put property across six counties behind a bridge. The Citizens’ Committee Against the Golden Gate Bridge Bonds challenged the project. Others saw work in the midst of the Depression. The tally was 145,057 in favor and 46,954 against.',
    note:'The District’s retrospective account gives the result and identifies opponents. A campaign leaflet in the opponents’ own words is still missing here.',related:['proposal','contracts']},
  {id:'contracts',title:'One bridge, nine contracts',type:'History',date:'October 14, 1932',precision:'day',
    creator:district,holder:district,locator:'Construction · Contracts & Costs, I-A through VIII',url:construction,
    text:'The bids divided a single crossing into sharply different jobs. Pacific Bridge Company took on the tower piers. John A. Roebling’s Sons Company supplied cables and suspenders. The electrical work went to a third firm.',
    note:'The date is the receipt of bids. This is the District’s summary of the awards.',related:['fender','wire','color']},
  {id:'presidio',plate:'1',creator:'National Park Service',holder:'Wikimedia Commons',locator:'Fort Point and Golden Gate Bridge construction',precision:'approximate',
    rights:federal,note:'The trestle helps place the view in the early works. The people looking on are unidentified.',related:['strait','fort','offshore']},
  {id:'collision',scene:'trestle',title:'A freighter cuts the route offshore',type:'History',date:'August 14, 1933',precision:'day',
    creator:district,holder:district,locator:'Construction · Construction Timeline · San Francisco tower access trestle',url:construction,
    text:'The trestle reached 1,100 feet out from shore. In thick fog the Sidney M. Hauptman struck it, damaging about 400 feet of the route to the tower site.',
    note:'The date marks the collision. The shape of the break is illustrative. The District attributes another 800 feet of damage to a December gale.',related:['presidio','offshore','fender']},
  {id:'marin',plate:'6',creator:army,holder:nara,locator:'NAID 23935579',rights:'Catalog use restriction listed as unrestricted.',related:['hiller','traveler']},
  {id:'hiller',title:'Two shores in one frame',type:'Photograph',date:'1934',precision:'year',
    creator:hiller,holder:loc,locator:'Golden Gate Bridge D2 · LC-USZ62-98665 · cph.3b44743',url:'https://www.loc.gov/item/90705512/',
    image:'golden-gate/hiller-d2.jpg',rights:advisory,text:'Look for the tiny white pair of shafts at the foot of the dark line running out into the water. Now look across to the Marin shore. A single frame holds two very different stages of construction.',
    note:hillerNote,related:['pier','standing','marin']},
  {id:'pier',title:'A tower beyond the trestle',type:'Photograph',date:'1934',precision:'year',
    creator:hiller,holder:loc,locator:'Golden Gate Bridge under construction · LC-USZ62-100678',url:'https://www.loc.gov/item/90713569/',
    image:'golden-gate/hiller-pier.jpg',rights:advisory,text:'The rippled surface of the water separates two pairs of cranes. One pair works above a tower that already dwarfs the boats. The other stands barely clear of the water at the end of a temporary railway.',
    note:hillerNote,related:['hiller','offshore','standing']},
  {id:'fort',plate:'8',creator:'Roger Sturtevant',holder:loc,locator:'Historic American Buildings Survey · Fort Point, CA-1239',
    rights:'Original survey view. The Library distinguishes government images from copied material in this survey.',related:['offshore','presidio','finished']},
  {id:'offshore',plate:'7',creator:army,holder:nara,locator:'NAID 23935583',rights:'Catalog use restriction listed as unrestricted.',related:['fort','pier','fender']},
  {id:'standing',plate:'2',creator:hiller,holder:loc,locator:'Golden Gate Bridge E4 · 99403559',rights:advisory,
    note:'The standing tower is in Marin. The reconstruction’s close-up of a steel lift takes place across the channel the following spring.',related:['pier','traveler','hiller']},
  {id:'fender',title:'A wall against the water',type:'Journal',date:'January 1935',precision:'month',
    creator:'Fred W. Crocker',holder:'USModernist',locator:'Western Construction News · January issue · pp. 4–8, lower left photograph on p. 7',url:'https://www.usmodernist.org/WCN/WCN-1935-01.pdf#page=41',
    text:'Trace the tracks from the trestle onto the deck above the water. The drawings explain how crews could work on the protective enclosure around the San Francisco pier from a temporary platform.',
    context:dates,note:'January dates the issue. Look for inspection wells rising from the floor at elevation −35 feet. The District dates the finished wall to October 24 and drainage to November 27, 1934. The journal labels its pumping photograph December 2. The rate of drawdown is inferred.',related:['offshore','contracts'],scene:'fender'},
  {id:'color',title:'Should a bridge stand out?',type:'Report',date:'April 1935',precision:'month',
    creator:'Irving Morrow',holder:district,locator:'Report on Color and Lighting · April 1935',url:site+'assets/1/6/reportcolorlighting.pdf',
    text:'Imagine the bridge in aluminum, gray or black. Morrow considered all three. His first question went deeper than a paint sample. How much attention should a structure this large draw to itself in the landscape?',
    note:'The District’s color history identifies the report and the alternatives studied.',context:site+'bridge/history-research/bridge-features/color-art-deco-styling/',related:['strait','proposal','finished']},
  {id:'traveler',title:'A platform that climbed',type:'Journal',date:'July 1935',precision:'month',
    creator:scan,holder:'USModernist',locator:'July issue · pp. 184–185',url:'https://www.usmodernist.org/WCN/WCN-1935-07.pdf#page=44',
    text:'Two derricks rode together on a traveler. A typical climb raised this platform 35 feet. Turn the page to find the signalmen on the masts. Electric lights carried their instructions down to the operator.',
    note:'The issue describes the method. Our spring 1935 scene stages a 45-foot section lift while the platform remains stationary. Its precise date and gestures are unknown.',scene:'lift',related:['marin','patent','standing']},
  {id:'footwalks',scene:'catwalk',title:'Across before the road',type:'History',date:'September 27, 1935',precision:'day',
    creator:district,holder:district,locator:'Key Dates · September 27, 1935 · catwalks',url:dates,context:construction,
    text:'The first crossing for the cable crew hung from wire ropes. Once the footwalks were in place, workers could follow the path of the future cables across the strait.',
    note:'The date marks completion of the walks. The May 1936 aerial shows them months later and cannot date anyone’s first crossing.',related:['wire','cables']},
  {id:'wire',scene:'cables',title:'One wire at a time',type:'Photograph',date:'1935–36',precision:'range',
    creator:'Photographer unconfirmed',holder:'San Francisco Historical Society',locator:'Huggins Collection · CHS.Huggins.012, reproduced by the Bridge District',
    url:spinning,context:stats,
    text:'Look for the steel wheels in the District’s exhibit. They drew wire across the strait over and over. The next photograph shows a press squeezing the strands together into the cable that would carry the road.',
    note:'The District counts 61 strands per cable, averaging 452 wires each. The range dates the work. The photograph documents the method, but its exposure date is unknown and the January trip is illustrative.',related:['contracts','footwalks','compression','cables']},
  {id:'cables',plate:'3',creator:army,holder:nara,locator:'NAID 7455640',rights:'Catalog use restriction listed as unrestricted.',related:['wire','gap','span-plan']},
  {id:'compression',scene:'press',title:'From loose strands to one cable',type:'Photograph',date:'Undated',precision:'unknown',
    creator:'Photographer uncredited',holder:'San Francisco History Center, San Francisco Public Library',
    locator:'Bridge District · Spinning the Main Cables · hydraulic press photograph',url:spinning,context:construction,
    text:'Look at the press around the bundle. Hydraulic pressure packed the strands together so the thousands of wires formed a single compact cable.',
    note:'The exhibit gives no exposure date. The District groups spinning and compression from October 1935 through May 1936. The June press stroke in the scene is illustrative. Its date remains unverified.',related:['wire','cables']},
  {id:'patent',plate:'patent',type:'Drawing',creator:'Joseph B. Strauss',holder:'United States Patent Office',locator:'US 2,054,995 · Tower · via HistoricBridges.org',
    rights:'No separate copyright claim identified on the drawing.',note:'The date is the patent grant. The drawing explains the tower’s structure. It leaves the lifting sequence open.',related:['traveler','standing','span-plan']},
  {id:'gap',plate:'4',scene:'connection',context:dates,
    note:'The November 12 exposure shows the facing derricks before the join. The Chronicle identifies a last beam in its November 19 coverage. The District lists November 20 and also cites the 18th and 19th. The scene uses the 18th. The path of the beam from the water is illustrative.',
    creator:'U.S. Navy',holder:'Wikimedia Commons',locator:'Naval History and Heritage Command · NH 51386',rights:federal,related:['cables','net','finished','gold-rivet']},
  {id:'crew',title:'The unpaid climb',type:'History',date:'1933–37',precision:'range',
    creator:'American Experience',holder:'PBS',locator:'Men Who Built the Bridge · Good Money and Farmers and Taxicab Drivers',
    url:'https://www.pbs.org/wgbh/americanexperience/features/goldengate-workers/',
    text:'For some men, getting to work meant climbing for thirty to forty minutes before their paid time began. Among the recruits was Slim Lambert, who had already worked as a cowboy, longshoreman and lumberjack.',
    note:'A retrospective profile drawing on workers’ memories. The dates refer to the work.',related:['net','traveler','wire']},
  {id:'net',title:'When the net gave way',type:'Oral history',date:'February 17, 1937',precision:'day',
    creator:district,holder:district,locator:'Cheating Death · Safety net video, 5 min 56 sec',url:construction,
    context:site+'exhibits/all-in-a-days-work/',
    text:'Workers describe the day a scaffold tore through the net beneath the roadway. Ten men died. Two survived the fall. The same net had caught nineteen men during the project.',
    note:'The date belongs to the accident. The interviews were recorded later. Find the film under More About the Safety Net & Video Footage. The District lists the names of those lost below it.',related:['crew','gap','fiesta']},
  {id:'roadway',scene:'paving',title:'A road on the steel grid',type:'History',date:'January 19 – April 19, 1937',precision:'range',
    creator:district,holder:district,locator:'Construction · Construction Timeline · Roadway completed',url:construction,context:stats,
    text:'The original deck carried reinforced concrete on steel stringers. Even after the steel met in the middle, crews needed months to finish the road.',
    note:'The District gives this interval for roadway work. Paving in March is inferred from that interval. The order in which crews fitted railings and lights is unknown.',related:['gap','net','finished']},
  {id:'kent',title:'Two sisters at the last rivet',type:'Photograph',date:'April 27, 1937',precision:'day',
    creator:'Unknown photographer',holder:'Marin County Free Library · Anne T. Kent California Room',locator:'Golden Gate Bridge Construction · csrcl_954',
    url:'https://contentdm.marinlibrary.org/digital/collection/ggb/id/25',
    text:'Nancy and Martye Kent, twins from Kentfield, represented the Redwood Empire at the last rivet ceremony. The library preserves this small print, just 8 by 11 centimeters, from a celebration held a month before the public walked across.',
    note:'The library lists copyright status as unknown. The reconstructed ceremony illustrates the occasion. It does not identify the sisters in the crowd.',related:['gold-rivet','fiesta','souvenir']},
  {id:'gold-rivet',scene:'rivet',title:'Why the last rivet was steel',type:'Newspaper',date:'April 27, 1937',precision:'day',
    creator:'Bill Van Niekerken and Tim O’Rourke',holder:'San Francisco Chronicle · Chronicle Vault',
    locator:'1930s Golden Gate Bridge construction photos rescued from ruin · last rivet account · updated May 23, 2018',url:vault,context:dates,
    text:'Gold flakes scattered over the guests as the rivet gun struck. The Chronicle reports that the ceremonial rivet fell apart and a steel one finished the job.',
    note:'The date is the ceremony at midspan. The later article and District agree on April 27. One gallery caption gives an incomplete April 24 date. The hole and the flight of the fragments are illustrative.',related:['kent','fiesta','gap']},
  {id:'fiesta',title:'A week of celebration',type:'Program',date:'May 27 – June 2, 1937',precision:'range',
    creator:'Golden Gate Bridge Fiesta',holder:district,locator:'Official program · Schedule, tolls and traffic rules',url:site+'assets/1/6/officialprogram.pdf',
    context:history+'opening-fiesta-week/',text:'Parades, fireworks and a pageant at Crissy Field filled the opening program. Tucked into the celebration are the practical details of a new road. How much would it cost to cross, and what rules would apply?',
    note:'A program records the organizers’ plans. Compare it with the reporting and the surviving reel.',related:['press','film','flyover','kent','souvenir']},
  {id:'film',plate:'film',scene:'traffic',context:dates,
    note:'The catalogue lists 1936. Its shot list describes cars entering and people walking. The District dates the vehicle opening to noon on May 28, 1937 and records whistles and foghorns. The excerpt is silent. It cannot identify the first car or establish the exact minute.',
    type:'Film',precision:'month',creator:'Filmmaker unidentified',holder:'Prelinger Archives',locator:'GoldenGa1936 · Internet Archive',
    rights:'Marked public domain by the source. Silent excerpt and still.',related:['fiesta','press','flyover']},
  {id:'press',scene:'opening',title:'The morning after the walk',type:'Newspaper',date:'May 28, 1937',precision:'day',
    creator:'San Francisco Chronicle',holder:'Chronicle Vault',locator:'Pedestrians Day coverage · May 28 clipping in the retrospective gallery',
    url:'https://www.sfchronicle.com/chronicle_vault/article/Golden-Gate-Bridge-s-1937-debut-An-13888412.php',
    text:'A road built for cars opened first to people on foot. The next morning’s paper gathered stories of the walk and the scramble to claim a first on the bridge.',
    note:'The clipping appeared the day after the pedestrian crossing on May 27, 1937. The newspaper hosts it in a later gallery. Access may require a subscription.',related:['fiesta','film']},
  {id:'flyover',title:'A second procession overhead',type:'Photograph',date:'1937',precision:'year',
    creator:'Unknown photographer',holder:'San Francisco History Center, San Francisco Public Library',locator:'SFO Museum exhibition · R2012.1202.001',
    url:'https://www.sfomuseum.org/exhibitions/golden-gate-bridge-spanning-strait-seventy-five-years/gallery',
    text:'The opening ceremonies also took place in the sky. Find the second print in the museum’s gallery, then return to the street-level reel and look at how little of the sky it captures.',
    note:'The exhibition identifies the ceremony and year. The exact day is unconfirmed here.',related:['fiesta','film']},
  {id:'finished',plate:'5',creator:'P. M. Bruner',holder:loc,locator:'Golden Gate Bridge from southwest · 90707017',
    rights:'The Library reports no known publication restrictions.',related:['fort','proposal','span-plan']},
  {id:'souvenir',title:'A Part of the Bridge',type:'Object',date:'1937',precision:'year',
    creator:'Bridge Catwalk Souvenirs',holder:'Cavallini & Co. Archives',locator:'SFO Museum · San Francisco, City of the World · p. 7, object 7 · L2024.0501.035.01-.02',
    url:'https://www.sfomuseum.org/sites/default/files/inline-files/large-print-extended-exhibition-text-sf-city-of-the-world-sfom.pdf#page=7',
    text:'The temporary walks suspended above the strait had a second life in the name of a souvenir business. The museum lists this 1937 keepsake alongside a model and an ashtray. Each offered a way to take the bridge home.',
    note:'Exhibition checklist only. The listing does not establish which material went into the souvenir.',related:['cables','fiesta','kent']},
  {id:'span-plan',title:'The crossing on paper',type:'Drawing',date:'September 30, 1937',precision:'day',
    creator:'Office of the Chief Engineer',holder:district,locator:'Plan and elevation · Project Report, reproduced on PDF pages 155–156',
    url:site+'assets/1/6/suicide-deterrent-historic-resources-evaluation-report.pdf#page=155',
    text:'Follow the bridge in profile from shore to shore. Use the towers as landmarks to line up the two halves of the sheet. Compare the continuous arc of the cables with the much flatter curve of the road.',
    note:'The date refers to the chief engineer’s report. The linked scan reproduces its drawing in a later historical assessment.',related:['proposal','cables','finished']}
]

const stories=[
  {id:'two-shores',title:'Two shores, two clocks',cover:'pier',
    intro:'In the time it took one shore to raise a tower, the other was still trying to get out of the water.',
    sections:[
      ['fort','May 31, 1934','Roger Sturtevant stood close enough to Fort Point to pick out the arches in the brick. Above the roof, two pale shafts rise into the sky. The most telling detail is easy to miss. Look through to the left, across the channel. There is already a steel tower on the far side.'],
      ['offshore','One day later','Move up into the air a day later. The pair of shafts shrinks to a landmark at the shoreline. A long, thin line leads out to the real problem. The San Francisco tower needs a base out in the strait. To reach it, the builders have made a temporary bridge of their own.'],
      ['standing','One tower stands','By July 16, the Marin tower has reached its full height. In Charles Hiller’s photograph the two shores look almost like different projects. The hardest part of the closer one is hidden by the surface of the water.'],
      ['fender','Reading below the surface','Turn to the engineering drawings in the January issue of Western Construction News. They supply what the camera could not. The tracks and working deck gave crews access to the enclosure that would protect the pier. The temporary crossing in the photographs has a destination at last.']
    ]},
  {id:'the-vote',title:'Before the first rivet',cover:'strait',
    intro:'A landscape, a drawing and a ballot tell the story of a bridge whose shape and financing were both open questions.',
    sections:[
      ['strait','The view people knew','Let your eye follow the water all the way across this print. It is harder than it sounds to leave the bridge out of the picture. A person standing here around 1900 could have had the opposite problem. Where would a road even go?'],
      ['proposal','A different silhouette','In 1921 Joseph Strauss offered an answer. The early drawing at the Bridge District gives the shores great angular arms. The more familiar sweep of a suspension cable occupies only the middle. Look at the second design on the same page and watch how much sky opens up.'],
      ['bonds','46,954 people said no','By 1930 the question belonged to voters across six counties. Property stood behind the borrowing. The Depression made that risk painfully tangible and the promise of work especially valuable. A large majority approved the bonds. The number who opposed them is worth remembering too.'],
      ['color','How visible should it be?','Even with steel in the air, the appearance of the crossing was unsettled. Irving Morrow considered how the eye would read a dark bridge against the hills or a silvery one against the sky. Go back to the first print and try placing each of those colors in it.']
    ]},
  {id:'working-day',title:'On the workers’ time',cover:'gap',
    intro:'The official story counts years and milestones. A worker could measure the job in minutes spent climbing before the pay clock started.',
    sections:[
      ['crew','Before the shift','For workers high on the steel, the journey from ground level could take half an hour or more. In the American Experience account, that time belonged to the worker. Among the men who found their way here was Slim Lambert. Before the bridge he had worked with cattle, cargo and timber.'],
      ['traveler','A conversation at a distance','Step back far enough and the tower looks like a single machine. The erection account on pages 184 and 185 separates the jobs. High on each mast, a signalman had eyes on the work. Below him an operator waited for instructions in lights. The lift depended on both.'],
      ['gap','A fleet passes below','By November 1936, two crews were nearing each other above the channel. In a Navy photograph the remaining gap looks small. Under the emerging roadway a net caught workers who fell. It saved nineteen lives over the course of the job.'],
      ['net','February 17, 1937','A scaffold fell through the net. Ten men died that day. The District preserves accounts of the fall and lists the names of the dead. Pause with those names before turning to the crowds that would fill the roadway three months later.'],
      ['film','A road full of people','On May 27 the climb belonged to the public, walking up the grade of the new roadway. Cars followed the next day. The reel cuts between them. Watch for the moment the crowd disappears into mist around the tower.']
    ]}
]

export const collection={id:'golden-gate',title,records,stories,reviewed:'2026-12-13',cover:'strait',
  intro:'Before the towers, there was open water. Explore the proposals, photographs and voices behind the crossing.'}
