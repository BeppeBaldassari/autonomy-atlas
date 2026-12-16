const atlasData = (() => {
  const snapshot = '2026-12-16';
  const regions = ['North America', 'Europe', 'Asia', 'Middle East'];

  const sources = {
    waymo: ['Waymo · Service directory', 'https://waymo.com/rides/', 'Operator'],
    waymoFl: ['Waymo · Miami and Orlando open to all', 'https://waymo.com/blog/2026/04/floridas-new-way-to-ride/', 'Operator'],
    waymoVegas: ['Waymo · Las Vegas rider rollout', 'https://waymo.com/blog/2026/09/ride-in-las-vegas/', 'Operator'],
    waymoEarly: ['Waymo · Denver phased rollout', 'https://waymo.com/blog/2026/09/ride-in-denver-san-diego-tampa/', 'Operator', '2026-09-01'],
    waymoOpen: ['Waymo · San Diego, Tampa and San Antonio open to all', 'https://waymo.com/blog/shorts/sat-sd-tpa/', 'Operator', '2026-10-14'],
    waymoUk: ['Waymo · UK road testing', 'https://waymo.com/waymo-in-uk/', 'Operator'],
    waymoJp: ['Waymo · Tokyo program', 'https://waymo.com/waymo-in-japan/', 'Operator'],
    tesla: ['Tesla · Robotaxi safety report', 'https://www.tesla.com/robotaxi/safety', 'Operator'],
    teslaSf: ['Tesla · Q2 2026 update', 'https://ir.tesla.com/_flysystem/s3/sec/000162828026049213/tsla-20260722-gen.pdf#page=11', 'Company filing', '2026-07-22'],
    teslaCities: ['Tesla News Wire · City-by-city status', 'https://teslanewswire.com/robotaxi-tracker', 'Industry reporting', '2026-12-16'],
    tx: ['Texas DMV · AV program report', 'https://www.txdmv.gov/sites/default/files/body-files/AV_Program_Report_12012026.pdf#page=1', 'Regulator', '2026-12-01'],
    zoox: ['Zoox · Booking and service locations', 'https://zoox.com/community', 'Operator'],
    zooxSf: ['Zoox · Explorers and market expansion', 'https://zoox.com/journal/zoox-robotaxi-in-san-francisco', 'Operator'],
    zooxTesting: ['Zoox · Dallas and Phoenix testing', 'https://zoox.com/journal/zoox-expanding-testing-dallas-phoenix', 'Operator'],
    baidu: ['Baidu · Apollo Go operating markets', 'https://ir.baidu.com/baidu-general-business', 'Operator'],
    baiduQ: ['Baidu · Q3 2026 results', 'https://ir.baidu.com/news-releases/news-release-details/baidu-announces-third-quarter-2026-results/', 'Company results', '2026-11-16'],
    ponyQ: ['Pony.ai · Q3 2026 deployment update', 'https://ir.pony.ai/news-releases/news-release-details/pony-ai-inc-reports-third-quarter-2026-financial-results-total', 'Company results', '2026-11-17'],
    verneUber: ['Uber · Zagreb booking launch', 'https://investor.uber.com/news-events/news/press-release-details/2026/Uber-Launches-Autonomous-Rides-in-Europe/default.aspx', 'Operator', '2026-08-19'],
    verne: ['Verne · Invited driverless rides', 'https://www.letsverne.com/news-grid/verne-and-pony.ai-begin-fully-driverless-test-rides-with-passengers-on-public-roads-in-zagreb', 'Operator', '2026-09-10'],
    wayve: ['Uber · London passenger launch', 'https://investor.uber.com/news-events/news/press-release-details/2026/Wayve-and-Uber-Launch-First-Ever-Autonomous-Rides-in-the-UK-2026-VoFQI1WbQi/default.aspx', 'Operator'],
    wayveAp: ['Associated Press · London safety-driver requirement', 'https://apnews.com/article/330871ae708637f9d7afa12d0ebce478', 'Independent reporting', '2026-09-02'],
    tfl: ['London Assembly · TfL approval for supervised service', 'https://www.london.gov.uk/transport-committee-responds-tfl-approval-supervised-robocab-service-london', 'Municipal government', '2026-08-05'],
    motional: ['Motional · Driverless Uber rides in Las Vegas', 'https://motional.com/news/motional-robotaxis-now-fully-driverless-uber-las-vegas', 'Operator', '2026-12-02'],
    avride: ['Uber · Avride launch in Dallas', 'https://investor.uber.com/news-events/news/press-release-details/2025/Uber-and-Avride-Launch-Robotaxi-Rides-in-Dallas/default.aspx', 'Operator'],
    delijn: ['De Lijn · Leuven line 16', 'https://www.delijn.be/en/content/leuven-autonome-mobiliteit-in-actie/', 'Transit agency'],
    nysse: ['Nysse · Tampere robot bus service', 'https://www.nysse.fi/en/robot-bus.html', 'Transit agency'],
    ruter: ['Ruter · Groruddalen pilot', 'https://ruter.no/en/projects-and-new-development/autonomous-transport-on-demand', 'Transit agency'],
    eiheiji: ['Eiheiji · ZEN drive service suspension', 'https://www.town.eiheiji.lg.jp/200/206/208/p010484.html', 'Municipal government'],
    turin: ['City of Turin · AuToMove closes its field trial', 'https://www.comune.torino.it/novita/comunicati/mobilita-autonoma-torino-si-chiude-sperimentazione-automove-oltre-1100', 'Municipal government', '2026-03-31'],
    riyadh: ['WeRide · Riyadh passenger launch', 'https://ir.weride.ai/node/8001/html', 'Company filing'],
    weNov: ['WeRide · November operations by market', 'https://ir.weride.ai/system/files-encrypted/nasdaq_kms/assets/2026/11/25/23-35-19/WeRide%20Investor%20Presentation_Nov%202026_20261126.pdf#page=14', 'Operator'],
    moia: ['MOIA · Hamburg passenger pilot', 'https://www.moia.io/en/news/moia-launches-passenger-test-operation-in-hamburg', 'Operator', '2026-07-15'],
    weQ: ['WeRide · Q3 2026 deployment update', 'https://ir.weride.ai/news-releases/news-release-details/overseas-revenue-1715-yoy-contributing-nearly-half-total-revenue', 'Company results', '2026-11-20'],
    weDubai: ['WeRide · Driverless fares in Dubai', 'https://ir.weride.ai/news-releases/news-release-details/weride-and-uber-launch-fully-driverless-robotaxi-fare-charging', 'Operator'],
    weAbu: ['WeRide · Fully driverless rides in Abu Dhabi', 'https://ir.weride.ai/node/8631/html', 'Company filing'],
    sbb: ['SBB · Furttal passenger pilot', 'https://news.sbb.ch/de/019d7b77-7d1b-7670-883d-128b4c847cb8/pilotprojekt-im-zuercher-furttal-startet-mit-passagierbetrieb-in-selbstfahrenden-fahrzeugen', 'Operator'],
    zrh: ['WeRide · Zurich Airport staff shuttle', 'https://ir.weride.ai/news-releases/news-release-details/weride-expands-european-presence-autonomous-robobus-shuttle', 'Operator'],
    lta: ['Singapore LTA · Punggol passenger launch', 'https://www.lta.gov.sg/content/ltagov/en/newsroom/2026/3/news-releases/autonomous-shuttle-services-in-punggol-open-for-public-rides-fro.html', 'Regulator'],
    ltaUpdate: ['Singapore LTA · Punggol service update', 'https://www.lta.gov.sg/content/ltagov/en/newsroom/2026/7/news-releases/service-enhancements-autonomous-shuttle-Punggol.html', 'Regulator'],
    seoul: ['Seoul Metropolitan Government · Gangnam service terms', 'https://english.seoul.go.kr/gangnam-late-night-autonomous-taxi-to-begin-paid-service-in-april-alongside-fleet-expansion/', 'Municipal government'],
    seoulAug: ['Seoul Metropolitan Government · Gangnam fleet expansion', 'https://english.seoul.go.kr/late-night-driverless-taxi-service-in-gangnam-to-expand-from-7-vehicles-to-19-expected-to-improve-nighttime-mobility-convenience/', 'Municipal government', '2026-08-20'],
    aurora: ['Aurora · Driverless freight route network', 'https://ir.aurora.tech/news-events/press-releases/detail/132/aurora-triples-driverless-network-to-10-routes-and-prepares-to-expand-across-u-s-sun-belt', 'Operator', '2026-02-11'],
    auroraQ: ['Aurora · Q3 shareholder letter', 'https://ir.aurora.tech/sec-filings/all-sec-filings/content/0001828108-26-000092/aurora26q3shareholderlet.htm', 'Company filing', '2026-10-28'],
    kodiak: ['Kodiak · Daily Dallas–Houston freight launch', 'https://kodiak.ai/news/interstate-2-0-driverless-trucking', 'Operator', '2026-12-14'],
    gatik: ['Gatik · Driverless commercial deliveries', 'https://archive.gatik.ai/news/press-releases/gatik-becomes-first-us-company-to-operate-fully-driverless-trucks-at-scale-for-commercial-deliveries/', 'Operator', '2026-01-27']
  };

  const operators = {
    waymo: ['Waymo', 'WA', '#3b68e4'],
    tesla: ['Tesla Robotaxi', 'T', '#dc4653'],
    zoox: ['Zoox', 'Z', '#0d887e'],
    baidu: ['Baidu Apollo Go', 'A', '#2d5deb'],
    pony: ['Pony.ai', 'P', '#3b805e'],
    weride: ['WeRide', 'W', '#6753dd'],
    wayve: ['Wayve', 'W', '#a34d93'],
    moia: ['MOIA', 'M', '#266e8b'],
    verne: ['Verne', 'V', '#8e56cc'],
    seoul: ['Seoul Metropolitan Government', 'S', '#38608e'],
    cdg: ['ComfortDelGro', 'CD', '#5169b5'],
    aurora: ['Aurora', 'A', '#48548f'],
    kodiak: ['Kodiak', 'K', '#94623b'],
    gatik: ['Gatik', 'G', '#347b71'],
    avride: ['Avride', 'AV', '#c05a52'],
    motional: ['Motional', 'M', '#4552a7'],
    delijn: ['De Lijn', 'DL', '#7a6728'],
    nysse: ['Nysse', 'N', '#135b8f'],
    ruter: ['Ruter', 'R', '#c14a3a'],
    eiheiji: ['Eiheiji Town', 'E', '#685c9f'],
    turin: ['Turin AuToMove', 'TO', '#3b6495']
  };

  const market = (name, country, region, lng, lat, area = '') => ({name, country, region: regions[region], lng, lat, area});
  const us = (name, state, lng, lat) => market(name, 'United States', 0, lng, lat, state);
  const cn = (name, lng, lat) => market(name, 'China', 2, lng, lat);
  const markets = {
    sf: us('San Francisco Bay Area', 'CA', -122.42, 37.77),
    la: us('Los Angeles', 'CA', -118.24, 34.05),
    sandiego: us('San Diego', 'CA', -117.16, 32.72),
    lv: us('Las Vegas', 'NV', -115.14, 36.17),
    phoenix: us('Phoenix', 'AZ', -112.07, 33.45),
    denver: us('Denver', 'CO', -104.99, 39.74),
    austin: us('Austin', 'TX', -97.74, 30.27),
    dallas: us('Dallas', 'TX', -96.80, 32.78),
    fortworth: us('Fort Worth', 'TX', -97.33, 32.76),
    houston: us('Houston', 'TX', -95.37, 29.76),
    sanantonio: us('San Antonio', 'TX', -98.49, 29.42),
    atlanta: us('Atlanta', 'GA', -84.39, 33.75),
    nashville: us('Nashville', 'TN', -86.78, 36.16),
    miami: us('Miami', 'FL', -80.19, 25.76),
    tampa: us('Tampa', 'FL', -82.46, 27.95),
    orlando: us('Orlando', 'FL', -81.38, 28.54),
    london: market('London', 'United Kingdom', 1, -0.128, 51.507),
    manchester: market('Manchester', 'United Kingdom', 1, -2.242, 53.481),
    hamburg: market('Hamburg', 'Germany', 1, 10.00, 53.55),
    zagreb: market('Zagreb', 'Croatia', 1, 15.98, 45.81),
    zurich: market('Zürich', 'Switzerland', 1, 8.54, 47.40),
    madrid: market('Madrid', 'Spain', 1, -3.70, 40.42),
    oslo: market('Oslo', 'Norway', 1, 10.77, 59.92),
    tampere: market('Tampere', 'Finland', 1, 23.79, 61.50),
    leuven: market('Leuven', 'Belgium', 1, 4.70, 50.88),
    turin: market('Turin', 'Italy', 1, 7.69, 45.07),
    beijing: cn('Beijing', 116.41, 39.90),
    shanghai: cn('Shanghai', 121.47, 31.23),
    wuhan: cn('Wuhan', 114.31, 30.59),
    shenzhen: cn('Shenzhen', 114.06, 22.54),
    guangzhou: cn('Guangzhou', 113.26, 23.13),
    chengdu: cn('Chengdu', 104.07, 30.57),
    chongqing: cn('Chongqing', 106.55, 29.56),
    haikou: cn('Haikou', 110.32, 20.03),
    sanya: cn('Sanya', 109.51, 18.25),
    hongkong: market('Hong Kong', 'China', 2, 114.17, 22.32, 'SAR'),
    punggol: market('Punggol', 'Singapore', 2, 103.91, 1.41),
    tokyo: market('Tokyo', 'Japan', 2, 139.69, 35.68),
    eiheiji: market('Eiheiji', 'Japan', 2, 136.30, 36.09),
    seoul: market('Seoul', 'South Korea', 2, 127.03, 37.51),
    dubai: market('Dubai', 'United Arab Emirates', 3, 55.27, 25.20),
    abudhabi: market('Abu Dhabi', 'United Arab Emirates', 3, 54.38, 24.45),
    riyadh: market('Riyadh', 'Saudi Arabia', 3, 46.68, 24.68),
    jiangmen: cn('Jiangmen', 113.08, 22.58)
  };

  const statuses = {
    driverless: ['Public driverless', '#0d987b'],
    supervised: ['Public supervised', '#3d78df'],
    pilot: ['Limited access', '#a77321'],
    testing: ['Testing', '#8b5cce'],
    planned: ['Announced', '#6c788b'],
    commercial: ['Commercial freight', '#a04937'],
    reported: ['Details unconfirmed', '#657485'],
    inactive: ['Ended or paused', '#8e6879']
  };

  const noDriver = 'No onboard operator';
  const safetyDriver = 'Onboard safety operator';
  const unknown = 'Unconfirmed';
  const publicAccess = 'Public booking';
  const restricted = 'Approved or invited riders';
  const noAccess = 'No passenger booking';
  const contract = 'Contracted customers';
  const entries = [];
  function add(operator, city, status, access, supervision, booking, note, refs, type = 'Robotaxi', program = '', related = []) {
    entries.push({id: [operator, city, program || type].join('-').toLowerCase().replace(/ /g, '-'), operator, city, status, access, supervision, booking, note, refs, type, program, related});
  }

  for (const city of ['sf', 'la', 'phoenix', 'austin', 'dallas', 'houston', 'sanantonio', 'atlanta', 'nashville', 'miami', 'tampa', 'orlando', 'sandiego']) {
    const booking = ['atlanta', 'austin'].includes(city) ? 'Uber' : city === 'nashville' ? 'Waymo or Lyft' : 'Waymo app';
    add('waymo', city, 'driverless', publicAccess, noDriver, booking, 'Waymo lists this market as serving riders. Trips operate within the local service area.', ['waymo', ...(['miami', 'orlando'].includes(city) ? ['waymoFl'] : []), ...(['sandiego', 'tampa', 'sanantonio'].includes(city) ? ['waymoOpen'] : [])]);
  }

  for (const city of ['denver', 'lv']) {
    add('waymo', city, 'pilot', restricted, noDriver, 'Waymo app / rollout', 'Waymo lists this market as serving riders. The access label follows the sourced phased rollout and may lag a later opening to everyone.', ['waymo', city === 'lv' ? 'waymoVegas' : 'waymoEarly']);
  }
  add('waymo', 'london', 'testing', noAccess, safetyDriver, '—', 'Supervised autonomous road testing. Waymo lists London among upcoming markets.', ['waymoUk', 'waymo']);
  add('waymo', 'tokyo', 'testing', noAccess, 'Human behind the wheel', '—', 'Waymo, GO and Nihon Kotsu are adapting the system to Tokyo streets. The local program describes crew in the driver’s seat during this phase.', ['waymoJp', 'waymo']);

  for (const city of ['austin', 'dallas', 'fortworth', 'houston', 'sanantonio', 'miami', 'orlando', 'tampa']) {
    add('tesla', city, 'driverless', publicAccess, noDriver, 'Tesla Robotaxi app', 'Tesla lists this market in its operating network. No-monitor service is corroborated at city level by the linked rollout tracker.', ['tesla', 'teslaCities']);
  }
  add('tesla', 'sf', 'supervised', publicAccess, 'Safety driver behind the wheel', 'Tesla Robotaxi app', 'Tesla identifies the Bay Area service as safety-driver operation.', ['teslaSf', 'teslaCities']);
  add('tesla', 'phoenix', 'planned', noAccess, unknown, '—', 'Tesla has identified Phoenix as a planned market. Passenger service is unconfirmed.', ['teslaSf', 'teslaCities']);

  add('zoox', 'lv', 'driverless', publicAccess, noDriver, 'Zoox app', 'Public rides to and from designated points in and around the Las Vegas Strip.', ['zoox']);
  for (const city of ['sf', 'austin', 'miami']) {
    add('zoox', city, 'pilot', restricted, noDriver, 'Zoox Explorers', 'Access is through the Zoox Explorers program. Eligible members can use the program in San Francisco, Miami and Austin.', ['zooxSf']);
  }
  for (const city of ['dallas', 'phoenix']) {
    add('zoox', city, 'testing', noAccess, unknown, '—', 'Zoox announced testing with its retrofit fleet in this market. This record covers the testing program.', ['zooxTesting']);
  }

  for (const city of ['beijing', 'shenzhen', 'wuhan', 'chongqing']) {
    add('baidu', city, 'driverless', publicAccess, noDriver, 'Apollo Go app', 'Baidu names the market in its driverless operating footprint and lists permission for fare collection here. Access depends on the service zone.', city === 'shenzhen' ? ['baidu', 'baiduQ'] : ['baidu']);
  }
  for (const city of ['shanghai', 'chengdu', 'haikou', 'sanya']) {
    add('baidu', city, 'reported', unknown, noDriver, 'Check Apollo Go app', 'Baidu lists fully driverless operations here. City-level booking eligibility and fare terms remain unconfirmed in this tracker.', ['baidu']);
  }
  add('baidu', 'hongkong', 'testing', noAccess, noDriver, '—', 'Apollo Go reports fully driverless testing on Airport Island.', ['baiduQ']);
  add('baidu', 'london', 'testing', noAccess, unknown, '—', 'Apollo Go reports open-road tests in London with Uber and Lyft.', ['baiduQ']);
  add('baidu', 'dubai', 'driverless', publicAccess, noDriver, 'Check Apollo Go locally', 'Baidu reports expanded fully driverless commercial operations in Dubai. Booking can depend on the local channel and operating zone.', ['baiduQ']);

  add('pony', 'guangzhou', 'driverless', publicAccess, noDriver, 'PonyPilot app', 'Pony.ai reports an expanded commercial network with app booking between Nansha District and core urban areas.', ['ponyQ']);
  add('pony', 'shenzhen', 'driverless', publicAccess, noDriver, 'PonyPilot app', 'Pony.ai reports fully driverless commercial rides serving Shenzhen Bao’an International Airport.', ['ponyQ']);
  add('pony', 'shanghai', 'reported', unknown, noDriver, 'Check PonyPilot app', 'Pony.ai reports integrating driverless vehicles into operations in Pudong. Booking eligibility for the driverless vehicles remains unconfirmed here.', ['ponyQ']);
  add('pony', 'manchester', 'testing', noAccess, unknown, '—', 'Pony.ai reports road tests underway in Manchester.', ['ponyQ']);
  add('pony', 'jiangmen', 'testing', 'Pre-commercial deployment', unknown, '—', 'Pony.ai reports deploying robotrucks at Jiangmen Port with regular commercial operations planned.', ['ponyQ'], 'Freight');
  add('pony', 'shenzhen', 'testing', 'Pre-commercial deployment', unknown, '—', 'Pony.ai reports deploying robotrucks at Mawan Port with regular commercial operations planned.', ['ponyQ'], 'Freight');

  add('verne', 'zagreb', 'supervised', publicAccess, safetyDriver, 'Uber', 'The public Uber launch is a supervised service. Verne owns and operates the fleet and Pony.ai supplies the driving system.', ['verneUber', 'verne'], 'Robotaxi', 'Uber service', ['pony']);
  add('verne', 'zagreb', 'pilot', restricted, noDriver, 'Invitation', 'A separate fully driverless passenger trial launched on a 22 km route for invited riders.', ['verne', 'ponyQ'], 'Robotaxi', 'Driverless trial', ['pony']);
  add('wayve', 'london', 'supervised', publicAccess, 'Safety driver behind the wheel', 'Uber', 'Wayve-powered autonomous trips are offered through Uber in a limited launch area. A human sits behind the wheel.', ['wayve', 'tfl', 'wayveAp']);
  add('moia', 'hamburg', 'pilot', restricted, safetyDriver, 'MOIA app after registration', 'The ALIKE ridepooling test offers free trips for selected participants in parts of Winterhude, Barmbek and Wandsbek.', ['moia'], 'Shuttle');

  add('weride', 'madrid', 'planned', noAccess, unknown, '—', 'The DGT authorized public-road testing for WeRide, Uber and AVOMO. WeRide reported mapping ahead of the joint launch.', ['weQ']);
  add('weride', 'zurich', 'supervised', publicAccess, 'Safety driver behind the wheel', 'iamo pilot', 'The Furttal passenger pilot is run with SBB and Swiss Transit Lab. The linked SBB announcement describes a safety driver at launch.', ['sbb', 'weQ'], 'Robotaxi', 'Furttal pilot');
  add('weride', 'zurich', 'pilot', 'Eligible airport staff', noDriver, 'Airport staff service', 'WeRide reports a Robobus without an onboard safety operator on the airport staff shuttle route.', ['zrh', 'weQ'], 'Shuttle', 'Airport Robobus');
  add('weride', 'guangzhou', 'reported', 'Commercial booking', unknown, 'WeRide mini program', 'WeRide reports commercial robotaxi service across parts of Tianhe, Haizhu and Huangpu. The cited update does not specify supervision by route.', ['weQ']);
  add('weride', 'punggol', 'supervised', publicAccess, safetyDriver, 'Grab Ai.R', 'Public fixed-route shuttle pilot in Singapore, operated by Grab with WeRide technology. The LTA documents onboard safety operators at launch.', ['lta', 'ltaUpdate'], 'Shuttle');
  add('cdg', 'punggol', 'supervised', publicAccess, safetyDriver, 'ComfortDelGro Zig', 'Public fixed-route shuttle pilot alongside Grab’s service. The LTA documents onboard safety operators at launch.', ['lta', 'ltaUpdate'], 'Shuttle');
  add('weride', 'dubai', 'driverless', publicAccess, noDriver, 'Uber', 'The operator reports fare-charging driverless robotaxi trips in supported Dubai zones.', ['weDubai', 'weQ']);
  add('weride', 'abudhabi', 'driverless', publicAccess, noDriver, 'Uber', 'Fully driverless commercial service is documented in Abu Dhabi. The label applies to the driverless service and availability can vary by zone.', ['weAbu', 'weQ']);
  add('seoul', 'seoul', 'supervised', publicAccess, 'Safety driver behind the wheel', 'Kakao T', 'Seoul’s public late-night service covers Gangnam. City service terms specify one onboard safety driver, despite the city’s use of “driverless” in a headline.', ['seoul', 'seoulAug']);

  add('motional', 'lv', 'driverless', publicAccess, noDriver, 'Uber', 'Motional began offering fully driverless Uber trips on 2 Dec 2026 in its Las Vegas service area.', ['motional']);
  add('avride', 'dallas', 'supervised', publicAccess, safetyDriver, 'Uber', 'Uber’s Dallas service launch documented an onboard specialist. The cited launch terms are the last verified supervision mode in this record.', ['avride']);
  add('delijn', 'leuven', 'supervised', publicAccess, 'Trained staff member onboard', 'De Lijn line 16', 'Regular passengers can ride the fixed route between Leuven station and Heverlee. De Lijn states a trained staff member remains onboard. WeRide supplies the shuttles.', ['delijn', 'weQ'], 'Shuttle', '', ['weride']);
  add('nysse', 'tampere', 'driverless', publicAccess, noDriver, 'Nysse public transit', 'The electric shuttle links Lintuhytti and Hervantajärvi tram stop. Nysse reports remote monitoring since 24 Jun 2026.', ['nysse'], 'Shuttle');
  add('ruter', 'oslo', 'pilot', 'Pilot participant access', 'Safety driver behind the wheel', 'Ruter pilot', 'Ruter and Holo are testing demand-responsive autonomous transport in Groruddalen and nearby Lørenskog. Ruter documents a safety operator in the driver’s seat.', ['ruter'], 'Shuttle');
  add('turin', 'turin', 'inactive', 'Trial completed', unknown, '—', 'The city reports completion of the AuToMove shuttle trial in March 2026. A successor service is unconfirmed in this record.', ['turin'], 'Shuttle');
  add('eiheiji', 'eiheiji', 'inactive', 'Service suspended', 'No onboard operator before suspension', '—', 'The municipality suspended the ZEN drive Level 4 shuttle from 1 Apr 2026 after the vehicle and system warranty and maintenance period expired.', ['eiheiji'], 'Shuttle');
  add('weride', 'riyadh', 'reported', publicAccess, unknown, 'Uber', 'WeRide lists public robotaxi operations. Its November market update does not specify the current onboard supervision mode for Riyadh.', ['weNov', 'riyadh']);

  add('aurora', 'dallas', 'commercial', contract, 'No driver behind the wheel', 'Contracted freight', 'Commercial driverless freight between Dallas and Houston. The cited company disclosures also cover supervised work across the wider network.', ['aurora', 'auroraQ'], 'Freight', 'Dallas–Houston');
  add('kodiak', 'dallas', 'commercial', contract, noDriver, 'Contracted freight', 'Kodiak announced daily Dallas–Houston driverless freight service on behalf of IKEA on 14 Dec 2026.', ['kodiak'], 'Freight', 'Dallas–Houston');
  add('gatik', 'fortworth', 'commercial', contract, noDriver, 'Contracted freight', 'Gatik reports commercial middle-mile deliveries in Dallas–Fort Worth without a human driver or safety observer behind the wheel.', ['gatik'], 'Freight', 'Dallas–Fort Worth');

  const metrics = [
    { operator: 'pony', value: '2,768', label: 'Robotaxi fleet', scope: 'Operator-reported fleet · 30 Sep 2026', source: 'ponyQ' },
    { operator: 'weride', value: '2,300+', label: 'Robotaxi fleet', scope: 'Global robotaxi fleet · 31 Oct 2026', source: 'weQ' },
    { operator: 'tesla', value: '1,841', label: 'Texas reported vehicles', scope: 'Texas AV program report · 1 Dec 2026', source: 'tx' },
    { operator: 'waymo', value: '1,458', label: 'Texas reported vehicles', scope: 'Texas AV program report · 1 Dec 2026', source: 'tx' }
  ];

  return {snapshot, regions, markets, operators, statuses, sources, entries, metrics};
})();
