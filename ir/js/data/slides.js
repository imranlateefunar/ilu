/* ===== ALL SLIDE TEXT LIVES HERE. Edit freely. =====
   Each slide has "beats". One press of → / Space = one beat.
   view  [lat, lon, zoom]   camera on the globe (zoom: 3.4 far … 1.35 close)
   scene "name"             ground-level 3D scene (see js/data/scenes.js); null = back to globe
   add   "text"             bullet added to the panel        head: starts a new sub-section
   light [[group|codes, colour]]   flags  [codes]            pins [[lat,lon,label]]
   routes [[latA,lonA,latB,lonB,[r,g,b]]]                    photo "file name in assets/photos"
   ask   "class question"   quiz {q, options, answer, why}   say  presenter script           */
(function () {
  const GOLD = [1,.8,.3], CYAN = [.3,.9,1], GREEN = [.3,1,.6], RED = [1,.3,.25];
  const ISB = [33.7,73.05], NY = [40.75,-73.97], GVA = [46.22,6.14], DC = [38.9,-77.04], HAG = [52.08,4.3], BRU = [50.84,4.38],
        SXB = [48.6,7.77], KTM = [27.72,85.32], JKT = [-6.2,106.82], ADD = [9.0,38.74], BJ = [39.9,116.4], JED = [21.5,39.2];
  const R = (a, b, c) => [a[0],a[1],b[0],b[1],c||GOLD];
  const P = (a, t) => [a[0],a[1],t];

  window.WD_SLIDES = [
  { nav:"Mission begins", hero:true, kicker:"International Relations", title:"WORLD DIPLOMACY 360°", sub:"A global journey through international and regional organizations",
    beats:[
     { view:[20,40,3.6], spin:true, say:"Imagine a world where every country has its own interests, culture, economy and political system. But some challenges cannot be solved by one country alone. This is where international and regional organizations become important." },
     { view:[38,68,3.5], light:[[["PK"],"#2ee66b"]], flags:["PK"], say:"Our journey starts here, in Pakistan. Over the next minutes we will fly to the cities where nations meet, and ask what each organization really does." } ] },

  { nav:"Independent nations", kicker:"Foundations", title:"A world of independent nations",
    beats:[
     { view:[22,20,2.9], light:[["WORLD","#ffc94d"]], flags:"WORLD", head:"What is a state?", add:"A <b>state</b> has a permanent population, a defined territory, a government and the capacity to deal with other states.", say:"Look at these countries. Each is a state. A common legal test, from the 1933 Montevideo Convention, lists four features." },
     { view:[28,65,2.5], add:"<b>Sovereignty</b>: a state's highest authority over its own territory, free from outside control.", say:"Sovereignty means no outside power has the legal right to rule a state's territory." },
     { view:[15,10,3], add:"An <b>international organization</b> is a body created by states, usually by treaty, to cooperate on shared goals.", routes:[R(ISB,NY),R(ISB,GVA),R(ISB,KTM),R(ISB,ADD,CYAN),R(ISB,JKT,CYAN)], say:"Disease, trade, climate and war cross borders. So states create organizations to work together while remaining sovereign." },
     { ask:"If every country has its own government, why do countries need organizations like the United Nations?", say:"Pause. Take two or three answers from classmates before moving on." } ] },

  { nav:"Birth of cooperation", kicker:"Time travel", title:"The birth of international cooperation",
    beats:[
     { view:[46,6,2.3], retro:true, pins:[P(GVA,"Geneva: League of Nations")], time:0, head:"1919–1920", add:"After the First World War, the <b>League of Nations</b> is created to keep the peace. It begins work in Geneva in 1920.", say:"We rewind about a century. After the First World War, states tried something new: a permanent organization for peace." },
     { view:[48,18,2.5], retro:true, time:1, head:"1939–1945", add:"The League fails to prevent the <b>Second World War</b>. The United States never joined it.", say:"The League had no armed force of its own, key powers stayed out or left, and it could not stop aggression." },
     { view:[40,-74,2.2], time:2, pins:[P(NY,"New York: United Nations")], routes:[R(GVA,NY)], head:"1945", add:"On 24 October 1945 the <b>United Nations</b> comes into being.", say:"The lesson was not to give up on cooperation, but to design it better." },
     { view:[20,0,3.2], time:3, pins:[], light:[["WORLD","#4dd2ff"]], head:"After 1945", add:"Economic and regional bodies expand: IMF and World Bank, European integration, ASEAN, SAARC, the African Union.", say:"Teaching message: organizations developed because countries needed ways to prevent conflict and manage common problems." } ] },

  { nav:"United Nations", kicker:"Destination: New York", title:"The United Nations",
    beats:[
     { view:[40.7,-74,1.95], routes:[R(ISB,NY)], pins:[P(NY,"UN Headquarters")], flags:["PK","US"], add:"Founded in <b>1945</b>. Today it has <b>193 Member States</b>.", say:"We fly from Islamabad to New York, home of the United Nations Headquarters." },
     { scene:"unhq", photo:"un_headquarters", add:"Main aims: peace and security, human rights, development and international law.", say:"This is the Secretariat tower beside the East River, with the General Assembly building next to it." },
     { scene:"assembly", photo:"un_general_assembly", head:"General Assembly", add:"Every member state is represented, with <b>one vote each</b>. Most of its resolutions are recommendations.", say:"Inside the General Assembly Hall, a small island state and a large power each hold one vote." },
     { scene:"council", photo:"un_security_council", head:"Security Council", add:"Main responsibility for <b>peace and security</b>. 15 members; the 5 permanent members (China, France, Russia, UK, USA) have a veto.", say:"The Security Council can adopt decisions that bind member states. A veto by any permanent member blocks a substantive resolution." },
     { scene:null, view:[52,4.3,1.95], routes:[R(NY,HAG,CYAN)], pins:[P(HAG,"International Court of Justice")], head:"Other principal organs", add:"<b>International Court of Justice</b> (The Hague): legal disputes between states.", say:"Notice that not everything is in New York. The World Court sits in The Hague, in the Netherlands." },
     { add:"<b>Secretariat</b> (administration), <b>ECOSOC</b> (economic and social work) and the <b>Trusteeship Council</b> (inactive since 1994).", say:"That makes six principal organs in total." },
     { scene:"peacekeepers", photo:"un_peacekeepers", head:"In the field", add:"UN <b>peacekeepers</b> help protect civilians and support ceasefires.", ask:"What would happen if countries had no international platform to discuss wars and conflicts?", say:"This is where decisions meet real life. Pause for answers." } ] },

  { nav:"Global economy", kicker:"A 3D economic journey", title:"Global economic organizations",
    beats:[
     { view:[46.2,6.1,1.95], routes:[R(NY,GVA)], pins:[P(GVA,"WTO, Geneva")], flags:["CH"], head:"Stop 1: Geneva", add:"<b>World Trade Organization</b>, established 1995, successor to the GATT system. <b>166 members</b>.", say:"First stop: Geneva, Switzerland." },
     { scene:"wto", photo:"wto_headquarters", add:"Sets <b>trade rules</b>, hosts negotiations and provides a forum for trade disputes.", say:"Containers and ships remind us what is at stake: imports and exports that follow agreed rules." },
     { scene:null, view:[38.9,-77,1.85], routes:[R(GVA,DC)], pins:[P(DC,"IMF and World Bank")], flags:["US"], head:"Stop 2: Washington, D.C.", add:"<b>International Monetary Fund</b>: conceived at Bretton Woods in 1944; <b>191 members</b>.", say:"Across the Atlantic to Washington." },
     { scene:"imf", photo:"imf_headquarters", add:"Supports <b>monetary and financial stability</b>: monitoring, advice, and loans in balance-of-payments crises.", say:"When a country runs short of foreign exchange, the IMF can lend, usually with policy conditions." },
     { scene:"worldbank", photo:"world_bank_project", head:"Stop 3: World Bank", add:"Finances <b>long-term development</b>: roads, schools, hospitals, water and energy.", say:"Its neighbour has a different job: building things that pay off over many years." },
     { table:[["Organization","Main purpose","Think of it as"],["WTO","International trade rules","The referee"],["IMF","Monetary and financial stability","The emergency doctor"],["World Bank","Long-term development","The builder"]], say:"Here is the difference in one table." },
     { quiz:{ q:"Which organization deals with international trade rules?", options:["United Nations","World Trade Organization","SAARC"], answer:1, why:"The WTO deals with the rules of trade between nations." }, say:"Let the class vote by show of hands, then click the answer." } ] },

  { nav:"European Union", kicker:"Into the heart of Europe", title:"European Union",
    beats:[
     { view:[50,12,2.0], light:[["EU","#3d7bff"]], flags:"EU", pins:[P(BRU,"Brussels")], routes:[R(DC,BRU,CYAN)], add:"A political and economic union of <b>27 member states</b>. The EU took this name with the Maastricht Treaty (in force 1993).", say:"Europe lights up. Its integration began in the 1950s with cooperation in coal, steel and trade." },
     { scene:"brussels", photo:"eu_commission", add:"<b>Single market</b>: goods, services, capital and people move under common EU rules.", add2:"<b>Free movement</b> applies under EU law. Border-free Schengen travel is a related but separate arrangement.", say:"Watch the train cross the border. For many goods and travellers the border is almost invisible." },
     { add:"The <b>euro</b> is used by <b>21</b> of the 27 members (Bulgaria joined on 1 January 2026), not by all.", say:"A common mistake: not every EU country uses the euro." },
     { scene:"europarl", photo:"eu_parliament", head:"Shared institutions", add:"<b>Parliament</b> (official seat Strasbourg, also works in Brussels), <b>Commission</b> and <b>Council</b> (Brussels), <b>Court of Justice</b> (Luxembourg).", say:"The EU has several institutional seats. Citizens directly elect the European Parliament." } ] },

  { nav:"SAARC", kicker:"Our own region", title:"SAARC: South Asian cooperation",
    beats:[
     { view:[20,79,2.15], light:[["SAARC","#ff9f43"],[["PK"],"#2ee66b"]], flags:"SAARC", routes:[R(BRU,ISB)], add:"Established <b>8 December 1985</b> in Dhaka by seven states. Afghanistan joined in 2007: <b>8 members</b>.", say:"Back to Asia. Pakistan appears first, then our seven partners." },
     { view:[27.7,85.3,1.75], pins:[P(KTM,"SAARC Secretariat")], routes:[R(ISB,KTM)], add:"Aims: economic, social and cultural cooperation to improve people's welfare.", say:"We travel to Kathmandu, where the Secretariat is located." },
     { scene:"kathmandu", photo:"saarc_kathmandu", add:"Cooperation areas include agriculture, health, education and trade (the <b>SAFTA</b> free trade agreement, signed 2004).", say:"Mountains, farms, festivals: a region with a great deal in common." },
     { head:"The challenge", add:"Political tensions have limited integration. The <b>last summit was in 2014</b>.", say:"A balanced point: SAARC has potential, but disagreements between members have stalled its summit process." },
     { scene:null, view:[24,80,2], pins:[], quiz:{ q:"Which city hosts the SAARC Secretariat?", options:["Islamabad","Dhaka","Kathmandu","New Delhi"], answer:2, why:"The SAARC Secretariat is in Kathmandu, Nepal." }, say:"Ask the class to point to it on the map." } ] },

  { nav:"ASEAN", kicker:"Destination: Jakarta", title:"ASEAN: Southeast Asian cooperation",
    beats:[
     { view:[8,112,2.25], light:[["ASEAN","#ff5fa2"]], flags:"ASEAN", routes:[R(KTM,JKT)], add:"Established <b>8 August 1967</b> in Bangkok by Indonesia, Malaysia, the Philippines, Singapore and Thailand.", say:"East to Southeast Asia." },
     { add:"<b>11 member states</b>: Timor-Leste became the newest on 26 October 2025.", say:"Many older books say ten. Since October 2025 it is eleven." },
     { view:[-6.2,106.8,1.75], pins:[P(JKT,"ASEAN Secretariat")], say:"Our target is Jakarta." },
     { scene:"jakarta", photo:"asean_jakarta", add:"Aims: economic growth, social progress, and <b>regional peace and stability</b>.", say:"The member flags stand in a circle. ASEAN works largely by consultation and consensus." },
     { scene:"port", photo:"asean_port", head:"Connectivity", add:"Trade, investment and transport links, supported by the <b>ASEAN Economic Community</b>.", say:"Ports like those in Singapore and Malaysia connect the region to the world." } ] },

  { nav:"African Union", kicker:"One continent, shared goals", title:"African Union",
    beats:[
     { view:[3,19,2.6], light:[["AU","#ffc400"]], flags:"AU", routes:[R(JKT,ADD)], add:"Launched in <b>2002</b> in Durban, replacing the Organisation of African Unity (1963). <b>55 member states</b>.", say:"Africa glows gold. The map highlights a selection of the 55 members." },
     { view:[9,38.7,1.75], pins:[P(ADD,"AU headquarters")], add:"Headquarters: <b>Addis Ababa</b>, Ethiopia.", say:"We land in Addis Ababa." },
     { scene:"addis", photo:"au_headquarters", add:"Promotes unity, <b>peace and security</b>, and economic development.", say:"The AU works on conflict prevention and mediation as well as development." },
     { add:"The <b>African Continental Free Trade Area</b> (agreement signed 2018) aims to deepen integration.", say:"A single continental market is one of its biggest projects." } ] },

  { nav:"Pakistan & the world", kicker:"Our connection", title:"Pakistan on the international stage",
    beats:[
     { view:[30,70,1.8], light:[[["PK"],"#2ee66b"]], flags:["PK"], pins:[P(ISB,"Islamabad")], routes:[R(ADD,ISB,GREEN)], say:"Now the emotional centre of the journey: home." },
     { scene:"islamabad", photo:"pakistan_islamabad", add:"<b>United Nations</b>: member since 30 September 1947.", say:"Within weeks of independence, Pakistan joined the UN." },
     { scene:"peacekeepers", photo:"pakistan_peacekeepers", add:"A long-standing contributor of <b>UN peacekeepers</b>. Elected to the Security Council for <b>2025–26</b>, its eighth term.", say:"Pakistani men and women have served as Blue Helmets in many missions. The current Council term runs until 31 December 2026." },
     { scene:null, view:[28,40,3], flags:["PK","US","CH","SA","CN","NP"], pins:[P(NY,"UN"),P(DC,"IMF · World Bank"),P(GVA,"WTO"),P(KTM,"SAARC"),P(JED,"OIC"),P(BJ,"SCO")], routes:[R(ISB,NY,GREEN),R(ISB,DC,GREEN),R(ISB,GVA,GREEN),R(ISB,KTM,GREEN),R(ISB,JED,GREEN),R(ISB,BJ,GREEN)],
       head:"Pakistan's network", add:"<b>OIC</b>: founding member (1969) · <b>SAARC</b>: founding member (1985) · <b>SCO</b>: full member since 2017.", say:"Every golden-green line is a relationship." },
     { view:[42,-25,3.2], add:"<b>IMF and World Bank</b> since 1950 · <b>WTO</b> since 1995. In October 2026 Pakistan was named to chair the IMF and World Bank Boards of Governors for 2027.", say:"Economic engagement matters for finance, trade and development." },
     { ask:"How can Pakistan use international organizations to improve its economic position and diplomatic influence?", say:"Collect ideas: exports, development finance, peacekeeping reputation, coalition building." } ] },

  { nav:"Challenges", kicker:"Mission control: alerts", title:"The challenges of global cooperation",
    beats:[
     { view:[20,30,3.1], still:true, alerts:RED, add:"<b>War and conflict</b>", add2:"<b>Economic inequality</b>", say:"The globe stops. Warning lights appear. These lights are symbolic, not a map of particular events." },
     { add:"<b>Climate change</b>", add2:"<b>Political disagreements</b>", say:"Climate change affects every continent, including ours." },
     { add:"<b>Power imbalances</b>", add2:"<b>National sovereignty</b>: states can refuse to cooperate.", say:"The same sovereignty that protects states can also block joint action." },
     { scene:"negotiation", photo:"negotiation_room", head:"The key idea", add:"Organizations give a <b>platform</b> for cooperation, but they cannot always force powerful countries to agree.", say:"This is the most balanced conclusion: useful, but limited." },
     { quiz:{ q:"Why does Pakistan take part in international organizations?", options:["Only to attend ceremonies","To pursue security, economic and diplomatic interests with other states","Because membership removes its sovereignty"], answer:1, why:"Membership is a tool for pursuing national interests through cooperation. Pakistan remains sovereign." }, say:"Invite classmates to add their own reasons." } ] },

  { nav:"The future", kicker:"Looking ahead", title:"The future of international relations",
    beats:[
     { view:[20,60,3], light:[["WORLD","#2ee6a8"]], routes:[R(ISB,NY,CYAN),R(NY,BRU,GREEN),R(BRU,ADD,CYAN),R(ADD,JKT,GREEN),R(JKT,BJ,CYAN),R(BJ,GVA,GREEN),R(ISB,JKT,GREEN),R(NY,ADD,CYAN),R(KTM,BRU,CYAN),R([-23.5,-46.6],ADD,GREEN),R([-23.5,-46.6],NY,CYAN),R([-33.9,151.2],JKT,GREEN)], add:"The red lights fade: a <b>connected</b> world.", say:"Now imagine what cooperation can build." },
     { scene:"future", add:"Clean energy, smart cities and connected transport.", add2:"New issues for diplomacy: <b>artificial intelligence</b>, cyberspace, pandemics and climate finance.", say:"Tomorrow's diplomats will negotiate about technology as much as territory." },
     { scene:null, view:[20,75,3.8], spin:true, quote:"Countries may have different interests, political systems and cultures, but they share one planet. International and regional organizations provide the platforms through which nations can cooperate, solve problems and build a more stable future.", say:"Read the final message slowly." } ] },

  { nav:"Thank you", hero:true, kicker:"Return to Earth", title:"ONE PLANET. MANY NATIONS. SHARED RESPONSIBILITIES.", sub:"Thank you! Questions?",
    beats:[
     { view:[25,60,4.1], spin:true, pins:[P(NY,"UN"),P(GVA,"WTO"),P(DC,"IMF · World Bank"),P(BRU,"EU"),P(KTM,"SAARC"),P(JKT,"ASEAN"),P(ADD,"African Union")], routes:[R(ISB,NY),R(ISB,GVA),R(ISB,DC),R(ISB,BRU),R(ISB,KTM),R(ISB,JKT),R(ISB,ADD)], say:"Thank you. I am happy to take your questions." } ] }
  ];
  window.WD_TIMELINE = ["1920 League of Nations","1939–45 World War II","1945 United Nations","Post-1945 Regional & economic bodies"];
  window.WD_ALERTS = [[48,10],[5,-30],[-12,25],[34,60],[60,95],[-20,-60],[40,-100],[18,105],[-25,135],[12,45],[72,-40]];
})();
