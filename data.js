/* Food values are rough estimates per serving: [name, serving, kcal, protein g] */
const FOODS = [
 ['Roti / chapati','1 medium',100,3],['Phulka (no oil)','1 piece',75,2.5],['Paratha, plain','1 piece',200,4],['Aloo paratha','1 piece',280,6],
 ['Rice, cooked','1 cup',200,4],['Brown rice, cooked','1 cup',215,5],['Jeera rice','1 cup',260,4],['Chicken biryani','1 plate',550,25],['Egg biryani','1 plate',480,16],['Mutton biryani','1 plate',650,28],['Vegetable pulao','1 cup',270,6],['Curd rice','1 bowl',250,7],
 ['Idli','1 piece',60,2],['Dosa, plain','1 piece',135,3],['Masala dosa','1 piece',300,6],['Uttapam','1 piece',200,5],['Upma','1 bowl',250,6],['Poha','1 bowl',250,5],['Ven pongal','1 bowl',300,8],['Medu vada','1 piece',135,4],['Puri','1 piece',120,2],['Oats porridge with milk','1 bowl',220,9],['Bread, whole wheat','1 slice',75,3],
 ['Sambar','1 bowl',130,6],['Dal / dal tadka','1 bowl',180,10],['Rasam','1 bowl',60,2],['Rajma curry','1 bowl',230,11],['Chana curry','1 bowl',250,11],['Coconut chutney','2 tbsp',90,1],
 ['Boiled egg','1 piece',75,6],['Omelette, 2 eggs','1 piece',200,13],['Egg curry, 2 eggs','1 bowl',280,14],['Egg bhurji, 2 eggs','1 serving',220,13],
 ['Chicken curry (100 g chicken)','1 bowl',250,25],['Chicken breast, grilled','100 g',165,30],['Tandoori chicken','1 leg',220,26],['Chicken 65 / fried chicken','100 g',290,22],['Butter chicken','1 bowl',400,24],['Chicken soup','1 bowl',110,12],
 ['Fish curry (100 g fish)','1 bowl',220,20],['Fish fry','1 piece, 100 g',250,21],['Fish, grilled or steamed','100 g',130,23],['Prawn curry','1 bowl',220,20],['Mutton curry','1 bowl',350,24],
 ['Mixed vegetable sabzi','1 bowl',150,4],['Green leafy sabzi / poriyal','1 bowl',110,4],['Potato sabzi','1 bowl',220,4],['Bhindi fry','1 bowl',170,3],['Salad','1 plate',40,2],['Paneer curry','1 bowl',320,15],['Paneer, raw','50 g',145,9],
 ['Curd','1 cup',100,6],['Buttermilk','1 glass',45,3],['Milk, toned','1 glass (200 ml)',120,7],['Tea with milk and sugar','1 cup',90,2],['Coffee with milk and sugar','1 cup',100,3],['Black coffee or tea','1 cup',5,0],
 ['Roasted chana','30 g',115,6],['Sprouts salad','1 bowl',130,9],['Almonds','10',70,3],['Walnuts','4 halves',55,1],['Peanuts','30 g',170,8],['Dates','2',40,0],
 ['Banana','1 piece',105,1],['Apple','1 piece',95,0],['Orange','1 piece',60,1],['Papaya','1 cup',60,1],['Mango','1 cup',100,1],['Guava','1 piece',70,3],
 ['Ghee','1 tsp',45,0],['Cooking oil','1 tsp',45,0],['Sugar','1 tsp',16,0],['Biscuits','2',90,1],['Samosa','1 piece',260,4],['Gulab jamun','1 piece',150,2]
];

