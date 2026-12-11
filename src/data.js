// Songs: public-domain tunes (simple arrangements) and original pieces written for this app.
// Token format: pitch+duration, e.g. E4q, F#4e, Bb3h., C4+E4+G4w ; rests: rq, rh. ; bars: |
// Durations: w=4 h=2 q=1 e=.5 (dot adds half)
const SONGS=[
 {id:'hello-c',t:'Hello, Middle C',by:'Pip original',lv:1,bpm:80,ts:4,rh:'C4q C4q C4h | C4q C4q C4h | C4q rq C4q rq | C4w'},
 {id:'three-steps',t:'Three Steps Up',by:'Pip original',lv:1,bpm:80,ts:4,rh:'C4q D4q E4h | E4q D4q C4h | C4q D4q E4q D4q | C4w'},
 {id:'hot-buns',t:'Hot Cross Buns',by:'Traditional',lv:1,bpm:84,ts:4,rh:'E4q D4q C4h | E4q D4q C4h | C4e C4e C4e C4e D4e D4e D4e D4e | E4q D4q C4h'},
 {id:'five-climb',t:'Five Finger Climb',by:'Pip original',lv:1,bpm:84,ts:4,rh:'C4q D4q E4q F4q | G4w | G4q F4q E4q D4q | C4w | C4q E4q G4h | G4q E4q C4h'},
 {id:'mary',t:'Mary Had a Little Lamb',by:'Traditional',lv:1,bpm:90,ts:4,rh:'E4q D4q C4q D4q | E4q E4q E4h | D4q D4q D4h | E4q G4q G4h | E4q D4q C4q D4q | E4q E4q E4q E4q | D4q D4q E4q D4q | C4w',lh2:'C3w | C3w | G3w | C3w | C3w | C3w | G3w | C3w'},
 {id:'ode',t:'Ode to Joy',by:'Beethoven',lv:2,bpm:88,ts:4,rh:'E4q E4q F4q G4q | G4q F4q E4q D4q | C4q C4q D4q E4q | E4q. D4e D4h | E4q E4q F4q G4q | G4q F4q E4q D4q | C4q C4q D4q E4q | D4q. C4e C4h',lh2:'C3w | G3w | C3w | G3w | C3w | G3w | C3w | G3h C3h'},
 {id:'lightly-row',t:'Lightly Row',by:'Traditional',lv:2,bpm:96,ts:4,rh:'G4q E4q E4h | F4q D4q D4h | C4q D4q E4q F4q | G4q G4q G4h | G4q E4q E4h | F4q D4q D4h | C4q E4q G4q G4q | E4w | D4q D4q D4q D4q | D4q E4q F4h | E4q E4q E4q E4q | E4q F4q G4h | G4q E4q E4h | F4q D4q D4h | C4q E4q G4q G4q | C4w'},
 {id:'twinkle',t:'Twinkle, Twinkle, Little Star',by:'Traditional',lv:2,bpm:92,ts:4,rh:'C4q C4q G4q G4q | A4q A4q G4h | F4q F4q E4q E4q | D4q D4q C4h | G4q G4q F4q F4q | E4q E4q D4h | G4q G4q F4q F4q | E4q E4q D4h | C4q C4q G4q G4q | A4q A4q G4h | F4q F4q E4q E4q | D4q D4q C4h',lh2:'C3w | F3h C3h | F3h C3h | G3h C3h | C3h F3h | C3h G3h | C3h F3h | C3h G3h | C3w | F3h C3h | F3h C3h | G3h C3h'},
 {id:'bass-walk',t:'Bass Walk',by:'Pip original',lv:3,bpm:84,ts:4,lh:'C3q D3q E3q F3q | G3w | G3q F3q E3q D3q | C3w | C3q E3q G3h | F3q D3q C3h'},
 {id:'lh-lullaby',t:'Left Hand Lullaby',by:'Pip original',lv:3,bpm:76,ts:3,lh:'C3h E3q | G3h. | F3h D3q | E3h. | C3h E3q | G3h F3q | E3q D3q D3q | C3h.'},
 {id:'au-clair',t:'Au Clair de la Lune',by:'Traditional (France)',lv:3,bpm:88,ts:4,rh:'C4q C4q C4q D4q | E4h D4h | C4q E4q D4q D4q | C4w | C4q C4q C4q D4q | E4h D4h | C4q E4q D4q D4q | C4w | D4q D4q D4q D4q | A3h A3h | D4q C4q B3q A3q | G3w | C4q C4q C4q D4q | E4h D4h | C4q E4q D4q D4q | C4w'},
 {id:'mary-ht',t:'Mary, Both Hands',by:'Traditional',lv:4,bpm:84,ts:4,src:'mary',both:true},
 {id:'ode-ht',t:'Ode to Joy, Both Hands',by:'Beethoven',lv:4,bpm:80,ts:4,src:'ode',both:true},
 {id:'twinkle-ht',t:'Twinkle, Both Hands',by:'Traditional',lv:4,bpm:84,ts:4,src:'twinkle',both:true},
 {id:'frere',t:'Frère Jacques',by:'Traditional (France)',lv:4,bpm:96,ts:4,rh:'C4q D4q E4q C4q | C4q D4q E4q C4q | E4q F4q G4h | E4q F4q G4h | G4e A4e G4e F4e E4q C4q | G4e A4e G4e F4e E4q C4q | C4q G3q C4h | C4q G3q C4h',lh2:'C3w | C3w | C3w | C3w | C3w | C3w | C3h G3h | C3w'},
 {id:'yankee',t:'Yankee Doodle',by:'Traditional',lv:4,bpm:100,ts:4,rh:'C4q C4q D4q E4q | C4q E4q D4q G3q | C4q C4q D4q E4q | C4h B3h | C4q C4q D4q E4q | F4q E4q D4q C4q | B3q G3q A3q B3q | C4h C4h'},
 {id:'chord-parade',t:'Chord Parade',by:'Pip original',lv:5,bpm:72,ts:4,rh:'C4+E4+G4h C4+E4+G4h | C4+F4+A4h C4+F4+A4h | B3+D4+G4h B3+D4+G4h | C4+E4+G4w | C4+E4+G4q C4+E4+G4q C4+F4+A4h | B3+D4+G4q B3+D4+G4q C4+E4+G4h',lh2:'C3w | F3w | G3w | C3w | C3h F3h | G3h C3h'},
 {id:'jingle',t:'Jingle Bells',by:'J. Pierpont',lv:5,bpm:100,ts:4,rh:'E4q E4q E4h | E4q E4q E4h | E4q G4q C4q. D4e | E4w | F4q F4q F4q. F4e | F4q E4q E4q E4e E4e | E4q D4q D4q E4q | D4h G4h | E4q E4q E4h | E4q E4q E4h | E4q G4q C4q. D4e | E4w | F4q F4q F4q F4q | F4q E4q E4q E4e E4e | G4q G4q F4q D4q | C4w',lh2:'C3w | C3w | C3w | C3w | F3w | F3h C3h | G3w | G3w | C3w | C3w | C3w | C3w | F3w | F3h C3h | G3w | C3w'},
 {id:'saints',t:'When the Saints Go Marching In',by:'Traditional',lv:5,bpm:100,ts:4,rh:'rq C4q E4q F4q | G4w | rq C4q E4q F4q | G4w | rq C4q E4q F4q | G4h E4h | C4h E4h | D4w | rq E4q E4q D4q | C4h. C4q | E4h G4q G4q | F4w | rq F4q E4q F4q | G4h E4h | C4h D4h | C4w'},
 {id:'london',t:'London Bridge',by:'Traditional',lv:5,bpm:96,ts:4,rh:'G4q. A4e G4q F4q | E4q F4q G4h | D4q E4q F4h | E4q F4q G4h | G4q. A4e G4q F4q | E4q F4q G4h | D4h G4h | E4q C4h. ',lh2:'C3w | C3w | G3w | C3w | C3w | C3w | G3w | C3w'},
 {id:'macdonald',t:'Old MacDonald',by:'Traditional',lv:5,bpm:104,ts:4,rh:'G4q G4q G4q D4q | E4q E4q D4h | B4q B4q A4q A4q | G4h. D4q | G4q G4q G4q D4q | E4q E4q D4h | B4q B4q A4q A4q | G4w'},
 {id:'amazing',t:'Amazing Grace',by:'Traditional',lv:6,bpm:80,ts:3,rh:'rh G3q | C4h E4e C4e | E4h D4q | C4h A3q | G3h G3q | C4h E4e C4e | E4h D4q | G4h. | G4h E4q | G4h E4e C4e | E4h D4q | C4h A3q | G3h G3q | C4h E4e C4e | E4h D4q | C4h.',lh2:'rh. | C3h. | C3h G3q | F3h. | C3h. | C3h. | C3h G3q | G3h. | C3h. | C3h. | C3h G3q | F3h. | C3h. | C3h. | G3h. | C3h.'},
 {id:'mountain',t:'In the Hall of the Mountain King',by:'Grieg',lv:6,bpm:96,ts:4,rh:'A3e B3e C4e D4e E4e C4e E4q | D#4e B3e D#4q D4e Bb3e D4q | A3e B3e C4e D4e E4e C4e E4e A4e | G4e E4e C4e E4e G4h | A3e B3e C4e D4e E4e C4e E4q | D#4e B3e D#4q D4e Bb3e D4q | A3e B3e C4e D4e E4e C4e E4e A4e | G4e E4e C4e E4e G4h'},
 {id:'minuet',t:'Minuet in G',by:'C. Petzold',lv:6,bpm:88,ts:3,rh:'D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q | C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | F#4q G4e A4e B4e G4e | A4h.',lh2:'G3+B3+D4h A3q | B3h. | C4h. | B3h. | A3h. | G3h. | D4q B3q G3q | D3h.'},
 {id:'fur-elise',t:'Für Elise (opening)',by:'Beethoven',lv:6,bpm:66,ts:3,rh:'E5e D#5e | E5e D#5e E5e B4e D5e C5e | A4q re C4e E4e A4e | B4q re E4e G#4e B4e | C5q re E4e E5e D#5e | E5e D#5e E5e B4e D5e C5e | A4q re C4e E4e A4e | B4q re E4e C5e B4e | A4h.'},
];
// Lessons: the path. Each step: learn card, song, reader (note reading) or rhythm.
const LEVELS=[
 {n:1,t:'Meet the keys',c:'#ff8a3d',steps:[
  {k:'learn',id:'l-keys',t:'Find middle C'},{k:'song',id:'hello-c'},{k:'learn',id:'l-cde',t:'C, D and E'},{k:'song',id:'three-steps'},{k:'song',id:'hot-buns'},{k:'learn',id:'l-fg',t:'Five fingers, five notes'},{k:'song',id:'five-climb'},{k:'song',id:'mary'}]},
 {n:2,t:'Reading the treble',c:'#ffc23d',steps:[
  {k:'learn',id:'l-staff',t:'Lines and spaces'},{k:'reader',id:'r-t1'},{k:'learn',id:'l-beats',t:'How long is a note?'},{k:'rhythm',id:'y1'},{k:'song',id:'ode'},{k:'song',id:'lightly-row'},{k:'reader',id:'r-t2'},{k:'song',id:'twinkle'}]},
 {n:3,t:'Left hand',c:'#4cc38a',steps:[
  {k:'learn',id:'l-bass',t:'The bass clef'},{k:'reader',id:'r-b1'},{k:'song',id:'bass-walk'},{k:'rhythm',id:'y2'},{k:'song',id:'lh-lullaby'},{k:'song',id:'au-clair'}]},
 {n:4,t:'Hands together',c:'#3da5ff',steps:[
  {k:'learn',id:'l-ht',t:'Two hands, one tune'},{k:'song',id:'mary-ht'},{k:'song',id:'ode-ht'},{k:'learn',id:'l-eighth',t:'Quick notes'},{k:'rhythm',id:'y3'},{k:'song',id:'frere'},{k:'song',id:'twinkle-ht'},{k:'song',id:'yankee'}]},
 {n:5,t:'Chords and moving',c:'#a77bff',steps:[
  {k:'learn',id:'l-chords',t:'Chords: three at once'},{k:'song',id:'chord-parade'},{k:'reader',id:'r-mix'},{k:'song',id:'jingle'},{k:'song',id:'saints'},{k:'rhythm',id:'y4'},{k:'song',id:'london'},{k:'song',id:'macdonald'}]},
 {n:6,t:'Stretch pieces',c:'#ff5d8f',steps:[
  {k:'learn',id:'l-sharps',t:'Sharps and flats'},{k:'song',id:'amazing'},{k:'song',id:'mountain'},{k:'reader',id:'r-ledger'},{k:'song',id:'minuet'},{k:'song',id:'fur-elise'}]},
];
const READERS={
 'r-t1':{t:'Treble notes C to G',clef:'t',notes:['C4','D4','E4','F4','G4']},
 'r-t2':{t:'Treble notes C to C',clef:'t',notes:['C4','D4','E4','F4','G4','A4','B4','C5']},
 'r-b1':{t:'Bass notes C to G',clef:'b',notes:['C3','D3','E3','F3','G3']},
 'r-mix':{t:'Both clefs',clef:'tb',notes:['C3','D3','E3','F3','G3','A3','B3','C4','D4','E4','F4','G4','A4','B4','C5']},
 'r-ledger':{t:'Up high and down low',clef:'tb',notes:['G2','A2','B2','C3','E3','G3','C4','E4','G4','C5','D5','E5','F5','G5']},
};
const RHYTHMS={
 y1:{t:'Long and short',bpm:80,pats:['q q q q','h h','q q h','h q q','w','q h q']},
 y2:{t:'Rests: the quiet beats',bpm:80,pats:['q rq q rq','h rh','q q q rq','rq q q q','q rq h','h. q']},
 y3:{t:'Quick pairs',bpm:76,pats:['e e q q q','q e e q q','e e e e h','q q e e q','e e q e e q','h e e q']},
 y4:{t:'Dotted and tricky',bpm:76,pats:['q. e q q','h. q','q. e h','e e q. e q','q q. e q','rq e e q q']},
};
const LEARN={
 'l-keys':{p:['The black keys come in groups of 2 and 3.','Middle C is the white key just to the left of a group of 2 black keys, in the middle of the piano.','Put your right thumb on middle C. Thumb is finger 1.'],show:{kb:['C4'],staff:'t',notes:['C4']}},
 'l-cde':{p:['C, D and E sit around the group of 2 black keys.','Right hand: thumb (1) on C, finger 2 on D, finger 3 on E.','Going up the keys means going up on the music too.'],show:{kb:['C4','D4','E4'],staff:'t',notes:['C4','D4','E4']}},
 'l-fg':{p:['Add F and G: now every finger has its own key.','This is called C position: C D E F G under fingers 1 2 3 4 5.','Keep your hand curved, like holding a small ball.'],show:{kb:['C4','D4','E4','F4','G4'],staff:'t',notes:['C4','D4','E4','F4','G4']}},
 'l-staff':{p:['Music is written on 5 lines called the staff.','Notes sit on a line or in a space. Each step up is the next letter: C D E F G A B.','The curly sign is the treble clef. It is for higher notes, usually the right hand.','Line notes from the bottom: E G B D F. Every Good Boy Deserves Fun.'],show:{staff:'t',notes:['E4','G4','B4','D5','F5']}},
 'l-beats':{p:['A note\'s shape tells you how long to hold it.','Filled with a stem: 1 beat (crotchet). Hollow with a stem: 2 beats (minim). Hollow, no stem: 4 beats (semibreve).','Count out loud while you play: 1 2 3 4.'],show:{rhythm:'q h w'}},
 'l-bass':{p:['The bass clef looks like a backwards C with two dots. It is for low notes, usually the left hand.','Left hand C position: little finger (5) on the C below middle C, thumb (1) on G.','Line notes from the bottom: G B D F A. Good Boys Deserve Fun Always.'],show:{kb:['C3','D3','E3','F3','G3'],staff:'b',notes:['C3','D3','E3','F3','G3']}},
 'l-ht':{p:['Now both hands play. The top staff is your right hand, the bottom staff is your left.','Notes lined up on top of each other are played at the same time.','Start slowly: in Wait mode the music waits for you.'],show:{kb:['C3','C4'],staff:'tb',notes:['C4','C3']}},
 'l-eighth':{p:['A quaver (eighth note) has a flag. It lasts half a beat.','Two quavers fit in one beat: say "1 and 2 and".','A dot after a note makes it half as long again.'],show:{rhythm:'e e q h'}},
 'l-chords':{p:['A chord is 3 notes played together.','C chord: C E G. F chord: C F A. G chord: B D G.','Press all three keys at exactly the same moment, like a tiny jump.'],show:{kb:['C4','E4','G4'],staff:'t',notes:['C4+E4+G4']}},
 'l-sharps':{p:['A sharp (#) means play the very next key up, often a black key.','A flat (b) means play the very next key down.','In the Mountain King you will meet D# and Bb.'],show:{kb:['D#4','Bb3'],staff:'t',notes:['D#4','Bb4']}},
};
const PIP_YAY=['Brilliant!','Super playing!','Nailed it!','Your fingers are getting clever!','That sounded lovely!','Fantastic focus!','Pip is doing a happy dance!'];
const PIP_TRY=['Nearly! Try that bit again.','Good effort. Slow down a little and try again.','Every pianist practises the tricky bits. Have another go!'];
