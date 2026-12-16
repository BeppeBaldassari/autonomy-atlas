(() => {
  'use strict';

  const {snapshot, regions, markets, operators, statuses, sources, entries: curatedEntries, metrics} = atlasData;
  const {events: liveEvents, sources: monitoredSources, snapshots, checked} = atlasLive;
  const $ = id => document.getElementById(id);
  const icons = {
    atlas: '<path d="M5 8.5a8 8 0 0 1 11-2.9M19 15.5a8 8 0 0 1-11 2.9M7 16.8c1.8-4.9 5-7.9 9.9-9.8M7.4 11.6l-.6 5.2 5.2-.6M15 17l3.3-3.1"/><circle cx="18.2" cy="12.2" r="1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
    pin: '<path d="M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 0 1 14 0Z"/><circle cx="12" cy="9" r="2.3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    car: '<path d="M5 16v2m14-2v2M5 11l1.5-4A2 2 0 0 1 8.4 6h7.2a2 2 0 0 1 1.9 1.2L19 11M5 11h14c1.1 0 2 1 2 2v3H3v-3c0-1 .9-2 2-2Zm2 2.5h2m6 0h2"/>',
    driverless: '<path d="M5 13h14l1.5 2v3h-17v-3L5 13ZM6 13l1.4-3h9.2l1.4 3M6 18v2m12-2v2M9 6a4.2 4.2 0 0 1 6 0M6.5 4a8 8 0 0 1 11 0"/>',
    bar: '<path d="M4 20h16M6 16v-4m6 4V5m6 11V9"/>',
    reset: '<path d="M4 11a8 8 0 1 1 1.6 6M4 11V5m0 6h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5m0-8h.01"/>',
    chevronLeft: '<path d="m14 6-6 6 6 6"/>',
    chevronRight: '<path d="m10 6 6 6-6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.1"/><path d="m16 16 4 4"/>',
    external: '<path d="M13 5h6v6m0-6-8 8m5 0v6H5V8h6"/>',
    sort: '<path d="M9 6v12m-3-9 3-3 3 3m3 9V6m-3 9 3 3 3-3"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>'
  };

  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
  }

  for (const element of document.querySelectorAll('[data-icon]')) element.innerHTML = icon(element.dataset.icon);

  const escape = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  const normalized = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  const date = value => new Intl.DateTimeFormat('en-GB', {dateStyle: 'medium', timeZone: 'UTC'}).format(new Date(value + 'T12:00:00Z'));
  const snapshotDate = $('snapshot-date');
  snapshotDate.dateTime = snapshot;
  snapshotDate.textContent = date(snapshot);
  $('methodology-date').textContent = date(snapshot);
  const waymoRoster = snapshots['waymo-cities-current'] || {};
  const registry = {
    'new-york-ny': [-74.01, 40.71], 'boston-ma': [-71.06, 42.36], 'chicago-il': [-87.63, 41.88],
    'detroit-mi': [-83.05, 42.33], 'seattle-wa': [-122.33, 47.61], 'portland-or': [-122.68, 45.52],
    'sacramento-ca': [-121.49, 38.58], 'philadelphia-pa': [-75.17, 39.95], 'pittsburgh-pa': [-80.00, 40.44],
    'washington-dc': [-77.04, 38.91], 'baltimore-md': [-76.61, 39.29], 'charlotte-nc': [-80.84, 35.23],
    'minneapolis-mn': [-93.27, 44.98], 'new-orleans-la': [-90.07, 29.95], 'st-louis-mo': [-90.20, 38.63]
  };
  const automatedEntries = [];
  const replacedIds = new Set();
  for (const [marketKey, label] of Object.entries(waymoRoster)) {
    const [cityName, area] = label.split(', ');
    let key = Object.keys(markets).find(id => normalized(markets[id].name) === normalized(cityName));
    if (!key && registry[marketKey]) {
      key = marketKey;
      const [lng, lat] = registry[key];
      markets[key] = {name: cityName, country: 'United States', region: 'North America', lng, lat, area};
    }
    if (!key) continue;
    const previous = curatedEntries.find(record => record.operator === 'waymo' && record.city === key);
    if (previous && !['planned', 'testing'].includes(previous.status)) continue;
    if (previous) replacedIds.add(previous.id);
    automatedEntries.push({
      id: previous?.id || 'waymo-' + key + '-operator-listed', operator: 'waymo', city: key, status: 'reported',
      access: 'Operator lists this market as serving riders', supervision: 'Unconfirmed',
      booking: 'Check the Waymo app', note: 'Waymo’s public service directory now lists this market as serving riders. Booking eligibility and onboard supervision are pending city-level confirmation.',
      refs: ['waymo'], type: 'Robotaxi', program: 'Operator directory', related: []
    });
  }
  const entries = curatedEntries.filter(record => !replacedIds.has(record.id)).concat(automatedEntries);
  const tally = (records, field) => new Set(records.map(record => record[field])).size;
  const mapHeadlineStatus = ['driverless', 'supervised', 'pilot', 'commercial', 'testing', 'planned', 'reported', 'inactive'];
  const minimumZoom = 1;
  const maximumZoom = 18;
  const pageSize = 10;
  const state = {region: '', type: '', status: '', query: '', page: 0, order: 1, route: 'overview'};
  const regionStyles = {
    'North America': ['#6740d9', '#f0ebff', [-99, 39], 3.8],
    Europe: ['#3475d4', '#eaf2ff', [9, 48], 7],
    Asia: ['#0c9177', '#e5f6ef', [115, 24], 4.4],
    'Middle East': ['#ad6f24', '#fcf2e3', [51, 25], 13]
  };
  const lookup = entries.map(record => ({
    ...record,
    search: normalized([markets[record.city].name, markets[record.city].country, markets[record.city].area, markets[record.city].region,
      operators[record.operator][0], record.booking, record.program, ...record.related.map(key => operators[key][0])].join(' '))
  }));

  const badge = key => {
    const [label, color] = statuses[key];
    return '<span class="status-badge" style="--status:' + color + '"><span class="status-dot"></span>' + escape(label) + '</span>';
  };
  function operatorLabel(key) {
    const [name, initials, color] = operators[key];
    return '<span class="operator-label"><span class="operator-mark" style="--operator:' + color + '" aria-hidden="true">' + escape(initials) + '</span>' + escape(name) + '</span>';
  }
  function sourceURL(key) {
    return escape(sources[key][1]);
  }

  const stat = (name, value, meta, glyph, color = '') => '<div><div class="stat-name">' + escape(name) + '</div><div class="stat-value">' + escape(value) + '</div><div class="stat-meta">' + escape(meta) + '</div></div><span class="stat-icon ' + color + '">' + icon(glyph) + '</span>';

  $('stats').innerHTML = [
    ['Tracked markets', tally(entries, 'city'), 'Across ' + regions.length + ' regions', 'globe'],
    ['Deployment records', entries.length, 'Robotaxis, shuttles & freight', 'layers', 'blue'],
    ['Public driverless markets', tally(entries.filter(record => record.status === 'driverless'), 'city'), 'Rides with no onboard operator', 'driverless', 'mint'],
    ['Tracked operators', tally(entries, 'operator'), 'Across all vehicle types', 'car', 'rose']
  ].map(item => '<article class="stat">' + stat(...item) + '</article>').join('');

  const marketCount = Object.fromEntries(regions.map(region => [region, tally(entries.filter(record => markets[record.city].region === region), 'city')]));
  $('map-filters').innerHTML = ['', ...regions].map(region => '<button class="region-pill" type="button" data-region="' + escape(region) + '" aria-pressed="false">' + (region || 'Global') + '</button>').join('');
  $('region-list').innerHTML = regions.map(region => {
    const [color, tint] = regionStyles[region];
    const records = entries.filter(record => markets[record.city].region === region);
    const pct = 100 * marketCount[region] / Math.max(...Object.values(marketCount));
    return '<button class="region-row" type="button" data-region="' + escape(region) + '" aria-pressed="false" style="--region-color:' + color + ';--region-tint:' + tint + '">' +
      '<span class="region-icon">' + icon('globe') + '</span><span class="region-label"><strong>' + escape(region) + '</strong><small>' + marketCount[region] + ' markets · ' + records.length + ' records</small><span class="region-track" aria-hidden="true"><span class="region-fill" style="width:' + pct + '%"></span></span></span>' + icon('chevronRight') + '</button>';
  }).join('');

  $('map-legend').innerHTML = mapHeadlineStatus.map(key => '<span><i class="status-dot" aria-hidden="true" style="--status:' + statuses[key][1] + '"></i>' + escape(statuses[key][0]) + '</span>').join('');
  const definitions = {
    driverless: 'Public passenger booking with no onboard safety operator for the listed program. Remote assistance may be available.',
    supervised: 'Public passenger booking with a human safety operator onboard.',
    pilot: 'Passenger operations restricted to a waitlist, invitation, or an eligible group such as airport staff.',
    testing: 'Road testing, mapping, or pre-commercial freight deployment with no verified passenger booking or regular commercial freight service.',
    planned: 'A named future market or a permit with early preparations, before a sourced launch.',
    commercial: 'Autonomous freight operations carrying contracted loads. See each record for supervision and route scope.',
    reported: 'Operations are documented. The available evidence leaves access or onboard supervision unconfirmed.',
    inactive: 'A project has completed its trial, suspended service, or otherwise ceased operations as documented by its source.'
  };
  $('status-definitions').innerHTML = mapHeadlineStatus.map(key => '<dt>' + badge(key) + '</dt><dd>' + escape(definitions[key]) + '</dd>').join('');

  const sortedSources = Object.entries(sources).sort((a, b) => a[1][0].localeCompare(b[1][0]));
  $('source-library').innerHTML = sortedSources.map(([key, [name, , kind, published]]) => '<li><a href="' + sourceURL(key) + '" target="_blank" rel="noopener">' + escape(name) + '</a><small>' + escape(kind) + (published ? ' · ' + date(published) : '') + '</small></li>').join('');
  $('operator-list').innerHTML = Object.keys(operators).sort((a, b) => operators[a][0].localeCompare(operators[b][0])).map(key => {
    const actual = entries.filter(record => record.operator === key);
    const partnered = entries.filter(record => record.related.includes(key)).length;
    return '<button class="panel operator-card" type="button" data-operator="' + key + '"><strong>' + operatorLabel(key) + '</strong><small>' +
      actual.length + ' records in ' + tally(actual, 'city') + ' markets' + (partnered ? ' · ' + partnered + ' partner records' : '') + '</small></button>';
  }).join('');
  $('reported-metrics').innerHTML = metrics.map(metric => '<a class="stat" href="' + sourceURL(metric.source) + '" target="_blank" rel="noopener">' +
    stat(operators[metric.operator][0] + ' · ' + metric.label, metric.value, metric.scope, 'external') + '</a>').join('');

  const configureSelect = (id, label, options) => {
    $(id).innerHTML = '<option value="">' + label + '</option>' + options.map(([key, value]) => '<option value="' + escape(key) + '">' + escape(value) + '</option>').join('');
  };
  configureSelect('region', 'All regions', regions.map(key => [key, key]));
  configureSelect('status', 'All statuses', mapHeadlineStatus.map(key => [key, statuses[key][0]]));
  configureSelect('type', 'All vehicle types', ['Robotaxi', 'Shuttle', 'Freight'].map(key => [key, key]));

  function filterRecords() {
    const words = normalized(state.query).split(/\s+/).filter(Boolean);
    return lookup.filter(record =>
      (!state.region || markets[record.city].region === state.region) &&
      (!state.type || record.type === state.type) &&
      (!state.status || record.status === state.status) &&
      words.every(word => record.search.includes(word))
    ).sort((a, b) => state.order * (markets[a.city].name.localeCompare(markets[b.city].name) || operators[a.operator][0].localeCompare(operators[b.operator][0]) || a.id.localeCompare(b.id)));
  }

  function renderTable() {
    const matches = filterRecords();
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    state.page = Math.min(state.page, pages - 1);
    const from = state.page * pageSize;
    $('results').innerHTML = matches.slice(from, from + pageSize).map(record => {
      const market = markets[record.city];
      const primary = record.refs[0];
      return '<tr><td><button class="city-link" type="button" data-detail="' + record.id + '">' + escape(market.name) + '</button><small>' +
        escape([market.area, market.country].filter(Boolean).join(' · ')) + '</small></td><td>' + operatorLabel(record.operator) + (record.program ? '<small>' + escape(record.program) + '</small>' : '') + '<small class="mobile-type">' + escape(record.type) + '</small></td><td>' + escape(record.type) +
        '</td><td>' + badge(record.status) + '</td><td><a class="source-arrow" href="' + sourceURL(primary) + '" target="_blank" rel="noopener" aria-label="Source: ' + escape(sources[primary][0]) + '" title="' + escape(sources[primary][0]) + '">' + icon('external') + '</a></td></tr>';
    }).join('') || '<tr><td class="empty" colspan="5">No deployments match these filters.</td></tr>';
    $('results-count').textContent = matches.length ? (from + 1) + '–' + Math.min(from + pageSize, matches.length) + ' of ' + matches.length + ' records' : '0 records';
    $('page-count').textContent = (state.page + 1) + ' / ' + pages;
    $('prev').disabled = state.page === 0;
    $('next').disabled = state.page >= pages - 1;
    $('export').disabled = matches.length === 0;
    $('clear').hidden = !state.region && !state.type && !state.status && !state.query;
    $('sort-city-head').setAttribute('aria-sort', state.order === 1 ? 'ascending' : 'descending');
  }

  const lastChecked = checked ? new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short'
  }).format(new Date(checked)) : '';
  const checkedSummary = lastChecked ? 'Last check ' + lastChecked : 'The first source check is pending.';
  $('monitor-summary').textContent = checkedSummary;
  const sourceResults = Object.values(monitoredSources);
  const successfulSources = sourceResults.filter(source => source.state === 'ok').length;
  $('monitor-status').textContent = checkedSummary + (lastChecked ? ' · ' + successfulSources + '/' + sourceResults.length + ' sources available' : '');

  function updateRows(records) {
    return records.map(item => {
      const sourceName = monitoredSources[item.source]?.label || item.source;
      const when = item.published ? date(item.published) : 'Detected ' + date(item.observed.slice(0, 10));
      return '<article class="update-row"><div><div class="update-meta"><span>' + escape(item.category) + '</span> · ' + escape(when) +
        '</div><a href="' + escape(item.url) + '" target="_blank" rel="noopener">' + escape(item.title) +
        '</a><div class="update-source">' + escape(sourceName) + '</div></div><a class="source-arrow" href="' + escape(item.url) +
        '" target="_blank" rel="noopener" aria-label="Open source for ' + escape(item.title) + '">' + icon('external') + '</a></article>';
    }).join('') || '<p class="update-empty">No source updates in this view.</p>';
  }
  $('latest-updates').innerHTML = updateRows(liveEvents.slice(0, 3));
  configureSelect('update-category', 'All update types', Array.from(new Set(liveEvents.map(item => item.category))).sort().map(key => [key, key]));
  function renderUpdates() {
    const category = $('update-category').value;
    const selected = liveEvents.filter(item => !category || item.category === category);
    $('all-updates').innerHTML = updateRows(selected);
    $('update-count').textContent = selected.length + (selected.length === 1 ? ' update' : ' updates');
  }
  $('update-category').addEventListener('change', renderUpdates);
  renderUpdates();
  $('monitored-sources').innerHTML = sourceResults.map(source => {
    const label = source.state === 'ok' ? 'Available' : (source.success ? 'Last read ' + date(source.success.slice(0, 10)) : 'Unavailable');
    return '<li><a href="' + escape(source.url) + '" target="_blank" rel="noopener">' + escape(source.label) + '</a><small>' + escape(label) + '</small></li>';
  }).join('') || '<li>Awaiting the first check.</li>';
  const rosterLabels = Object.values(waymoRoster).sort();
  $('waymo-roster-card').hidden = !rosterLabels.length;
  $('waymo-roster').innerHTML = rosterLabels.map(label => '<li>' + escape(label) + '</li>').join('');

  function navigate() {
    const route = location.hash.slice(1).toLowerCase();
    state.route = ['deployments', 'updates', 'operators', 'methodology'].includes(route) ? route : 'overview';
    $('overview-page').hidden = state.route !== 'overview';
    $('deployments-page').hidden = !['overview', 'deployments'].includes(state.route);
    $('updates-page').hidden = state.route !== 'updates';
    $('operators-page').hidden = state.route !== 'operators';
    $('methodology-page').hidden = state.route !== 'methodology';
    for (const link of document.querySelectorAll('[data-page]')) {
      if (link.dataset.page === state.route) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    window.scrollTo(0, 0);
    if (state.route === 'overview') scheduleDraw();
  }

  function showRecords(city, records) {
    const market = markets[city];
    $('detail-subtitle').textContent = [market.country, market.region].join(' · ');
    $('detail-title').textContent = market.name;
    $('detail-body').innerHTML = records.map(record => '<article class="dialog-record"><h3>' + operatorLabel(record.operator) + (record.program ? ' · ' + escape(record.program) : '') + '</h3>' + badge(record.status) +
      '<p>' + escape(record.note) + '</p><dl class="detail-facts"><div><dt>Rider or customer access</dt><dd>' + escape(record.access) +
      '</dd></div><div><dt>Onboard supervision</dt><dd>' + escape(record.supervision) + '</dd></div><div><dt>Booking</dt><dd>' + escape(record.booking) +
      '</dd></div></dl><ul class="detail-sources">' + record.refs.map(ref => {
        const [name, , kind, published] = sources[ref];
        return '<li><a href="' + sourceURL(ref) + '" target="_blank" rel="noopener">' + escape(name) + '</a> <small>· ' + escape(kind) + (published ? ' · ' + date(published) : '') + '</small></li>';
      }).join('') + '</ul></article>').join('');
    if (!$('detail-dialog').open) $('detail-dialog').showModal();
    $('detail-dialog').querySelector('button').focus();
  }

  function showMarkets(cities) {
    if (cities.length === 1) {
      showRecords(cities[0], recordsByCity[cities[0]]);
      return;
    }
    $('detail-subtitle').textContent = 'Deployment map';
    $('detail-title').textContent = cities.length + ' nearby markets';
    $('detail-body').innerHTML = '<div class="market-choices">' + cities.slice().sort((a, b) => markets[a].name.localeCompare(markets[b].name)).map(key =>
      '<button class="market-choice" type="button" data-market="' + key + '"><strong>' + escape(markets[key].name) + '</strong><small>' + recordsByCity[key].length + ' records</small></button>').join('') + '</div>';
    $('detail-dialog').showModal();
  }

  $('detail-body').addEventListener('click', event => {
    const market = event.target.closest('[data-market]');
    if (market) showRecords(market.dataset.market, recordsByCity[market.dataset.market]);
  });
  $('detail-dialog').addEventListener('click', event => {
    if (event.target !== $('detail-dialog')) return;
    const rect = $('detail-dialog').getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) $('detail-dialog').close();
  });
  $('results').addEventListener('click', event => {
    const row = event.target.closest('[data-detail]');
    if (row) {
      const record = entries.find(entry => entry.id === row.dataset.detail);
      showRecords(record.city, [record]);
    }
  });

  function selectRegion(region, focusMap = false) {
    state.region = region;
    state.page = 0;
    $('region').value = region;
    for (const button of document.querySelectorAll('[data-region]')) {
      button.setAttribute('aria-pressed', String(button.dataset.region === region));
    }
    resetMap();
    renderTable();
    if (focusMap && window.innerWidth <= 760) $('map-filters').scrollIntoView({block: 'nearest'});
  }

  for (const id of ['map-filters', 'region-list']) {
    $(id).addEventListener('click', event => {
      const button = event.target.closest('[data-region]');
      if (button) selectRegion(button.dataset.region, id === 'region-list');
    });
  }
  $('region').addEventListener('change', () => selectRegion($('region').value));
  for (const id of ['type', 'status']) {
    $(id).addEventListener('change', () => {
      state[id] = $(id).value;
      state.page = 0;
      renderTable();
    });
  }
  $('query').addEventListener('input', () => {
    state.query = $('query').value;
    state.page = 0;
    renderTable();
  });
  $('clear').addEventListener('click', () => {
    state.query = state.type = state.status = '';
    $('query').value = $('type').value = $('status').value = '';
    selectRegion('');
    $('query').focus();
  });
  $('prev').addEventListener('click', () => { state.page--; renderTable(); });
  $('next').addEventListener('click', () => { state.page++; renderTable(); });
  $('sort-city').addEventListener('click', () => {
    state.order *= -1;
    state.page = 0;
    renderTable();
  });
  $('operator-list').addEventListener('click', event => {
    const target = event.target.closest('[data-operator]');
    if (!target) return;
    state.query = operators[target.dataset.operator][0];
    state.type = state.status = '';
    $('query').value = state.query;
    $('type').value = $('status').value = '';
    selectRegion('');
    location.hash = 'deployments';
  });

  $('export').addEventListener('click', () => {
    const rows = [['Market', 'Country', 'Region', 'Operator', 'Program', 'Vehicle type', 'Deployment status',
      'Access', 'Onboard supervision', 'Booking', 'Notes', 'Source URLs', 'Snapshot reviewed']];
    for (const record of filterRecords()) {
      const market = markets[record.city];
      rows.push([market.name, market.country, market.region, operators[record.operator][0], record.program,
        record.type, statuses[record.status][0], record.access, record.supervision, record.booking,
        record.note, record.refs.map(ref => sources[ref][1]).join(' | '), snapshot]);
    }
    const csv = rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], {type: 'text/csv;charset=utf-8'}));
    const download = document.createElement('a');
    download.href = url;
    download.download = 'autonomy-atlas-' + snapshot + '.csv';
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const recordsByCity = Object.create(null);
  for (const entry of entries) {
    (recordsByCity[entry.city] ??= []).push(entry);
  }
  const canvas = $('world-map');
  const context = canvas.getContext('2d');
  const stage = $('map-stage');
  const mapMarkers = $('map-markers');
  const projectLatitude = lat => -0.98 * (lat + 12 * Math.sin(lat * Math.PI / 180));
  const camera = {x: 0, y: projectLatitude(14), zoom: minimumZoom};
  let viewport = {width: 0, height: 0, zoom: 1};
  let frame = 0;
  let drag = null;

  const countries = atlasGeometry.map(polygons => {
    const path = new Path2D();
    let west = 180;
    let east = -180;
    for (const ring of polygons) {
      let previous = ring[0][0];
      ring.forEach(([lng, lat], index) => {
        const continuousLng = lng + 360 * Math.round((previous - lng) / 360);
        previous = continuousLng;
        west = Math.min(west, continuousLng);
        east = Math.max(east, continuousLng);
        if (index === 0) path.moveTo(continuousLng, projectLatitude(lat));
        else path.lineTo(continuousLng, projectLatitude(lat));
      });
      path.closePath();
    }
    return {path, west, east};
  });

  function resetMap() {
    const [, , [lng, lat], zoom] = regionStyles[state.region] || ['', '', [0, 14], minimumZoom];
    camera.x = lng;
    camera.y = projectLatitude(lat);
    camera.zoom = zoom;
    scheduleDraw();
  }

  function scheduleDraw() {
    if (!frame) frame = requestAnimationFrame(drawMap);
  }

  function drawMap() {
    frame = 0;
    const {clientWidth: width, clientHeight: height} = stage;
    if (!width || !height) return;
    const pixelRatio = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * pixelRatio) || canvas.height !== Math.round(height * pixelRatio)) {
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
    }

    const zoom = Math.min((width - 10) / 360, (height - 12) / 151) * camera.zoom;
    viewport = {width, height, zoom};
    const left = width / 2 - camera.x * zoom;
    const top = height / 2 - camera.y * zoom;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    const water = context.createLinearGradient(0, 0, 0, height);
    water.addColorStop(0, '#f0f3ff');
    water.addColorStop(1, '#eaf0fa');
    context.fillStyle = water;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = '#e0e8f7';
    context.lineWidth = 0.75;
    context.beginPath();
    for (let lng = -180; lng <= 180; lng += 30) {
      const x = left + lng * zoom;
      context.moveTo(x, 0);
      context.lineTo(x, height);
    }
    for (let lat = -60; lat <= 90; lat += 15) {
      const y = top + projectLatitude(lat) * zoom;
      context.moveTo(0, y);
      context.lineTo(width, y);
    }
    context.stroke();

    context.save();
    context.translate(left, top);
    context.scale(zoom, zoom);
    context.fillStyle = '#fcfdff';
    context.strokeStyle = '#d1daef';
    context.lineWidth = Math.max(0.06, 0.65 / zoom);
    context.lineJoin = 'round';
    for (const {path, west, east} of countries) {
      context.fill(path, 'evenodd');
      context.stroke(path);
      if (west < -180 || east > 180) {
        context.save();
        context.translate(west < -180 ? 360 : -360, 0);
        context.fill(path, 'evenodd');
        context.stroke(path);
        context.restore();
      }
    }
    context.restore();
    if (camera.zoom < 1.6 && width > 540) {
      context.fillStyle = '#657699';
      context.font = '650 9px Inter, sans-serif';
      context.textAlign = 'center';
      for (const [label, lng, lat] of [['N O R T H  A M E R I C A', -105, 54], ['E U R O P E', 19, 62],
        ['A S I A', 89, 52], ['M I D D L E  E A S T', 53, 12], ['A F R I C A', 19, 4], ['S O U T H  A M E R I C A', -59, -17],
        ['O C E A N I A', 135, -24]]) {
        context.fillText(label, left + lng * zoom, top + projectLatitude(lat) * zoom);
      }
    }

    updateMarkers(left, top);
    $('zoom-in').disabled = camera.zoom >= maximumZoom;
    $('zoom-out').disabled = camera.zoom <= minimumZoom;
  }

  function updateMarkers(left, top) {
    const {width, height, zoom} = viewport;
    const active = document.activeElement?.dataset.cities;
    const groups = [];
    for (const [key, market] of Object.entries(markets)) {
      if (!recordsByCity[key] || (state.region && market.region !== state.region)) continue;
      const x = left + market.lng * zoom;
      const y = top + projectLatitude(market.lat) * zoom;
      if (x < 15 || x > width - 15 || y < 15 || y > height - 15) continue;
      const existing = groups.find(group => Math.hypot(group.x - x, group.y - y) < 28);
      if (existing) {
        const n = existing.cities.length;
        existing.x = (existing.x * n + x) / (n + 1);
        existing.y = (existing.y * n + y) / (n + 1);
        existing.cities.push(key);
      } else {
        groups.push({x, y, cities: [key]});
      }
    }

    mapMarkers.innerHTML = groups.map(group => {
      const label = group.cities.length > 1 ? group.cities.length + ' markets' : markets[group.cities[0]].name;
      const groupStatuses = group.cities.flatMap(key => recordsByCity[key].map(record => record.status));
      const primary = mapHeadlineStatus.find(key => groupStatuses.includes(key));
      const color = group.cities.length > 1 ? '#7445de' : statuses[primary][1];
      return '<button type="button" class="pin' + (group.cities.length > 1 ? ' cluster' : '') + '" data-cities="' + group.cities.join(',') +
        '" style="left:' + group.x + 'px;top:' + group.y + 'px;--pin-color:' + color + '" aria-label="' + escape(label) + '">' +
        (group.cities.length > 1 ? group.cities.length : '') + '<span class="map-tooltip" aria-hidden="true">' + escape(label) + '</span></button>';
    }).join('');
    if (active) Array.from(mapMarkers.children).find(button => button.dataset.cities === active)?.focus({preventScroll: true});
  }

  function moveZoom(ratio, x = viewport.width / 2, y = viewport.height / 2) {
    const nextZoom = Math.max(minimumZoom, Math.min(maximumZoom, camera.zoom * ratio));
    if (nextZoom === camera.zoom) return;
    const scale = 1 - camera.zoom / nextZoom;
    camera.x += (x - viewport.width / 2) * scale / viewport.zoom;
    camera.y += (y - viewport.height / 2) * scale / viewport.zoom;
    camera.zoom = nextZoom;
    scheduleDraw();
  }

  $('reset-map').addEventListener('click', resetMap);
  $('zoom-in').addEventListener('click', () => moveZoom(1.65));
  $('zoom-out').addEventListener('click', () => moveZoom(1 / 1.65));
  mapMarkers.addEventListener('click', event => {
    const marker = event.target.closest('[data-cities]');
    if (marker) showMarkets(marker.dataset.cities.split(','));
  });
  canvas.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const bounds = canvas.getBoundingClientRect();
    moveZoom(Math.exp(-event.deltaY * 0.012), event.clientX - bounds.left, event.clientY - bounds.top);
  }, {passive: false});
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {x: event.clientX, y: event.clientY, cameraX: camera.x, cameraY: camera.y, zoom: viewport.zoom};
    canvas.classList.add('dragging');
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    camera.x = Math.min(179, Math.max(-179, drag.cameraX - (event.clientX - drag.x) / drag.zoom));
    camera.y = Math.min(64, Math.max(-92, drag.cameraY - (event.clientY - drag.y) / drag.zoom));
    scheduleDraw();
  });
  for (const action of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(action, () => {
      drag = null;
      canvas.classList.remove('dragging');
    });
  }
  new ResizeObserver(scheduleDraw).observe(stage);
  window.addEventListener('hashchange', navigate);
  selectRegion('');
  navigate();
})();