/* Stick figures: each frame is [headX, headY, path]. Floor is at y=72. */
const FIG = {
 breathe:[[20,60,'M30 64H68L84 46L94 70M36 64L52 60'],[20,60,'M30 64H68L84 46L94 70M36 64L52 55']],
 kegel:[[60,16,'M60 25V48M60 30L46 44M60 30L74 44M60 48L38 66H70M60 48L82 66H50'],[60,14,'M60 23V48M60 28L46 43M60 28L74 43M60 48L38 66H70M60 48L82 66H50']],
 heel:[[18,62,'M28 66H62L76 46L88 70M34 68H56'],[18,62,'M28 66H62L86 62L108 70M34 68H56']],
 deadbug:[[22,62,'M32 66H64M38 66L34 38M64 66L66 44H84'],[22,62,'M32 66H64M38 66L12 48M64 66L106 58']],
 bridge:[[18,62,'M28 66H62L76 46L88 70M32 68H54'],[18,62,'M28 66L62 44L84 46L88 70M32 68H54']],
 headlift:[[20,62,'M30 66H68L82 46L94 70M36 66L56 62'],[22,52,'M30 59L44 66H68L82 46L94 70M34 60L58 58']],
 curl:[[22,54,'M30 60L44 66H68L82 46L94 70M34 60L60 58'],[28,40,'M34 47L50 66H68L82 46L94 70M38 50L68 50']],
 clam:[[20,50,'M28 55L62 66L84 58L76 70M62 66L86 66L78 72M30 57L26 70'],[20,50,'M28 55L62 66L84 38L78 66M62 66L86 66L78 72M30 57L26 70']],
 sidelift:[[20,50,'M28 55L62 66H104M30 57L26 70'],[20,50,'M28 55L62 66H104M62 66L100 38M30 57L26 70']],
 birddog:[[34,30,'M42 38H74M44 38V70M74 38L72 70H90'],[34,28,'M42 38H74M44 38V70M74 38L72 70H90M44 38L8 28M74 38L112 30']],
 toetap:[[22,62,'M32 66H64L66 42H88M36 68H56'],[22,62,'M32 66H64L82 50L90 70M36 68H56M64 66L66 42H88']],
 sidekick:[[20,50,'M28 55L60 66L104 60M60 66H104M30 57L26 70'],[20,50,'M28 55L60 66L92 40M60 66H104M30 57L26 70']],
 squat:[[60,12,'M60 22V44L52 70M60 44L70 70M60 28L50 38L62 32'],[56,26,'M54 34L44 54L68 56L62 70M54 38L68 46L70 38']],
 row:[[30,22,'M38 28L68 40L62 56L70 70M46 31L48 50V62'],[30,22,'M38 28L68 40L62 56L70 70M46 31L62 30L54 44']],
 press:[[18,62,'M28 66H62L76 46L88 70M40 66L52 58L40 46'],[18,62,'M28 66H62L76 46L88 70M40 66V44V28']],
 shoulder:[[60,18,'M60 27V50L50 70M60 50L70 70M60 31L44 40V24M60 31L76 40V24'],[60,18,'M60 27V50L50 70M60 50L70 70M60 31L48 18V4M60 31L72 18V4']],
 deadlift:[[60,12,'M60 22V44L54 70M60 44L68 70M60 28L62 48'],[34,30,'M42 34L72 42L64 56L68 70M46 36L48 58']],
 lunge:[[60,12,'M60 22V44L50 70M60 44L72 70M60 28L56 46'],[60,22,'M60 32V52L40 54V70M60 52L76 68L94 70M60 38L56 54']],
 wallpush:[[46,18,'M50 26L68 48L82 70M52 30L34 34L20 30M18 6V72'],[34,22,'M39 29L62 49L82 70M42 33L36 46L20 34M18 6V72']],
 walk:[[60,14,'M60 23V46L46 58L38 70M60 46L72 58V70M60 28L48 40M60 28L72 38'],[60,14,'M60 23V46L58 58L50 70M60 46L68 56L82 68M60 28L72 40M60 28L50 38']],
 stretch:[[34,52,'M42 56L72 50L66 70H88M44 56L20 70H8'],[30,58,'M38 61L74 54L66 70H88M40 62L14 70H6']]
};

/* id: [name, figure, cue, dumbbell?] */
const EX = {
 breathe:['Breathing with tummy draw-in','breathe','Breathe in wide into your ribs. Breathe out and gently draw your lower tummy in.'],
 kegel:['Pelvic floor squeeze','kegel','Lift as if stopping wind and urine. Keep breathing, then relax fully.'],
 heel:['Heel slide','heel','Breathe out and slide one heel away. Keep your tummy flat and back still.'],
 deadbug:['Dead bug','deadbug','Lower opposite arm and leg only as far as your tummy stays flat.'],
 bridge:['Glute bridge','bridge','Breathe out, squeeze your buttocks and lift your hips.'],
 headlift:['Head lift','headlift','Draw tummy in, breathe out, lift just your head. Stop if your tummy domes.'],
 curl:['Small curl-up','curl','Lift head and shoulders a little. Stop if your tummy domes.'],
 clam:['Clamshell','clam','Feet together, open the top knee without rolling back.'],
 sidelift:['Side leg lift','sidelift','Lift the top leg slowly. Keep hips stacked.'],
 birddog:['Bird dog','birddog','Reach opposite arm and leg. Keep your hips level.'],
 toetap:['Toe taps','toetap','Knees up, tap one foot down at a time. Keep your back still.'],
 sidekick:['Side kicks','sidekick','Swing the top leg forward and back without rocking.'],
 squat:['Goblet squat','squat','Hold one dumbbell at your chest. Breathe out as you stand.',1],
 row:['Bent-over row','row','Flat back. Pull both dumbbells to your ribs.',1],
 press:['Floor press','press','Lie down and press both dumbbells up.',1],
 shoulder:['Shoulder press','shoulder','Press overhead without arching your back.',1],
 deadlift:['Dumbbell deadlift','deadlift','Push hips back, soft knees, then stand tall.',1],
 lunge:['Reverse lunge','lunge','Step back and lower gently. Hold a support if needed.',1],
 wallpush:['Wall push-up','wallpush','Body in a straight line, bend elbows towards the wall.'],
 walk:['Treadmill walk','walk','Brisk enough to talk but not sing. Add a little incline over the weeks.'],
 stretch:['Gentle stretch','stretch','Sit back towards your heels and breathe slowly.']
};
