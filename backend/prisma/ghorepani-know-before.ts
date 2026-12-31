import type { PackageDetailsDtoType } from '../src/modules/package/dto';

/** "Know Before You Go" from the brief for the Ghorepani Poon Hill Trek (Designs/demopackage), corrected where it disagrees with the itinerary. */

const p = (...paragraphs: string[]) => paragraphs.map((text) => `<p>${text}</p>`).join('');
const h = (title: string) => `<h3>${title}</h3>`;
const list = (...items: string[]) => `<ul>${items.map((item) => `<li><p>${item}</p></li>`).join('')}</ul>`;
const row = (tag: 'th' | 'td', cells: string[]) => `<tr>${cells.map((cell) => `<${tag}><p>${cell}</p></${tag}>`).join('')}</tr>`;
const table = (head: string[], ...rows: string[][]) => `<table><tbody>${row('th', head)}${rows.map((cells) => row('td', cells)).join('')}</tbody></table>`;

const topic = (title: string, ...parts: string[]) => ({ title, text: parts.join('') });

export const GHOREPANI_KNOW_BEFORE: PackageDetailsDtoType['knowBefore'] = [
  topic(
    'Best Time for the Ghorepani Poon Hill Trek',
    p('The best time to visit is spring (March to May) or autumn (September to early December). Both have dry trails and a good chance of a clear sunrise. Choose between walking through flowers and the sharpest skies of the year.'),
    h('Spring (March to May)'),
    p(
      'Spring is the season of colour. The forest between Banthanti and Ghorepani is full of rhododendrons, usually at their best from late March through April, and the hillsides are green. On the lower trail, days are about 18 to 28°C (64 to 82°F) and nights 10 to 16°C (50 to 61°F). At Ghorepani and Poon Hill, days are about 10 to 18°C (50 to 64°F) and nights 0 to 8°C (32 to 46°F), so bring warm clothing for the evenings.',
      'The downsides are haze and crowds. The distant mountains are less sharp, and afternoon showers are more likely as May goes on. It is a busy time, so please book early.',
    ),
    h('Monsoon (June to August)'),
    p(
      'The monsoon is the off-season. Expect daily rain, slippery stone steps, leeches on the lower section, and clouds that usually hide the sunrise. Landslides can delay the journey to the trail. The lower trail is about 24 to 32°C (75 to 90°F) by day and 18 to 22°C (64 to 72°F) at night. Ghorepani is about 15 to 22°C (59 to 72°F) by day and 10 to 15°C (50 to 59°F) at night.',
      'On the other hand, the trail is quiet, the forests are green and there are plenty of rooms. We don’t recommend this season, except for experienced trekkers with flexible plans.',
    ),
    h('Autumn (September to early December)'),
    p(
      'Autumn is the favourite season for scenery. The air is fresh after the monsoon, the sky is deep blue, and the Dhaulagiri and Annapurna ranges stand out in the mornings. The lower trail is about 16 to 27°C (61 to 81°F) by day and 8 to 17°C (46 to 63°F) at night. Ghorepani and Poon Hill are about 8 to 18°C (46 to 64°F) by day and −3 to 8°C (27 to 46°F) at night.',
      'October and early November are the best and busiest weeks, and the lodges fill up quickly. September can still have showers, and by late November the mornings on Poon Hill are colder, but the skies are at their clearest. The festivals of Dashain and Tihar are also in autumn. Please book well in advance.',
    ),
    h('Winter (late December to February)'),
    p(
      'Winter is quiet and very clear, with few other trekkers. It is cold, with possible snow at Ghorepani, on the stone steps and on the ridge, and some lodges close or offer a shorter menu. The lower trail is about 12 to 20°C (54 to 68°F) by day and 2 to 9°C (36 to 48°F) at night. Ghorepani and Poon Hill are about 3 to 11°C (37 to 52°F) by day and −8 to 0°C (18 to 32°F) at night.',
      'It suits well-equipped walkers who like to have the trail to themselves, but not a first trip to the mountains. Please book early, so that we can prepare for the extra cold.',
    ),
  ),
  topic(
    'Average Temperatures by Season',
    p('These temperatures are estimates, and change with the weather and altitude. Lower villages are warmer, while mornings on Poon Hill can feel very cold in the wind.'),
    table(
      ['Season', 'Lower trail, such as Ghandruk (1,000 to 2,000m)', 'Ghorepani and Poon Hill (2,800 to 3,210m)'],
      ['Spring (March to May)', 'Day: 18 to 28°C<br>Night: 10 to 16°C', 'Day: 10 to 18°C<br>Night: 0 to 8°C'],
      ['Monsoon (June to August)', 'Day: 24 to 32°C<br>Night: 18 to 22°C', 'Day: 15 to 22°C<br>Night: 10 to 15°C'],
      ['Autumn (September to early December)', 'Day: 16 to 27°C<br>Night: 8 to 17°C', 'Day: 8 to 18°C<br>Night: −3 to 8°C'],
      ['Winter (late December to February)', 'Day: 12 to 20°C<br>Night: 2 to 9°C', 'Day: 3 to 11°C<br>Night: −8 to 0°C'],
    ),
    p('April and October are good months for clear mountain views. Early mornings are the clearest, so the climb of Poon Hill starts before dawn. Share your travel dates with us, and we will help you pick the right time.'),
  ),
  topic(
    'How Difficult Is the Trek?',
    p('The trek is easy to moderate. Altitude is a small factor, but not zero: you sleep at 2,250m in Banthanti, 2,900m in Ghorepani and 2,630m in Tadapani, and the highest point is Poon Hill at 3,210m. Some people have a slight headache or sleep badly at Ghorepani. Walk slowly, drink plenty of water, and tell your guide if you don’t feel well.'),
    h('Walking Hours and Endurance'),
    p('You walk on four consecutive days. The first is short, and the others take about four to seven hours. The trails are well built, but have long stone stairways that keep your legs working all day. Regular walks, stair climbing and cycling before your trip build up stamina.'),
    h('Steep Ascents and Descents'),
    p('Day 5 is a steady climb to Ghorepani, on stone steps that can seem to go on forever. Day 7 goes downhill for hours to Ghandruk, which is hard on the knees and thighs. Trekking poles, a slower pace and a few breaks make it much easier.'),
    h('The Poon Hill Sunrise Climb'),
    p('The hardest morning is Day 6. You get up at around 4:30 am and climb for an hour or more to Poon Hill in the cold and dark. After sunrise you return to Ghorepani for breakfast, then continue to Tadapani on the longest walk of the trek. Wear warm layers and bring a headlamp.'),
    h('Weather'),
    p('The weather in the Annapurna foothills changes quickly. Mornings are usually clear, but clouds and showers can appear in the afternoon. Days are mild in the lower villages, and nights are cold at Ghorepani. Bring good layers and a waterproof jacket.'),
    h('Basic Facilities'),
    p('There are tea houses in each village, but facilities are simple: no heating in the rooms, shared bathrooms, hot showers at extra cost, and slow or no Wi-Fi.'),
    h('Mental Strength'),
    p('You don’t have to be an athlete, but a positive mind helps with early mornings, cold rooms and tired legs. Take it one day at a time, listen to your guide, and enjoy the little things, like a cup of tea in a village.'),
  ),
  topic(
    'Can Beginners Do the Trek?',
    p(
      'Yes. This is one of the finest first treks in Nepal, and many of our guests have never walked in the mountains before. It is a real mountain walk that needs some effort, but no experience. The trail is well used, with tea houses in every village.',
      'The main challenges are the climb before dawn on Day 6, the cold at Ghorepani and the long descents.',
      'Take a few weeks to prepare. Walking, climbing stairs, cycling, jogging or swimming increase your stamina, and a few longer hill walks with a light backpack show how your boots and legs are doing. Thigh and calf exercises help on the way down to Ghandruk.',
      'Your guide sets the pace for the slowest walker, plans rest stops and watches how everyone feels. If you are tired, ill or nervous, say so at once: a slower pace or a shorter day is easy to arrange. If you have a heart, lung, knee or back condition, please see your doctor before booking.',
    ),
  ),
  topic(
    'Altitude Sickness and Acclimatization',
    p(
      'Poon Hill is 3,210m high, and your highest night is at Ghorepani, at about 2,900m. This is much lower than Everest or Annapurna Base Camp, so altitude sickness is uncommon. It can still affect anyone above 2,500m, whatever their age or fitness.',
      'The trip gains height gradually. You spend your first nights in Kathmandu and Pokhara, and climb Poon Hill before sleeping lower at Tadapani, following the principle “climb high, sleep low”. After Ghorepani, every night is lower than the one before.',
    ),
    h('Symptoms'),
    list('A headache that doesn’t get better with rest or water', 'Nausea or vomiting', 'Dizziness or feeling lightheaded', 'Feeling very tired or weak', 'Loss of appetite', 'Trouble sleeping', 'Breathlessness when you exert yourself'),
    p('Tell your guide immediately if you notice any of these, especially if they get worse after resting.'),
    h('Causes'),
    list('Climbing too fast to acclimatize', 'Not drinking enough water', 'Rushing or overexertion on the way up', 'Alcohol or smoking at altitude', 'A history of altitude sickness', 'Ignoring early symptoms'),
    h('When Is It Serious?'),
    p('Rest, fluids and a slower pace usually clear up mild altitude sickness. If it is ignored, it can become one of two serious illnesses. In high-altitude pulmonary edema (HAPE), fluid collects in the lungs and causes a persistent cough, tightness and breathlessness, even at rest. In high-altitude cerebral edema (HACE), the brain swells and causes confusion, loss of balance and extreme drowsiness. <strong>Both need immediate descent and medical treatment.</strong> Your guide can arrange a porter, jeep or evacuation.'),
    h('Prevention'),
    list('Walk slowly and steadily, and don’t rush to the viewpoint.', 'Drink water regularly through the day.', 'Eat well, even when you aren’t hungry.', 'Avoid alcohol and smoking, particularly at Ghorepani.', 'Stay warm and get enough sleep.', 'Tell your guide about any symptoms at once.'),
  ),
  topic(
    'Travel Insurance',
    p(
      'We highly recommend travel insurance. The trek is short and popular, but it crosses remote hills where a fall, sickness, landslide or sudden change of weather can upset your plans. The nearest hospital is several hours away, and helicopter rescue and hospital treatment are expensive.',
      'Your policy should cover:',
    ),
    list('Trekking up to at least 4,000m', 'Medical treatment', 'Helicopter or air ambulance rescue', 'Trip cancellation and travel delays', 'Lost and damaged bags', 'Any medical condition you already have'),
    p(
      'Some standard policies leave out trekking at altitude. Read the conditions carefully, and ask the insurer in writing if anything is unclear.',
      'Buy your insurance before you arrive in Nepal, and keep the insurer’s 24-hour emergency number within reach. Please send us a copy of the policy before the trip, so that your guide can act at once if it is needed.',
    ),
  ),
  topic(
    'Which Mountains Can You See From Poon Hill?',
    p('A long white wall runs from the Dhaulagiri range to the Annapurna group. These are its main summits, roughly from west to east. Heights vary a little from one source to another.'),
    table(
      ['Mountain', 'Height', 'What to look for'],
      ['Dhaulagiri I', '8,167m (26,795 ft)', 'The big block on the far left, and the seventh-highest mountain in the world.'],
      ['Tukuche Peak', '6,920m (22,703 ft)', 'A sharp, rocky neighbour to the right of Dhaulagiri.'],
      ['Nilgiri', '7,061m (23,166 ft)', 'Rock and ice that often catch the first colour.'],
      ['Annapurna I', '8,091m (26,545 ft)', 'The tenth-highest mountain in the world, set back between its neighbours.'],
      ['Annapurna South', '7,219m (23,684 ft)', 'A large, strong peak in the middle, easier to see than Annapurna I.'],
      ['Hiunchuli', '6,441m (21,132 ft)', 'A smaller peak in front of Annapurna South.'],
      ['Annapurna III', '7,555m (24,787 ft)', 'A pointed peak to the east of the group.'],
      ['Machhapuchhre (Fishtail)', '6,993m (22,943 ft)', 'A split summit. It is sacred, and closed to climbers.'],
      ['Annapurna II', '7,937m (26,040 ft)', 'A long white ridge to the right, in clear air.'],
      ['Lamjung Himal', '6,983m (22,910 ft)', 'On the far eastern edge, on very clear mornings.'],
    ),
    p(
      'Local Gurung and Hindu communities consider Machhapuchhre the home of Lord Shiva, and climbing it is prohibited.',
      'The show of colours lasts less than an hour. The horizon turns grey-blue, a thin gold line touches the highest summits, and then the light runs down the faces of the mountains until they are bright white. Clouds often form around 8 am. Don’t rush back to the lodge.',
    ),
  ),
  topic(
    'Culture and Traditions',
    p('The region is famous for its mountain views, but its people are just as memorable. The trail passes through the villages, farms and temples of Gurung and Magar communities, along with Brahmin, Chhetri and Dalit families.'),
    h('Gurung and Magar Communities'),
    p(
      'Ghandruk is one of the largest Gurung villages, while Ghorepani and the villages along the way are mainly Magar. The Gurung call themselves Tamu. Stone houses with slate roofs and terraced fields are typical sights on the way down. The museum in Ghandruk shows traditional clothing, tools, musical instruments and household objects from before the road came.',
      'Many young men from these villages have joined the Gurkha regiments of the British and Indian armies, and you may hear their stories from your hosts.',
    ),
    h('Religion'),
    p('Many Gurung households practise Buddhism along with older shamanic beliefs. Among the Magar, Hinduism and ancestor worship are common, and in some places the two are combined. You will pass prayer flags, small chortens, mani walls and village shrines. Walk around them clockwise, keeping them on your right.'),
    h('Festivals'),
    p('Dashain and Tihar, the two major Hindu festivals, are in autumn, when families gather for tika blessings, bamboo swings and lamps. Tamu Lhosar, the Gurung new year, is in late December or early January, and many Magar families celebrate Maghe Sankranti in January. Lodges may close or serve a shorter menu for a day or two, but you may also be welcomed into a celebration.'),
    h('Daily Life'),
    p('Farming still sets the rhythm of life. Families grow rice, millet, maize and potatoes on stepped terraces, keep buffalo, goats and chickens, and use mules and porters where there are no roads. Most tea stops and lodges are run by local families.'),
    h('Good Manners'),
    list('Greet people with “Namaste” and a slight bow, with your hands together.', 'Take off your shoes before entering a house, temple or kitchen.', 'Don’t touch anyone’s head, step over the hearth or put rubbish in the fire.', 'Ask before photographing people, particularly older villagers and religious ceremonies.', 'Give and receive things with your right hand, or with both hands.'),
  ),
  topic(
    'Accommodation',
    p('You stay in two kinds of places: hotels in Kathmandu and Pokhara, and village lodges on the trail. The package includes 5 nights in 2–3-star hotels with breakfast, and 3 nights in tea houses in Banthanti, Ghorepani and Tadapani. Tell us if you would like a different hotel category.'),
    h('Tea Houses'),
    p('Our package uses family-owned tea houses. Rooms are usually twin-share and unheated, with two beds, a mattress, a pillow and a blanket. Bathrooms are often shared. Meals are served in a common dining room, where trekkers swap stories in the evening, usually around a stove. Nights are cold, so a warm sleeping bag is important. We can lend you a sleeping bag and a down jacket, which you return after the trek.'),
    h('Guesthouses and Comfort Lodges'),
    p('Larger villages such as Ghorepani and Ghandruk also have better rooms with attached bathrooms, hot showers and sometimes an electric blanket. They cost more, and may be full in October, November and April.'),
    h('Homestays'),
    p('Ghandruk is known for its community homestays, where guests share meals with a local family. The standard trip only passes through Ghandruk, but we can help you arrange a stay.'),
    h('Camping'),
    p('This isn’t a typical camping route, because there are so many lodges. We can organize it with tents, food and a support crew if you ask well in advance.'),
  ),
  topic(
    'Food and Drinks',
    p('Good food and plenty of water are as important as good boots. Tea houses offer Nepali and international dishes. Nearly everything is carried in by mule or porter, so prices rise with altitude.'),
    h('Breakfast'),
    p('Breakfast is served early. Choices include Tibetan bread, chapatti with honey, toast and jam, eggs, pancakes, porridge, muesli and potatoes.'),
    h('Lunch and Dinner'),
    p('Dal bhat is the most popular choice, because it is filling and refills are free. You will also find:'),
    table(
      ['Dish', 'What it is'],
      ['Dal bhat', 'Rice, lentil soup, vegetable curry and pickle.'],
      ['Thukpa', 'A warm noodle soup with vegetables and sometimes meat.'],
      ['Momo', 'Nepali dumplings filled with vegetables or meat.'],
      ['Fried rice and noodles', 'A filling choice, often with egg or vegetables.'],
      ['Pasta and pizza', 'Simple tea house versions with vegetables, cheese or tomato sauce.'],
      ['Potato dishes', 'Boiled or fried, often with cheese or egg.'],
      ['Dhido', 'A thick millet or buckwheat porridge eaten with lentils.'],
      ['Gundruk', 'A tangy soup of fermented leaves.'],
      ['Desserts', 'Apple pie, chocolate pudding, rice pudding and fried bananas.'],
    ),
    h('Drinks'),
    p('Tea houses sell boiled or filtered water, and bottled water at extra cost. Black tea, milk tea, masala tea, lemon and ginger tea, hot lemon with honey, hot chocolate and instant coffee are widely available, as are soft drinks and beer. The package includes tea or coffee with breakfast. Other drinks cost extra.'),
    h('Tips for Eating Well'),
    list('Choose vegetarian dishes in the mountains. Meat is carried up without refrigeration.', 'Order dinner as soon as you arrive at a busy lodge, because the kitchen cooks one order at a time.', 'Eat protein even when you aren’t hungry.', 'Bring a refillable bottle and purification tablets or a filter. It is cheaper than bottled water, and leaves less plastic.', 'Save alcohol for Pokhara, as it dehydrates you at altitude.', 'Tell us about allergies and dietary needs when you book, and we will inform the lodges.'),
  ),
  topic(
    'Electricity and Charging',
    p(
      'Every overnight stop has electricity, from solar panels, the grid or hydropower. It is more reliable than on many other treks, but can fail in bad weather. Lodges usually charge around NPR 100 to 200 for each device, and more the higher you go. Charging points are often in the dining room, and there may be a queue in the evening.',
      'Sockets are types C, D and M, at 230V, so bring a universal adapter. Carry small notes to pay for charging.',
    ),
    list('Bring a power bank of 10,000 to 20,000 mAh, fully charged in Pokhara.', 'Turn on power-saving mode and dim the screen.', 'Download maps in Pokhara and close apps you don’t need.', 'Keep batteries and your phone in your sleeping bag at night, as they lose power in the cold.', 'Bring fresh batteries for your headlamp.'),
  ),
  topic(
    'Wi-Fi and Mobile Network',
    p('This is one of the better connected treks in Nepal, but the signal depends on the weather and the village, and there are stretches without any.'),
    h('Mobile Network'),
    p('Ncell and Nepal Telecom both cover parts of the trail. The signal is fair in Pokhara, Ghorepani and Ghandruk, and poor in Tadapani and the forest. The cheapest way to stay in touch is a local SIM card with a data pack, sold at the airport and in Thamel. Bring your passport and a passport photo.'),
    h('Wi-Fi'),
    p('Most tea houses in Ghorepani, Tadapani and Ghandruk offer Wi-Fi for a small fee. It is good enough for messages and a few photos, but slows down when many trekkers use it in the evening. Storms can cut it off for a day or more.'),
    list('Tell family and friends that you may be out of reach for a day or two.', 'Download maps, music and books in Pokhara.', 'Use airplane mode while walking to save power.', 'Your guide carries a phone.'),
  ),
  topic(
    'Toilets, Bathrooms and Hot Showers',
    p(
      'Facilities are simple but sufficient. Some lodges have Western-style flush toilets, but shared squat toilets are common, particularly at Ghorepani. In the cold months pipes can freeze, and you flush with a bucket of water. Lighting can be dim at night, so bring your headlamp.',
      'Most villages have hot showers, heated by solar panels or gas, at extra cost. When it is cold or cloudy they may only be warm, and some lodges give you a bucket of hot water instead. Most trekkers have one or two showers on the trek and use wet wipes in between. Shower in the afternoon, when the water is hottest.',
      'Carry small notes, as hot showers, warm water, charging and Wi-Fi are usually charged separately. On Day 7 you are back in a hotel in Pokhara.',
    ),
  ),
  topic(
    'Getting There and Back',
    p('All transport below is included and arranged for you.'),
    table(
      ['Trip', 'How', 'Time'],
      ['Airport and hotel in Kathmandu', 'Private vehicle', '15 to 30 min'],
      ['Kathmandu to Pokhara', 'Tourist bus', '6 to 8 hrs'],
      ['Pokhara to Ulleri', 'Private vehicle, on a rough hill road', 'About 2.5 hrs'],
      ['Ghandruk to Pokhara', 'Private vehicle', '3 to 3.5 hrs'],
      ['Pokhara to Kathmandu', 'Tourist bus', '6 to 8 hrs'],
    ),
    p('The Prithvi Highway between Kathmandu and Pokhara follows the Trishuli and Marsyangdi rivers, with views of hills, terraces and small towns, and a stop for lunch. Hill roads can be bumpy, and landslides may block them in the rainy season.'),
    h('Flying From Pokhara to Kathmandu'),
    p('A flight is an optional extra. It takes about 20 to 25 minutes, saves a long day on the road and shows you the foothills from the air. Morning flights are usually more dependable. If the weather cancels your flight, we take you by road.'),
  ),
  topic(
    'Required Permits',
    p('The trek goes through the Annapurna Conservation Area. We apply for your permits, and their cost is included in the price.'),
    table(
      ['Permit', 'Where it is checked', 'Cost per person'],
      ['Annapurna Conservation Area Permit (ACAP)', 'Ulleri, Birethanti and Ghorepani', 'NPR 3,000 (about US$22 to 25)'],
      ['TIMS card, where required', 'Trek registration and checkpoints', 'NPR 2,000 (about US$15)'],
      ['Poon Hill viewpoint entry', 'Gate to the viewpoint', 'About NPR 150 (about US$1)'],
      ['<strong>Total</strong>', '', '<strong>About NPR 5,150 (about US$38 to 41)</strong>'],
    ),
    p(
      'The ACAP permit is valid for one entry, and VAT may be added. The TIMS card may not be needed at the Annapurna checkpoints. We will confirm what applies to your dates.',
      'Please send us a scan of your passport and a passport-size photo beforehand, and carry your passport on the trail. Permit costs and rules change from time to time. The authorities set the prices, so be careful with anyone advertising cheaper permits.',
    ),
  ),
  topic(
    'Can I Trek Solo?',
    p(
      'We don’t recommend trekking without a guide, and all our trips include a licensed one. The rules for independent trekkers can change, so please ask us for the latest.',
      'A guide does more than show the way. In the busy months the rooms in Ghorepani fill up, and a guide who books by phone saves you from arriving after a long day with nowhere to stay. If you are ill or injured, they know the area, speak the language and can quickly arrange a mule, jeep or rescue. They also tell you the stories behind what you see.',
      'If you are travelling alone, you can join a group or have a private departure for one person.',
    ),
  ),
  topic(
    'How to Prepare',
    list(
      '<strong>Training walks:</strong> start four to six weeks ahead with walks of an hour or two, a few times a week. Add one longer hill walk each week.',
      '<strong>Stamina and strength:</strong> climb stairs, cycle, jog or swim. Squats and lunges prepare your thighs for the long descents.',
      '<strong>Fitness:</strong> you don’t have to be an athlete, but you should be comfortable on your feet for 5 to 6 hours with breaks.',
      '<strong>Boots and socks:</strong> wear in your boots before you leave, with the socks you will use. Most blisters come from new boots.',
      '<strong>Day pack:</strong> practise carrying it at the weight you will have.',
      '<strong>Trekking poles:</strong> learn how to use them. They take a lot of strain off the knees.',
      '<strong>Passport and visa:</strong> your passport must be valid for at least 6 months from your arrival, with a blank page for the visa. You can get the visa on arrival or apply online.',
      '<strong>Health:</strong> ask your doctor or a travel clinic about vaccinations and medication. Tell us about any health condition, allergy or dietary need when you book.',
      '<strong>Cash:</strong> there are no cash machines on the trail. Withdraw enough rupees in small notes in Pokhara.',
      '<strong>Mindset:</strong> expect early alarms, cold rooms, basic toilets and perhaps a misty morning. A sense of humour helps.',
    ),
  ),
  topic(
    'Safety on the Trail',
    p('This is a well-used and generally safe route, and most problems are minor. Your guide checks the weather, sets the pace, watches how everyone feels, and carries a first aid kit and a phone. Follow their advice on when to stop, start and continue.'),
    list(
      'Take care on the stone steps, which are very slippery when wet or frosty. Walk slowly and use poles.',
      'When animals approach, stand on the inside of the path, away from the drop. A loaded mule can knock you over.',
      'Don’t leave the main path alone, especially in cloud, rain or darkness.',
      'For the climb of Poon Hill, bring a headlamp with fresh batteries, warm layers, a hat and gloves.',
      'Protect yourself from the sun, which is strong at altitude even when it is cold.',
      'Drink boiled or treated water, and wash your hands often, especially before eating.',
      'Always keep rain gear in your day pack.',
    ),
    h('In an Emergency'),
    p(
      'Tell your guide immediately. They give first aid, arrange a porter, mule, jeep or helicopter if needed, and contact our Kathmandu office and your insurance company. This is why we ask for your insurance details and an emergency contact before the trek. Keep your passport and policy number with you.',
      'If conditions become unsafe, we wait, change the route or turn around. No view is worth the risk.',
    ),
  ),
];
