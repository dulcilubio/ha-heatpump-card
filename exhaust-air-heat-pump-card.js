/* Exhaust Air Heat Pump Card 1.5.0 — no dependencies. */
(() => {
  const humidityKeys = ['humidity','humidity_rate','absolute_humidity','absolute_rate','shower_until'];
  const fields = {
    humidity: ['Relativ luftfuktighet','%'], humidity_rate: ['Förändring av relativ fukt','%/min'],
    absolute_humidity: ['Absolut luftfuktighet','g/m³'], absolute_rate: ['Förändring av absolut fukt','g/m³/min'],
    shower_until: ['Duschforcering till',''],
    supply_target: ['Beräknad framledning', '°C'],
    suction: ['Sugledning · BT17', '°C'], cold_water: ['Inkommande kallvatten', '°C'],
    priority: ['Driftprioritet', ''], evaporator: ['Förångare · BT16', '°C'],
    compressor_temp: ['Kompressortemperatur · BT18', '°C'],
    exhaust: ['Frånluft · BT20', '°C'], extract: ['Avluft · BT21', '°C'],
    fan: ['Fläkt', '%'], compressor: ['Kompressor', ''],
    supply: ['Framledning · BT2', '°C'], return: ['Retur · BT3', '°C'],
    hot_water_top: ['Varmvatten topp · BT7', '°C'], hot_water: ['Varmvatten laddning · BT6', '°C'],
    outdoor: ['Utomhus', '°C'], addition: ['Elpatronens effekt', 'kW'],
    addition_state: ['Eltillsatsstatus', ''], alarm: ['Larm', ''],
    circulation: ['Cirkulationspump · GP1', ''], total_power: ['Pumpens eleffekt', ''],
    current_be1: ['BE1', 'A'], current_be2: ['BE2', 'A'], current_be3: ['BE3', 'A']
  };
  const editorLabels = {
    humidity: 'Exhaust humidity (%)', humidity_rate: 'Relative humidity rate (%/min)',
    absolute_humidity: 'Absolute humidity (g/m³)', absolute_rate: 'Absolute humidity rate (g/m³/min)',
    shower_until: 'Shower boost end (Unix seconds)',
    show_controls: 'Show control panel', heat_entity: 'Heating curve offset (steps)',
    water_entity: 'Hot water comfort mode', fan_entity: 'Fan mode control',
    price_entity: 'Smart Price Adaption heating offset (read only)',
    supply_target: 'Calculated supply temperature · S1',
    name: 'Card title', theme: 'Color scheme', animation: 'Animate flow',
    alarm_entity: 'Alarm used to find sensors automatically',
    suction: 'Suction line · BT17', cold_water: 'Incoming domestic cold water temperature',
    priority: 'Operating priority', evaporator: 'Evaporator · BT16', compressor_temp: 'Compressor temperature · BT18',
    outdoor: 'Outdoor temperature · BT1',
    exhaust: 'Extract air before the evaporator · BT20',
    extract: 'Exhaust air after the evaporator · BT21',
    fan: 'Fan speed (%) or operating mode',
    compressor: 'Compressor status',
    supply: 'Heating supply temperature · BT2',
    return: 'Heating return temperature · BT3',
    hot_water_top: 'Hot water tank top · BT7',
    hot_water: 'Hot water charging temperature · BT6',
    addition: 'Auxiliary heater power (kW)',
    addition_state: 'Auxiliary heater status',
    circulation: 'Circulation pump status · GP1',
    total_power: 'Heat pump electrical power (W or kW)',
    current_be1: 'Household phase current · BE1',
    current_be2: 'Household phase current · BE2',
    current_be3: 'Household phase current · BE3',
    alarm: 'Alarm status',
  };
  const statusDomains = {
    compressor: ['sensor', 'binary_sensor'],
    fan: ['sensor', 'number', 'select'],
    circulation: ['sensor', 'binary_sensor', 'switch'],
    addition_state: ['sensor', 'binary_sensor'],
    alarm: ['binary_sensor', 'sensor'],
  };
  const suffixes = {
    "exhaust": "exhaust_air_az30_bt20",
    "extract": "extract_air_az30_bt21",
    "fan": "fan_speed_exhaust_air",
    "compressor": "status_compressor",
    "supply": "supply_line_bt2",
    "return": "return_line_bt3",
    "hot_water_top": "hot_water_top_bt7",
    "hot_water": "hot_water_charging_bt6",
    "outdoor": "outdoor_temperature",
    "addition": "power_internal_add_heat",
    "circulation": "pump_heating_medium_gp1",
    "current_be1": "current_be1",
    "current_be2": "current_be2",
    "current_be3": "current_be3"
};
  // Register number and object ID after removal of register suffixes.
  const local = {
    supply_target: [43009, 'calc_supply_s1'],
    suction: [40022, 'eb100_ep14_bt17_suction'],
    exhaust: [40025, 'bt20_exhaust_air_temp_1'], extract: [40026, 'bt21_vented_air_temp_1'],
    supply: [40008, 'bt2_supply_temp_s1'], return: [40012, 'eb100_ep14_bt3_return_temp'],
    outdoor: [40004, 'bt1_outdoor_temperature'], hot_water: [40014, 'bt6_hw_load'],
    hot_water_top: [40013, 'bt7_hw_top'], fan: [43108, 'fan_speed_current'],
    compressor: [43427, 'compressor_state_ep14'], circulation: [43431, 'supply_pump_state_ep14'],
    addition: [43084, 'int_el_add_power'], addition_state: [43091, 'int_el_add_state'],
    current_be1: [40083, 'eb100_be1_current'], current_be2: [40081, 'eb100_be2_current'],
    current_be3: [40079, 'eb100_be3_current'], priority: [43086, 'prio'],
    evaporator: [40020, 'eb100_bt16_evaporator_temp'], compressor_temp: [40023, 'eb100_bt18_compressor_temp']
  };
  const hasRegister = (id, entry, number) => {
    if (entry?.platform && entry.platform !== 'nibe_heatpump') return false;
    return id.endsWith('_' + number) || (entry?.platform === 'nibe_heatpump' &&
      String(entry.unique_id ?? '').split(/[^0-9]+/).at(-1) === String(number));
  };
  const modes = new Map([['NORMAL','Normal'], ['HEAT','Värme'], ['HOT WATER','Varmvatten'],
    ['OFF','Av'], ['COOLING','Kyla'], ['POOL','Pool']]);
  const fanSettings = ['normal', '1', '2', '3', '4'];
  for (const speed of fanSettings) {
    const key = 'fan_' + speed;
    editorLabels[key] = 'Exhaust fan setpoint (%) · ' + speed;
    fields[key] = ['Fläktbörvärde · ' + speed, '%'];
    statusDomains[key] = ['number', 'sensor'];
  }
  const formatter = new Intl.NumberFormat('sv-SE', {maximumFractionDigits: 2});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const point = (key, x, y, label, width = 142) => `<g class="reading" data-key="${key}" transform="translate(${x} ${y})"><rect width="${width}" height="63" rx="12"/><text class="label" x="13" y="21">${label}</text><text class="value" data-value="${key}" x="13" y="48">—</text></g>`;
  class ExhaustAirHeatPumpCard extends HTMLElement {
    constructor() {
      super(); this.attachShadow({mode:'open'});
      this.shadowRoot.addEventListener('click', e => this.open(e));
      this.shadowRoot.addEventListener('keydown', e => {if (e.key==='Enter'||e.key===' ') {if(e.target.closest('[data-key]')) {e.preventDefault();this.open(e);}}});
    }
    setConfig(config) {
      const mappings = config?.entities ?? {};
      if (!config || typeof mappings !== 'object' || Array.isArray(mappings)) {
        throw new Error('entities ska vara en mappning från mätpunkt till entity-ID.');
      }
      const entities = {};
      for (const [key, id] of Object.entries(mappings)) {
        if (Object.hasOwn(fields, key) && (id == null || id === '')) continue;
        if (!(Object.hasOwn(fields, key)) || typeof id !== 'string' || !/^[a-z_]+\.[a-z0-9_]+$/.test(id)) {
          throw new Error(`Ogiltig entitetskoppling för ${key}`);
        }
        entities[key] = id;
      }
      this.config = {...config, name: config.name || 'NIBE F372', theme: config.theme || 'auto',
        animation: config.animation ?? true, entities};
      if (!['auto', 'dark', 'light'].includes(this.config.theme)) throw new Error('Välj auto, dark eller light.');
      this.history = new Map();
      this.resetWindow();
      this.panelSignature = null;
      this.feedback = '';
      this.inputs = null;
      this.build();
      this.update();
    }
    static getStubConfig() { return {type: 'custom:exhaust-air-heat-pump-card'}; }
    static getConfigForm() {
      return {
        schema: [
          {name: 'name', selector: {text: {}}},
          {name: 'theme', selector: {select: {options: [
            {value: 'auto', label: 'Follow Home Assistant'},
            {value: 'dark', label: 'Dark'},
            {value: 'light', label: 'Light'},
          ]}}},
          {name: 'animation', selector: {boolean: {}}, default: true},
          {
            name: 'entities',
            type: 'expandable',
            title: 'Sensor mappings',
            schema: Object.keys(fields).map(name => ({
              name,
              selector: {entity: {filter: [{domain: statusDomains[name] ?? ['sensor']}]}},
            })),
          },
          {name:'show_controls',selector:{boolean:{}},default:false},
          ...Object.entries({heat_entity:'number',water_entity:'select',fan_entity:'select',price_entity:'sensor'})
            .map(([name,domain]) => ({name,selector:{entity:{filter:[{domain:[domain]}]}}})),
          {name: 'alarm_entity', selector: {entity: {filter: [{domain: ['binary_sensor', 'sensor']}]} }},
        ],
        computeLabel: field => editorLabels[field.name],
        computeHelper: field => field.name === 'alarm_entity'
          ? 'Optional. Select the F372 alarm when automatic matching cannot identify your pump.'
          : undefined,
      };
    }
    set hass(hass) {
      this._hass = hass;
      this.update();
    }
    getCardSize() { return Math.ceil(((this.clientWidth || 450) * 946 / 540 + 245) / 50); }
    getGridOptions() { return {columns: 12, rows: 'auto', min_columns: 9}; }
    resolve() {
      const states = this._hass?.states ?? {};
      const registry = this._hass?.entities;
      if (registry && this.bindingSource === registry && this.boundConfig === this.config) return this.ids;
      const all = Object.keys(registry ?? states);
      const explicit = this.config.entities;
      const configuredAlarm = explicit.alarm || this.config.alarm_entity;
      const anchors = Object.entries(explicit).filter(([key]) => key !== 'total_power' && !humidityKeys.includes(key))
        .map(([,id]) => registry?.[id]?.device_id).filter(Boolean);
      const devices = new Set(anchors);
      const candidates = all.filter(id => /^(binary_sensor|sensor)\./.test(id) &&
        (/f372.*_alarm(?:_\d+)?$/.test(id) || (registry?.[id]?.platform === 'nibe_heatpump' &&
          hasRegister(id, registry[id], 45001))) &&
        (!devices.size || devices.has(registry?.[id]?.device_id)));
      const alarm = configuredAlarm || (devices.size <= 1 && candidates.length === 1 ? candidates[0] : undefined);
      const ids = {alarm, ...explicit};
      const device = registry?.[alarm]?.device_id || (devices.size === 1 ? anchors[0] : undefined);
      const prefix = alarm?.split('.')[1]?.replace(/_alarm(?:_\d+)?$/, '');
      const sensors = all.filter(id => id.startsWith('sensor.') && (device
        ? registry[id]?.device_id === device
        : prefix && id.startsWith('sensor.' + prefix + '_')));
      for (const [key, [number, suffix]] of Object.entries(local)) {
        if (ids[key]) continue;
        const byNumber = sensors.filter(id => hasRegister(id, registry?.[id], number));
        const legacy = suffixes[key];
        const matches = byNumber.length ? byNumber : sensors.filter(id =>
          id.endsWith('_' + suffix) || id === 'sensor.' + suffix ||
          (legacy && new RegExp('_' + legacy + '(?:_\\d+)?$').test(id)));
        if (matches.length === 1) ids[key] = matches[0];
      }
      // Only pair the active mode with presets from that fan's own device.
      const fanDevice = registry?.[ids.fan]?.device_id;
      const fanPrefix = ids.fan?.match(/^(?:sensor|select)\.(.+)_(?:fan_speed_current|fan_mode)(?:_\d+)?$/)?.[1];
      if (ids.fan && registry?.[ids.fan]?.platform !== 'myuplink') {
        const numbers = all.filter(id => id.startsWith('number.') && (fanDevice
          ? registry[id]?.device_id === fanDevice
          : !registry && fanPrefix && id.startsWith('number.' + fanPrefix + '_')));
        for (const [index, speed] of fanSettings.entries()) {
          const key = 'fan_' + speed;
          if (ids[key]) continue;
          const matches = numbers.filter(id => hasRegister(id, registry?.[id], 47265 - index) ||
            id.endsWith('_exhaust_fan_speed_' + speed) || id === 'number.exhaust_fan_speed_' + speed);
          if (matches.length === 1) ids[key] = matches[0];
        }
      }
      this.ids = ids;
      this.boundConfig = this.config;
      this.bindingSource = registry;
      return ids;
    }
    state(key) { return this._hass?.states?.[this.ids?.[key]]; }
    raw(key) {
      const state = String(this.state(key)?.state ?? '').trim();
      return ['', 'unknown', 'unavailable', 'none'].includes(state.toLowerCase()) || Number(state) === -32768
        ? null : state;
    }
    num(key) {
      const raw = this.raw(key);
      return raw !== null && Number.isFinite(Number(raw)) ? Number(raw) : null;
    }
    fanReading() {
      const mode = this.raw('fan')?.toUpperCase();
      const speed = mode === 'NORMAL' ? 'normal' : mode?.match(/^FAN MODE ([1-4])$/)?.[1];
      const key = speed ? 'fan_' + speed : 'fan';
      const unit = this.state(key)?.attributes?.unit_of_measurement;
      const value = !speed && this.isFanMode() ? null : this.num(key);
      const valid = value !== null && value >= 0 && value <= 100 && (!unit || unit === '%');
      return {percent: valid ? value : null, preset: Boolean(speed) && valid};
    }
    isFanMode() {
      const id = this.ids?.fan;
      return Boolean(id && (id.startsWith('select.') ||
        hasRegister(id, this._hass?.entities?.[id], 43108) ||
        this.state('fan')?.attributes?.device_class === 'enum'));
    }
    text(key) {
      if (key === 'priority' || (key === 'fan' && (this.isFanMode() || this.num(key) === null))) {
        const value = this.raw(key);
        return value ? modes.get(value.toUpperCase()) ?? value : '—';
      }
      if (['compressor', 'alarm', 'circulation', 'addition_state'].includes(key)) {
        return this.raw(key) === null ? '—' : this._hass?.formatEntityState?.(this.state(key)) ?? this.raw(key);
      }
      const value = this.num(key);
      if (value === null) return '—';
      const unit = this.state(key)?.attributes?.unit_of_measurement ?? fields[key][1];
      return [formatter.format(value), unit].filter(Boolean).join(' ');
    }
    matches(key,list) {const r=this.raw(key);return r!==null && list.map(s=>String(s).toLowerCase()).includes(r.toLowerCase());}
    open(e) {
      const node=e.target.closest('[data-key]');const id=node && this.ids?.[node.dataset.key];
      if(id && this.state(node.dataset.key)) this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:id}}));
    }
    controls() {
      if (this.config?.show_controls !== true) return [];
      const rows = [];
      for (const [key,label,domain] of [['heat_entity','Värmejustering','number'],
          ['water_entity','Varmvatten','select'],['fan_entity','Ventilation','select']]) {
        const id = this.config[key];
        if (!id || !new RegExp('^' + domain + '\\.[a-z0-9_]+$').test(id)) continue;
        const state = this._hass?.states?.[id];
        const attr = state?.attributes ?? {};
        const current = state?.state;
        const options = Array.isArray(attr.options) ? attr.options : [];
        const valid = this._hass?.connected !== false && !!current &&
          !['unknown','unavailable'].includes(current) && (domain === 'select'
            ? options.includes(current)
            : [attr.min,attr.max,attr.step,Number(current)].every(Number.isFinite) &&
              attr.step > 0 && +current >= attr.min && +current <= attr.max);
        rows.push({key,label,id,domain,current,options,attr,valid});
      }
      return rows;
    }
    controlLabel(value) {
      return new Map([['NORMAL','Normal'],['ECONOMY','Ekonomi'],['LUXURY','Lyx'],
        ['SMART CONTROL','Smart']]).get(value) ?? value.replace(/^FAN MODE /,'');
    }
    renderControls() {
      const panel = this.shadowRoot.querySelector('#controls');
      if (!panel) return;
      const rows = this.controls();
      panel.hidden = !rows.length;
      if (!rows.length) return;
      const price = this._hass?.states?.[this.config.price_entity];
      const signature = JSON.stringify([rows.map(r => [r.id,r.current,r.options,r.valid,r.attr.min,r.attr.max,r.attr.step]),
        price?.state, this.pending, this.feedback]);
      if (this.panelSignature === signature) return;
      this.panelSignature = signature;
      panel.innerHTML = '<h3>Styrning</h3>';
      for (const r of rows) {
        const row = document.createElement('div');
        row.className = 'ctrl-row';
        const title = document.createElement('div');
        title.textContent = r.label;
        row.append(title);
        const group = document.createElement('div');
        group.className = 'ctrl-buttons';
        group.setAttribute('role','group');
        group.setAttribute('aria-label',r.label);
        const button = (text,value,selected,disabled) => {
          const el = document.createElement('button');
          el.type = 'button';
          el.textContent = text;
          el.disabled = !!this.pending || disabled;
          if (r.domain === 'select') el.setAttribute('aria-pressed',String(selected));
          else el.setAttribute('aria-label',text === '+' ? 'Höj ett steg' : 'Sänk ett steg');
          el.addEventListener('click', () => this.sendControl(r,value));
          group.append(el);
        };
        if (!r.valid) group.textContent = 'Ej tillgänglig';
        else if (r.domain === 'number') {
          const n = Number(r.current), step = r.attr.step;
          button('−',-1,false,n - step < r.attr.min);
          const output = document.createElement('strong');
          output.textContent = formatter.format(n) + ' steg';
          group.append(output);
          button('+',1,false,n + step > r.attr.max);
        } else {
          for (const option of r.options) button(this.controlLabel(option),option,option === r.current,false);
        }
        row.append(group);
        panel.append(row);
        if (r.domain === 'number' && price?.state && Number.isFinite(Number(price.state))) {
          const info = document.createElement('small');
          info.textContent = 'Smart Price Adaption · värmepåverkan ' + (this._hass.formatEntityState?.(price) ?? price.state);
          panel.append(info);
        }
      }
      const note = document.createElement('small');
      note.setAttribute('role','status');
      note.textContent = this.pending ? 'Väntar på pumpen…' : this.feedback || '';
      panel.append(note);
    }
    async sendControl(previous,choice) {
      const row = this.controls().find(r => r.id === previous.id && r.key === previous.key);
      if (this.pending || !row?.valid || row.current !== previous.current) return;
      let service, data;
      if (row.domain === 'number') {
        if (![1,-1].includes(choice)) return;
        const value = Number((Number(row.current) + choice * row.attr.step).toFixed(6));
        if (value < row.attr.min || value > row.attr.max) return;
        service = 'set_value';
        data = {value};
      } else {
        if (!row.options.includes(choice) || row.current === choice) return;
        service = 'select_option';
        data = {option:choice};
      }
      this.pending = true;
      this.feedback = '';
      this.renderControls();
      try {
        await this._hass.callService(row.domain, service, {entity_id:row.id, ...data});
        this.feedback = 'Kommando skickat. Visar rapporterat läge.';
      } catch {
        this.feedback = 'Kunde inte ändra inställningen. Kontrollera anslutning och behörighet.';
      } finally {
        this.pending = false;
        this.renderControls();
      }
    }
    resetWindow() {
      this.windowKey = null;
      this.requestToken = null;
      this.history?.clear();
      this.inputs = null;
    }
    loadHistory(now) {
      if (!this.isConnected || !this._hass?.callApi || this._hass.connected === false ||
          document.visibilityState === 'hidden') return;
      const keys = Object.keys(fields).filter(k => fields[k][1] && this.ids[k] && this.state(k));
      if (!keys.length) return;
      const ids = [...new Set(keys.map(k => this.ids[k]))];
      const signature = JSON.stringify(ids);
      if (this.windowKey === signature) return;
      this.windowKey = signature;
      const token = this.requestToken = {};
      const start = now - 300000;
      const from = new Date(start - 2000).toISOString();
      const query = new URLSearchParams({filter_entity_id: ids.join(','), end_time:new Date(now).toISOString()});
      this.historyRequest = this._hass.callApi('GET','history/period/' + from + '?' + query)
        .then(groups => {
          if (this.requestToken !== token || !this.isConnected || !Array.isArray(groups)) return;
          const byId = new Map(groups.filter(g => g?.length).map(g => [g[0].entity_id,g]));
          const at = (id,time) => byId.get(id)?.findLast(e => Date.parse(e.last_updated || e.last_changed) <= time);
          for (const key of keys) {
            if (key.startsWith('fan_')) continue;
            const id = this.ids[key], series = this.history.get(key);
            if (!series || !byId.has(id) || series.points[0]?.time > now) continue;
            const times = new Set([start]);
            const sources = key === 'fan' ? [id,...fanSettings.map(s => this.ids['fan_' + s])] : [id];
            for (const src of sources) for (const row of byId.get(src) ?? []) {
              const time = Date.parse(row.last_updated || row.last_changed);
              if (time > start && time < now) times.add(time);
            }
            const points = [];
            for (const time of [...times].sort((a,b) => a-b)) {
              let row = at(id,time);
              if (key === 'fan') {
                const mode = row?.state?.toUpperCase();
                const speed = mode === 'NORMAL' ? 'normal' : mode?.match(/^FAN MODE ([1-4])$/)?.[1];
                if (speed) row = at(this.ids['fan_' + speed],time);
                else if (this.isFanMode()) row = undefined;
              }
              const value = Number(row?.state);
              const unit = row?.attributes?.unit_of_measurement;
              if (!row?.state?.trim() || !Number.isFinite(value) || value === -32768 ||
                  (unit && unit !== series.unit) || (key === 'fan' && (value < 0 || value > 100))) {
                points.length = 0;
              } else points.push({time,value});
            }
            series.points = points.concat(series.points);
          }
          this.inputs = null;
          this.update();
        }).catch(() => { /* Recorder is optional. Keep sampling live readings. */ });
    }
    connectedCallback() {
      this.resume ??= () => {
        if (document.visibilityState === 'hidden') return;
        this.resetWindow();
        this.update();
      };
      document.addEventListener('visibilitychange',this.resume);
      this.inputs = null;
      this.update();
      if (!this.clock) this.clock = setInterval(() => {
        this.inputs = null;
        this.update();
      }, 30000);
    }
    disconnectedCallback() {
      document.removeEventListener('visibilitychange',this.resume);
      this.resetWindow();
      clearInterval(this.clock);
      this.clock = null;
      this.history?.clear();
      this.inputs = null;
    }
    trend(key, value, now) {
      const previous = this.history.get(key);
      const id = this.ids[key];
      const unit = this.state(key)?.attributes?.unit_of_measurement ?? fields[key][1];
      if (!id || value === null || !unit) {
        this.history.delete(key);
        return '';
      }
      const series = previous?.id === id && previous.unit === unit &&
        now - previous.last <= 90000 ? previous : {id, unit, points: []};
      series.last = now;
      const points = series.points;
      if (!points.length || now - points.at(-1).time >= 15000) points.push({time: now, value});
      while (points.length > 1 && points[1].time <= now - 300000) points.shift();
      this.history.set(key, series);
      if (now - points[0].time < 300000) return '';
      const threshold = {'°C': 0.2, '°F': 0.36, 'W': 50, 'kW': 0.05, 'A': 0.1, '%': 1}[unit] ?? 0.1;
      const diff = value - points[0].value;
      return Math.abs(diff) + 1e-8 < threshold ? '→' : diff > 0 ? '↑' : '↓';
    }
    updateFreshness(now) {
      // Only include live pump temperatures, never settings, meters or counters.
      const keys = ['supply','return','exhaust','extract','hot_water','hot_water_top',
        'evaporator','compressor_temp','outdoor'].filter(key => this.ids[key]);
      const badge = this.shadowRoot.querySelector('#freshness');
      let latest = 0, reported = false, missing = 0;
      for (const key of keys) {
        if (this.num(key) === null) { missing++; continue; }
        const state = this.state(key);
        const report = Date.parse(state.last_reported);
        const time = Number.isFinite(report) ? report : Date.parse(state.last_updated);
        if (!Number.isFinite(time) || time > now + 60000) { missing++; continue; }
        if (time > latest) { latest = time; reported = Number.isFinite(report); }
      }
      const age = Math.max(0, Math.floor((now - latest) / 1000));
      const elapsed = age < 60 ? 'nyss' : age < 3600 ? Math.floor(age / 60) + ' min sedan'
        : Math.floor(age / 3600) + ' h sedan';
      const offline = this._hass?.connected === false;
      const status = offline || !latest ? 'unknown' : missing || age >= 300 ? 'warning' : 'fresh';
      const label = offline ? 'Frånkopplad' : !latest ? 'Dataålder okänd'
        : (reported ? 'Rapport ' : 'Ändring ') + elapsed + (missing ? ' · data saknas' : '');
      badge.dataset.status = status;
      badge.textContent = label;
      badge.title = 'Senaste ' + (reported ? 'rapport' : 'ändring') +
        ' bland kortets temperaturgivare' + (latest ? ' · ' + new Date(latest).toLocaleTimeString('sv-SE') : '');
    }
    build() {
      this.shadowRoot.innerHTML=`<style>
        :host{display:block;--warm:#e99b52;--hot:#f47861;--cold:#64bed2;--green:#49bba3;--ink:var(--primary-text-color,#e9f1f4);--muted:var(--secondary-text-color,#92a6b3);--surface:var(--ha-card-background,var(--card-background-color,#17232e));--panel:var(--secondary-background-color,#1d2c38);--line:var(--divider-color,#33434f)}
        ha-card{display:block;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:24px;overflow:hidden;font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif)}
        ha-card[data-theme=dark]{--surface:#14212c;--panel:#1c2c39;--ink:#edf4f6;--muted:#9bb0bd;--line:#30414e}
        ha-card[data-theme=light]{--surface:#fafbf9;--panel:#eff3f2;--ink:#203a46;--muted:#5a717b;--line:#d8e1e2;--hot:#cb503a;--warm:#b97729;--cold:#237f97;--green:#247b68}
        #freshness{display:flex;align-items:center;gap:7px;margin:6px 0 0 2px;color:var(--muted);font-size:12px;line-height:1.35}
        #freshness::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:currentColor}
        #freshness[data-status=fresh]::before{background:#22ad75;animation:pulse-data 3.6s ease-in-out infinite}
        #freshness[data-status=warning]::before{background:#dd941d}
        .no-animation #freshness::before{animation:none}
        @keyframes pulse-data{0%,100%{box-shadow:0 0 0 0 rgba(34,173,117,0)}50%{box-shadow:0 0 0 4px rgba(34,173,117,.2)}}
        .trend{color:var(--muted);fill:currentColor}
        .trend.up{color:#e44740}.trend.down{color:#2487ed}
        #controls{margin:16px 0;padding:14px;background:var(--panel);border-radius:16px;color:var(--ink)}
        #controls h3{margin:0 0 12px;font-size:16px}
        .ctrl-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:14px;margin-top:12px}
        .ctrl-buttons{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
        .ctrl-buttons strong{min-width:66px;text-align:center}
        .ctrl-buttons button{font:inherit;font-weight:550;min-height:40px;min-width:38px;padding:0 9px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}
        .ctrl-buttons button[aria-pressed=true]{background:var(--ink);color:var(--surface)}
        .ctrl-buttons button:disabled{opacity:.55;cursor:default}
        #controls small:not(:empty){display:block;color:var(--muted);margin-top:8px;font-size:12px}
        header{padding:24px 24px 0;display:flex;justify-content:space-between;align-items:center;gap:12px}h2{font-size:23px;letter-spacing:-.7px;line-height:1.2;margin:5px 0 0;font-weight:650}.eyebrow{font-size:10px;letter-spacing:2px;color:var(--muted);text-transform:uppercase}
        .outdoor{padding:9px 12px;background:var(--panel);border-radius:12px;font-size:17px;white-space:nowrap}.outdoor > span{display:block;color:var(--muted);font-size:10px;margin-bottom:3px}
        .status{margin:16px 24px 0;display:flex;gap:8px;flex-wrap:wrap;font-size:12px}.pill{padding:6px 10px;background:var(--panel);border-radius:8px;color:var(--muted)}.pill.running{color:var(--green)}.pill.danger{color:var(--hot)}
        svg{display:block;width:100%;height:auto}svg text{fill:var(--ink);font-family:inherit}.house{fill:var(--panel);opacity:.48;stroke:var(--line);stroke-width:1.5}.label{font-size:13px;fill:var(--muted)}.value{font-size:20px;font-weight:600;letter-spacing:-.5px}.caption{font-size:14px;fill:var(--muted)}.small{font-size:12px;fill:var(--muted)}.section{font-size:11px;fill:var(--muted);letter-spacing:2px}.reading rect{fill:var(--surface);stroke:var(--line);stroke-width:1}.reading[role=button]{cursor:pointer}.reading[role=button]:hover rect,.reading:focus rect{stroke:var(--cold);stroke-width:2}.reading:focus{outline:none}.reading[data-missing=true]{opacity:.52}
        .pipe{fill:none;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}.warm{stroke:var(--warm)}.cold{stroke:var(--cold)}.hot{stroke:var(--hot)}.flow{visibility:hidden;stroke:var(--surface);stroke-width:2;stroke-dasharray:3 20;opacity:.75;animation:travel 2s linear infinite;animation-play-state:paused}.air-on .air.flow,.compressor-on .refrigerant.flow,.water-on .water.flow{visibility:visible;animation-play-state:running}.air.flow{animation-duration:var(--air-period,2s)}.no-animation .flow{animation:none}.equipment{fill:var(--panel);stroke:var(--line);stroke-width:2}.radiator{fill:none;stroke:var(--warm);stroke-width:5;stroke-linecap:round}.comp-ring{fill:var(--surface);stroke:var(--line);stroke-width:3}.compressor-on .comp-ring{stroke:var(--hot)}.fan-blades{transform-origin:425px 176px;animation:spin var(--fan-period,3s) linear infinite;animation-play-state:paused}.air-on .fan-blades{animation-play-state:running}.no-animation .fan-blades{animation:none}
        footer{border-top:1px solid var(--line);padding:14px 24px 18px;font-size:11px;color:var(--muted)}.legend{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:10px}.legend i{width:16px;height:3px;display:inline-block;vertical-align:middle;margin-right:5px;border-radius:2px}.note{line-height:1.5}.demo{color:var(--warm)}[hidden]{display:none!important}[role=button]{cursor:pointer}button{font:inherit;border:0;color:inherit}
        .comp-symbol{fill:var(--muted)}.compressor-on .comp-symbol{fill:var(--hot)}
        .meters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.meter{background:var(--panel);padding:6px 9px;border-radius:8px}.meter b{margin-left:4px;color:var(--ink)}
        .pill.heating{color:var(--hot)}details{margin:8px 0}summary{cursor:pointer}ul{padding-left:16px;overflow-wrap:anywhere}
        [role=button]:focus-visible{outline:2px solid var(--cold);outline-offset:2px}
        @keyframes travel{to{stroke-dashoffset:-46}}@keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.flow,.fan-blades,#freshness::before{animation:none!important}}@media(max-width:420px){header{padding:18px 18px 0}h2{font-size:21px}.status{margin-left:18px;margin-right:18px}footer{padding-left:18px;padding-right:18px}}
        ha-card{border:0;box-shadow:0 12px 40px #102f4412;container-type:inline-size;font-variant-numeric:tabular-nums}
        .sky{background:radial-gradient(ellipse at 96% 0%,#236f74 0,transparent 65%),linear-gradient(130deg,#102438,#103b48);color:#f4fffe;padding-bottom:18px;border-radius:0 0 26px 26px;--panel:#ffffff13;--ink:#f4fffe;--muted:#c0d7df;--line:#ffffff28;--green:#73e8c1;--hot:#ffad91}
        .sky header{padding:20px 20px 0}.sky .status{margin:14px 18px 0;gap:6px}.sky .pill{border-radius:16px;font-size:11px}
        .sky .danger{background:#812730;color:white}.sky .trend.up{color:#ffae93}.sky .trend.down{color:#88d6ff}
        .overview,.moist{display:flex;gap:8px;align-items:stretch;margin:21px 18px 0}
        .overview>div,.moist>div{flex:1;min-width:0}.sky small{font-size:12px;display:block;color:var(--muted)}
        .overview b,.moist b{display:block;font-weight:550;letter-spacing:-.04em;margin-top:3px;font-size:clamp(16px,5.1cqw,26px)}
        .overview .trend{font-size:.64em}.moist{padding:13px 15px;margin-top:16px;background:#ffffff0d;border:1px solid #ffffff20;border-radius:18px}
        .moist b{font-size:clamp(17px,5.4cqw,27px)}.moist small[data-key]{margin-top:5px;font-size:clamp(10px,2.8cqw,13px)}
        #boost{margin:12px 18px 0;color:#83ebcf;font-size:13px}
        .diagram{margin:0}.diagram>summary{padding:16px 21px;font-weight:550;font-size:14px;letter-spacing:.01em}
        .diagram[open]>summary{padding-bottom:0}.sky #freshness{color:var(--muted)}.sky .outdoor{border:1px solid #ffffff20}
        footer{font-size:12px}.note{line-height:1.55}.reading rect{rx:13px}
      </style>
      <ha-card data-theme="${esc(this.config.theme)}">
        <div class="sky"><header><div><h2>${esc(this.config.name)}</h2><div id="freshness"></div></div><div class="outdoor" data-key="outdoor"><span>Utomhus</span><b data-value="outdoor">—</b></div></header>
        <div class="overview">
          <div data-key="hot_water_top"><small>Varmvatten</small><b data-value="hot_water_top"></b></div>
          <div data-key="supply"><small>Framledning</small><b data-value="supply"></b></div>
          <div data-key="fan"><small id="fanLabel">Fläkt</small><b id="fanOverview"></b></div>
        </div>
        <div class="moist" hidden>
          <div><div data-key="humidity"><small>Luftfuktighet</small><b data-value="humidity"></b></div>
            <small data-key="humidity_rate" data-value="humidity_rate" hidden></small></div>
          <div id="absolute" hidden><div data-key="absolute_humidity"><small>Absolut fukt</small><b data-value="absolute_humidity"></b></div>
            <small data-key="absolute_rate" data-value="absolute_rate" hidden></small></div>
        </div>
        <div id="boost" hidden></div>
        <div class="status"><span class="pill" id="compressor-status" data-key="compressor">Kompressor · —</span><span class="pill" data-key="addition">Elpatron · <b data-value="addition">—</b></span><span class="pill" id="alarm-status" data-key="alarm">Larm · —</span></div>
        </div>
        <details class="diagram" open><summary>Så arbetar pumpen</summary>
        <svg viewBox="0 0 540 946" aria-label="Schematisk frånluftvärmepump med tre kretsar">
          <path class="house" d="M42 116L270 23 498 116V933H42Z"/>
          <path d="M418 81V43H447V94" fill="none" stroke="var(--line)" stroke-width="5"/>
          <text class="section" x="28" y="37">VENTILATION</text>
          <path class="pipe warm" d="M138 133V176H215"/>
          <path class="pipe air flow" d="M138 133V176H215"/>
          <path class="pipe cold" d="M325 176H494"/>
          <path class="pipe air flow" d="M325 176H494"/>
          <path d="M484 168L496 176 484 184" fill="none" stroke="var(--cold)" stroke-width="3"/>
          <circle cx="425" cy="176" r="20" class="equipment"/>
          <g class="fan-blades" fill="var(--cold)"><path d="M425 176Q403 172 416 163Q428 157 425 176M425 176Q439 158 443 174Q444 188 425 176M425 176Q434 196 417 192Q407 186 425 176"/></g>
          ${point('exhaust',67,62,'Frånluft · BT20')}${point('extract',329,62,'Avluft · BT21')}
          <g data-key="fan" class="reading"><rect x="339" y="200" width="149" height="32" rx="8"/><text class="caption" x="349" y="221">Fläkt <tspan data-value="fan">—</tspan></text></g>
          <rect class="equipment" x="211" y="154" width="118" height="45" rx="9"/>
          <path d="M221 185L238 165 251 185 264 165 277 185 290 165 303 185 318 165" fill="none" stroke="var(--cold)" stroke-width="2"/>
          <text class="caption" x="270" y="145" text-anchor="middle">Förångare</text>
          <text class="caption" text-anchor="middle" x="270" y="84" data-key="evaporator">BT16<tspan x="270" dy="21" font-size="17" font-weight="600" data-value="evaporator">—</tspan></text>
          <text class="small" x="145" y="303" data-key="suction">Sugledning BT17 · <tspan data-value="suction">—</tspan></text>
          <text class="section" x="28" y="260">KÖLDMEDIUM</text>
          <path class="pipe cold" d="M235 199V279H123V324"/>
          <path class="pipe refrigerant flow" d="M235 199V279H123V324"/>
          <path class="pipe hot" d="M123 380V416H220"/>
          <path class="pipe refrigerant flow" d="M123 380V416H220"/>
          <path class="pipe warm" d="M320 416H391V340"/>
          <path class="pipe refrigerant flow" d="M320 416H391V340"/>
          <path class="pipe cold" d="M391 318V250H306V199"/>
          <path class="pipe refrigerant flow" d="M391 318V250H306V199"/>
          <circle class="comp-ring" cx="123" cy="352" r="30"/>
          <path d="M107 367V338L140 352Z" class="comp-symbol"/>
          <text class="caption" x="169" y="333">Kompressor</text><text class="small" x="169" y="352" id="compressor-label">—</text>
          <text class="caption" x="169" y="373" data-key="compressor_temp">BT18 · <tspan data-value="compressor_temp">—</tspan></text>
          <path d="M378 313H404L378 345H404Z" fill="var(--surface)" stroke="var(--warm)" stroke-width="2"/>
          <text class="small" x="410" y="327">Expansions-</text><text class="small" x="410" y="342">ventil</text>
          <rect class="equipment" x="217" y="398" width="106" height="42" rx="9"/>
          <path d="M228 408L242 430 255 408 268 430 281 408 294 430 311 408" fill="none" stroke="var(--hot)" stroke-width="2"/>
          <text class="caption" x="270" y="391" text-anchor="middle">Kondensor</text>
          <text class="section" x="28" y="478">VÄRME &amp; VARMVATTEN</text>
          <path class="pipe hot" d="M244 440V500H67V886H210"/>
          <path class="pipe water flow" d="M244 440V500H67V886H210"/>
          <path class="pipe cold" d="M318 886H473V500H295V440"/>
          <path class="pipe water flow" d="M318 886H473V500H295V440"/>
          <path fill="var(--hot)" d="M58 656H76L67 669Z"/>
          <path fill="var(--cold)" d="M464 665H482L473 652Z"/>
          ${point('supply',38,514,'Framledning · BT2',182)}
          ${point('return',320,514,'Retur · BT3',182)}
          <text class="caption" x="82" y="601" data-key="supply_target">Bör · <tspan data-value="supply_target">—</tspan></text>
          <text class="caption" x="332" y="601" id="delta"></text>
          <text class="section" x="270" y="641" text-anchor="middle">VARMVATTENBEREDARE</text>
          <rect x="227" y="694" width="86" height="152" rx="35" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>
          <path d="M235 737V729Q235 702 270 702T305 729V737Z" fill="var(--hot)" opacity=".18"/>
          <path d="M235 804H305V811Q305 838 270 838T235 811Z" fill="var(--cold)" opacity=".2"/>
          <path class="pipe hot" d="M67 855H214V767H227"/>
          <path d="M227 767H288Q298 767 298 776T288 785H251Q241 785 241 794T251 803H313" fill="none" stroke="var(--warm)" stroke-width="4"/>
          <path class="pipe cold" d="M313 803H326V855H473"/>
          <path d="M270 694V668H380Q394 668 394 682V692M363 668V658M353 658H373" fill="none" stroke="var(--hot)" stroke-width="6" stroke-linecap="round"/>
          <path d="M394 700Q382 717 394 719Q406 717 394 700" fill="var(--hot)"/>
          <text class="caption" x="394" y="740" text-anchor="middle">Varmvatten</text>
          <path d="M448 828H306" fill="none" stroke="var(--surface)" stroke-width="11"/>
          <path d="M448 828H306" fill="none" stroke="var(--cold)" stroke-width="5"/>
          <path d="M342 828L356 820V836Z" fill="var(--cold)"/>
          <text class="caption" x="397" y="789" text-anchor="middle">Kallvatten in</text>
          <text class="caption" x="397" y="810" text-anchor="middle" data-key="cold_water" data-value="cold_water">—</text>
          <path d="M193 726H247M193 793H247" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="3 3"/>
          <circle cx="247" cy="726" r="4" fill="var(--hot)"/>
          <circle cx="247" cy="793" r="4" fill="var(--warm)"/>
          ${point('hot_water_top',82,693,'Topp · BT7',119)}
          ${point('hot_water',82,763,'Laddning · BT6',119)}
          <path class="radiator" d="M210 886V877q0 -8 6 -8t6 8v18q0 8 6 8t6 -8v-18q0 -8 6 -8t6 8v18q0 8 6 8t6 -8v-18q0 -8 6 -8t6 8v18q0 8 6 8t6 -8v-18q0 -8 6 -8t6 8v18q0 8 6 8t6 -8v-18q0 -8 6 -8t6 8v9"/>
          <text class="caption" x="270" y="924" text-anchor="middle">Radiatorer / golvvärme</text>
        </svg>
        </details>
        <footer><div class="meters" aria-label="Effekt och ström">
          <div class="meter" data-key="priority" hidden>Prioritet <b data-value="priority"></b></div>
          <div class="meter" data-key="total_power" hidden>Pumpens eleffekt <b data-value="total_power">—</b></div>
          <div class="meter" data-key="addition_state" hidden>Eltillsatsstatus <b data-value="addition_state">—</b></div>
          <div class="meter" data-key="circulation" hidden>Cirkulation GP1 <b id="pump-status">—</b></div>
          <div class="meter" data-key="current_be1" hidden>Hus BE1 <b data-value="current_be1">—</b></div>
          <div class="meter" data-key="current_be2" hidden>Hus BE2 <b data-value="current_be2">—</b></div>
          <div class="meter" data-key="current_be3" hidden>Hus BE3 <b data-value="current_be3">—</b></div>
        </div><div class="legend"><span><i style="background:var(--warm)"></i>Varm luft</span><span><i style="background:var(--hot)"></i>Varm sida</span><span><i style="background:var(--cold)"></i>Kallare sida</span></div><div class="note" id="note"></div><section id="controls" hidden></section><details><summary>Sensorkopplingar</summary><ul id="bindings"></ul></details><div class="note">Principbild · separata kretsar · tryck på ett värde för detaljer</div></footer>
      </ha-card>`;
    }
    update() {
      if(!this.config || !this.shadowRoot.querySelector('ha-card'))return;
      const root=this.shadowRoot, card=root.querySelector('ha-card');
      const ids = this.resolve();
      const now = Date.now();
      this.renderControls();
      if (this.lastConnection !== this._hass?.connected || now - this.lastTick > 90000) this.resetWindow();
      this.lastTick = now;
      this.loadHistory(now);
      this.lastConnection = this._hass?.connected;
      const inputs = Object.keys(fields).map(key => [ids[key], this.state(key)]);
      if (this.inputs?.every(([id, state], i) => id === inputs[i][0] && state === inputs[i][1])) return;
      this.inputs = inputs;
      this.updateFreshness(now);
      for (const el of root.querySelectorAll('[data-value]')) el.textContent = this.text(el.dataset.value);
      for (const el of root.querySelectorAll('[data-key]')) {
        const key = el.dataset.key;
        const exists = Boolean(this.state(key));
        if (key === 'supply_target' || key === 'cold_water' || key === 'suction' || key === 'compressor_temp' || key === 'evaporator') {
          el.style.display = this.num(key) === null ? 'none' : '';
        }
        el.dataset.missing = String(this.text(key) === '—');
        el.setAttribute('aria-label', `${fields[key][0]}: ${this.text(key)}`);
        if (exists) {
          el.setAttribute('role', 'button');
          el.setAttribute('tabindex', '0');
        } else {
          el.removeAttribute('role');
          el.removeAttribute('tabindex');
        }
      }
      const active = this.matches('compressor', ['60', 'operating', 'running', 'on', 'i drift']);
      const idle = this.matches('compressor', ['20', 'off', 'idle', 'stopped', 'av']);
      const starting = this.matches('compressor', ['40', 'starting', 'startar']);
      const stopping = this.matches('compressor', ['100', 'stopping', 'stoppar']);
      const status = active ? 'I drift' : idle ? 'Av' : starting ? 'Startar' : stopping ? 'Stoppar' : this.text('compressor');
      const pumpOn = this.matches('circulation', ['1', 'on', 'running', 'på', 'i drift']);
      const pumpOff = this.matches('circulation', ['0', 'off', 'av']);
      const {percent: fan, preset} = this.fanReading();
      if (preset) root.querySelector('[data-value=fan]').textContent = formatter.format(fan) + ' %*';
      const validFan = fan !== null && fan >= 0 && fan <= 100;
      root.querySelector('#fanOverview').textContent = validFan ? formatter.format(fan)+' %' : this.text('fan');
      root.querySelector('#fanLabel').textContent = preset ? 'Fläktmål' : 'Fläkt';
      const rh = this.num('humidity');
      const showRH = rh !== null && rh >= 0 && rh <= 100;
      root.querySelector('.moist').hidden = !showRH;
      root.querySelector('#absolute').hidden = !(this.num('absolute_humidity') >= 0 && this.num('absolute_humidity') !== null);
      for (const key of ['humidity_rate','absolute_rate']) {
        const rate = this.num(key), node = root.querySelector('[data-value="'+key+'"]');
        node.hidden = rate === null;
        if (rate !== null) node.textContent = (rate > 0 ? '+' : '') + formatter.format(rate) + (key === 'humidity_rate' ? ' %-enh/min' : ' g/m³/min');
      }
      const minutes = Math.ceil(((this.num('shower_until') || 0)*1000-now)/60000);
      const boost = root.querySelector('#boost');
      boost.hidden = !showRH || minutes <= 0;
      boost.textContent = minutes > 0 ? 'Dusch · extra ventilation · max ' + minutes + ' min kvar' : '';
      const fanLevel = validFan ? fan / 100 : 0;
      const fanMode = fan === null && this.raw('fan') !== null;
      if (!validFan && !fanMode) root.querySelector('[data-value=fan]').textContent = '—';
      card.style.setProperty('--air-period', `${3.8 - 2.8 * fanLevel}s`);
      card.style.setProperty('--fan-period', `${4.6 - 3.8 * fanLevel}s`);
      card.classList.toggle('air-on', fanLevel > 0);
      card.classList.toggle('compressor-on', active);
      card.classList.toggle('water-on', pumpOn);
      card.classList.toggle('no-animation', this.config.animation === false);
      const compressor = root.querySelector('#compressor-status');
      compressor.textContent = `Kompressor · ${status}`;
      compressor.classList.toggle('running', active);
      root.querySelector('#compressor-label').textContent = status.length > 24 ? status.slice(0, 23) + '…' : status;
      root.querySelector('[data-key=addition]').classList.toggle('heating', (this.num('addition') ?? 0) > 0);
      root.querySelector('#pump-status').textContent = pumpOn ? 'På' : pumpOff ? 'Av' : this.text('circulation');
      const alarm = this.raw('alarm');
      const alarmEl = root.querySelector('#alarm-status');
      const code = alarm && /^\d+(?:\.0+)?$/.test(alarm) ? Number(alarm) : null;
      const danger = alarm === 'on' || code > 0;
      alarmEl.textContent = danger ? (code ? 'Larm · ' + code : 'Aktivt larm')
        : alarm === 'off' || code === 0 ? 'Inga larm' : 'Larm · —';
      alarmEl.classList.toggle('danger', danger);
      for (const el of root.querySelectorAll('.meter')) el.hidden = !ids[el.dataset.key];
      const sources = new Set(Object.entries(ids).filter(([key]) => key !== 'total_power')
        .map(([,id]) => this._hass?.entities?.[id]?.platform).filter(Boolean));
      const source = [sources.has('nibe_heatpump') && 'NIBE Heat Pump',
        sources.has('myuplink') && 'myUplink kan vara fördröjt'].filter(Boolean);
      if (preset) source.push('* Börvärde för fläktläge ' + this.text('fan') + ', inte uppmätt varvtal');
      else if (fanMode) source.push('Fläktläge utan uppmätt procent');
      else if (validFan) source.push('Luftrörelse följer fläktprocenten');
      source.push('Trend 5 min · ↑ stiger  → stabilt  ↓ sjunker');
      root.querySelector('#note').textContent = source.join(' · ');
      const supply = this.num('supply'), back = this.num('return');
      const tempUnit = k => this.state(k)?.attributes?.unit_of_measurement ?? '°C';
      root.querySelector('#delta').textContent = supply !== null && back !== null &&
        tempUnit('supply') === tempUnit('return')
        ? 'ΔT · ' + formatter.format(Math.round((supply - back) * 10) / 10) + ' ' + tempUnit('supply') : '';
      for (const el of root.querySelectorAll('[data-value]')) {
        const key = el.dataset.value;
        if (key.endsWith('_rate') || !fields[key][1] || !ids[key]) continue;
        const arrow = this.trend(key, key === 'fan' ? (validFan ? fan : null) : this.num(key), now);
        if (arrow) {
          const marker = el.namespaceURI === 'http://www.w3.org/2000/svg'
            ? document.createElementNS(el.namespaceURI, 'tspan') : document.createElement('span');
          marker.setAttribute('class', 'trend ' + (arrow === '↑' ? 'up' : arrow === '↓' ? 'down' : 'flat'));
          marker.textContent = ' ' + arrow;
          el.appendChild(marker);
        }
      }
      const list = root.querySelector('#bindings');
      const rows = Object.keys(fields).filter(key => (!key.startsWith('fan_') && !humidityKeys.includes(key)) || ids[key]).map(key => {
        const row = document.createElement('li');
        const id = ids[key];
        const status = this.text(key) === '—' || (key === 'fan' && !validFan && !fanMode) ? ' · saknar värde' : '';
        row.textContent = `${fields[key][0]} · ${id ? id + status : 'ingen entitet matchad'}`;
        return row;
      });
      list.replaceChildren(...rows);
    }
  }
  if(!customElements.get('exhaust-air-heat-pump-card')) customElements.define('exhaust-air-heat-pump-card',ExhaustAirHeatPumpCard);
  window.customCards=window.customCards||[];
  if(!window.customCards.some(c=>c.type==='exhaust-air-heat-pump-card'))window.customCards.push({type:'exhaust-air-heat-pump-card',name:'Exhaust Air Heat Pump Card',description:'Schematisk värmepump med luft, köldmedium och värmesystem.',preview:false});
})();

