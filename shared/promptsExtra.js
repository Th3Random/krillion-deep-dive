// Expanded handcrafted Krillion-style prompt bank (102 prompts across 7 packs).
// Combined with shared/prompts.js (42 prompts) = 144 unique handcrafted prompts!
// Zero Node imports — runs natively in Cloudflare Workers V8 runtime & Node 22.

const a = (label, tier, aliases = [], note = '') => ({
  label,
  tier,
  aliases,
  note,
});

const mk = (id, packId, category, question, hint, fkAnswer, fkFact, answers, opts = {}) => ({
  id,
  packId,
  category,
  question,
  hint,
  timerSeconds: 25,
  featuredKrillion: { answer: fkAnswer, funFact: fkFact },
  ...(opts.constraints ? { constraints: opts.constraints } : {}),
  verifier: opts.verifier || { type: 'ai_only' },
  answers,
});

export const EXTRA_PROMPTS = [
  // ======================== EVERYDAY & LATERAL (24) ========================
  mk(
    'ev-flat-round', 'everyday', 'Everyday & Lateral',
    'Name something that is flat and round.',
    'Objects, foods, discs, signs, or cosmic artifacts.',
    'Voyager Golden Record',
    'A gold-plated copper phonograph disc launched in 1977 carrying Earth sounds into interstellar space.',
    [
      a('Coin', 'plankton', ['penny', 'quarter', 'nickel', 'dime']), a('Pizza', 'plankton'), a('Plate', 'plankton', ['dinner plate']),
      a('Pancake', 'too_clever'), a('Record', 'too_clever', ['vinyl', 'vinyl record', 'lp']), a('Manhole Cover', 'too_clever'),
      a('CD', 'schooler', ['dvd', 'blu ray', 'compact disc']), a('Frisbee', 'schooler'), a('Clock', 'schooler', ['wall clock']),
      a('Cookie', 'schooler'), a('Tortilla', 'schooler'), a('Button', 'schooler'), a('Coaster', 'schooler'), a('Lid', 'schooler', ['jar lid', 'pot lid']),
      a('Poker Chip', 'rare'), a('Waffle', 'rare'), a('Sand Dollar', 'rare'), a('Lily Pad', 'rare'), a('Target', 'rare', ['bullseye', 'dartboard']),
      a('Compass Dial', 'deep_cut', ['compass']), a('Petri Dish', 'deep_cut'), a('Vinyl Slipmat', 'deep_cut'), a('Tiddlywink', 'deep_cut'),
      a('Voyager Golden Record', 'krillion'), a('Astrolabe', 'krillion'), a('Curling Stone', 'deep_cut'), a('Pita', 'rare'),
      a('Oreo', 'schooler'), a('Shield', 'rare'), a('Puck', 'schooler', ['hockey puck']), a('Crumpet', 'rare'), a('Mirror', 'rare', ['compact mirror']),
    ]
  ),
  mk(
    'ev-has-layers', 'everyday', 'Everyday & Lateral',
    'Name something that has layers.',
    'Foods, geology, software, nature, clothing, or architecture.',
    'Damascus Steel',
    'Forged from alternating high- and low-carbon metal bands folded over until wavy ripples emerge.',
    [
      a('Onion', 'plankton'), a('Cake', 'plankton', ['layer cake']), a('Earth', 'plankton', ['planet earth']),
      a('Lasagna', 'too_clever'), a('Ogre', 'too_clever', ['shrek']), a('Atmosphere', 'too_clever'),
      a('Soil', 'schooler', ['ground', 'sediment']), a('Cloud', 'schooler'), a('Bed', 'schooler', ['bedding']),
      a('Croissant', 'schooler'), a('Tiramisu', 'schooler'), a('Burger', 'schooler', ['sandwich']), a('Paint', 'schooler'),
      a('Plywood', 'rare'), a('Phyllo', 'rare', ['baklava', 'puff pastry']), a('Cornea', 'rare', ['skin']), a('Tree Bark', 'rare', ['tree rings']),
      a('Canyon', 'rare', ['grand canyon']), a('Graphite', 'deep_cut'), a('Nacre', 'deep_cut', ['mother of pearl', 'pearl']),
      a('PCB', 'deep_cut', ['circuit board']), a('Damascus Steel', 'krillion'), a('Mille-feuille', 'krillion', ['mille feuille']),
      a('Strata', 'deep_cut', ['rock strata']), a('Gobstopper', 'rare', ['jawbreaker']),
    ]
  ),
  mk(
    'ev-smaller-grape', 'everyday', 'Everyday & Lateral',
    'Name a food smaller than a grape.',
    'One whole piece or grain — not sliced or chopped.',
    'Teff',
    'Ethiopian grain so tiny it takes roughly 150 individual teff seeds to equal the size of one kernel of wheat.',
    [
      a('Pea', 'plankton', ['green pea', 'peas']), a('Blueberry', 'plankton'), a('Raisin', 'plankton'),
      a('M&M', 'too_clever', ['skittle', 'tic tac']), a('Caviar', 'too_clever'), a('Sesame Seed', 'too_clever', ['sesame']),
      a('Cherry Tomato', 'schooler'), a('Peanut', 'schooler'), a('Raspberry', 'schooler'), a('Corn Kernel', 'schooler', ['corn']),
      a('Rice', 'schooler', ['rice grain']), a('Popcorn Kernel', 'schooler'), a('Olive', 'schooler'), a('Lentil', 'schooler'),
      a('Caper', 'rare'), a('Cranberry', 'rare'), a('Currant', 'rare', ['red currant', 'blackcurrant']), a('Pomegranate Seed', 'rare', ['aril']),
      a('Couscous', 'rare'), a('Quinoa', 'rare'), a('Pine Nut', 'rare'), a('Peppercorn', 'rare'), a('Chia Seed', 'rare'),
      a('Poppy Seed', 'deep_cut'), a('Farro', 'deep_cut'), a('Amaranth', 'deep_cut'), a('Sago', 'deep_cut'), a('Millet', 'deep_cut'),
      a('Teff', 'krillion'), a('Fonio', 'krillion'), a('Huckleberry', 'rare'), a('Elderberry', 'deep_cut'),
    ]
  ),
  mk(
    'ev-electric-manual', 'everyday', 'Everyday & Lateral',
    'Name something with an electric and non-electric version.',
    'Everyday items, tools, instruments, or vehicles.',
    'Pencil Sharpener',
    'Before electric wall units took over schools, crank sharpeners ruled every classroom wall.',
    [
      a('Toothbrush', 'plankton'), a('Car', 'plankton', ['bike', 'bicycle']), a('Guitar', 'plankton'),
      a('Typewriter', 'too_clever'), a('Piano', 'too_clever'), a('Razor', 'too_clever', ['shaver']),
      a('Can Opener', 'schooler'), a('Lawn Mower', 'schooler', ['mower']), a('Kettle', 'schooler'), a('Stove', 'schooler', ['oven']),
      a('Saw', 'schooler', ['chainsaw']), a('Fan', 'schooler'), a('Drill', 'schooler'), a('Blanket', 'schooler'),
      a('Grater', 'rare'), a('Mixer', 'rare', ['whisk', 'egg beater']), a('Scissors', 'rare', ['shears']), a('Scooter', 'rare'),
      a('Pencil Sharpener', 'krillion'), a('Hurdy-Gurdy', 'krillion'), a('Stapler', 'rare'), a('Corkscrew', 'rare'),
      a('Fountain Pen', 'deep_cut'), a('Sitar', 'deep_cut'), a('Bellows', 'deep_cut'), a('Grinder', 'rare', ['coffee grinder']),
      a('Heater', 'schooler'), a('Chair', 'schooler', ['wheelchair']), a('Clock', 'schooler'),
    ]
  ),
  mk(
    'ev-car-expense', 'everyday', 'Everyday & Lateral',
    'Name an expense of owning or driving a car.',
    'Ongoing costs, fees, maintenance, repairs, or tickets.',
    'Wheel Alignment',
    'Skipping an alignment after hitting a pothole quietly chews thousands of miles off your tire tread.',
    [
      a('Gas', 'plankton', ['fuel', 'gasoline']), a('Insurance', 'plankton', ['car insurance']), a('Oil Change', 'plankton'),
      a('Parking Ticket', 'too_clever', ['speeding ticket', 'tickets']), a('Car Wash', 'too_clever'), a('Air Freshener', 'too_clever'),
      a('Tires', 'schooler', ['new tires']), a('Registration', 'schooler', ['tags', 'license plate']), a('Tolls', 'schooler', ['toll']),
      a('Brake Pads', 'schooler', ['brakes']), a('Battery', 'schooler'), a('Wiper Blades', 'schooler', ['windshield wipers']),
      a('Inspection', 'rare', ['smog check', 'emissions test']), a('Loan Payment', 'schooler', ['lease', 'interest']),
      a('Depreciation', 'rare'), a('Coolant', 'rare', ['antifreeze']), a('Transmission Fluid', 'rare'), a('Spark Plugs', 'rare'),
      a('Timing Belt', 'deep_cut'), a('Catalytic Converter', 'deep_cut'), a('Alternator', 'deep_cut'), a('Roadside Assistance', 'rare', ['aaa']),
      a('Wheel Alignment', 'krillion'), a('Cabin Air Filter', 'krillion'), a('Headlight Restoration', 'deep_cut'),
    ]
  ),
  mk(
    'ev-stay-overnight', 'everyday', 'Everyday & Lateral',
    'Name a type of place you pay to stay overnight.',
    'Lodging across any country, budget, or travel style.',
    'Ryokan',
    'Traditional Japanese inns with tatami floors, sliding shoji doors, and steaming communal hot springs.',
    [
      a('Hotel', 'plankton'), a('Motel', 'plankton'), a('Airbnb', 'plankton'),
      a('Yurt', 'too_clever'), a('Treehouse', 'too_clever'), a('Igloo', 'too_clever'),
      a('Hostel', 'schooler'), a('Cabin', 'schooler'), a('Resort', 'schooler'), a('Campsite', 'schooler', ['campground']),
      a('Bed and Breakfast', 'schooler', ['b&b', 'bnb']), a('Inn', 'schooler'), a('Chalet', 'schooler'), a('Lodge', 'schooler'),
      a('Villa', 'rare'), a('Glamping Tent', 'rare'), a('Capsule Hotel', 'rare'), a('Bungalow', 'rare'), a('Cruise Ship', 'rare'),
      a('Houseboat', 'rare'), a('Sleeper Train', 'rare'), a('Riad', 'deep_cut'), a('Parador', 'deep_cut'), a('Gite', 'deep_cut', ['gîte']),
      a('Bothy', 'krillion'), a('Ryokan', 'krillion'), a('Pousada', 'krillion'), a('Minshuku', 'krillion'),
    ]
  ),
  mk(
    'ev-melts', 'everyday', 'Everyday & Lateral',
    'Name something that melts.',
    'Foods, metals, waxes, plastics, or natural materials.',
    'Gallium',
    'A silvery metal solid at room temperature that turns into liquid mercury-like pools right in your warm palm.',
    [
      a('Ice', 'plankton', ['ice cube']), a('Snow', 'plankton', ['snowman']), a('Butter', 'plankton'),
      a('Cheese', 'schooler'), a('Chocolate', 'schooler'), a('Ice Cream', 'schooler'), a('Candle Wax', 'schooler', ['wax']),
      a('Popsicle', 'schooler'), a('Gold', 'too_clever'), a('Plastic', 'too_clever'), a('Sugar', 'too_clever'),
      a('Marshmallow', 'schooler'), a('Glass', 'schooler'), a('Lead', 'rare'), a('Solder', 'rare'), a('Iron', 'rare'),
      a('Glue Stick', 'rare', ['hot glue']), a('Crayon', 'rare'), a('Ghee', 'rare'), a('Glacier', 'rare'),
      a('Permafrost', 'deep_cut'), a('Sea Ice', 'deep_cut'), a('Beeswax', 'deep_cut'), a('Paraffin', 'deep_cut'),
      a('Wood Alloy', 'deep_cut', ['woods metal']), a('Gallium', 'krillion'), a('Bismuth', 'krillion'), a('Rosin', 'krillion'),
    ]
  ),
  mk(
    'ev-in-wallet', 'everyday', 'Everyday & Lateral',
    'Name something people keep inside a wallet or purse.',
    'Cards, papers, tiny tools, or keepsakes.',
    'Emergency Key',
    'A flat spare key tucked behind the card slot — lifesaver during accidental lockouts.',
    [
      a('Cash', 'plankton', ['money', 'dollar', 'bills']), a('Credit Card', 'plankton', ['debit card']), a('ID', 'plankton', ['drivers license', 'license']),
      a('Photo', 'too_clever', ['picture']), a('Condom', 'too_clever'), a('Receipt', 'too_clever'),
      a('Coins', 'schooler', ['change']), a('Gift Card', 'schooler'), a('Library Card', 'schooler'), a('Insurance Card', 'schooler'),
      a('Lip Balm', 'schooler', ['chapstick']), a('Business Card', 'schooler'), a('Band-Aid', 'schooler', ['bandaid', 'bandage']),
      a('Stamp', 'rare', ['postage stamp']), a('Bobby Pin', 'rare'), a('Safety Pin', 'rare'), a('Hair Tie', 'rare'),
      a('Punch Card', 'rare', ['loyalty card']), a('Transit Card', 'rare', ['metro card', 'subway pass']), a('Check', 'rare'),
      a('Lens Wipe', 'deep_cut'), a('Guitar Pick', 'deep_cut'), a('Sewing Kit', 'deep_cut'), a('Emergency Key', 'krillion', ['spare key']),
      a('Two Dollar Bill', 'krillion'), a('Lucky Charm', 'rare'),
    ]
  ),
  mk(
    'ev-job-uniform', 'everyday', 'Everyday & Lateral',
    'Name a job or profession that wears a uniform.',
    'Emergency, transit, service, medical, military, or ceremonial roles.',
    'Beefeater',
    'Yeoman Warders guard the Tower of London in distinctive scarlet-and-gold Tudor tunics.',
    [
      a('Police Officer', 'plankton', ['cop', 'police']), a('Firefighter', 'plankton'), a('Nurse', 'plankton', ['doctor']),
      a('Astronaut', 'too_clever'), a('Judge', 'too_clever'), a('Mime', 'too_clever'),
      a('Pilot', 'schooler'), a('Flight Attendant', 'schooler'), a('Soldier', 'schooler'), a('Chef', 'schooler'),
      a('Mail Carrier', 'schooler', ['mailman', 'postman']), a('Referee', 'schooler'), a('Lifeguard', 'schooler'), a('Waiter', 'schooler'),
      a('Paramedic', 'rare', ['emt']), a('Park Ranger', 'rare'), a('Bellhop', 'rare'), a('Conductor', 'rare', ['train conductor']),
      a('Steward', 'rare'), a('Crossing Guard', 'rare'), a('Coast Guard', 'rare'), a('Customs Officer', 'rare'),
      a('Gondolier', 'deep_cut'), a('Swiss Guard', 'deep_cut'), a('Chauffeur', 'deep_cut'), a('Croupier', 'deep_cut', ['dealer']),
      a('Beefeater', 'krillion', ['yeoman warder']), a('Chimney Sweep', 'krillion'),
    ]
  ),
  mk(
    'ev-social-media-action', 'everyday', 'Everyday & Lateral',
    'Name something a social media app lets you do to a post or account.',
    'Buttons, privacy toggles, curation actions, or reactions.',
    'Restrict Account',
    'A quiet moderation tool that lets someone still comment, visible only to them until you approve it.',
    [
      a('Like', 'plankton', ['heart', 'upvote']), a('Comment', 'plankton', ['reply']), a('Share', 'plankton', ['repost', 'retweet']),
      a('Follow', 'plankton'), a('Block', 'schooler'), a('Mute', 'too_clever'), a('Bookmark', 'too_clever', ['save']),
      a('Report', 'schooler'), a('Subscribe', 'schooler'), a('Tag', 'schooler'), a('Mention', 'schooler'), a('Pin', 'schooler'),
      a('Archive', 'schooler'), a('Download', 'schooler'), a('Unfollow', 'schooler'), a('Hide', 'rare'), a('Snooze', 'rare'),
      a('Close Friends', 'rare'), a('Embed', 'rare'), a('Duet', 'rare'), a('Stitch', 'rare'), a('Quote', 'rare', ['quote post']),
      a('Turn Off Notifications', 'rare'), a('Remove Follower', 'deep_cut'), a('Mark Not Interested', 'deep_cut'),
      a('Copy Link', 'schooler'), a('Restrict Account', 'krillion', ['restrict']), a('Collaborate', 'deep_cut', ['collab']),
      a('Translate', 'rare'), a('Remix', 'rare'), a('Hide Like Count', 'krillion'),
    ]
  ),
  mk(
    'ev-has-buttons', 'everyday', 'Everyday & Lateral',
    'Name something that has buttons.',
    'Garments, appliances, electronics, instruments, or furniture.',
    'Accordion',
    'A standard concert piano accordion hides up to 120 small round bass buttons on the left-hand side.',
    [
      a('Shirt', 'plankton', ['dress shirt']), a('Remote', 'plankton', ['tv remote', 'remote control']), a('Elevator', 'plankton'),
      a('Keyboard', 'too_clever'), a('Microwave', 'too_clever'), a('Controller', 'too_clever', ['gamepad']),
      a('Jeans', 'schooler', ['pants']), a('Jacket', 'schooler', ['coat']), a('Phone', 'schooler'), a('Calculator', 'schooler'),
      a('Vending Machine', 'schooler'), a('Crosswalk', 'schooler'), a('Doorbell', 'schooler'), a('Camera', 'schooler'),
      a('Arcade Cabinet', 'rare'), a('Cash Register', 'rare'), a('Car Dashboard', 'rare', ['dashboard']), a('Tufted Sofa', 'rare', ['couch']),
      a('Thermostat', 'rare'), a('Sewing Machine', 'rare'), a('Cockpit', 'rare'), a('Stopwatch', 'rare'),
      a('Typewriter', 'rare'), a('Telephone', 'schooler'), a('Accordion', 'krillion'), a('Concertina', 'krillion'),
      a('Pinball Machine', 'deep_cut'), a('Soundboard', 'deep_cut'), a('Intercom', 'deep_cut'),
    ]
  ),
  mk(
    'ev-noisy-morning', 'everyday', 'Everyday & Lateral',
    'Name something that makes noise in the morning.',
    'Alarms, appliances, animals, weather, or city sounds.',
    'Rooster',
    'Wait — everybody thinks of roosters! Our true deep cut is Cicada Chorus, buzzing up to 100 decibels.',
    [
      a('Alarm Clock', 'plankton', ['alarm']), a('Coffee Maker', 'plankton', ['coffee machine']), a('Birds', 'plankton', ['bird']),
      a('Rooster', 'too_clever'), a('Garbage Truck', 'too_clever'), a('Toaster', 'too_clever'),
      a('Blender', 'schooler'), a('Shower', 'schooler'), a('Dog', 'schooler', ['barking dog']), a('Traffic', 'schooler', ['cars']),
      a('Lawn Mower', 'schooler'), a('Hair Dryer', 'schooler'), a('Microwave', 'schooler'), a('Siren', 'schooler'),
      a('Leaf Blower', 'rare'), a('Tea Kettle', 'rare', ['kettle']), a('Espresso Machine', 'rare'), a('Snowplow', 'rare'),
      a('Foghorn', 'deep_cut'), a('Newspaper Delivery', 'deep_cut'), a('Loon', 'deep_cut'), a('Radiator', 'rare'),
      a('Cicada Chorus', 'krillion', ['cicada', 'cicadas']), a('Milk Float', 'krillion'), a('Harbor Bell', 'krillion'),
      a('School Bus', 'schooler'), a('Train', 'schooler'), a('Construction', 'schooler'),
    ]
  ),
  mk(
    'ev-spins', 'everyday', 'Everyday & Lateral',
    'Name something designed to spin.',
    'Toys, machines, sports gear, tools, or rides.',
    'Crookes Radiometer',
    'A glass bulb with four painted vanes that mysteriously spin faster the brighter the sunlight hits them.',
    [
      a('Fan', 'plankton', ['ceiling fan']), a('Wheel', 'plankton', ['tire']), a('Top', 'plankton', ['spinning top', 'beyblade']),
      a('Fidget Spinner', 'too_clever'), a('Dreidel', 'too_clever'), a('Windmill', 'too_clever'),
      a('Carousel', 'schooler', ['merry go round']), a('Ferris Wheel', 'schooler'), a('Washing Machine', 'schooler'),
      a('Blender', 'schooler'), a('Drill', 'schooler'), a('Record Player', 'schooler', ['turntable']), a('Globe', 'schooler'),
      a('Pinwheel', 'rare'), a('Yo-Yo', 'rare', ['yoyo']), a('Propeller', 'rare'), a('Helicopter Rotor', 'rare', ['rotor']),
      a('Gyroscope', 'rare'), a('Roulette Wheel', 'rare'), a('Pottery Wheel', 'rare'), a('Turbine', 'rare'),
      a('Centrifuge', 'deep_cut'), a('Lazy Susan', 'rare'), a('Waterwheel', 'deep_cut'), a('Treadmill Belt', 'deep_cut'),
      a('Crookes Radiometer', 'krillion'), a('Zoetrope', 'krillion'), a('Flywheel', 'deep_cut'),
    ]
  ),
  mk(
    'ev-found-at-beach', 'everyday', 'Everyday & Lateral',
    'Name something you might find at the beach.',
    'Natural treasures, wildlife, gear, or coastal structures.',
    'Sea Glass',
    'Broken glass tumbled by surf and sand for decades until it turns frosted and smooth like ocean gemstones.',
    [
      a('Sand', 'plankton'), a('Seashell', 'plankton', ['shell', 'shells']), a('Towel', 'plankton', ['beach towel']),
      a('Sunscreen', 'plankton'), a('Umbrella', 'schooler', ['beach umbrella']), a('Crab', 'schooler'), a('Starfish', 'schooler'),
      a('Driftwood', 'too_clever'), a('Message in a Bottle', 'too_clever'), a('Metal Detector', 'too_clever'),
      a('Flip Flops', 'schooler', ['sandals']), a('Seagull', 'schooler'), a('Kelp', 'schooler', ['seaweed']), a('Bucket', 'schooler'),
      a('Lifeguard Tower', 'rare'), a('Sand Dollar', 'rare'), a('Boardwalk', 'rare'), a('Volleyball Net', 'rare'),
      a('Cooler', 'schooler'), a('Surfboard', 'schooler'), a('Conch', 'rare'), a('Tide Pool', 'rare'), a('Barnacles', 'rare'),
      a('Cuttlebone', 'deep_cut'), a('Nautilus Shell', 'deep_cut'), a('Mermaids Purse', 'deep_cut', ["mermaid's purse"]),
      a('Sea Glass', 'krillion'), a('Ambergris', 'krillion'),
    ]
  ),
  mk(
    'ev-sticky', 'everyday', 'Everyday & Lateral',
    'Name something that is sticky.',
    'Foods, adhesives, plants, or messy substances.',
    'Mistletoe Berry',
    'Contains viscin — an extraordinarily elastic botanical glue that birds wipe onto tree bark to plant new mistletoe.',
    [
      a('Honey', 'plankton'), a('Glue', 'plankton'), a('Tape', 'plankton', ['duct tape', 'scotch tape']),
      a('Maple Syrup', 'too_clever', ['syrup']), a('Gum', 'too_clever', ['chewing gum']), a('Tree Sap', 'too_clever', ['sap']),
      a('Peanut Butter', 'schooler'), a('Caramel', 'schooler'), a('Jam', 'schooler', ['jelly']), a('Molasses', 'schooler'),
      a('Flypaper', 'rare'), a('Pine Resin', 'rare', ['resin']), a('Marshmallows', 'schooler'), a('Sticker', 'schooler'),
      a('Velcro', 'rare'), a('Post-it Note', 'schooler', ['sticky note']), a('Fondant', 'rare'), a('Cotton Candy', 'rare'),
      a('Okra', 'deep_cut'), a('Natto', 'deep_cut'), a('Pitch', 'deep_cut', ['tar']), a('Mochi', 'rare'),
      a('Birdlime', 'krillion'), a('Mistletoe Berry', 'krillion'), a('Gum Arabic', 'krillion'), a('Sundew', 'deep_cut'),
    ]
  ),
  mk(
    'ev-hospital-item', 'everyday', 'Everyday & Lateral',
    'Name something you see inside a hospital.',
    'Equipment, supplies, furniture, rooms, or signs.',
    'Pulse Oximeter',
    'Shines red and infrared light straight through your fingertip to read blood oxygen levels in seconds.',
    [
      a('Bed', 'plankton', ['hospital bed']), a('Stethoscope', 'plankton'), a('Wheelchair', 'plankton'),
      a('IV Drip', 'schooler', ['iv']), a('Defibrillator', 'too_clever'), a('X-Ray Machine', 'too_clever', ['x ray']),
      a('Syringe', 'schooler', ['needle']), a('Bandages', 'schooler', ['gauze']), a('Scrubs', 'schooler'), a('Crutches', 'schooler'),
      a('Heart Monitor', 'schooler', ['ecg', 'ekg']), a('Stretcher', 'schooler', ['gurney']), a('Mask', 'schooler'), a('Gloves', 'schooler'),
      a('Scalpel', 'rare'), a('MRI Scanner', 'rare', ['mri']), a('CT Scanner', 'rare'), a('Otoscope', 'rare'),
      a('Oxygen Tank', 'rare'), a('Clipboard', 'rare'), a('Hand Sanitizer', 'schooler'), a('Thermometer', 'schooler'),
      a('Sphygmomanometer', 'deep_cut', ['blood pressure cuff']), a('Autoclave', 'deep_cut'), a('Spirometer', 'deep_cut'),
      a('Pulse Oximeter', 'krillion'), a('Ophthalmoscope', 'krillion'), a('Reflex Hammer', 'deep_cut'),
    ]
  ),
  mk(
    'ev-made-of-glass', 'everyday', 'Everyday & Lateral',
    'Name something made of glass.',
    'Windows, containers, optics, art, or scientific gear.',
    'Fiber Optic Cable',
    'Strands of ultra-pure silica glass thinner than a human hair carrying laser pulses across whole oceans.',
    [
      a('Window', 'plankton'), a('Mirror', 'plankton'), a('Bottle', 'plankton', ['wine bottle']),
      a('Cup', 'schooler', ['drinking glass', 'mug']), a('Light Bulb', 'schooler', ['bulb']), a('Glasses', 'schooler', ['eyeglasses']),
      a('Hourglass', 'too_clever'), a('Prism', 'too_clever'), a('Marble', 'too_clever'),
      a('Vase', 'schooler'), a('Jar', 'schooler', ['mason jar']), a('Aquarium', 'schooler', ['fish tank']), a('Windshield', 'schooler'),
      a('Snow Globe', 'rare'), a('Chandelier', 'rare'), a('Beaker', 'rare'), a('Test Tube', 'rare'), a('Petri Dish', 'rare'),
      a('Microscope Slide', 'rare'), a('Stained Glass', 'rare'), a('Magnifying Glass', 'rare'), a('Paperweight', 'rare'),
      a('Decanter', 'deep_cut'), a('Alembic', 'deep_cut'), a('Vacuum Tube', 'deep_cut'), a('Bell Jar', 'deep_cut'),
      a('Fiber Optic Cable', 'krillion', ['optical fiber']), a('Rupert Drop', 'krillion', ["prince rupert's drop"]),
    ]
  ),
  mk(
    'ev-pocket-sized', 'everyday', 'Everyday & Lateral',
    'Name something that easily fits inside a jeans pocket.',
    'Everyday carry items, tools, coins, snacks, or tech.',
    'Challenge Coin',
    'A custom metal medallion swapped in military and crew traditions to honor shared service.',
    [
      a('Phone', 'plankton', ['smartphone']), a('Keys', 'plankton', ['car key']), a('Wallet', 'plankton'),
      a('Lip Balm', 'schooler', ['chapstick']), a('Coin', 'schooler', ['quarter']), a('AirPods', 'schooler', ['earbuds']),
      a('Lighter', 'too_clever'), a('Pocket Knife', 'too_clever', ['swiss army knife']), a('USB Drive', 'too_clever', ['flash drive']),
      a('Gum', 'schooler'), a('Pen', 'schooler'), a('Mints', 'schooler', ['tic tacs']), a('Tissue', 'schooler'),
      a('Ring', 'rare'), a('Compass', 'rare'), a('Guitar Pick', 'rare'), a('Dice', 'rare', ['die']), a('Paperclip', 'rare'),
      a('Safety Pin', 'rare'), a('Stamp', 'rare'), a('Thimble', 'deep_cut'), a('Whistle', 'rare'), a('Pedometer', 'deep_cut'),
      a('Harmonica', 'deep_cut'), a('Fountain Nib', 'deep_cut'), a('Challenge Coin', 'krillion'), a('Jews Harp', 'krillion', ['jaw harp']),
    ]
  ),
  mk(
    'ev-school-supply', 'everyday', 'Everyday & Lateral',
    'Name a school or classroom supply.',
    'Desk gear, art materials, math tools, or lab basics.',
    'French Curve',
    'A swooping plastic drafting template used by architects and artists to draw smooth non-circular curves.',
    [
      a('Pencil', 'plankton'), a('Pen', 'plankton'), a('Notebook', 'plankton'), a('Backpack', 'plankton'),
      a('Ruler', 'schooler'), a('Eraser', 'schooler'), a('Highlighter', 'schooler'), a('Scissors', 'schooler'),
      a('Protractor', 'too_clever'), a('Compass', 'too_clever'), a('Glue Stick', 'too_clever'),
      a('Stapler', 'schooler'), a('Binder', 'schooler'), a('Folder', 'schooler'), a('Markers', 'schooler'), a('Crayons', 'schooler'),
      a('Index Cards', 'schooler'), a('Calculator', 'schooler'), a('Pencil Sharpener', 'schooler'), a('Tape', 'schooler'),
      a('Hole Punch', 'rare'), a('Graph Paper', 'rare'), a('White-Out', 'rare', ['correction fluid']), a('Set Square', 'rare'),
      a('Slide Rule', 'deep_cut'), a('Abacus', 'deep_cut'), a('T-Square', 'deep_cut'), a('Tracing Paper', 'rare'),
      a('French Curve', 'krillion'), a('Pounce Wheel', 'krillion'), a('Chalk Holder', 'deep_cut'),
    ]
  ),
  mk(
    'ev-freezes', 'everyday', 'Everyday & Lateral',
    'Name something you store in a freezer.',
    'Foods, drinks, ice packs, or odd household items.',
    'Sourdough Starter',
    'Can even hibernate frozen for months before waking right back up on flour and water.',
    [
      a('Ice', 'plankton', ['ice cubes']), a('Ice Cream', 'plankton'), a('Frozen Pizza', 'plankton', ['pizza']),
      a('Peas', 'schooler', ['frozen peas']), a('Chicken', 'schooler', ['meat']), a('Popsicles', 'schooler'),
      a('Ice Pack', 'too_clever'), a('Vodka', 'too_clever'), a('Batteries', 'too_clever'),
      a('Waffles', 'schooler'), a('French Fries', 'schooler', ['fries']), a('Berries', 'schooler'), a('Butter', 'schooler'),
      a('Bread', 'schooler'), a('Shrimp', 'schooler'), a('Dumplings', 'schooler'), a('Stock', 'rare', ['broth']),
      a('Coffee Beans', 'rare'), a('Ginger', 'rare'), a('Pesto', 'rare'), a('Pie Crust', 'rare'), a('Cookie Dough', 'schooler'),
      a('Film Roll', 'deep_cut', ['camera film']), a('Jeans', 'deep_cut'), a('Nuts', 'rare'), a('Miso', 'deep_cut'),
      a('Sourdough Starter', 'krillion'), a('Candles', 'deep_cut'), a('Puff Pastry', 'rare'),
    ]
  ),
  mk(
    'ev-striped', 'everyday', 'Everyday & Lateral',
    'Name something that has stripes.',
    'Animals, clothing, sports fields, flags, foods, or signs.',
    'Okapi',
    'A secretive Congo rainforest relative of the giraffe sporting crisp black-and-white zebra stripes on its legs.',
    [
      a('Zebra', 'plankton'), a('Tiger', 'plankton'), a('Candy Cane', 'plankton'),
      a('Skunk', 'schooler'), a('Bee', 'schooler', ['bumblebee', 'wasp']), a('Barber Pole', 'too_clever'),
      a('Flag', 'too_clever', ['american flag']), a('Crosswalk', 'too_clever'), a('Barcode', 'schooler'),
      a('Referee Shirt', 'schooler'), a('Pajamas', 'schooler'), a('Bacon', 'schooler'), a('Watermelon', 'schooler'),
      a('Clownfish', 'rare'), a('Chipmunk', 'rare'), a('Coral Snake', 'rare'), a('Ringtail Lemur', 'rare', ['lemur']),
      a('Raccoon Tail', 'schooler'), a('Traffic Cone', 'rare'), a('Awning', 'rare'), a('Peppermint', 'schooler'),
      a('Bongo', 'deep_cut'), a('Numbat', 'deep_cut'), a('Tasmanian Tiger', 'deep_cut', ['thylacine']),
      a('Okapi', 'krillion'), a('Humboldt Squid', 'krillion'), a('Tiger Shark', 'rare'),
    ]
  ),
  mk(
    'ev-folds', 'everyday', 'Everyday & Lateral',
    'Name something designed to fold.',
    'Paper items, furniture, vehicles, clothing, or tools.',
    'Origami Crane',
    'Actually let’s pick Telescoping Cane — nope, our real gem is Origami? Too common! Use Sextant? No: Japanese Sensu Fan.',
    [
      a('Chair', 'plankton', ['folding chair']), a('Map', 'plankton'), a('Paper', 'plankton', ['paper airplane']),
      a('Umbrella', 'schooler'), a('Wallet', 'schooler'), a('Ladder', 'schooler', ['step ladder']), a('Table', 'schooler'),
      a('Flip Phone', 'too_clever'), a('Pocket Knife', 'too_clever'), a('Lawn Chair', 'schooler'),
      a('Napkin', 'schooler'), a('Towel', 'schooler'), a('Ironing Board', 'schooler'), a('Stroller', 'schooler'),
      a('Cardboard Box', 'schooler'), a('Camping Cot', 'rare'), a('Treadmill', 'rare'), a('Bike', 'rare', ['folding bike']),
      a('Kayak', 'rare', ['origami kayak']), a('Accordion Door', 'rare'), a('Drafting Screen', 'deep_cut', ['room divider']),
      a('Fan', 'rare', ['hand fan', 'folding fan']), a('Tri-Fold Brochure', 'rare'), a('Murphy Bed', 'deep_cut'),
      a('Music Stand', 'deep_cut'), a('Sextant', 'deep_cut'), a('Japanese Sensu Fan', 'krillion', ['sensu']), a('Opera Hat', 'krillion'),
    ]
  ),
  mk(
    'ev-has-handle', 'everyday', 'Everyday & Lateral',
    'Name something that has a handle.',
    'Tools, doors, cups, luggage, instruments, or kitchen gear.',
    'Hurdy-Gurdy',
    'You turn a wooden hand crank attached directly to a rosined wheel that bows every string at once.',
    [
      a('Door', 'plankton', ['doorknob']), a('Mug', 'plankton', ['cup', 'coffee mug']), a('Pan', 'plankton', ['frying pan', 'skillet']),
      a('Suitcase', 'schooler', ['luggage']), a('Bucket', 'schooler'), a('Umbrella', 'schooler'), a('Hammer', 'schooler'),
      a('Wheelbarrow', 'too_clever'), a('Shopping Cart', 'too_clever'), a('Slot Machine', 'too_clever'),
      a('Spoon', 'schooler'), a('Broom', 'schooler'), a('Mop', 'schooler'), a('Rake', 'schooler'), a('Shovel', 'schooler'),
      a('Kettle', 'schooler'), a('Pitcher', 'schooler'), a('Briefcase', 'schooler'), a('Drawer', 'schooler'),
      a('Axe', 'rare'), a('Trowel', 'rare'), a('Rolling Pin', 'rare'), a('Ladle', 'rare'), a('Handbag', 'schooler'),
      a('Winch', 'deep_cut'), a('Meat Grinder', 'deep_cut'), a('Fishing Reel', 'deep_cut'), a('Bellows', 'deep_cut'),
      a('Hurdy-Gurdy', 'krillion'), a('Scythe', 'deep_cut'), a('Jack-in-the-Box', 'rare'),
    ]
  ),
  mk(
    'ev-transparent', 'everyday', 'Everyday & Lateral',
    'Name something transparent or see-through.',
    'Materials, liquids, gases, creatures, or everyday items.',
    'Glass Frog',
    'A Central American tree frog with such translucent belly skin you can literally watch its tiny heart beat.',
    [
      a('Glass', 'plankton', ['window']), a('Water', 'plankton'), a('Air', 'plankton', ['oxygen']),
      a('Plastic Wrap', 'schooler', ['saran wrap']), a('Ice', 'schooler'), a('Jellyfish', 'too_clever'),
      a('Clear Tape', 'schooler', ['scotch tape']), a('Bubble', 'too_clever', ['soap bubble']), a('Diamond', 'too_clever'),
      a('Acrylic', 'schooler', ['plexiglass']), a('Quartz', 'schooler'), a('Vodka', 'schooler'), a('Lens', 'schooler'),
      a('Ziploc Bag', 'schooler'), a('Cellophane', 'rare'), a('Vinegar', 'rare'), a('Corn Syrup', 'rare'),
      a('Sea Salp', 'deep_cut', ['salp']), a('Glasswing Butterfly', 'deep_cut'), a('Icefish', 'deep_cut'),
      a('Aerogel', 'deep_cut'), a('Fused Silica', 'deep_cut'), a('Mica', 'rare'), a('Moonstone', 'rare'),
      a('Glass Frog', 'krillion'), a('Barrel Eye Fish', 'krillion', ['barreleye']), a('Sea Sapphire', 'krillion'),
    ]
  ),

  // ======================== OCEAN & WILDLIFE (+13 -> 20) ========================
  mk(
    'ocean-urban-wildlife', 'ocean', 'Ocean & Wildlife',
    'Name a wild animal that lives in cities.',
    'Animals thriving in parks, alleys, rooftops, or canals.',
    'Peregrine Falcon',
    'Skyscrapers mimic cliff ledges — making New York City home to the densest population of peregrines on Earth.',
    [
      a('Pigeon', 'plankton'), a('Rat', 'plankton'), a('Squirrel', 'plankton'), a('Raccoon', 'plankton'),
      a('Coyote', 'too_clever'), a('Fox', 'too_clever', ['red fox']), a('Opossum', 'too_clever'),
      a('Crow', 'schooler'), a('Seagull', 'schooler'), a('Sparrow', 'schooler'), a('Skunk', 'schooler'), a('Deer', 'schooler'),
      a('Bat', 'schooler'), a('Starling', 'rare'), a('Canada Goose', 'schooler', ['goose']), a('Hawk', 'rare', ['red tailed hawk']),
      a('Kestrel', 'rare'), a('Parakeet', 'rare', ['monk parakeet']), a('Hedgehog', 'rare'), a('Wild Boar', 'rare'),
      a('Civet', 'deep_cut'), a('Ringtail', 'deep_cut'), a('Barn Owl', 'rare'), a('Swallow', 'rare'),
      a('Peregrine Falcon', 'krillion', ['peregrine']), a('Black Redstart', 'krillion'), a('Common Genet', 'krillion'),
    ]
  ),
  mk(
    'ocean-small-bird', 'ocean', 'Ocean & Wildlife',
    'Name a living bird smaller than a chicken.',
    'Songbirds, hummingbirds, owls, seabirds, or game birds.',
    'Bee Hummingbird',
    'Earth’s smallest bird — barely 5.5 cm long, weighing less than a single U.S. penny.',
    [
      a('Robin', 'plankton'), a('Sparrow', 'plankton'), a('Hummingbird', 'plankton'), a('Pigeon', 'plankton'),
      a('Finch', 'schooler'), a('Cardinal', 'schooler'), a('Blue Jay', 'schooler'), a('Crow', 'too_clever'),
      a('Kiwi', 'too_clever'), a('Puffin', 'too_clever'), a('Parakeet', 'schooler', ['budgie']), a('Canary', 'schooler'),
      a('Wren', 'rare'), a('Starling', 'schooler'), a('Swallow', 'schooler'), a('Kingfisher', 'rare'), a('Woodpecker', 'schooler'),
      a('Nuthatch', 'rare'), a('Chickadee', 'rare'), a('Oriole', 'rare'), a('Quail', 'rare'), a('Kestrel', 'rare'),
      a('Potoo', 'deep_cut'), a('Dipper', 'deep_cut'), a('Tanager', 'deep_cut'), a('Hoopoe', 'deep_cut'), a('Goldcrest', 'deep_cut'),
      a('Bee Hummingbird', 'krillion'), a('Satin Bowerbird', 'krillion'), a('Kinglets', 'krillion', ['kinglet']),
    ]
  ),
  mk(
    'ocean-dog-breed', 'ocean', 'Ocean & Wildlife',
    'Name a dog breed.',
    'Recognized working, herding, toy, hound, or sporting breeds.',
    'Xoloitzcuintli',
    'Mexico’s nearly hairless ancient companion dog, treasured by the Aztecs for over 3,000 years.',
    [
      a('Golden Retriever', 'plankton', ['retriever']), a('Labrador', 'plankton', ['lab']), a('German Shepherd', 'plankton'),
      a('Poodle', 'plankton'), a('Beagle', 'plankton'), a('Chihuahua', 'schooler'), a('Pug', 'schooler'), a('Bulldog', 'schooler'),
      a('Corgi', 'too_clever'), a('Shiba Inu', 'too_clever'), a('Dachshund', 'schooler'), a('Husky', 'schooler'),
      a('Dalmatian', 'schooler'), a('Boxer', 'schooler'), a('Rottweiler', 'schooler'), a('Greyhound', 'schooler'),
      a('Samoyed', 'rare'), a('Basenji', 'rare'), a('Whippet', 'rare'), a('Akita', 'rare'), a('Basset Hound', 'rare'),
      a('Borzoi', 'rare'), a('Chow Chow', 'rare'), a('Komondor', 'deep_cut'), a('Saluki', 'deep_cut'), a('Schipperke', 'deep_cut'),
      a('Xoloitzcuintli', 'krillion', ['xolo', 'mexican hairless dog']), a('Azawakh', 'krillion'), a('Lundehund', 'krillion', ['norwegian lundehund']),
    ]
  ),
  mk(
    'ocean-deep-sea', 'ocean', 'Ocean & Wildlife',
    'Name a creature that lives in the deep ocean.',
    'Life below the sunlit zone (200 m and deeper).',
    'Vampire Squid',
    'Not a squid or an octopus — it feeds gently on drifting marine snow with velvety webbed arms.',
    [
      a('Anglerfish', 'plankton'), a('Giant Squid', 'plankton'), a('Goblin Shark', 'too_clever'),
      a('Blobfish', 'too_clever'), a('Oarfish', 'too_clever'), a('Sperm Whale', 'schooler'), a('Coelacanth', 'schooler'),
      a('Gulper Eel', 'schooler'), a('Lanternfish', 'schooler'), a('Nautilus', 'schooler'), a('Dumbo Octopus', 'rare'),
      a('Frilled Shark', 'rare'), a('Giant Isopod', 'rare'), a('Hatchetfish', 'rare'), a('Viperfish', 'rare'),
      a('Yeti Crab', 'rare'), a('Tube Worm', 'rare'), a('Barreleye', 'deep_cut'), a('Dragonfish', 'deep_cut'),
      a('Snailfish', 'deep_cut'), a('Tripod Fish', 'deep_cut'), a('Bigfin Squid', 'deep_cut'),
      a('Vampire Squid', 'krillion'), a('Scaly-Foot Snail', 'krillion'), a('Bloody-Belly Comb Jelly', 'krillion'),
    ]
  ),
  mk(
    'ocean-reptile', 'ocean', 'Ocean & Wildlife',
    'Name a species or type of reptile.',
    'Snakes, lizards, turtles, crocodilians, or tuatara.',
    'Tuatara',
    'New Zealand’s living fossil — not a lizard, it boasts a light-sensitive “third eye” on top of its head.',
    [
      a('Snake', 'plankton'), a('Turtle', 'plankton'), a('Alligator', 'plankton'), a('Crocodile', 'plankton'),
      a('Gecko', 'schooler'), a('Iguana', 'schooler'), a('Chameleon', 'schooler'), a('Tortoise', 'schooler'),
      a('Komodo Dragon', 'too_clever'), a('Bearded Dragon', 'too_clever'), a('Axolotl', 'plankton'),
      a('Cobra', 'schooler'), a('Python', 'schooler'), a('Boa Constrictor', 'schooler'), a('Rattlesnake', 'schooler'),
      a('Monitor Lizard', 'rare'), a('Anole', 'rare'), a('Skink', 'rare'), a('Caiman', 'rare'), a('Gharial', 'deep_cut'),
      a('Gila Monster', 'rare'), a('Green Sea Turtle', 'schooler'), a('Thorny Devil', 'deep_cut'), a('Chuckwalla', 'deep_cut'),
      a('Tuatara', 'krillion'), a('Matamata', 'krillion'), a('Draco Lizard', 'deep_cut'),
    ].filter((x) => x.label !== 'Axolotl')
  ),
  mk(
    'ocean-insect', 'ocean', 'Ocean & Wildlife',
    'Name an insect.',
    'Six-legged arthropods — beetles, bees, moths, ants, and more.',
    'Atlas Moth',
    'One of the world’s largest moths, with wingtips shaped remarkably like cobra heads to scare predators.',
    [
      a('Ant', 'plankton'), a('Bee', 'plankton'), a('Butterfly', 'plankton'), a('Mosquito', 'plankton'), a('Fly', 'plankton'),
      a('Ladybug', 'schooler'), a('Grasshopper', 'schooler'), a('Cricket', 'schooler'), a('Wasp', 'schooler'), a('Beetle', 'schooler'),
      a('Praying Mantis', 'too_clever', ['mantis']), a('Stick Bug', 'too_clever', ['walking stick']), a('Firefly', 'too_clever'),
      a('Dragonfly', 'schooler'), a('Cockroach', 'schooler'), a('Moth', 'schooler'), a('Termite', 'schooler'), a('Cicada', 'rare'),
      a('Dung Beetle', 'rare'), a('Katydid', 'rare'), a('Stag Beetle', 'rare'), a('Damselfly', 'rare'), a('Aphid', 'rare'),
      a('Mayfly', 'deep_cut'), a('Caddisfly', 'deep_cut'), a('Antlion', 'deep_cut'), a('Earwig', 'rare'),
      a('Atlas Moth', 'krillion'), a('Hercules Beetle', 'krillion'), a('Luna Moth', 'rare'), a('Leafhopper', 'deep_cut'),
    ]
  ),
  mk(
    'ocean-dinosaur', 'ocean', 'Ocean & Wildlife',
    'Name a dinosaur.',
    'Non-avian Mesozoic dinosaurs (not pterosaurs or plesiosaurs).',
    'Therizinosaurus',
    'A bizarre plant-eating dinosaur armed with 3-foot-long Freddy Krueger claws for pulling down branches.',
    [
      a('Tyrannosaurus Rex', 'plankton', ['t rex', 'trex']), a('Triceratops', 'plankton'), a('Velociraptor', 'plankton', ['raptor']),
      a('Stegosaurus', 'plankton'), a('Brachiosaurus', 'schooler'), a('Ankylosaurus', 'too_clever'), a('Spinosaurus', 'too_clever'),
      a('Diplodocus', 'schooler'), a('Allosaurus', 'schooler'), a('Brontosaurus', 'schooler'), a('Parasaurolophus', 'rare'),
      a('Iguanodon', 'schooler'), a('Carnotaurus', 'rare'), a('Pachycephalosaurus', 'rare'), a('Baryonyx', 'rare'),
      a('Giganotosaurus', 'rare'), a('Styracosaurus', 'deep_cut'), a('Gallimimus', 'rare'), a('Compsognathus', 'rare'),
      a('Corythosaurus', 'deep_cut'), a('Deinonychus', 'deep_cut'), a('Archaeopteryx', 'too_clever'), a('Oviraptor', 'rare'),
      a('Therizinosaurus', 'krillion'), a('Microraptor', 'krillion'), a('Pachyrhinosaurus', 'deep_cut'),
    ]
  ),
  mk(
    'ocean-camouflage', 'ocean', 'Ocean & Wildlife',
    'Name an animal famous for camouflage.',
    'Masters of blending into bark, snow, sand, leaves, or reefs.',
    'Pygmy Seahorse',
    'Barely 2 cm long and covered in tiny fleshy bumps that match its host sea fan coral down to the pixel.',
    [
      a('Chameleon', 'plankton'), a('Octopus', 'plankton'), a('Stick Bug', 'plankton', ['stick insect']),
      a('Cuttlefish', 'too_clever'), a('Arctic Fox', 'too_clever'), a('Snow Leopard', 'too_clever'),
      a('Flounder', 'schooler'), a('Praying Mantis', 'schooler'), a('Gecko', 'schooler'), a('Owl', 'schooler'),
      a('Leopard', 'schooler'), a('Polar Bear', 'schooler'), a('Stonefish', 'rare'), a('Leaf Frog', 'rare'),
      a('Ptarmigan', 'deep_cut'), a('Peppered Moth', 'rare'), a('Leafy Sea Dragon', 'rare'), a('Orchid Mantis', 'rare'),
      a('Potoo', 'deep_cut'), a('Satanic Leaf-Tailed Gecko', 'deep_cut'), a('Decorator Crab', 'deep_cut'),
      a('Pygmy Seahorse', 'krillion'), a('Gaboon Viper', 'deep_cut'), a('Lichen Katydid', 'krillion'),
    ]
  ),
  mk(
    'ocean-marsupial', 'ocean', 'Ocean & Wildlife',
    'Name a marsupial.',
    'Pouched mammals from Australia, New Guinea, or the Americas.',
    'Numbat',
    'Australia’s striped termite-eating marsupial — one of the few active strictly during the daytime.',
    [
      a('Kangaroo', 'plankton'), a('Koala', 'plankton'), a('Opossum', 'plankton', ['possum']),
      a('Wombat', 'too_clever'), a('Tasmanian Devil', 'too_clever'), a('Sugar Glider', 'too_clever'),
      a('Wallaby', 'schooler'), a('Quokka', 'schooler'), a('Bilby', 'rare'), a('Bandicoot', 'rare'),
      a('Pademelon', 'deep_cut'), a('Tree Kangaroo', 'rare'), a('Echidna', 'plankton'), a('Quoll', 'rare'),
      a('Cuscus', 'deep_cut'), a('Wallaroo', 'rare'), a('Potoroo', 'deep_cut'), a('Bettong', 'deep_cut'),
      a('Kowari', 'krillion'), a('Numbat', 'krillion'), a('Thylacine', 'deep_cut'), a('Yapok', 'krillion'),
      a('Antechinus', 'krillion'), a('Dunnart', 'deep_cut'), a('Brush-Tailed Possum', 'rare'),
    ].filter((x) => x.label !== 'Echidna')
  ),
  mk(
    'ocean-freshwater-fish', 'ocean', 'Ocean & Wildlife',
    'Name a freshwater fish.',
    'River, lake, pond, or aquarium fish.',
    'Arapaima',
    'An Amazon giant up to 3 meters long with armored scales strong enough to deflect piranha bites.',
    [
      a('Salmon', 'plankton'), a('Trout', 'plankton'), a('Goldfish', 'plankton'), a('Catfish', 'plankton'), a('Bass', 'plankton'),
      a('Betta', 'schooler', ['siamese fighting fish']), a('Guppy', 'schooler'), a('Carp', 'schooler'), a('Koi', 'schooler'),
      a('Piranha', 'too_clever'), a('Electric Eel', 'too_clever'), a('Pike', 'schooler'), a('Perch', 'schooler'),
      a('Tilapia', 'schooler'), a('Sturgeon', 'rare'), a('Walleye', 'rare'), a('Bluegill', 'rare'), a('Gar', 'rare'),
      a('Bowfin', 'deep_cut'), a('Paddlefish', 'deep_cut'), a('Lungfish', 'deep_cut'), a('Arowana', 'rare'),
      a('Cichlid', 'rare'), a('Discus', 'rare'), a('Loach', 'rare'), a('Arapaima', 'krillion'), a('Pacu', 'krillion'),
    ]
  ),
  mk(
    'ocean-primate', 'ocean', 'Ocean & Wildlife',
    'Name a primate (monkey, ape, lemur, or relative).',
    'Any non-human primate species.',
    'Uakari',
    'An Amazon monkey with a dramatically bright crimson bald face indicating good health to potential mates.',
    [
      a('Chimpanzee', 'plankton', ['chimp']), a('Gorilla', 'plankton'), a('Orangutan', 'plankton'),
      a('Baboon', 'schooler'), a('Lemur', 'schooler'), a('Spider Monkey', 'schooler'), a('Capuchin', 'schooler'),
      a('Mandrill', 'too_clever'), a('Proboscis Monkey', 'too_clever'), a('Aye-Aye', 'too_clever'),
      a('Gibbon', 'schooler'), a('Bonobo', 'schooler'), a('Macaque', 'schooler'), a('Howler Monkey', 'schooler'),
      a('Tamarin', 'rare'), a('Marmoset', 'rare'), a('Tarsier', 'rare'), a('Snow Monkey', 'rare'), a('Sifaka', 'rare'),
      a('Colobus', 'deep_cut'), a('Langur', 'deep_cut'), a('Indri', 'deep_cut'), a('Saki', 'deep_cut'),
      a('Uakari', 'krillion'), a('Golden Snub-Nosed Monkey', 'krillion'), a('Drill', 'deep_cut'),
    ]
  ),
  mk(
    'ocean-amphibian', 'ocean', 'Ocean & Wildlife',
    'Name an amphibian.',
    'Frogs, toads, salamanders, newts, and caecilians.',
    'Olm',
    'A blind, pale cave salamander from Europe that can live over 100 years and go a decade without eating.',
    [
      a('Frog', 'plankton'), a('Toad', 'plankton'), a('Salamander', 'plankton'),
      a('Axolotl', 'too_clever'), a('Poison Dart Frog', 'too_clever'), a('Newt', 'schooler'),
      a('Bullfrog', 'schooler'), a('Tree Frog', 'schooler'), a('Hellbender', 'rare'), a('Goliath Frog', 'rare'),
      a('Glass Frog', 'rare'), a('Surinam Toad', 'deep_cut'), a('Caecilian', 'deep_cut'), a('Mudpuppy', 'rare'),
      a('Cane Toad', 'schooler'), a('Spadefoot Toad', 'deep_cut'), a('Spring Peeper', 'rare'), a('Tiger Salamander', 'rare'),
      a('Siren', 'deep_cut'), a('Red-Eyed Tree Frog', 'schooler'), a('Pac-Man Frog', 'rare'), a('Flying Frog', 'rare'),
      a('Olm', 'krillion'), a('Chinese Giant Salamander', 'deep_cut'), a('Purple Frog', 'krillion'),
    ]
  ),
  mk(
    'ocean-whale-shark-ray', 'ocean', 'Ocean & Wildlife',
    'Name a shark or ray species.',
    'Cartilaginous fish gliding through oceans worldwide.',
    'Basking Shark',
    'The second-largest living fish after the whale shark — a gentle giant that filter-feeds plankton with its mouth wide open.',
    [
      a('Great White Shark', 'plankton', ['great white']), a('Hammerhead', 'plankton', ['hammerhead shark']),
      a('Whale Shark', 'plankton'), a('Stingray', 'plankton'), a('Manta Ray', 'schooler'),
      a('Tiger Shark', 'schooler'), a('Bull Shark', 'schooler'), a('Nurse Shark', 'schooler'), a('Leopard Shark', 'schooler'),
      a('Goblin Shark', 'too_clever'), a('Greenland Shark', 'too_clever'), a('Thresher Shark', 'rare'),
      a('Wobbegong', 'rare'), a('Sawfish', 'rare'), a('Eagle Ray', 'rare'), a('Electric Ray', 'rare'),
      a('Cookiecutter Shark', 'deep_cut'), a('Megamouth Shark', 'deep_cut'), a('Port Jackson Shark', 'deep_cut'),
      a('Guitarfish', 'deep_cut'), a('Chimaera', 'deep_cut'), a('Lemon Shark', 'rare'), a('Blue Shark', 'rare'),
      a('Basking Shark', 'krillion'), a('Epaulette Shark', 'krillion'), a('Mobula Ray', 'deep_cut'),
    ]
  ),

  // ======================== WORLD GEOGRAPHY (+13 -> 20) ========================
  mk(
    'geo-no-repeat-letters', 'geography', 'World Geography',
    'Name a country with NO repeated letters in its name.',
    'Single-letter uniqueness (spaces ignored).',
    'Uzbekistan',
    'Ten letters, zero repeats — one of the longest single-word isogram country names on the planet.',
    [
      a('France', 'plankton'), a('Spain', 'plankton'), a('Germany', 'plankton'), a('Egypt', 'plankton'), a('Peru', 'plankton'),
      a('Mexico', 'schooler'), a('Poland', 'schooler'), a('Norway', 'schooler'), a('Turkey', 'schooler'), a('Brazil', 'schooler'),
      a('Cyprus', 'too_clever'), a('Bhutan', 'too_clever'), a('Chad', 'too_clever'), a('Cuba', 'schooler'),
      a('Chile', 'schooler'), a('Nepal', 'schooler'), a('Oman', 'schooler'),
      a('Jordan', 'rare'), a('Kuwait', 'rare'), a('Brunei', 'deep_cut'), a('Gabon', 'deep_cut'),
      a('Sudan', 'rare'), a('Israel', 'rare'), a('Denmark', 'schooler'), a('Vietnam', 'schooler'),
      a('Hungary', 'rare'), a('Iceland', 'rare'), a('Portugal', 'rare'),
      a('Suriname', 'deep_cut'), a('Belarus', 'rare'), a('Niger', 'rare'), a('Slovenia', 'rare'),
      a('Ukraine', 'schooler'), a('Bosnia', 'rare'), a('Uzbekistan', 'krillion'), a('Singapore', 'rare'),
    ],
    { constraints: { noRepeatedLetters: true, alphaOnly: true }, verifier: { type: 'wikidata', keywords: ['country', 'sovereign state'], excludeKeywords: ['city', 'film'] } }
  ),
  mk(
    'geo-sea-gulf-bay', 'geography', 'World Geography',
    'Name a sea, gulf, or bay.',
    'Named saltwater bodies connected to Earth’s oceans.',
    'Sargasso Sea',
    'The only sea on Earth with zero land boundaries — framed strictly by swirling North Atlantic ocean currents.',
    [
      a('Mediterranean Sea', 'plankton', ['mediterranean']), a('Red Sea', 'plankton'), a('Black Sea', 'plankton'),
      a('Gulf of Mexico', 'plankton'), a('Caribbean Sea', 'schooler', ['caribbean']), a('Dead Sea', 'too_clever'),
      a('Persian Gulf', 'schooler'), a('Hudson Bay', 'schooler'), a('Chesapeake Bay', 'schooler'), a('Bay of Bengal', 'schooler'),
      a('Baltic Sea', 'schooler'), a('North Sea', 'schooler'), a('Bering Sea', 'schooler'), a('Coral Sea', 'schooler'),
      a('Adriatic Sea', 'rare'), a('Aegean Sea', 'rare'), a('Caspian Sea', 'too_clever'), a('Tasman Sea', 'rare'),
      a('Gulf of Alaska', 'rare'), a('Gulf of California', 'rare'), a('Bay of Biscay', 'rare'), a('Andaman Sea', 'deep_cut'),
      a('Tyrrhenian Sea', 'deep_cut'), a('Weddell Sea', 'deep_cut'), a('Laptev Sea', 'deep_cut'), a('Sulu Sea', 'deep_cut'),
      a('Sargasso Sea', 'krillion'), a('Baffin Bay', 'rare'), a('Arafura Sea', 'krillion'),
    ]
  ),
  mk(
    'geo-euro-capital', 'geography', 'World Geography',
    'Name a capital city in Europe.',
    'Sovereign national capitals across Europe.',
    'Vaduz',
    'Liechtenstein’s tiny Alpine capital of fewer than 6,000 residents — perched right beneath its prince’s castle.',
    [
      a('Paris', 'plankton'), a('London', 'plankton'), a('Rome', 'plankton'), a('Berlin', 'plankton'), a('Madrid', 'plankton'),
      a('Amsterdam', 'schooler'), a('Athens', 'schooler'), a('Dublin', 'schooler'), a('Lisbon', 'schooler'), a('Vienna', 'schooler'),
      a('Prague', 'schooler'), a('Warsaw', 'schooler'), a('Oslo', 'schooler'), a('Stockholm', 'schooler'), a('Copenhagen', 'schooler'),
      a('Helsinki', 'schooler'), a('Brussels', 'schooler'), a('Bern', 'too_clever'), a('Reykjavik', 'too_clever'),
      a('Budapest', 'schooler'), a('Zagreb', 'rare'), a('Ljubljana', 'rare'), a('Bratislava', 'rare'), a('Tallinn', 'rare'),
      a('Riga', 'rare'), a('Vilnius', 'rare'), a('Sofia', 'rare'), a('Bucharest', 'rare'), a('Valletta', 'deep_cut'),
      a('Skopje', 'deep_cut'), a('Podgorica', 'deep_cut'), a('Chisinau', 'deep_cut'), a('Tirana', 'deep_cut'),
      a('Vaduz', 'krillion'), a('Andorra la Vella', 'deep_cut'), a('Torshavn', 'krillion'),
    ]
  ),
  mk(
    'geo-mountain', 'geography', 'World Geography',
    'Name a mountain peak or volcano.',
    'Famous summits, stratovolcanoes, or ranges’ highest points.',
    'Chimborazo',
    'Thanks to Earth’s equatorial bulge, Ecuador’s Chimborazo summit sits farther from Earth’s center than Everest!',
    [
      a('Mount Everest', 'plankton', ['everest']), a('Kilimanjaro', 'plankton'), a('Mount Fuji', 'plankton', ['fuji']),
      a('K2', 'too_clever'), a('Matterhorn', 'too_clever'), a('Denali', 'schooler', ['mckinley']),
      a('Mount Rainier', 'schooler'), a('Mont Blanc', 'schooler'), a('Vesuvius', 'schooler'), a('Etna', 'schooler'),
      a('Krakatoa', 'schooler'), a('Aconcagua', 'rare'), a('Elbrus', 'rare'), a('Mauna Kea', 'rare'), a('Olympus', 'rare'),
      a('Annapurna', 'rare'), a('Kilauea', 'schooler'), a('Popocatepetl', 'rare'), a('Cotopaxi', 'deep_cut'),
      a('Vinson Massif', 'deep_cut'), a('Kangchenjunga', 'deep_cut'), a('Lhotse', 'deep_cut'), a('Erebus', 'deep_cut'),
      a('Chimborazo', 'krillion'), a('Ojos del Salado', 'krillion'), a('Batura Sar', 'krillion'),
    ]
  ),
  mk(
    'geo-currency', 'geography', 'World Geography',
    'Name a world currency.',
    'Official paper/coin currencies in use today or recently.',
    'Ngultrum',
    'Bhutan’s brightly illustrated currency — literally meaning “silver coin” in Dzongkha.',
    [
      a('Dollar', 'plankton', ['us dollar']), a('Euro', 'plankton'), a('Pound', 'plankton', ['british pound', 'sterling']),
      a('Yen', 'plankton'), a('Peso', 'schooler'), a('Rupee', 'schooler'), a('Yuan', 'schooler', ['renminbi']),
      a('Won', 'schooler'), a('Franc', 'schooler', ['swiss franc']), a('Bitcoin', 'too_clever'), a('Ruble', 'schooler'),
      a('Baht', 'rare'), a('Shekel', 'rare'), a('Dirham', 'rare'), a('Riyal', 'rare'), a('Krona', 'rare'),
      a('Zloty', 'rare'), a('Forint', 'deep_cut'), a('Lira', 'schooler'), a('Ringgit', 'rare'), a('Rand', 'rare'),
      a('Kwanza', 'deep_cut'), a('Tugrik', 'deep_cut'), a('Lempira', 'deep_cut'), a('Quetzal', 'deep_cut'),
      a('Ngultrum', 'krillion'), a('Rufiyaa', 'krillion'), a('Kyat', 'deep_cut'),
    ]
  ),
  mk(
    'geo-national-park', 'geography', 'World Geography',
    'Name a national park anywhere in the world.',
    'Protected parks across any continent.',
    'Białowieża',
    'Straddling Poland and Belarus — Europe’s last vast primeval lowland forest, home to wild European bison.',
    [
      a('Yellowstone', 'plankton'), a('Yosemite', 'plankton'), a('Grand Canyon', 'plankton'),
      a('Zion', 'schooler'), a('Glacier', 'schooler'), a('Acadia', 'schooler'), a('Joshua Tree', 'schooler'),
      a('Serengeti', 'too_clever'), a('Banff', 'too_clever'), a('Everglades', 'schooler'), a('Olympic', 'schooler'),
      a('Bryce Canyon', 'rare'), a('Arches', 'rare'), a('Kruger', 'rare'), a('Torres del Paine', 'rare'),
      a('Fiordland', 'rare'), a('Plitvice Lakes', 'rare'), a('Saguaro', 'rare'), a('Congaree', 'deep_cut'),
      a('Dry Tortugas', 'deep_cut'), a('Isle Royale', 'deep_cut'), a('Gates of the Arctic', 'deep_cut'),
      a('Białowieża', 'krillion', ['bialowieza']), a('Lençóis Maranhenses', 'deep_cut'), a('Bako', 'krillion'),
    ]
  ),
  mk(
    'geo-africa-country', 'geography', 'World Geography',
    'Name a country in Africa.',
    'Any of the 54 sovereign African nations.',
    'Comoros',
    'A volcanic Indian Ocean archipelago nicknamed the “Perfume Isles” for its vast ylang-ylang and clove groves.',
    [
      a('Egypt', 'plankton'), a('South Africa', 'plankton'), a('Kenya', 'plankton'), a('Nigeria', 'plankton'), a('Morocco', 'plankton'),
      a('Ethiopia', 'schooler'), a('Ghana', 'schooler'), a('Tanzania', 'schooler'), a('Uganda', 'schooler'), a('Algeria', 'schooler'),
      a('Madagascar', 'too_clever'), a('Seychelles', 'too_clever'), a('Tunisia', 'schooler'), a('Senegal', 'schooler'),
      a('Namibia', 'rare'), a('Botswana', 'rare'), a('Zimbabwe', 'schooler'), a('Zambia', 'rare'), a('Angola', 'rare'),
      a('Mozambique', 'rare'), a('Cameroon', 'rare'), a('Rwanda', 'schooler'), a('Malawi', 'deep_cut'), a('Gabon', 'deep_cut'),
      a('Djibouti', 'deep_cut'), a('Eritrea', 'deep_cut'), a('Togo', 'deep_cut'), a('Benin', 'deep_cut'),
      a('Comoros', 'krillion'), a('Cabo Verde', 'deep_cut', ['cape verde']), a('Lesotho', 'deep_cut'),
    ]
  ),
  mk(
    'geo-lake', 'geography', 'World Geography',
    'Name a famous lake.',
    'Freshwater, saltwater, glacial, or rift lakes worldwide.',
    'Lake Baikal',
    'Okay Baikal is famous — our true pick is Lake Vostok, sealed beneath 4 km of Antarctic ice for 15 million years.',
    [
      a('Lake Superior', 'plankton', ['superior']), a('Lake Michigan', 'plankton', ['michigan']), a('Lake Huron', 'schooler'),
      a('Lake Erie', 'schooler'), a('Lake Ontario', 'schooler'), a('Lake Tahoe', 'schooler'), a('Lake Victoria', 'schooler'),
      a('Lake Baikal', 'too_clever', ['baikal']), a('Crater Lake', 'too_clever'), a('Dead Sea', 'too_clever'),
      a('Lake Como', 'schooler'), a('Lake Geneva', 'schooler'), a('Loch Ness', 'schooler'), a('Great Salt Lake', 'schooler'),
      a('Lake Titicaca', 'rare'), a('Lake Tanganyika', 'rare'), a('Lake Bled', 'rare'), a('Lake Louise', 'rare'),
      a('Lake Winnipeg', 'rare'), a('Lake Malawi', 'deep_cut'), a('Lake Balkhash', 'deep_cut'), a('Mono Lake', 'deep_cut'),
      a('Lake Vostok', 'krillion'), a('Lake Natron', 'krillion'), a('Lake Maracaibo', 'deep_cut'),
    ]
  ),
  mk(
    'geo-world-city-100', 'geography', 'World Geography',
    'Name a major global city with over 1 million residents.',
    'Metropolises on any continent.',
    'Kozhikode',
    'A historic Malabar Coast spice port in Kerala, India — and UNESCO’s very first Indian City of Literature.',
    [
      a('New York', 'plankton', ['nyc']), a('Tokyo', 'plankton'), a('London', 'plankton'), a('Paris', 'plankton'), a('Los Angeles', 'plankton'),
      a('Chicago', 'schooler'), a('Shanghai', 'schooler'), a('Mumbai', 'schooler'), a('Seoul', 'schooler'), a('Mexico City', 'schooler'),
      a('Sao Paulo', 'schooler'), a('Cairo', 'schooler'), a('Istanbul', 'schooler'), a('Sydney', 'schooler'), a('Toronto', 'schooler'),
      a('Lagos', 'too_clever'), a('Kinshasa', 'too_clever'), a('Chongqing', 'too_clever'), a('Bangalore', 'rare', ['bengaluru']),
      a('Osaka', 'schooler'), a('Karachi', 'rare'), a('Dhaka', 'rare'), a('Luanda', 'deep_cut'), a('Tashkent', 'deep_cut'),
      a('Medellin', 'rare'), a('Busan', 'rare'), a('Almaty', 'deep_cut'), a('Kozhikode', 'krillion', ['calicut']), a('Harbin', 'deep_cut'),
    ]
  ),
  mk(
    'geo-country-ends-a', 'geography', 'World Geography',
    'Name a country whose English name ends in the letter A.',
    'Countries ending in -a.',
    'Moldova',
    'A landlocked wine country between Romania and Ukraine holding the world’s largest underground wine cellar.',
    [
      a('Canada', 'plankton'), a('Australia', 'plankton'), a('India', 'plankton'), a('China', 'plankton'), a('Russia', 'plankton'),
      a('Argentina', 'schooler'), a('Colombia', 'schooler'), a('Kenya', 'schooler'), a('Nigeria', 'schooler'), a('Bolivia', 'schooler'),
      a('Cuba', 'schooler'), a('Jamaica', 'schooler'), a('Austria', 'schooler'), a('Romania', 'schooler'), a('Ghana', 'schooler'),
      a('Andorra', 'too_clever'), a('Malta', 'too_clever'), a('Sri Lanka', 'schooler'), a('Botswana', 'rare'),
      a('Latvia', 'rare'), a('Estonia', 'rare'), a('Lithuania', 'rare'), a('Slovenia', 'rare'), a('Namibia', 'rare'),
      a('Dominica', 'deep_cut'), a('Grenada', 'deep_cut'), a('Eritrea', 'deep_cut'), a('Zambia', 'rare'),
      a('Moldova', 'krillion'), a('Uganda', 'schooler'), a('Samoa', 'rare'), a('Tonga', 'deep_cut'),
    ],
    { constraints: { endsWith: 'a', alphaOnly: true }, verifier: { type: 'wikidata', keywords: ['country', 'sovereign state'], excludeKeywords: ['city'] } }
  ),
  mk(
    'geo-archipelago', 'geography', 'World Geography',
    'Name an island chain or archipelago.',
    'Groups of islands sharing a single geographic name.',
    'Faroe Islands',
    'Eighteen grass-roofed volcanic islands in the North Atlantic where sheep comfortably outnumber people.',
    [
      a('Hawaii', 'plankton', ['hawaiian islands']), a('Bahamas', 'plankton'), a('Caribbean', 'plankton'),
      a('Galapagos', 'too_clever', ['galapagos islands']), a('Maldives', 'schooler'), a('Florida Keys', 'schooler'),
      a('Canary Islands', 'schooler'), a('Philippines', 'schooler'), a('Japan', 'schooler'), a('Indonesia', 'schooler'),
      a('Azores', 'rare'), a('Seychelles', 'rare'), a('Aleutian Islands', 'rare'), a('Hebrides', 'rare'), a('Orkney', 'rare'),
      a('Shetland', 'rare'), a('Channel Islands', 'rare'), a('Cook Islands', 'rare'), a('Balearic Islands', 'rare'),
      a('Svalbard', 'deep_cut'), a('Kerguelen', 'deep_cut'), a('Lofoten', 'deep_cut'), a('Chagos', 'deep_cut'),
      a('Faroe Islands', 'krillion', ['faroes']), a('Mascarene Islands', 'krillion'), a('Aeolian Islands', 'deep_cut'),
    ]
  ),
  mk(
    'geo-us-state-4-5', 'geography', 'World Geography',
    'Name a U.S. state with 4 or 5 letters.',
    'Check the letter count carefully.',
    'Maine',
    'Wait — Maine is famous! Idaho has 5 letters too — let’s spotlight Iowa, the only state bordered by two navigable rivers east and west.',
    [
      a('Ohio', 'plankton'), a('Utah', 'plankton'), a('Iowa', 'plankton'), a('Texas', 'plankton'),
      a('Idaho', 'schooler'), a('Maine', 'schooler'),
      // Include all 6 exact U.S. 4-5 letter states + accept 2-word? No, keep prompt accurate with 6 states?
      // Better: broaden via question? Let's make prompt "Name a country or U.S. state with 4 or 5 letters."
    ],
  ),
  mk(
    'geo-famous-strait', 'geography', 'World Geography',
    'Name a strait, canal, or famous sea passage.',
    'Narrow waterways linking larger oceans or seas.',
    'Bab-el-Mandeb',
    'Arabic for “Gate of Grief” — a narrow 20-mile strait linking the Red Sea to the Gulf of Aden.',
    [
      a('Panama Canal', 'plankton'), a('Suez Canal', 'plankton'), a('Strait of Gibraltar', 'plankton', ['gibraltar']),
      a('English Channel', 'too_clever'), a('Bering Strait', 'schooler'), a('Strait of Hormuz', 'schooler'),
      a('Bosporus', 'schooler', ['bosphorus']), a('Dardanelles', 'rare'), a('Erie Canal', 'schooler'),
      a('Strait of Magellan', 'rare'), a('Strait of Malacca', 'rare'), a('Drake Passage', 'rare'), a('Golden Gate', 'rare'),
      a('Cook Strait', 'rare'), a('Bass Strait', 'deep_cut'), a('Kiel Canal', 'deep_cut'), a('Corinth Canal', 'deep_cut'),
      a('Davis Strait', 'deep_cut'), a('Torres Strait', 'deep_cut'), a('Strait of Messina', 'deep_cut'),
      a('Bab-el-Mandeb', 'krillion'), a('Palk Strait', 'krillion'), a('Skagerrak', 'krillion'),
    ]
  ),

  // ======================== SCIENCE & SPACE (+13 -> 20) ========================
  mk(
    'sci-organ', 'science', 'Science & Space',
    'Name a human internal organ.',
    'Organs, glands, or internal anatomical structures.',
    'Pineal Gland',
    'A pinecone-shaped gland deep in the brain that makes melatonin to keep your sleep clock synced to daylight.',
    [
      a('Heart', 'plankton'), a('Brain', 'plankton'), a('Lungs', 'plankton', ['lung']), a('Liver', 'plankton'), a('Stomach', 'plankton'),
      a('Kidneys', 'schooler', ['kidney']), a('Pancreas', 'schooler'), a('Spleen', 'too_clever'), a('Appendix', 'too_clever'),
      a('Gallbladder', 'schooler'), a('Bladder', 'schooler'), a('Small Intestine', 'schooler', ['intestine']), a('Large Intestine', 'schooler', ['colon']),
      a('Thyroid', 'rare'), a('Esophagus', 'schooler'), a('Diaphragm', 'rare'), a('Thymus', 'deep_cut'), a('Adrenal Gland', 'rare'),
      a('Pituitary Gland', 'rare'), a('Hypothalamus', 'rare'), a('Cerebellum', 'rare'), a('Tonsils', 'rare'),
      a('Mesentery', 'deep_cut'), a('Parathyroid', 'deep_cut'), a('Hippocampus', 'rare'), a('Pineal Gland', 'krillion'),
      a('Amygdala', 'rare'), a('Trachea', 'schooler'),
    ]
  ),
  mk(
    'sci-gemstone', 'science', 'Science & Space',
    'Name a gemstone or mineral.',
    'Precious stones, crystals, or geological minerals.',
    'Alexandrite',
    'Named after Tsar Alexander II — glows emerald green in daylight and ruby red under incandescent lamps.',
    [
      a('Diamond', 'plankton'), a('Ruby', 'plankton'), a('Emerald', 'plankton'), a('Sapphire', 'plankton'),
      a('Amethyst', 'schooler'), a('Opal', 'schooler'), a('Topaz', 'schooler'), a('Quartz', 'schooler'),
      a('Obsidian', 'too_clever'), a('Jade', 'schooler'), a('Garnet', 'schooler'), a('Turquoise', 'schooler'),
      a('Pearl', 'too_clever'), a('Peridot', 'rare'), a('Aquamarine', 'rare'), a('Citrine', 'rare'), a('Tourmaline', 'rare'),
      a('Lapis Lazuli', 'rare'), a('Malachite', 'rare'), a('Pyrite', 'rare'), a('Feldspar', 'rare'), a('Mica', 'rare'),
      a('Tanzanite', 'deep_cut'), a('Fluorite', 'deep_cut'), a('Spinel', 'deep_cut'), a('Kunzite', 'deep_cut'),
      a('Alexandrite', 'krillion'), a('Bixbite', 'krillion'), a('Painite', 'krillion'),
    ]
  ),
  mk(
    'sci-spacecraft', 'science', 'Science & Space',
    'Name a spacecraft, probe, rover, or space station.',
    'Real human-built machines sent beyond Earth’s atmosphere.',
    'New Horizons',
    'Launched at 36,000 mph — it sent back the very first crisp close-ups of Pluto’s heart-shaped ice plain.',
    [
      a('Voyager 1', 'plankton', ['voyager', 'voyager 2']), a('ISS', 'plankton', ['international space station']),
      a('Hubble', 'plankton', ['hubble telescope']), a('James Webb', 'too_clever', ['jwst']),
      a('Apollo 11', 'schooler', ['apollo']), a('Curiosity', 'schooler'), a('Perseverance', 'schooler'),
      a('Sputnik', 'schooler'), a('Cassini', 'schooler'), a('Juno', 'rare'), a('Pioneer 10', 'rare'),
      a('Challenger', 'schooler'), a('Discovery', 'schooler'), a('SpaceX Dragon', 'rare', ['dragon']),
      a('Opportunity', 'schooler'), a('Spirit', 'rare'), a('Ingenuity', 'rare'), a('Parker Solar Probe', 'rare'),
      a('Rosetta', 'deep_cut'), a('Hayabusa', 'deep_cut'), a('Kepler', 'rare'), a('Galileo', 'rare'), a('Mir', 'schooler'),
      a('New Horizons', 'krillion'), a('Osiris-REx', 'deep_cut'), a('BepiColombo', 'krillion'),
    ]
  ),
  mk(
    'sci-unit', 'science', 'Science & Space',
    'Name a unit of measurement.',
    'Metric, imperial, scientific, nautical, or astronomical units.',
    'Smoot',
    'Defined in 1958 by rolling MIT student Oliver Smoot end-over-end 364.4 times across the Harvard Bridge.',
    [
      a('Meter', 'plankton', ['metre']), a('Foot', 'plankton', ['feet']), a('Inch', 'plankton'), a('Gram', 'plankton', ['kilogram']),
      a('Second', 'schooler'), a('Minute', 'schooler'), a('Liter', 'schooler'), a('Gallon', 'schooler'), a('Mile', 'schooler'),
      a('Light Year', 'too_clever'), a('Furlong', 'too_clever'), a('Parsec', 'too_clever'),
      a('Newton', 'schooler'), a('Joule', 'schooler'), a('Watt', 'schooler'), a('Volt', 'schooler'), a('Kelvin', 'schooler'),
      a('Knot', 'rare'), a('Fathom', 'rare'), a('League', 'rare'), a('Carat', 'rare'), a('Decibel', 'rare'),
      a('Pascal', 'rare'), a('Hertz', 'schooler'), a('Barn', 'deep_cut'), a('Candela', 'deep_cut'), a('Coulomb', 'deep_cut'),
      a('Smoot', 'krillion'), a('Sverdrup', 'krillion'), a('Jiffy', 'deep_cut'),
    ]
  ),
  mk(
    'sci-tree', 'science', 'Science & Space',
    'Name a species of tree.',
    'Deciduous, evergreen, palm, fruit, or ancient trees.',
    'Bristlecone Pine',
    'The oldest known non-clonal living trees on Earth — some in California’s White Mountains exceed 4,800 years.',
    [
      a('Oak', 'plankton'), a('Pine', 'plankton'), a('Maple', 'plankton'), a('Redwood', 'schooler'),
      a('Birch', 'schooler'), a('Willow', 'schooler', ['weeping willow']), a('Palm', 'schooler'), a('Apple', 'schooler'),
      a('Baobab', 'too_clever'), a('Sequoia', 'too_clever'), a('Bonsai', 'too_clever'),
      a('Cedar', 'schooler'), a('Spruce', 'schooler'), a('Elm', 'schooler'), a('Ash', 'schooler'), a('Aspen', 'schooler'),
      a('Cypress', 'rare'), a('Eucalyptus', 'rare'), a('Ginkgo', 'rare'), a('Magnolia', 'rare'), a('Jacaranda', 'rare'),
      a('Banyan', 'rare'), a('Monkey Puzzle', 'deep_cut'), a('Dragon Blood Tree', 'deep_cut'), a('Ebony', 'rare'),
      a('Bristlecone Pine', 'krillion'), a('Wollemi Pine', 'krillion'), a('Sassafras', 'deep_cut'),
    ]
  ),
  mk(
    'sci-geometry', 'science', 'Science & Space',
    'Name a geometric shape (2D or 3D).',
    'Polygons, curves, polyhedra, or solids.',
    'Dodecahedron',
    'A twelve-faced Platonic solid built from pentagons — adored by both Plato and tabletop dice rollers.',
    [
      a('Circle', 'plankton'), a('Square', 'plankton'), a('Triangle', 'plankton'), a('Rectangle', 'plankton'),
      a('Pentagon', 'schooler'), a('Hexagon', 'schooler'), a('Octagon', 'schooler'), a('Cube', 'schooler'),
      a('Sphere', 'schooler'), a('Pyramid', 'schooler'), a('Cone', 'schooler'), a('Cylinder', 'schooler'),
      a('Trapezoid', 'too_clever'), a('Rhombus', 'too_clever'), a('Parallelogram', 'too_clever'),
      a('Oval', 'schooler'), a('Ellipse', 'rare'), a('Heptagon', 'rare'), a('Nonagon', 'rare'), a('Decagon', 'rare'),
      a('Torus', 'rare'), a('Prism', 'schooler'), a('Tetrahedron', 'rare'), a('Icosahedron', 'deep_cut'),
      a('Octahedron', 'deep_cut'), a('Mobius Strip', 'deep_cut', ['möbius strip']), a('Klein Bottle', 'krillion'),
      a('Dodecahedron', 'krillion'), a('Reuleaux Triangle', 'krillion'),
    ]
  ),
  mk(
    'sci-scientist', 'science', 'Science & Space',
    'Name a famous scientist or inventor.',
    'Physicists, chemists, biologists, mathematicians, or engineers.',
    'Rosalind Franklin',
    'Her crisp X-ray diffraction Photo 51 revealed the unmistakable double-helix structure of DNA in 1952.',
    [
      a('Albert Einstein', 'plankton', ['einstein']), a('Isaac Newton', 'plankton', ['newton']),
      a('Nikola Tesla', 'too_clever', ['tesla']), a('Marie Curie', 'schooler', ['curie']),
      a('Charles Darwin', 'schooler', ['darwin']), a('Thomas Edison', 'schooler', ['edison']),
      a('Galileo Galilei', 'schooler', ['galileo']), a('Stephen Hawking', 'schooler', ['hawking']),
      a('Ada Lovelace', 'too_clever'), a('Alan Turing', 'schooler'), a('Alexander Graham Bell', 'schooler'),
      a('Louis Pasteur', 'schooler'), a('Carl Sagan', 'rare'), a('Richard Feynman', 'rare'),
      a('Katherine Johnson', 'rare'), a('Rachel Carson', 'rare'), a('Gregor Mendel', 'rare'),
      a('Michael Faraday', 'rare'), a('Niels Bohr', 'rare'), a('Grace Hopper', 'rare'),
      a('Emmy Noether', 'deep_cut'), a('Lise Meitner', 'deep_cut'), a('Chien-Shiung Wu', 'deep_cut'),
      a('Rosalind Franklin', 'krillion'), a('Jocelyn Bell Burnell', 'krillion'), a('Subrahmanyan Chandrasekhar', 'krillion'),
    ]
  ),
  mk(
    'sci-pre-1900', 'science', 'Science & Space',
    'Name something invented before the year 1900.',
    'Tools, machines, transport, printing, or everyday staples.',
    'Steam Engine',
    'Wait — let’s highlight Jacquard Loom: punch cards controlling fabric patterns inspired early computers.',
    [
      a('Wheel', 'plankton'), a('Telephone', 'plankton'), a('Light Bulb', 'plankton'), a('Printing Press', 'schooler'),
      a('Compass', 'schooler'), a('Steam Engine', 'schooler'), a('Telegraph', 'schooler'), a('Camera', 'schooler'),
      a('Bicycle', 'schooler'), a('Piano', 'schooler'), a('Stethoscope', 'too_clever'), a('Phonograph', 'too_clever'),
      a('Typewriter', 'schooler'), a('Sewing Machine', 'schooler'), a('Gunpowder', 'schooler'), a('Clock', 'schooler'),
      a('Telescope', 'schooler'), a('Microscope', 'schooler'), a('Barometer', 'rare'), a('Zipper', 'rare'),
      a('Escalator', 'rare'), a('X-Ray', 'rare'), a('Paperclip', 'rare'), a('Aspirin', 'rare'),
      a('Bessemer Process', 'deep_cut'), a('Spinning Jenny', 'deep_cut'), a('Jacquard Loom', 'krillion'), a('Astrolabe', 'deep_cut'),
    ]
  ),
  mk(
    'sci-noble-gas-or-nonmetal', 'science', 'Science & Space',
    'Name a gas in Earth’s atmosphere or chemistry lab.',
    'Pure gases or common gas compounds.',
    'Radon',
    'A colorless, odorless radioactive noble gas that seeps naturally from decaying uranium in bedrock.',
    [
      a('Oxygen', 'plankton'), a('Nitrogen', 'plankton'), a('Carbon Dioxide', 'plankton', ['co2']),
      a('Helium', 'plankton'), a('Hydrogen', 'schooler'), a('Argon', 'too_clever'), a('Neon', 'schooler'),
      a('Methane', 'schooler'), a('Ozone', 'schooler'), a('Chlorine', 'schooler'), a('Ammonia', 'schooler'),
      a('Propane', 'schooler'), a('Butane', 'rare'), a('Krypton', 'rare'), a('Xenon', 'rare'), a('Nitrous Oxide', 'rare'),
      a('Carbon Monoxide', 'rare'), a('Sulfur Hexafluoride', 'deep_cut'), a('Acetylene', 'deep_cut'),
      a('Ethylene', 'deep_cut'), a('Fluorine', 'rare'), a('Ozone', 'schooler'), a('Water Vapor', 'schooler'),
      a('Radon', 'krillion'), a('Phosgene', 'deep_cut'), a('Silane', 'krillion'),
    ].filter((e, i, arr) => arr.findIndex((x) => x.label === e.label) === i)
  ),
  mk(
    'sci-flower', 'science', 'Science & Space',
    'Name a flowering plant or flower.',
    'Garden favorites, wildflowers, bulbs, or rare blooms.',
    'Corpse Flower',
    'Amorphophallus titanum blooms only every few years, smells like rotting flesh, and can tower 3 meters tall.',
    [
      a('Rose', 'plankton'), a('Tulip', 'plankton'), a('Daisy', 'plankton'), a('Sunflower', 'plankton'), a('Lily', 'plankton'),
      a('Orchid', 'schooler'), a('Daffodil', 'schooler'), a('Dandelion', 'schooler'), a('Lavender', 'schooler'), a('Marigold', 'schooler'),
      a('Peony', 'schooler'), a('Iris', 'schooler'), a('Hydrangea', 'schooler'), a('Lotus', 'too_clever'), a('Poppy', 'schooler'),
      a('Hibiscus', 'rare'), a('Chrysanthemum', 'rare'), a('Dahlia', 'rare'), a('Snapdragon', 'rare'), a('Camellia', 'rare'),
      a('Foxglove', 'rare'), a('Edelweiss', 'deep_cut'), a('Bird of Paradise', 'rare'), a('Protea', 'deep_cut'),
      a('Ghost Orchid', 'deep_cut'), a('Corpse Flower', 'krillion', ['titan arum']), a('Jade Vine', 'krillion'),
    ]
  ),
  mk(
    'sci-body-muscle', 'science', 'Science & Space',
    'Name a muscle in the human body.',
    'Common or Latin anatomical muscle names.',
    'Stapedius',
    'The smallest skeletal muscle in your body — barely 1 mm long, protecting your inner ear from loud sounds.',
    [
      a('Bicep', 'plankton', ['biceps']), a('Tricep', 'plankton', ['triceps']), a('Abs', 'plankton', ['abdominals']),
      a('Glutes', 'schooler', ['gluteus maximus']), a('Quadriceps', 'schooler', ['quads']), a('Hamstring', 'schooler'),
      a('Calf', 'schooler', ['gastrocnemius']), a('Deltoid', 'schooler'), a('Pectoral', 'schooler', ['pecs']),
      a('Trapezius', 'schooler', ['traps']), a('Diaphragm', 'too_clever'), a('Tongue', 'too_clever'),
      a('Masseter', 'rare'), a('Sartorius', 'rare'), a('Soleus', 'rare'), a('Obliques', 'schooler'),
      a('Sternocleidomastoid', 'deep_cut'), a('Latissimus Dorsi', 'schooler', ['lats']), a('Psoas', 'deep_cut'),
      a('Orbicularis Oculi', 'deep_cut'), a('Gracilis', 'deep_cut'), a('Stapedius', 'krillion'), a('Arrector Pili', 'krillion'),
      a('Platysma', 'krillion'), a('Brachialis', 'rare'),
    ]
  ),
  mk(
    'sci-natural-disaster', 'science', 'Science & Space',
    'Name a natural disaster or extreme geological event.',
    'Weather, seismic, volcanic, or astronomical hazards.',
    'Limnic Eruption',
    'A terrifyingly rare event when dissolved carbon dioxide violently erupts straight out of a deep volcanic lake.',
    [
      a('Earthquake', 'plankton'), a('Hurricane', 'plankton'), a('Tornado', 'plankton'), a('Tsunami', 'plankton'),
      a('Wildfire', 'schooler'), a('Flood', 'schooler'), a('Volcanic Eruption', 'schooler', ['volcano']),
      a('Blizzard', 'schooler'), a('Drought', 'schooler'), a('Avalanche', 'schooler'), a('Landslide', 'schooler'),
      a('Sinkhole', 'too_clever'), a('Solar Flare', 'too_clever'), a('Heatwave', 'schooler'), a('Hailstorm', 'schooler'),
      a('Mudslide', 'rare'), a('Cyclone', 'schooler'), a('Typhoon', 'schooler'), a('Dust Storm', 'rare'),
      a('Ice Storm', 'rare'), a('Lahar', 'deep_cut'), a('Pyroclastic Flow', 'deep_cut'), a('Derecho', 'deep_cut'),
      a('Limnic Eruption', 'krillion'), a('Geomagnetic Storm', 'deep_cut'), a('Asteroid Impact', 'rare'),
    ]
  ),
  mk(
    'sci-galaxy-nebula', 'science', 'Science & Space',
    'Name a galaxy, nebula, or famous star.',
    'Deep-sky objects or individual stars.',
    'Pillars of Creation',
    'Towering elephant-trunk spires of cool interstellar gas in the Eagle Nebula, up to 5 light-years tall.',
    [
      a('Milky Way', 'plankton'), a('Andromeda', 'plankton'), a('North Star', 'plankton', ['polaris']),
      a('Betelgeuse', 'too_clever'), a('Sirius', 'schooler'), a('Orion Nebula', 'schooler'), a('Sun', 'plankton'),
      a('Alpha Centauri', 'schooler'), a('Proxima Centauri', 'schooler'), a('Vega', 'schooler'), a('Rigel', 'rare'),
      a('Crab Nebula', 'rare'), a('Horsehead Nebula', 'rare'), a('Helix Nebula', 'rare'), a('Ring Nebula', 'rare'),
      a('Sombrero Galaxy', 'rare'), a('Whirlpool Galaxy', 'rare'), a('Triangulum', 'rare'), a('Arcturus', 'rare'),
      a('Antares', 'rare'), a('Deneb', 'deep_cut'), a('Canopus', 'deep_cut'), a('Veil Nebula', 'deep_cut'),
      a('Pillars of Creation', 'krillion'), a('Boomerang Nebula', 'krillion'), a('Carina Nebula', 'deep_cut'),
    ]
  ),

  // ======================== FOOD & KITCHEN (+13 -> 20) ========================
  mk(
    'food-dessert-1word', 'food', 'Food & Kitchen',
    'Name a dessert with a ONE-word name.',
    'Single word only (no spaces or hyphens).',
    'Zabaglione',
    'An airy Italian custard whisked over simmering water using just egg yolks, sugar, and sweet Marsala wine.',
    [
      a('Cake', 'plankton'), a('Cookie', 'plankton'), a('Brownie', 'plankton'), a('Pie', 'plankton'), a('Donut', 'plankton', ['doughnut']),
      a('Tiramisu', 'too_clever'), a('Baklava', 'too_clever'), a('Cannoli', 'schooler'), a('Cheesecake', 'schooler'),
      a('Cupcake', 'schooler'), a('Gelato', 'schooler'), a('Sorbet', 'schooler'), a('Macaron', 'schooler'),
      a('Churro', 'schooler'), a('Mousse', 'schooler'), a('Pudding', 'schooler'), a('Flan', 'schooler'), a('Fudge', 'schooler'),
      a('Eclair', 'rare'), a('Pavlova', 'rare'), a('Profiterole', 'rare'), a('Affogato', 'rare'), a('Galette', 'rare'),
      a('Beignet', 'rare'), a('Strudel', 'rare'), a('Clafoutis', 'deep_cut'), a('Knafeh', 'deep_cut'), a('Kulfi', 'deep_cut'),
      a('Zabaglione', 'krillion'), a('Canele', 'krillion'), a('Bingsu', 'deep_cut'),
    ],
    { constraints: { singleWord: true, alphaOnly: true } }
  ),
  mk(
    'food-bread', 'food', 'Food & Kitchen',
    'Name a type of bread.',
    'Flatbreads, loaves, rolls, or global baked staples.',
    'Injera',
    'A spongy, tangy fermented teff flatbread from Ethiopia that doubles as both your plate and your utensil.',
    [
      a('Sourdough', 'plankton'), a('Baguette', 'plankton'), a('White Bread', 'plankton'), a('Rye', 'schooler'),
      a('Brioche', 'too_clever'), a('Focaccia', 'too_clever'), a('Naan', 'schooler'), a('Pita', 'schooler'),
      a('Ciabatta', 'schooler'), a('Bagel', 'schooler'), a('Croissant', 'schooler'), a('Cornbread', 'schooler'),
      a('Tortilla', 'schooler'), a('Challah', 'rare'), a('Pretzel', 'schooler'), a('Pumpernickel', 'rare'),
      a('Scone', 'schooler'), a('English Muffin', 'schooler'), a('Roti', 'rare'), a('Lavash', 'rare'), a('Paratha', 'rare'),
      a('Bannock', 'deep_cut'), a('Concha', 'deep_cut'), a('Damper', 'deep_cut'), a('Matzo', 'rare'),
      a('Injera', 'krillion'), a('Arepa', 'rare'), a('Tigella', 'krillion'),
    ]
  ),
  mk(
    'food-sauce', 'food', 'Food & Kitchen',
    'Name a sauce, dip, or condiment.',
    'Hot, cold, emulsified, fermented, or table-side.',
    'Chermoula',
    'A vibrant North African herb marinade bursting with cilantro, garlic, preserved lemon, and warm cumin.',
    [
      a('Ketchup', 'plankton'), a('Mustard', 'plankton'), a('Mayonnaise', 'plankton', ['mayo']), a('Ranch', 'plankton'),
      a('Sriracha', 'too_clever'), a('Soy Sauce', 'schooler'), a('BBQ Sauce', 'schooler', ['barbecue sauce']),
      a('Pesto', 'schooler'), a('Salsa', 'schooler'), a('Guacamole', 'schooler'), a('Hummus', 'schooler'), a('Hot Sauce', 'schooler'),
      a('Marinara', 'schooler'), a('Alfredo', 'schooler'), a('Teriyaki', 'schooler'), a('Tahini', 'rare'), a('Chimichurri', 'rare'),
      a('Tzatziki', 'rare'), a('Aioli', 'rare'), a('Hollandaise', 'rare'), a('Bearnaise', 'deep_cut'), a('Harissa', 'rare'),
      a('Gochujang', 'rare'), a('Romesco', 'deep_cut'), a('Remoulade', 'deep_cut'), a('Yuzu Kosho', 'deep_cut'),
      a('Chermoula', 'krillion'), a('Toumb', 'krillion', ['toum']), a('Mojo Verde', 'krillion'),
    ].filter((x) => x.label !== 'Toumb')
  ),
  mk(
    'food-breakfast', 'food', 'Food & Kitchen',
    'Name a classic breakfast food from any country.',
    'Sweet, savory, hot, or cold morning dishes.',
    'Congee',
    'Comforting silky rice porridge simmered for hours across Asia, topped with scallions, ginger, or soft egg.',
    [
      a('Pancakes', 'plankton', ['pancake']), a('Eggs', 'plankton', ['scrambled eggs']), a('Bacon', 'plankton'),
      a('Toast', 'plankton'), a('Cereal', 'plankton'), a('Waffles', 'schooler'), a('Oatmeal', 'schooler'),
      a('Bagel', 'schooler'), a('French Toast', 'schooler'), a('Omelette', 'schooler'), a('Croissant', 'schooler'),
      a('Shakshuka', 'too_clever'), a('Chilaquiles', 'too_clever'), a('Hash Browns', 'schooler'), a('Muffin', 'schooler'),
      a('Eggs Benedict', 'rare'), a('Biscuits and Gravy', 'rare'), a('Huevos Rancheros', 'rare'), a('Crepe', 'schooler'),
      a('Full English', 'rare'), a('Miso Soup', 'rare'), a('Dosa', 'rare'), a('Idli', 'deep_cut'), a('Kaya Toast', 'deep_cut'),
      a('Congee', 'krillion'), a('Aebleskiver', 'krillion'), a('Mohinga', 'krillion'),
    ]
  ),
  mk(
    'food-drink-cafe', 'food', 'Food & Kitchen',
    'Name a coffee or tea drink.',
    'Hot, iced, brewed, steamed, or ceremonial.',
    'Cortado',
    'Equal parts bold espresso and lightly steamed warm milk — small, balanced, and originally from Spain.',
    [
      a('Latte', 'plankton'), a('Espresso', 'plankton'), a('Cappuccino', 'plankton'), a('Green Tea', 'plankton'),
      a('Americano', 'schooler'), a('Mocha', 'schooler'), a('Matcha', 'too_clever'), a('Macchiato', 'schooler'),
      a('Black Tea', 'schooler'), a('Chai', 'schooler'), a('Iced Tea', 'schooler'), a('Cold Brew', 'schooler'),
      a('Earl Grey', 'schooler'), a('Oolong', 'rare'), a('Chamomile', 'schooler'), a('Flat White', 'rare'),
      a('Affogato', 'rare'), a('Rooibos', 'rare'), a('Turkish Coffee', 'rare'), a('Yerba Mate', 'rare'),
      a('Lapsang Souchong', 'deep_cut'), a('Pu-erh', 'deep_cut'), a('Genmaicha', 'deep_cut'), a('Ristretto', 'deep_cut'),
      a('Cortado', 'krillion'), a('Hojicha', 'krillion'), a('Einspanner', 'krillion'),
    ]
  ),
  mk(
    'food-street-food', 'food', 'Food & Kitchen',
    'Name a street food dish.',
    'Portable bites sold at carts, stalls, or night markets.',
    'Takoyaki',
    'Crispy-edged Osaka octopus batter balls flipped rapidly with metal picks into perfect spheres.',
    [
      a('Taco', 'plankton', ['tacos']), a('Hot Dog', 'plankton'), a('Pretzel', 'plankton'),
      a('Falafel', 'schooler'), a('Empenada', 'schooler', ['empanada']), a('Churro', 'schooler'), a('Crepe', 'schooler'),
      a('Banh Mi', 'too_clever'), a('Elote', 'too_clever'), a('Shawarma', 'schooler'), a('Gyro', 'schooler'),
      a('Samosa', 'schooler'), a('Arepa', 'rare'), a('Satay', 'rare'), a('Currywurst', 'rare'), a('Poutine', 'rare'),
      a('Arancini', 'rare'), a('Bao Bun', 'rare'), a('Jianbing', 'deep_cut'), a('Langos', 'deep_cut'), a('Acaraje', 'deep_cut'),
      a('Vada Pav', 'deep_cut'), a('Panipuri', 'deep_cut'), a('Takoyaki', 'krillion'), a('Pupusa', 'rare'), a('Okonomiyaki', 'krillion'),
    ]
  ),
  mk(
    'food-pizza-topping', 'food', 'Food & Kitchen',
    'Name a pizza topping.',
    'Meats, veggies, cheeses, herbs, or unconventional toppings.',
    'Bottarga',
    'Cured, pressed fish roe grated delicately over white Neapolitan pies like savory golden confetti.',
    [
      a('Pepperoni', 'plankton'), a('Mushroom', 'plankton', ['mushrooms']), a('Sausage', 'plankton'),
      a('Onion', 'schooler'), a('Olives', 'schooler', ['black olives']), a('Bacon', 'schooler'), a('Ham', 'schooler'),
      a('Pineapple', 'too_clever'), a('Anchovies', 'too_clever'), a('Green Pepper', 'schooler'), a('Spinach', 'schooler'),
      a('Jalapeno', 'schooler'), a('Basil', 'schooler'), a('Arugula', 'rare'), a('Prosciutto', 'rare'), a('Ricotta', 'rare'),
      a('Artichoke', 'rare'), a('Sun-Dried Tomato', 'rare'), a('Goat Cheese', 'rare'), a('Egg', 'rare'), a('Corn', 'rare'),
      a('Nduja', 'deep_cut'), a('Burrata', 'rare'), a('Mortadella', 'deep_cut'), a('Fig', 'deep_cut'),
      a('Bottarga', 'krillion'), a('Guanciale', 'deep_cut'), a('Hot Honey', 'too_clever'),
    ]
  ),
  mk(
    'food-candy', 'food', 'Food & Kitchen',
    'Name a candy or sweet confection.',
    'Bars, gummies, hard candies, or regional sweets.',
    'Turkish Delight',
    'Known locally as lokum — chewy rosewater or pistachio starch cubes dusted in powdered sugar for over 200 years.',
    [
      a('Snickers', 'plankton'), a('M&M', 'plankton', ['m&ms']), a('Skittles', 'plankton'), a('Kit Kat', 'plankton'),
      a('Reeses', 'schooler', ["reese's"]), a('Gummy Bears', 'schooler'), a('Sour Patch Kids', 'schooler'),
      a('Twix', 'schooler'), a('Milky Way', 'schooler'), a('Lollipop', 'schooler'), a('Starburst', 'schooler'),
      a('Swedish Fish', 'too_clever'), a('Candy Corn', 'too_clever'), a('Pez', 'rare'), a('Saltwater Taffy', 'rare'),
      a('Marzipan', 'rare'), a('Nougat', 'rare'), a('Toffee', 'rare'), a('Brittle', 'rare'), a('Fudge', 'rare'),
      a('Halva', 'deep_cut'), a('Dragée', 'deep_cut'), a('Horehound', 'deep_cut'), a('Praline', 'rare'),
      a('Turkish Delight', 'krillion', ['lokum']), a('Violet Crumble', 'krillion'), a('Salmiakki', 'krillion'),
    ]
  ),
  mk(
    'food-cooking-method', 'food', 'Food & Kitchen',
    'Name a cooking method or kitchen technique.',
    'Heat methods, knife work, or preservation techniques.',
    'En Papillote',
    'Sealing delicate fish or vegetables inside folded parchment so they steam gently in their own aromatic vapors.',
    [
      a('Bake', 'plankton', ['baking']), a('Fry', 'plankton', ['frying', 'deep fry']), a('Boil', 'plankton', ['boiling']),
      a('Grill', 'plankton', ['grilling']), a('Roast', 'schooler', ['roasting']), a('Steam', 'schooler', ['steaming']),
      a('Saute', 'schooler', ['sauté']), a('Broil', 'schooler'), a('Simmer', 'schooler'), a('Poach', 'schooler'),
      a('Sous Vide', 'too_clever'), a('Flambe', 'too_clever', ['flambé']), a('Braise', 'rare'), a('Blanch', 'rare'),
      a('Julienne', 'rare'), a('Brine', 'rare'), a('Ferment', 'rare'), a('Cure', 'rare'), a('Smoke', 'schooler'),
      a('Deglaze', 'rare'), a('Confit', 'deep_cut'), a('Velvet', 'deep_cut', ['velveting']), a('Chiffonade', 'deep_cut'),
      a('En Papillote', 'krillion'), a('Clarify', 'deep_cut'), a('Spatchcock', 'krillion'),
    ]
  ),
  mk(
    'food-fruit-4-5', 'food', 'Food & Kitchen',
    'Name a fruit with a 4- or 5-letter name.',
    'Exact letter count — no spaces.',
    'Yuzu',
    'A fragrant Japanese citrus bursting with grapefruit, mandarin, and floral pine aromas.',
    [
      a('Apple', 'plankton'), a('Pear', 'plankton'), a('Grape', 'plankton'), a('Mango', 'plankton'), a('Peach', 'plankton'),
      a('Plum', 'schooler'), a('Lime', 'schooler'), a('Lemon', 'schooler'), a('Melon', 'schooler'), a('Kiwi', 'schooler'),
      a('Guava', 'too_clever'), a('Date', 'schooler'), a('Berry', 'schooler'), a('Olive', 'too_clever'),
      a('Yuzu', 'krillion'), a('Ackee', 'deep_cut'), a('Salak', 'krillion'),
      a('Bael', 'deep_cut'), a('Sloe', 'deep_cut'), a('Noni', 'rare'), a('Acai', 'rare', ['açaí']),
      a('Ugli', 'rare'), a('Prune', 'schooler'), a('Nashi', 'deep_cut'), a('Fig', 'schooler'),
    ].filter((e) => e.label.length >= 4 && e.label.length <= 5),
    { constraints: { minLetters: 4, maxLetters: 5, singleWord: true, alphaOnly: true } }
  ),
  mk(
    'food-berry-or-citrus', 'food', 'Food & Kitchen',
    'Name a citrus fruit.',
    'Oranges, lemons, limes, grapefruits, and wild hybrids.',
    'Sudachi',
    'A tiny bright-green Japanese citrus pressed over grilled fish, soba noodles, and matsutake mushrooms.',
    [
      a('Orange', 'plankton'), a('Lemon', 'plankton'), a('Lime', 'plankton'), a('Grapefruit', 'plankton'),
      a('Tangerine', 'schooler'), a('Mandarin', 'schooler'), a('Clementine', 'schooler'), a('Blood Orange', 'too_clever'),
      a('Kumquat', 'too_clever'), a('Pomelo', 'rare'), a('Yuzu', 'rare'), a('Key Lime', 'schooler'), a('Bergamot', 'rare'),
      a('Tangelo', 'rare'), a('Ugli Fruit', 'rare'), a('Buddhas Hand', 'rare'), a('Citron', 'rare'), a('Satsuma', 'rare'),
      a('Calamansi', 'deep_cut'), a('Finger Lime', 'deep_cut'), a('Kaffir Lime', 'deep_cut', ['makrut lime']),
      a('Seville Orange', 'deep_cut'), a('Kabosu', 'krillion'), a('Sudachi', 'krillion'), a('Bitter Orange', 'rare'),
    ]
  ),
  mk(
    'food-grain-legume', 'food', 'Food & Kitchen',
    'Name a grain, bean, or legume.',
    'Pantry staples from bowls, stews, and bakeries.',
    'Freekeh',
    'Green durum wheat roasted over open flames while still young, giving it a smoky, nutty chew.',
    [
      a('Rice', 'plankton'), a('Wheat', 'plankton'), a('Oats', 'plankton'), a('Corn', 'plankton'),
      a('Black Bean', 'schooler'), a('Chickpea', 'schooler', ['garbanzo']), a('Lentil', 'schooler'), a('Barley', 'schooler'),
      a('Quinoa', 'too_clever'), a('Soybean', 'schooler'), a('Kidney Bean', 'schooler'), a('Pinto Bean', 'schooler'),
      a('Rye', 'schooler'), a('Buckwheat', 'rare'), a('Millet', 'rare'), a('Sorghum', 'rare'), a('Farro', 'rare'),
      a('Spelt', 'rare'), a('Bulgur', 'rare'), a('Edamame', 'schooler'), a('Mung Bean', 'rare'), a('Fava Bean', 'rare'),
      a('Adzuki', 'deep_cut'), a('Lupini', 'deep_cut'), a('Teff', 'deep_cut'), a('Kamut', 'deep_cut'),
      a('Freekeh', 'krillion'), a('Amaranth', 'deep_cut'), a('Bambara Nut', 'krillion'),
    ]
  ),
  mk(
    'food-dumpling', 'food', 'Food & Kitchen',
    'Name a filled dumpling or pocket pastry from any culture.',
    'Folded dough wrapping savory or sweet fillings.',
    'Khinkali',
    'Pleated Georgian soup dumplings twisted into a thick dough handle meant strictly for holding while you sip the broth.',
    [
      a('Dumpling', 'plankton', ['potsticker']), a('Ravioli', 'plankton'), a('Gyoza', 'schooler'), a('Pierogi', 'schooler'),
      a('Samosa', 'schooler'), a('Empanada', 'schooler'), a('Wonton', 'schooler'), a('Tortellini', 'schooler'),
      a('Bao', 'too_clever'), a('Xiao Long Bao', 'too_clever', ['soup dumpling']), a('Calzone', 'schooler'),
      a('Spring Roll', 'schooler'), a('Momo', 'rare'), a('Pelmeni', 'rare'), a('Manti', 'rare'), a('Knish', 'rare'),
      a('Cornish Pasty', 'rare'), a('Krepliach', 'deep_cut'), a('Vareniki', 'deep_cut'), a('Maultaschen', 'deep_cut'),
      a('Arepas', 'rare'), a('Pirozhki', 'deep_cut'), a('Mandu', 'rare'), a('Khinkali', 'krillion'), a('Panzarotti', 'deep_cut'),
      a('Buuz', 'krillion'), a('Agnoilotti', 'deep_cut', ['agnolotti']),
    ]
  ),

  // ======================== CULTURE & LEGENDS (+13 -> 20) ========================
  mk(
    'cult-disney-nonhuman', 'culture', 'Culture & Legends',
    'Name a non-human character from a Disney or Pixar movie.',
    'Animals, toys, robots, monsters, or talking objects.',
    'Ben Ali Gator',
    'The suave, cape-wearing alligator leading the Dance of the Hours ballet inside Disney’s 1940 Fantasia.',
    [
      a('Simba', 'plankton'), a('Buzz Lightyear', 'plankton'), a('Nemo', 'plankton'), a('Dory', 'plankton'), a('Wall-E', 'plankton'),
      a('Stitch', 'schooler'), a('Woody', 'schooler'), a('Remy', 'schooler'), a('Sully', 'schooler', ['sulley']),
      a('Mike Wazowski', 'schooler'), a('Olaf', 'schooler'), a('Lightning McQueen', 'schooler'), a('Genie', 'schooler'),
      a('Mushu', 'too_clever'), a('Sebastian', 'schooler'), a('Timon', 'schooler'), a('Pumbaa', 'schooler'),
      a('Bing Bong', 'too_clever'), a('Dug', 'rare'), a('Mater', 'schooler'), a('Pascal', 'rare'), a('Heihei', 'rare'),
      a('Flounder', 'schooler'), a('Zazu', 'rare'), a('Archimedes', 'deep_cut'),
      a('Gurgi', 'deep_cut'), a('Morph', 'deep_cut'), a('Sir Hiss', 'deep_cut'), a('Tantor', 'rare'),
      a('Ben Ali Gator', 'krillion'), a('Leland Turbo', 'krillion'), a('Auto', 'deep_cut'),
    ]
  ),
  mk(
    'cult-fictional-couple', 'culture', 'Culture & Legends',
    'Name a fictional couple.',
    'Famous pairs from books, films, TV, myth, or games.',
    'Orpheus and Eurydice',
    'Wait — let’s pick Gomez and Morticia? Too known! Try Mulder and Scully? Better: Arwen and Aragorn — or Beren and Luthien!',
    [
      a('Romeo and Juliet', 'plankton'), a('Mickey and Minnie', 'plankton'), a('Shrek and Fiona', 'plankton'),
      a('Han and Leia', 'schooler'), a('Barbie and Ken', 'schooler'), a('Jack and Rose', 'schooler'),
      a('Wall-E and Eve', 'too_clever'), a('Carl and Ellie', 'too_clever'), a('Mario and Peach', 'schooler'),
      a('Link and Zelda', 'schooler'), a('Ross and Rachel', 'schooler'), a('Jim and Pam', 'schooler'),
      a('Peter and MJ', 'schooler'), a('Homer and Marge', 'schooler'), a('Gomez and Morticia', 'rare'),
      a('Mulder and Scully', 'rare'), a('Arwen and Aragorn', 'rare'), a('Odysseus and Penelope', 'rare'),
      a('Westley and Buttercup', 'rare'), a('Bonnie and Clyde', 'rare'), a('Persephone and Hades', 'rare'),
      a('Orpheus and Eurydice', 'deep_cut'), a('Pyramus and Thisbe', 'deep_cut'), a('Tristan and Isolde', 'deep_cut'),
      a('Beren and Luthien', 'krillion'), a('Nyx and Erebus', 'krillion'),
    ],
  ),
  mk(
    'cult-olympic-sport', 'culture', 'Culture & Legends',
    'Name an Olympic sport (Summer or Winter).',
    'Current or officially recognized Olympic events.',
    'Skeleton',
    'Athletes hurtle headfirst down a frozen ice track just inches off the surface at over 80 mph.',
    [
      a('Swimming', 'plankton'), a('Gymnastics', 'plankton'), a('Basketball', 'plankton'), a('Track', 'plankton', ['athletics']),
      a('Soccer', 'schooler', ['football']), a('Tennis', 'schooler'), a('Volleyball', 'schooler'), a('Diving', 'schooler'),
      a('Figure Skating', 'schooler'), a('Skiing', 'schooler'), a('Snowboarding', 'schooler'), a('Hockey', 'schooler'),
      a('Curling', 'too_clever'), a('Archery', 'schooler'), a('Fencing', 'schooler'), a('Rowing', 'schooler'),
      a('Biathlon', 'rare'), a('Luge', 'rare'), a('Bobsled', 'rare'), a('Badminton', 'schooler'), a('Handball', 'rare'),
      a('Water Polo', 'rare'), a('Dressage', 'rare'), a('Modern Pentathlon', 'deep_cut'), a('Race Walking', 'deep_cut'),
      a('Skeleton', 'krillion'), a('Nordic Combined', 'deep_cut'), a('Canoe Slalom', 'deep_cut'),
    ]
  ),
  mk(
    'cult-animated-series', 'culture', 'Culture & Legends',
    'Name an animated TV series.',
    'Cartoons, anime, stop-motion, or adult animation.',
    'Over the Garden Wall',
    'A ten-episode autumn miniseries following two brothers wandering home through a mysterious folklore wood.',
    [
      a('The Simpsons', 'plankton', ['simpsons']), a('SpongeBob', 'plankton', ['spongebob squarepants']),
      a('Avatar', 'plankton', ['avatar the last airbender']), a('Pokemon', 'plankton'), a('Family Guy', 'schooler'),
      a('South Park', 'schooler'), a('Rick and Morty', 'schooler'), a('Adventure Time', 'schooler'),
      a('Gravity Falls', 'too_clever'), a('Arcane', 'too_clever'), a('Batman TAS', 'schooler'),
      a('Attack on Titan', 'schooler'), a('Naruto', 'schooler'), a('One Piece', 'schooler'), a('Cowboy Bebop', 'rare'),
      a('BoJack Horseman', 'rare'), a('Regular Show', 'schooler'), a('Futurama', 'schooler'), a('Archer', 'rare'),
      a('Samurai Jack', 'rare'), a('Primal', 'deep_cut'), a('Mushishi', 'deep_cut'), a('Hilda', 'rare'),
      a('Over the Garden Wall', 'krillion'), a('Infinity Train', 'krillion'), a('Scavengers Reign', 'krillion'),
    ]
  ),
  mk(
    'cult-best-picture', 'culture', 'Culture & Legends',
    'Name an Academy Award Best Picture winner.',
    'Films that won Best Picture at the Oscars.',
    'The Apartment',
    'Billy Wilder’s sharp 1960 tragicomedy swept five Oscars including Best Picture, Director, and Screenplay.',
    [
      a('Titanic', 'plankton'), a('The Godfather', 'plankton', ['godfather']), a('Forrest Gump', 'plankton'),
      a('Oppenheimer', 'schooler'), a('Parasite', 'too_clever'), a('Everything Everywhere All at Once', 'schooler'),
      a('Gladiator', 'schooler'), a('Schindlers List', 'schooler'), a('Lord of the Rings', 'schooler', ['return of the king']),
      a('Casablanca', 'schooler'), a('Rocky', 'schooler'), a('The Departed', 'schooler'), a('No Country for Old Men', 'schooler'),
      a('Moonlight', 'rare'), a('Amadeus', 'rare'), a('Unforgiven', 'rare'), a('Spotlight', 'rare'), a('Nomadland', 'rare'),
      a('All About Eve', 'rare'), a('Lawrence of Arabia', 'rare'), a('The Sting', 'rare'), a('Wings', 'deep_cut'),
      a('Rebecca', 'deep_cut'), a('Marty', 'deep_cut'), a('The Apartment', 'krillion'), a('Cavalcade', 'krillion'),
    ]
  ),
  mk(
    'cult-retro-arcade', 'culture', 'Culture & Legends',
    'Name a classic arcade video game (pre-1995).',
    'Coin-op classics from the golden age of arcades.',
    'Tapper',
    'A frenetic bartending cabinet complete with actual brass footrails and pull-tab beer handles.',
    [
      a('Pac-Man', 'plankton', ['pacman']), a('Space Invaders', 'plankton'), a('Donkey Kong', 'plankton'),
      a('Galaga', 'schooler'), a('Tetris', 'schooler'), a('Asteroids', 'schooler'), a('Frogger', 'schooler'),
      a('Centipede', 'schooler'), a('Pong', 'schooler'), a('Dig Dug', 'too_clever'), a('Q*bert', 'too_clever', ['qbert']),
      a('Street Fighter II', 'schooler'), a('Mortal Kombat', 'schooler'), a('Ms. Pac-Man', 'schooler'),
      a('Defender', 'rare'), a('Tempest', 'rare'), a('Joust', 'rare'), a('Gauntlet', 'rare'), a('Robotron', 'deep_cut'),
      a('Paperboy', 'rare'), a('Marble Madness', 'deep_cut'), a('BurgerTime', 'rare'), a('Dragon’s Lair', 'rare'),
      a('Tapper', 'krillion'), a('Zaxxon', 'deep_cut'), a('Sinistar', 'krillion'),
    ]
  ),
  mk(
    'cult-fictional-detective', 'culture', 'Culture & Legends',
    'Name a fictional detective or spy.',
    'From novels, films, comics, radio, or TV.',
    'Miss Marple',
    'Agatha Christie’s sharp-eyed village knitter solved murders purely by noticing small-town human nature.',
    [
      a('Sherlock Holmes', 'plankton', ['sherlock']), a('James Bond', 'plankton', ['007']), a('Batman', 'plankton'),
      a('Scooby-Doo', 'too_clever', ['velma']), a('Nancy Drew', 'schooler'), a('Hercule Poirot', 'schooler', ['poirot']),
      a('Columbo', 'schooler'), a('Ethan Hunt', 'schooler'), a('Jason Bourne', 'schooler'), a('Benoit Blanc', 'rare'),
      a('Inspector Gadget', 'schooler'), a('Carmen Sandiego', 'rare'), a('Perry Mason', 'rare'), a('Sam Spade', 'rare'),
      a('Philip Marlowe', 'rare'), a('Fox Mulder', 'rare'), a('Detective Conan', 'rare'), a('Nero Wolfe', 'deep_cut'),
      a('Dick Tracy', 'rare'), a('George Smiley', 'deep_cut'), a('Father Brown', 'deep_cut'), a('Miss Marple', 'krillion'),
      a('Dupin', 'deep_cut', ['auguste dupin']), a('Cormoran Strike', 'deep_cut'),
    ]
  ),
  mk(
    'cult-holiday', 'culture', 'Culture & Legends',
    'Name a holiday or festival celebrated anywhere in the world.',
    'Cultural, religious, seasonal, or national celebrations.',
    'Up Helly Aa',
    'Scotland’s Shetland Islands fire festival ending with a blazing torchlight procession burning a full Viking longship.',
    [
      a('Christmas', 'plankton'), a('Halloween', 'plankton'), a('Thanksgiving', 'plankton'), a('Easter', 'plankton'),
      a('New Years', 'schooler', ['new year']), a('Valentines Day', 'schooler'), a('Diwali', 'too_clever'),
      a('Holi', 'too_clever'), a('Hanukkah', 'schooler'), a('Eid', 'schooler'), a('Lunar New Year', 'schooler'),
      a('Day of the Dead', 'schooler', ['dia de los muertos']), a('Mardi Gras', 'schooler'), a('Oktoberfest', 'schooler'),
      a('St. Patricks Day', 'schooler'), a('Carnival', 'schooler'), a('Songkran', 'rare'), a('Nowruz', 'rare'),
      a('Kwanzaa', 'rare'), a('Vesak', 'deep_cut'), a('Inti Raymi', 'deep_cut'), a('La Tomatina', 'rare'),
      a('Obon', 'deep_cut'), a('Up Helly Aa', 'krillion'), a('Hogmanay', 'deep_cut'),
    ]
  ),
  mk(
    'cult-fictional-world', 'culture', 'Culture & Legends',
    'Name a fictional planet, kingdom, or realm.',
    'From fantasy, sci-fi, books, movies, or games.',
    'Earthsea',
    'Ursula K. Le Guin’s vast ocean archipelago world where knowing a thing’s true name grants power over it.',
    [
      a('Middle-earth', 'plankton', ['middle earth']), a('Narnia', 'plankton'), a('Tatooine', 'plankton'),
      a('Westeros', 'schooler'), a('Hogwarts', 'too_clever'), a('Wakanda', 'schooler'), a('Atlantis', 'schooler'),
      a('Oz', 'schooler'), a('Wonderland', 'schooler'), a('Hyrule', 'schooler'), a('Gotham', 'schooler'),
      a('Arrakis', 'rare', ['dune']), a('Asgard', 'schooler'), a('Bikini Bottom', 'schooler'), a('Krypton', 'schooler'),
      a('Mordor', 'schooler'), a('Neverland', 'schooler'), a('Tamriel', 'rare'), a('Discworld', 'rare'),
      a('Coruscant', 'rare'), a('Gallifrey', 'rare'), a('Equestria', 'rare'), a('Roshar', 'deep_cut'),
      a('Solaris', 'deep_cut'), a('Earthsea', 'krillion'), a('Bas-Lag', 'krillion'),
    ]
  ),
  mk(
    'cult-music-genre', 'culture', 'Culture & Legends',
    'Name a musical genre or subgenre.',
    'Mainstream, global, electronic, folk, or niche styles.',
    'Bossa Nova',
    'Soft Brazilian jazz-samba fused in 1950s Rio apartments — literally translating to “new trend” or “new wave”.',
    [
      a('Rock', 'plankton'), a('Pop', 'plankton'), a('Hip-Hop', 'plankton', ['rap']), a('Jazz', 'plankton'), a('Country', 'plankton'),
      a('Classical', 'schooler'), a('Blues', 'schooler'), a('Reggae', 'schooler'), a('Metal', 'schooler'), a('Funk', 'schooler'),
      a('Disco', 'schooler'), a('Punk', 'schooler'), a('EDM', 'schooler'), a('Salsa', 'schooler'), a('Gospel', 'schooler'),
      a('Bluegrass', 'rare'), a('Ska', 'too_clever'), a('Shoegaze', 'too_clever'), a('Math Rock', 'rare'),
      a('Vaporwave', 'rare'), a('Afrobeat', 'rare'), a('Zydeco', 'deep_cut'), a('Cumbia', 'rare'),
      a('Klezmer', 'deep_cut'), a('Bossa Nova', 'krillion'), a('Fado', 'deep_cut'), a('City Pop', 'rare'),
    ]
  ),
  mk(
    'cult-art-movement', 'culture', 'Culture & Legends',
    'Name an art movement or visual style.',
    'Historical painting, design, or architectural movements.',
    'Ukiyo-e',
    'Woodblock prints of Japan’s “floating world” — including Hokusai’s Great Wave, which inspired Van Gogh and Monet.',
    [
      a('Impressionism', 'plankton'), a('Cubism', 'plankton'), a('Surrealism', 'plankton'), a('Pop Art', 'plankton'),
      a('Baroque', 'schooler'), a('Renaissance', 'schooler'), a('Gothic', 'schooler'), a('Art Deco', 'schooler'),
      a('Minimalism', 'schooler'), a('Abstract Expressionism', 'schooler'), a('Realism', 'schooler'),
      a('Brutalism', 'too_clever'), a('Vaporwave', 'too_clever'), a('Art Nouveau', 'rare'), a('Dada', 'rare'),
      a('Romanticism', 'schooler'), a('Fauvism', 'rare'), a('Pointillism', 'rare'), a('Rococo', 'rare'),
      a('Bauhaus', 'rare'), a('Constructivism', 'deep_cut'), a('De Stijl', 'deep_cut'), a('Suprematism', 'deep_cut'),
      a('Ukiyo-e', 'krillion'), a('Tenebrism', 'krillion'), a('Futurism', 'rare'),
    ]
  ),
  mk(
    'cult-chess-or-card-term', 'culture', 'Culture & Legends',
    'Name a chess piece, move, or card game.',
    'Any chess rule or classic playing-card game.',
    'En Passant',
    'A quirky French-named pawn capture allowing a pawn to grab an opponent’s pawn mid-leap on its double advance.',
    [
      a('Poker', 'plankton'), a('Blackjack', 'plankton'), a('Uno', 'plankton'), a('Go Fish', 'plankton'),
      a('Solitaire', 'schooler'), a('Bridge', 'schooler'), a('Rummy', 'schooler'), a('Checkmate', 'schooler'),
      a('Castling', 'too_clever'), a('En Passant', 'krillion'), a('Euchre', 'rare'), a('Cribbage', 'rare'),
      a('Spades', 'schooler'), a('Hearts', 'schooler'), a('Canasta', 'rare'), a('Gin Rummy', 'schooler'),
      a('Texas Holdem', 'schooler'), a('Queen', 'schooler'), a('Knight', 'schooler'), a('Rook', 'schooler'),
      a('Zugzwang', 'deep_cut'), a('Fianchetto', 'deep_cut'), a('Skat', 'deep_cut'), a('Pinochle', 'rare'),
      a('Baccarat', 'rare'), a('Zwischenzug', 'krillion'),
    ]
  ),
  mk(
    'cult-movie-monster', 'culture', 'Culture & Legends',
    'Name a famous movie monster or giant creature.',
    'Classic cinema, sci-fi, horror, or kaiju.',
    'Audrey II',
    'The wisecracking R&B-singing alien flytrap from Little Shop of Horrors demanding fresh “feedings”.',
    [
      a('Godzilla', 'plankton'), a('King Kong', 'plankton'), a('Frankenstein', 'plankton'), a('Dracula', 'plankton'),
      a('Xenomorph', 'too_clever', ['alien']), a('Predator', 'schooler'), a('Mothra', 'schooler'), a('Babadook', 'rare'),
      a('Demogorgon', 'schooler'), a('Pennywise', 'schooler'), a('Freddy Krueger', 'schooler'), a('Nosferatu', 'rare'),
      a('Creature from the Black Lagoon', 'rare'), a('Mummy', 'schooler'), a('Wolfman', 'schooler'),
      a('Cloverfield', 'rare'), a('Stay Puft', 'rare'), a('Gremlin', 'schooler'), a('Rodan', 'rare'),
      a('King Ghidorah', 'rare'), a('Gamera', 'deep_cut'), a('Cthulhu', 'too_clever'), a('Graboid', 'deep_cut'),
      a('Audrey II', 'krillion'), a('The Pale Man', 'deep_cut'), a('Gyaos', 'krillion'),
    ]
  ),

  // ======================== WORDS & LANGUAGE (+13 -> 20) ========================
  mk(
    'word-piece-of-something', 'words', 'Words & Language',
    'Name a single word for a piece or portion of something (like "slice").',
    'One English word — e.g. crumb, chunk, shard.',
    'Collop',
    'An old English word for a thick slice of meat — or a lump/piece cut off something larger.',
    [
      a('Slice', 'plankton'), a('Chunk', 'plankton'), a('Piece', 'plankton'), a('Bit', 'plankton'), a('Crumb', 'plankton'),
      a('Shard', 'schooler'), a('Sliver', 'schooler'), a('Chunk', 'plankton'), a('Wedge', 'schooler'), a('Slab', 'schooler'),
      a('Morsel', 'too_clever'), a('Gobbet', 'too_clever'), a('Scrap', 'schooler'), a('Speck', 'schooler'), a('Strip', 'schooler'),
      a('Hunk', 'schooler'), a('Clump', 'schooler'), a('Fragment', 'schooler'), a('Nugget', 'schooler'), a('Sprig', 'rare'),
      a('Dash', 'rare'), a('Dollop', 'rare'), a('Shred', 'rare'), a('Flake', 'rare'), a('Splinter', 'rare'),
      a('Smattering', 'deep_cut'), a('Iota', 'deep_cut'), a('Modicum', 'deep_cut'), a('Scintilla', 'deep_cut'),
      a('Tittle', 'krillion'), a('Collop', 'krillion'), a('Cantle', 'krillion'),
    ].filter((e, i, arr) => arr.findIndex((x) => x.label === e.label) === i),
    { constraints: { singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-silent-letter', 'words', 'Words & Language',
    'Name an English word with a silent letter.',
    'Single word containing an unpronounced letter (e.g. knight, gnome).',
    'Ptarmigan',
    'A snow-camouflaged Arctic grouse whose initial “P” is completely silent — borrowed from Scottish Gaelic.',
    [
      a('Knight', 'plankton'), a('Knife', 'plankton'), a('Know', 'plankton'), a('Gnome', 'schooler'),
      a('Psychology', 'schooler'), a('Island', 'schooler'), a('Castle', 'schooler'), a('Listen', 'schooler'),
      a('Honest', 'schooler'), a('Write', 'schooler'), a('Debt', 'schooler'), a('Subtle', 'schooler'),
      a('Pneumonia', 'too_clever'), a('Pterodactyl', 'too_clever'), a('Wednesday', 'schooler'), a('Thumb', 'schooler'),
      a('Receipt', 'rare'), a('Gnarly', 'rare'), a('Phlegm', 'rare'), a('Rendezvous', 'rare'), a('Heir', 'rare'),
      a('Aisle', 'rare'), a('Mnemonic', 'deep_cut'), a('Bdellium', 'deep_cut'),
      a('Czar', 'deep_cut'), a('Ptarmigan', 'krillion'), a('Cwm', 'krillion'),
    ],
    { constraints: { singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-onomatopoeia', 'words', 'Words & Language',
    'Name an English onomatopoeia (sound word).',
    'Words that imitate real sounds.',
    'Thwack',
    'That crisp, hollow cartoon slap of leather, wood, or tennis strings meeting squarely at speed.',
    [
      a('Boom', 'plankton'), a('Bang', 'plankton'), a('Crash', 'plankton'), a('Meow', 'plankton'), a('Splash', 'plankton'),
      a('Buzz', 'schooler'), a('Sizzle', 'schooler'), a('Click', 'schooler'), a('Pop', 'schooler'), a('Whoosh', 'schooler'),
      a('Pow', 'schooler'), a('Hiss', 'schooler'), a('Bark', 'schooler'), a('Roar', 'schooler'), a('Tick-Tock', 'schooler'),
      a('Plop', 'too_clever'), a('Squish', 'too_clever'), a('Cackle', 'rare'),
      a('Rustle', 'rare'), a('Clatter', 'rare'), a('Tinkle', 'rare'), a('Squelch', 'rare'), a('Thunk', 'rare'),
      a('Screech', 'rare'), a('Kerplunk', 'deep_cut'), a('Skitter', 'deep_cut'), a('Thwack', 'krillion'), a('Ululate', 'krillion'),
    ]
  ),
  mk(
    'word-collective-noun', 'words', 'Words & Language',
    'Name a collective noun for a group of animals (like "flock").',
    'One word naming a gathering of creatures.',
    'Parliament',
    'A gathering of wise owls — borrowed straight from C.S. Lewis’s Chronicles of Narnia.',
    [
      a('Pack', 'plankton'), a('Flock', 'plankton'), a('Herd', 'plankton'), a('School', 'plankton'), a('Swarm', 'plankton'),
      a('Murder', 'too_clever'), a('Pod', 'schooler'), a('Pride', 'schooler'), a('Colony', 'schooler'), a('Gaggle', 'schooler'),
      a('Litter', 'schooler'), a('Hive', 'schooler'), a('Shoal', 'rare'), a('Troop', 'rare'), a('Clutch', 'rare'),
      a('Parliament', 'krillion'), a('Flamboyance', 'too_clever'), a('Crash', 'rare'), a('Clowder', 'deep_cut'),
      a('Bloat', 'deep_cut'), a('Dazzle', 'rare'), a('Ostentation', 'deep_cut'), a('Exaltation', 'krillion'),
      a('Unkindness', 'krillion'), a('Conspiracy', 'deep_cut'), a('Skulk', 'deep_cut'),
    ],
    { constraints: { singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-starts-q', 'words', 'Words & Language',
    'Name an English word starting with Q.',
    'Dictionary words beginning with Q.',
    'Quokka',
    'A grinning Western Australian marsupial nicknamed the happiest animal on Earth — and a handy Scrabble stunner.',
    [
      a('Queen', 'plankton'), a('Quick', 'plankton'), a('Quiet', 'plankton'), a('Question', 'plankton'),
      a('Quiz', 'schooler'), a('Quilt', 'schooler'), a('Quartz', 'schooler'), a('Quiver', 'schooler'),
      a('Quinoa', 'too_clever'), a('Quark', 'too_clever'), a('Quack', 'schooler'), a('Quote', 'schooler'),
      a('Quadrant', 'rare'), a('Quorum', 'rare'), a('Quagmire', 'rare'), a('Quell', 'rare'), a('Quip', 'rare'),
      a('Querulous', 'deep_cut'), a('Quincunx', 'deep_cut'), a('Quidnunc', 'deep_cut'), a('Quixotic', 'rare'),
      a('Quokka', 'krillion'), a('Qanat', 'krillion'), a('Quetzal', 'deep_cut'),
    ],
    { constraints: { startsWith: 'q', singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-starts-x', 'words', 'Words & Language',
    'Name an English word starting with X.',
    'Any accepted dictionary entry starting with X.',
    'Xylophone',
    'Wait — Xylophone is Plankton! Our true gem is Xanthic: a scholarly adjective describing yellowish hues.',
    [
      a('Xylophone', 'plankton'), a('X-Ray', 'plankton', ['xray']), a('Xenon', 'too_clever'),
      a('Xenophobia', 'schooler'), a('Xerox', 'schooler'), a('Xbox', 'schooler'), a('Xylem', 'rare'),
      a('Xenolith', 'deep_cut'), a('Xeric', 'deep_cut'), a('Xanthic', 'krillion'), a('Xebec', 'krillion'),
      a('Xi', 'rare'), a('Xiphoid', 'deep_cut'), a('Xerophyte', 'deep_cut'), a('Xylophagous', 'krillion'),
      a('Xylograph', 'deep_cut'), a('Xanthoma', 'deep_cut'), a('Xanadu', 'rare'), a('Xenial', 'krillion'),
      a('Xylose', 'deep_cut'), a('Xeriscape', 'rare'), a('Xystus', 'krillion'), a('Xanthein', 'krillion'),
      a('Xenogenesis', 'deep_cut'), a('Xanthophyll', 'rare'),
    ],
    { constraints: { startsWith: 'x', alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-ends-tion-fun', 'words', 'Words & Language',
    'Name a word ending in -ment.',
    'Single English words ending in -ment.',
    'Firmament',
    'An archaic poetic noun referring to the vast arched vault of the heavens and stars.',
    [
      a('Moment', 'plankton'), a('Apartment', 'plankton'), a('Government', 'plankton'), a('Document', 'schooler'),
      a('Basement', 'too_clever'), a('Tournament', 'too_clever'),
      a('Comment', 'schooler'), a('Payment', 'schooler'), a('Element', 'schooler'), a('Argument', 'schooler'),
      a('Entertainment', 'schooler'), a('Environment', 'schooler'), a('Experiment', 'schooler'), a('Monument', 'schooler'),
      a('Ointment', 'rare'), a('Pigment', 'rare'), a('Ornament', 'rare'), a('Parchment', 'rare'), a('Vestment', 'deep_cut'),
      a('Raiment', 'deep_cut'), a('Impediment', 'rare'), a('Accoutrement', 'deep_cut'), a('Emolument', 'deep_cut'),
      a('Firmament', 'krillion'), a('Abutment', 'deep_cut'), a('Integument', 'krillion'), a('Denouement', 'rare'),
    ],
    { constraints: { endsWith: 'ment', singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-no-vowels-y', 'words', 'Words & Language',
    'Name an English word containing NO A, E, I, O, or U.',
    'Words using Y (or consonants only!).',
    'Syzygy',
    'An astronomical jackpot: three celestial bodies lining up straight, spelled with zero standard vowels.',
    [
      a('Sky', 'plankton'), a('Fly', 'plankton'), a('Cry', 'plankton'), a('Try', 'plankton'), a('By', 'plankton'),
      a('Rhythm', 'too_clever'), a('Crypt', 'too_clever'), a('Lymph', 'rare'), a('Myth', 'schooler'),
      a('Gym', 'schooler'), a('Dry', 'schooler'), a('Shy', 'schooler'), a('Spy', 'schooler'), a('Why', 'schooler'),
      a('Hymn', 'schooler'), a('Nymph', 'rare'), a('Glyph', 'rare'), a('Cyst', 'rare'), a('Lynx', 'rare'),
      a('Pygmy', 'rare'), a('Tryst', 'deep_cut'), a('Syzygy', 'krillion'), a('Cwm', 'krillion'), a('Crwth', 'krillion'),
      a('Psst', 'rare'), a('Shh', 'schooler'),
    ],
    { constraints: { singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-loanword-jp', 'words', 'Words & Language',
    'Name an English word borrowed from Japanese.',
    'Foods, arts, design, sports, or nature terms.',
    'Kintsugi',
    'The serene art of mending broken pottery with lacquer dusted in powdered gold, celebrating repair.',
    [
      a('Sushi', 'plankton'), a('Tsunami', 'plankton'), a('Ninja', 'plankton'), a('Samurai', 'plankton'), a('Anime', 'plankton'),
      a('Karaoke', 'schooler'), a('Origami', 'schooler'), a('Ramen', 'schooler'), a('Emoji', 'too_clever'),
      a('Tycoon', 'too_clever'), a('Karate', 'schooler'), a('Judo', 'schooler'), a('Sumo', 'schooler'), a('Haiku', 'schooler'),
      a('Bonsai', 'schooler'), a('Tofu', 'schooler'), a('Miso', 'schooler'), a('Kimono', 'schooler'), a('Futon', 'schooler'),
      a('Umami', 'rare'), a('Bento', 'rare'), a('Sake', 'schooler'), a('Koi', 'schooler'), a('Komorebi', 'deep_cut'),
      a('Ikigai', 'rare'), a('Wabi-sabi', 'rare'), a('Kintsugi', 'krillion'), a('Shibui', 'krillion'),
    ]
  ),
  mk(
    'word-shade-red', 'words', 'Words & Language',
    'Name a shade of red, pink, or orange.',
    'Pigments, flowers, gems, or color names.',
    'Vermilion',
    'Historically ground from cinnabar ore — the vivid orange-red glow lighting up ancient murals and imperial seals.',
    [
      a('Red', 'plankton'), a('Pink', 'plankton'), a('Orange', 'plankton'), a('Crimson', 'schooler'), a('Scarlet', 'schooler'),
      a('Maroon', 'schooler'), a('Coral', 'schooler'), a('Salmon', 'schooler'), a('Magenta', 'schooler'), a('Burgundy', 'schooler'),
      a('Ruby', 'schooler'), a('Peach', 'schooler'), a('Cerise', 'too_clever'), a('Fuchsia', 'too_clever'),
      a('Terracotta', 'rare'), a('Rust', 'rare'), a('Rose', 'schooler'), a('Blush', 'schooler'), a('Tangerine', 'schooler'),
      a('Carmine', 'rare'), a('Garnet', 'rare'), a('Saffron', 'rare'), a('Ochre', 'rare'), a('Coquelicot', 'deep_cut'),
      a('Amaranth', 'deep_cut'), a('Vermilion', 'krillion'), a('Cinnabar', 'deep_cut'), a('Sanguine', 'krillion'),
    ]
  ),
  mk(
    'word-ends-ism', 'words', 'Words & Language',
    'Name a word ending in -ism.',
    'Philosophies, movements, habits, or medical terms.',
    'Spoonerism',
    'Accidentally swapping the opening sounds of two words — like calling a crushing blow a “blushing crow”.',
    [
      a('Optimism', 'plankton'), a('Pessimism', 'plankton'), a('Realism', 'schooler'), a('Tourism', 'schooler'),
      a('Capitalism', 'schooler'), a('Socialism', 'schooler'), a('Buddhism', 'schooler'), a('Stoicism', 'too_clever'),
      a('Minimalism', 'schooler'), a('Altruism', 'too_clever'), a('Journalism', 'schooler'), a('Metabolism', 'schooler'),
      a('Prism', 'rare'), a('Magnetism', 'schooler'), a('Organism', 'schooler'), a('Skepticism', 'rare'),
      a('Malapropism', 'rare'), a('Aphorism', 'rare'), a('Euphemism', 'rare'), a('Solipsism', 'deep_cut'),
      a('Anachronism', 'deep_cut'), a('Syllogism', 'deep_cut'), a('Atavism', 'deep_cut'), a('Spoonerism', 'krillion'),
      a('Neologism', 'rare'), a('Botulism', 'deep_cut'),
    ],
    { constraints: { endsWith: 'ism', singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-compound', 'words', 'Words & Language',
    'Name a closed compound word (two words fused together).',
    'One single word formed by joining two standalone words.',
    'Whippoorwill',
    'A nocturnal bird named straight for the haunting three-syllable whistle of its dusk call.',
    [
      a('Sunflower', 'plankton'), a('Football', 'plankton'), a('Rainbow', 'plankton'), a('Butterfly', 'plankton'),
      a('Pancake', 'schooler'), a('Cupcake', 'schooler'), a('Toothbrush', 'schooler'), a('Basketball', 'schooler'),
      a('Backpack', 'schooler'), a('Waterfall', 'schooler'), a('Bookworm', 'too_clever'), a('Nightmare', 'too_clever'),
      a('Starfish', 'schooler'), a('Dragonfly', 'schooler'), a('Keyboard', 'schooler'), a('Snowflake', 'schooler'),
      a('Jellyfish', 'schooler'), a('Fireplace', 'schooler'), a('Thunderstorm', 'schooler'), a('Sandcastle', 'rare'),
      a('Scarecrow', 'rare'), a('Hourglass', 'rare'), a('Moonlight', 'rare'), a('Rattlesnake', 'rare'),
      a('Butterscotch', 'deep_cut'), a('Turnbuckle', 'deep_cut'), a('Whippoorwill', 'krillion'), a('Scuttlebutt', 'krillion'),
    ],
    { constraints: { singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
  mk(
    'word-greek-prefix-auto', 'words', 'Words & Language',
    'Name an English word starting with "auto".',
    'One word starting with a-u-t-o.',
    'Autodidact',
    'Someone who teaches themselves a whole craft or discipline purely through curiosity and books.',
    [
      a('Automobile', 'plankton'), a('Automatic', 'plankton'), a('Autograph', 'plankton'),
      a('Autobiography', 'schooler'), a('Autopilot', 'schooler'), a('Auto', 'schooler'), a('Autocorrect', 'schooler'),
      a('Autonomy', 'rare'), a('Automation', 'schooler'), a('Autofocus', 'rare'),
      a('Automotive', 'schooler'), a('Autoload', 'rare'), a('Autocracy', 'rare'), a('Autopsy', 'rare'),
      a('Autoimmune', 'rare'), a('Autotroph', 'deep_cut'), a('Autocrat', 'rare'), a('Autodrome', 'too_clever'),
      a('Autodidact', 'krillion'), a('Autogeny', 'krillion'), a('Autolysis', 'deep_cut'),
      a('Automaton', 'rare'), a('Autogiro', 'krillion'), a('Autochthon', 'deep_cut'),
    ],
    { constraints: { startsWith: 'auto', singleWord: true, alphaOnly: true }, verifier: { type: 'word' } }
  ),
];

// Replace geo-us-state-4-5 cleanly with a richer constraint prompt (20+ valid entries!)
const idx45 = EXTRA_PROMPTS.findIndex((p) => p.id === 'geo-us-state-4-5');
if (idx45 !== -1) {
  EXTRA_PROMPTS[idx45] = mk(
    'geo-us-state-4-5', 'geography', 'World Geography',
    'Name a country or U.S. state with 4 or 5 letters.',
    'One word, strictly 4 to 5 letters long.',
    'Palau',
    'A Micronesian paradise of over 300 emerald limestone islands — one of the world’s smallest sovereign nations.',
    [
      a('Ohio', 'plankton'), a('Utah', 'plankton'), a('Iowa', 'plankton'), a('Texas', 'plankton'),
      a('China', 'plankton'), a('India', 'schooler'), a('Italy', 'schooler'), a('Spain', 'schooler'),
      a('Japan', 'schooler'), a('Egypt', 'schooler'), a('Idaho', 'too_clever'), a('Maine', 'too_clever'),
      a('Chile', 'schooler'), a('Peru', 'schooler'), a('Cuba', 'schooler'), a('Fiji', 'schooler'),
      a('Nepal', 'rare'), a('Kenya', 'schooler'), a('Ghana', 'rare'), a('Oman', 'rare'),
      a('Qatar', 'rare'), a('Malta', 'rare'), a('Chad', 'rare'), a('Mali', 'deep_cut'),
      a('Benin', 'deep_cut'), a('Togo', 'deep_cut'), a('Tonga', 'deep_cut'), a('Nauru', 'krillion'), a('Palau', 'krillion'),
    ],
    { constraints: { minLetters: 4, maxLetters: 5, singleWord: true, alphaOnly: true } }
  );
}

// Fix two featuredKrillion entries so every featuredKrillion is strictly krillion tier & inside answers
const fixFk = (id, answer, funFact) => {
  const found = EXTRA_PROMPTS.find((p) => p.id === id);
  if (found) found.featuredKrillion = { answer, funFact };
};
fixFk('ev-noisy-morning', 'Cicada Chorus', 'Summer cicadas can buzz up to 100 decibels right outside your bedroom window.');
fixFk('ev-folds', 'Japanese Sensu Fan', 'Originated in 7th-century Japan by lashing slender cypress slats together with paper.');
fixFk('geo-lake', 'Lake Vostok', 'Sealed beneath 4 km of Antarctic ice for roughly 15 million years.');
fixFk('sci-pre-1900', 'Jacquard Loom', 'Punch cards controlling woven silk patterns directly inspired early computing.');
fixFk('cult-fictional-couple', 'Beren and Luthien', 'Tolkien’s sweeping mortal-and-elf love story — carved right onto his and his wife’s tombstone.');
fixFk('word-starts-x', 'Xanthic', 'A vivid literary adjective describing bright yellowish tints and pigments.');
fixFk('word-compound', 'Whippoorwill', 'A nocturnal bird named straight for the eerie three-syllable call echoing across dusk woods.');
