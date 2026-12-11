export const categories = [
  {id:'divine',title:'Divine Forms',image:0,description:'Sculptures inspired by sacred iconography and the rituals of home.'},
  {id:'mindful',title:'Mindful Living',image:1,description:'Quiet forms and contemplative objects for everyday spaces.'},
  {id:'heritage',title:'Heritage Icons',image:2,description:'Time-honoured motifs drawn from India’s sculptural traditions.'},
  {id:'decor',title:'Collectible Décor',image:4,description:'Expressive objects with a distinct presence, from animal studies to ceremonial forms.'},
];
export const products = [
  ['ganesha','Ganesha of Beginnings',0,3490,'Bronze finish',['divine','heritage'],'A seated Ganesha framed by a finely detailed arch. A warm bronze finish brings out the depth of the ornaments and the softness of the pose.','19 × 13 × 8 cm'],
  ['buddha','The Stillness Buddha',1,3990,'Stone finish',['mindful','decor'],'A meditating figure with a tactile stone finish, composed for a reading nook, entryway, or quiet corner.','24 × 16 × 11 cm'],
  ['nataraja','Nataraja • Cosmic Dance',2,6890,'Bronze finish',['divine','heritage'],'A ring of flames frames Shiva’s dance. Fine details in the halo and ornaments reward a closer look.','32 × 26 × 10 cm'],
  ['krishna','Krishna the Flute Player',3,4290,'Bronze finish',['divine','heritage'],'A standing Krishna in a graceful, relaxed pose. The flute and garments catch the light across the warm, burnished surface.','27 × 13 × 9 cm'],
  ['horse','Marwar Horse Study',4,5490,'Bronze finish',['decor','heritage'],'An equine portrait with an alert silhouette and a dark plinth, inspired by the proud carriage of the Marwari horse.','28 × 15 × 12 cm'],
  ['elephants','Temple Elephants Pair',5,3290,'Stone finish',['decor','mindful'],'Two elephants with carved ceremonial detailing. Display together as a pair or use them as bookends on an open shelf.','14 × 10 × 6 cm each'],
].map(([id,title,image,price,finish,collections,description,dimensions])=>({id,title,image,price,finish,collections,description,dimensions}));

export const articles = [
  {id:'the-art-of-looking-closer',title:'The Art of Looking Closer',image:'story',intro:'What a sculpted surface can tell you, from the first tool mark to the finished patina.',body:['The surface of a sculpture changes with the light. A shallow incision can vanish at noon and reappear in the soft light of late afternoon. Give a piece a little space around it and watch which details come forward.','Texture also changes how a form feels in a room. A burnished edge catches light. A matte ground softens it. Together, they give a sculpture depth long after you’ve become familiar with its silhouette.']},
  {id:'at-home-with-sculpture',title:'At Home with Sculpture',image:'object-1',intro:'Finding the right place for a piece you love.',body:['Start with a place where your eyes naturally settle. A low console, an empty corner of a shelf, or a window ledge out of direct sunlight can give a small sculpture its own space.','Try moving it a few inches at a time. View it from where you sit and where you enter the room. A slight turn often reveals a detail you hadn’t noticed.']},
  {id:'stories-in-the-circle',title:'Stories in the Circle',image:'object-2',intro:'Reading the details of a Nataraja sculpture.',body:['Nataraja depicts Shiva as the lord of dance. The ring of flame frames the figure, while the movement of the limbs and hair gives the sculpture its energy.','The contrast between the still outer circle and the movement within it makes the composition immediately recognisable, even from across a room.']},
];

categories.push(
  {id:'icons',title:'Leaders & Icons',image:6,description:'Portraits honouring figures whose ideas and actions shaped India.'},
  {id:'monuments',title:'Monuments',image:7,description:'Architectural studies in the details and proportions of historic Indian landmarks.'},
  {id:'floating',title:'Floating Forms',image:8,description:'Sculptural forms that appear to hover above a simple geometric base.'},
  {id:'dashboard',title:'Dashboard Collection',image:9,description:'Compact sculptures inspired by the figures and symbols we carry with us.'},
);
products.push(
  {id:'master-artisan',title:'Portrait of a Master Artisan',image:6,price:4590,finish:'Bronze finish',collections:['icons','heritage'],description:'An intimate portrait of a master artisan, with round spectacles and a robe that falls in simple folds.',dimensions:'21 × 13 × 10 cm'},
  {id:'brihadeeswara',title:'Brihadeeswara Temple Study',image:7,price:7490,finish:'Stone finish',collections:['monuments','heritage'],description:'A miniature study of the temple’s tiered tower and carved architectural detail.',dimensions:'25 × 19 × 17 cm'},
  {id:'floating-meditation',title:'Floating Meditation',image:8,price:8490,finish:'Bronze finish',collections:['floating','mindful'],description:'A meditative form poised above a geometric plinth, designed to create a sense of stillness and suspension.',dimensions:'22 × 13 × 13 cm'},
  {id:'dashboard-ganesha',title:'Little Ganesha',image:9,price:1290,finish:'Bronze finish',collections:['dashboard','divine'],description:'A small Ganesha on a dark plinth, sized for a desk, shelf, or dashboard display.',dimensions:'9 × 7 × 6 cm'},
  {id:'konark-wheel',title:'Konark Chariot Wheel',image:10,price:5290,finish:'Stone finish',collections:['monuments','heritage'],description:'An architectural study of the carved spokes and bands of the Konark Sun Temple wheel.',dimensions:'20 × 19 × 8 cm'},
  {id:'marwari-figure',title:'Marwari Horse in Motion',image:11,price:6290,finish:'Bronze finish',collections:['decor','heritage'],description:'A spirited equine study balanced above a low plinth with a warm brass patina.',dimensions:'23 × 16 × 9 cm'},
);
