/* FlightDecide Classic E6-B: the app's Classic flight computer (FD-1049..FD-1058) as a self-contained widget.
 *
 * A port of ios/FlightDecide/Views/Tools/Classic/ (ClassicModel, ClassicCatalog, ClassicCatalog+Flight,
 * ClassicEngine, ClassicComputerView) and the PilotToolsMath parts it uses. One plain script, no dependencies:
 *
 *   window.FDClassic.mount(containerEl, opts)   renders the face (see mount below)
 *   FDClassic.createEngine(storage, clock)      the state machine alone (node tests)
 *
 * The pure engine (math, formatting, parsing, catalogue, state machine over an injectable storage object) never
 * touches the DOM; the face (mount) is the last section. Storage keys keep the app's names ("fd.tools.windtri.tas")
 * inside one localStorage blob, "fd.classic.v1", so the port stays traceable to the Swift.
 *
 * Dropped from the app on purpose: the Visual-mode bridges (prepareVisual, matchVisual, pending solve choices),
 * carries on opening (a value another tool published is offered on the hint line instead; "=" takes it), the
 * haptics setting. Density altitude is ASA's CX-3 density-ratio method (FD-1057), never 120 ft per degree.
 */
(function () {
  'use strict';

  // ===================================================================================================== numbers

  /** Swift's `rounded()`: half away from zero. */
  function roundHA(x) { return x < 0 ? -Math.round(-x) : Math.round(x); }
  function isNum(x) { return typeof x === 'number' && isFinite(x); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function pad3(n) { return n < 10 ? '00' + n : (n < 100 ? '0' + n : String(n)); }
  function inRangeArr(v, r) { return r[0] <= v && v <= r[1]; }
  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  /** A solved number, or null (unavailable) when it is not finite. */
  function val(x) { return isNum(x) ? x : null; }
  function setEq(a, b) {
    var sa = new Set(a), sb = new Set(b);
    if (sa.size !== sb.size) return false;
    var same = true;
    sa.forEach(function (x) { if (!sb.has(x)) same = false; });
    return same;
  }
  function cmpTuple(a, b) {
    for (var i = 0; i < Math.min(a.length, b.length); i++) {
      if (a[i] < b[i]) return -1;
      if (a[i] > b[i]) return 1;
    }
    return a.length - b.length;
  }
  function parseDecimal(s) {
    return /^(\d+(\.\d*)?|\.\d+)$/.test(s) ? parseFloat(s) : null;
  }

  /** "141.03", "6,059", "62.5": up to `maxDecimals`, trailing zeros dropped, thousands grouped (en_US). */
  function fmtNumber(value, maxDecimals, minDecimals, grouping) {
    if (!isNum(value)) return '--';
    minDecimals = minDecimals || 0;
    if (grouping === undefined) grouping = true;
    var p = Math.pow(10, maxDecimals);
    var r = roundHA(value * p) / p;
    if (r === 0) r = 0;
    var neg = r < 0;
    var s = Math.abs(r).toFixed(maxDecimals);
    var dot = s.indexOf('.');
    var intPart = dot < 0 ? s : s.slice(0, dot);
    var frac = dot < 0 ? '' : s.slice(dot + 1);
    while (frac.length > minDecimals && frac.charAt(frac.length - 1) === '0') frac = frac.slice(0, -1);
    if (grouping) intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + intPart + (frac ? '.' + frac : '');
  }

  function stripZeros(s) {
    if (s.indexOf('.') < 0) return s;
    return s.replace(/0+$/, '').replace(/\.$/, '');
  }

  /** C's %.<p>g. */
  function fmtG(v, p) {
    if (v === 0) return '0';
    var e = v.toExponential(p - 1);
    var parts = e.split('e');
    var ex = parseInt(parts[1], 10);
    if (ex < -4 || ex >= p) {
      return stripZeros(parts[0]) + 'e' + (ex < 0 ? '-' : '+') + pad2(Math.abs(ex));
    }
    return stripZeros(v.toFixed(Math.max(0, p - 1 - ex)));
  }

  // ======================================================================================================= units

  var DIMENSIONS = ['temperature', 'distance', 'speed', 'altitude', 'pressure', 'volume', 'fuelFlow', 'weight',
    'verticalSpeed'];
  var DIM_UNITS = {
    temperature: ['celsius', 'fahrenheit'],
    distance: ['nauticalMile', 'statuteMile', 'kilometer'],
    speed: ['knot', 'milePerHour', 'kilometerPerHour'],
    altitude: ['foot', 'meter'],
    pressure: ['inchHg', 'hectopascal'],
    volume: ['usGallon', 'liter', 'imperialGallon'],
    fuelFlow: ['gallonPerHour', 'literPerHour'],
    weight: ['pound', 'kilogram'],
    verticalSpeed: ['footPerMinute', 'meterPerSecond']
  };
  var CLASSIC_SYMBOL = {
    celsius: '°C', fahrenheit: '°F', nauticalMile: 'NM', statuteMile: 'SM', kilometer: 'KM', knot: 'KTS',
    milePerHour: 'MPH', kilometerPerHour: 'KPH', foot: 'FT', meter: 'M', inchHg: 'IN HG', hectopascal: 'HPA',
    usGallon: 'US GAL', liter: 'L', imperialGallon: 'IMP GAL', gallonPerHour: 'GPH', literPerHour: 'LPH',
    pound: 'LBS', kilogram: 'KG', footPerMinute: 'FPM', meterPerSecond: 'M/S'
  };
  var M_PER_NM = 1852, M_PER_SM = 1609.344, M_PER_FT = 0.3048, HPA_PER_INHG = 33.8638866667,
    L_PER_USGAL = 3.785411784, L_PER_IMPGAL = 4.54609, KG_PER_LB = 0.45359237;

  function toBase(v, u) {
    switch (u) {
      case 'fahrenheit': return (v - 32) * 5 / 9;
      case 'statuteMile': case 'milePerHour': return v * M_PER_SM / M_PER_NM;
      case 'kilometer': case 'kilometerPerHour': return v * 1000 / M_PER_NM;
      case 'meter': return v / M_PER_FT;
      case 'hectopascal': return v / HPA_PER_INHG;
      case 'liter': case 'literPerHour': return v / L_PER_USGAL;
      case 'imperialGallon': return v * L_PER_IMPGAL / L_PER_USGAL;
      case 'kilogram': return v / KG_PER_LB;
      case 'meterPerSecond': return v * 60 / M_PER_FT;
      default: return v;
    }
  }
  function fromBase(v, u) {
    switch (u) {
      case 'fahrenheit': return v * 9 / 5 + 32;
      case 'statuteMile': case 'milePerHour': return v * M_PER_NM / M_PER_SM;
      case 'kilometer': case 'kilometerPerHour': return v * M_PER_NM / 1000;
      case 'meter': return v * M_PER_FT;
      case 'hectopascal': return v * HPA_PER_INHG;
      case 'liter': case 'literPerHour': return v * L_PER_USGAL;
      case 'imperialGallon': return v * L_PER_USGAL / L_PER_IMPGAL;
      case 'kilogram': return v * KG_PER_LB;
      case 'meterPerSecond': return v * M_PER_FT / 60;
      default: return v;
    }
  }
  function unitDimension(u) {
    for (var i = 0; i < DIMENSIONS.length; i++) if (DIM_UNITS[DIMENSIONS[i]].indexOf(u) >= 0) return DIMENSIONS[i];
    return null;
  }
  function convert(v, from, to) {
    var d = unitDimension(from);
    if (!d || d !== unitDimension(to)) return null;
    return fromBase(toBase(v, from), to);
  }
  var AVGAS_LB_PER_GAL = 6.0, JETA_LB_PER_GAL = 6.7;

  /** "01:14:38"; negative values keep their sign; whole seconds are cut, not rounded. */
  function hms(seconds) {
    if (!isNum(seconds) || Math.abs(seconds) >= 1e12) return '--:--:--';
    var neg = seconds < 0;
    var total = Math.floor(Math.abs(seconds) + 0.001);
    return (neg ? '-' : '') + pad2(Math.floor(total / 3600)) + ':' + pad2(Math.floor((total % 3600) / 60)) + ':' +
      pad2(total % 60);
  }

  /** "h:mm:ss", "h:mm" or a bare number (read in `bareUnitSeconds`). Seconds, or null. */
  function parseDuration(text, bareUnitSeconds) {
    if (bareUnitSeconds === undefined) bareUnitSeconds = 60;
    var t = String(text).trim();
    if (!t) return null;
    var neg = t.charAt(0) === '-';
    var body = neg ? t.slice(1) : t;
    var parts = body.split(':');
    if (parts.length < 1 || parts.length > 3) return null;
    if (parts.length === 1) {
      var v = parseDecimal(parts[0]);
      if (v === null) return null;
      return (neg ? -1 : 1) * v * bareUnitSeconds;
    }
    var nums = parts.map(function (p) { return p === '' ? 0 : parseDecimal(p); });
    if (nums.some(function (x) { return x === null; })) return null;
    var h = nums[0], m = nums[1], s = nums.length === 3 ? nums[2] : 0;
    if (!(m >= 0 && m < 60 && s >= 0 && s < 60 && h >= 0)) return null;
    return (neg ? -1 : 1) * (h * 3600 + m * 60 + s);
  }

  // ======================================================================================================== math

  var SA = (function () {
    var n = 9.80665 * 0.0289644 / (8.31432 * 0.0065);
    var H = 288.15 / 0.0065 / 0.3048;
    var P0 = 1013.25 * 29.53 / 1000;
    var TROPO = 36089.24;
    var sa = {
      pressureExponent: n, scaleHeightFt: H, seaLevelPressureInHg: P0, seaLevelTempK: 288.15,
      speedOfSoundKt: 661.4788,
      /** Exact pressure altitude for an altitude and altimeter setting (ASA's constants, FD-1057). */
      pressureAltitude: function (altitudeFt, altimeterInHg) {
        return altitudeFt + H * (1 - Math.pow(altimeterInHg / P0, 1 / n));
      },
      isaTempC: function (pa) { return 15 - 2 * (pa / 1000); },
      exactIsaTempC: function (pa) { return 15 - 0.0019812 * Math.min(pa, TROPO); },
      pressureInHg: function (pa) {
        if (pa <= TROPO) {
          var ratio = 1 - pa / H;
          if (!(ratio > 0)) return 0;
          return P0 * Math.pow(ratio, n);
        }
        var atTropo = P0 * Math.pow(1 - TROPO / H, n);
        return atTropo * Math.exp(-4.80634e-5 * (pa - TROPO));
      },
      pressureAltitudeForPressure: function (p) {
        if (!(p > 0) || !isFinite(p)) return NaN;
        var below = H * (1 - Math.pow(p / P0, 1 / n));
        if (below <= TROPO) return below;
        var atTropo = sa.pressureInHg(TROPO);
        return TROPO + Math.log(atTropo / p) / 4.80634e-5;
      }
    };
    return sa;
  })();

  var AirData = {
    spreadPerThousandFtC: 4.4 / 1.8,
    /** ASA's density altitude (FD-1057): the standard altitude whose density ratio sigma = delta / theta is the air's. */
    densityAltitude: function (pa, oatC) {
      var delta = Math.pow(1 - pa / SA.scaleHeightFt, SA.pressureExponent);
      var theta = (oatC + 273.15) / 288.15;
      if (!isFinite(delta) || !(delta > 0) || !(theta > 0)) return NaN;
      return SA.scaleHeightFt * (1 - Math.pow(delta / theta, 1 / (SA.pressureExponent - 1)));
    },
    densityRatio: function (da) {
      var base = 1 - da / SA.scaleHeightFt;
      return base > 0 ? Math.pow(base, SA.pressureExponent - 1) : NaN;
    },
    pressureAltitudeForDA: function (da, oatC) {
      if (!isFinite(da) || !isFinite(oatC)) return NaN;
      var delta = AirData.densityRatio(da) * (oatC + 273.15) / 288.15;
      if (!isFinite(delta) || !(delta > 0)) return NaN;
      return SA.scaleHeightFt * (1 - Math.pow(delta, 1 / SA.pressureExponent));
    },
    fieldElevation: function (da, altimeterInHg, oatC) {
      if (!(altimeterInHg > 0)) return NaN;
      return AirData.pressureAltitudeForDA(da, oatC) - SA.pressureAltitude(0, altimeterInHg);
    },
    oatForDA: function (da, pa) {
      if (!isFinite(da) || !isFinite(pa)) return NaN;
      var delta = Math.pow(1 - pa / SA.scaleHeightFt, SA.pressureExponent);
      var sigma = AirData.densityRatio(da);
      if (!isFinite(delta) || !(delta > 0) || !isFinite(sigma) || !(sigma > 0)) return NaN;
      return delta / sigma * 288.15 - 273.15;
    },
    cloudBaseAGL: function (oatC, dewC) { return Math.max((oatC - dewC) / AirData.spreadPerThousandFtC, 0) * 1000; },
    oatForCloudBase: function (base, dewC) {
      if (!(base >= 0) || !isFinite(dewC)) return NaN;
      return dewC + base / 1000 * AirData.spreadPerThousandFtC;
    },
    dewForCloudBase: function (base, oatC) {
      if (!(base >= 0) || !isFinite(oatC)) return NaN;
      return oatC - base / 1000 * AirData.spreadPerThousandFtC;
    },
    solve: function (elevation, altimeter, oatC) {
      var pa = SA.pressureAltitude(elevation, altimeter);
      var da = AirData.densityAltitude(pa, oatC);
      return { pressureAltitude: pa, isaTempC: SA.isaTempC(pa), densityAltitude: da, deltaFromField: da - elevation };
    }
  };

  var Airspeed = {
    /** Compressible CAS to Mach and TAS (CX-3: CAS 125, 8,500 ft, 29.92, -5 °C gives TAS 141.03, Mach 0.221). */
    solve: function (casKt, ialtFt, altimeterInHg, oatC) {
      var P0 = SA.seaLevelPressureInHg, A0 = SA.speedOfSoundKt, T0 = SA.seaLevelTempK;
      var palt = SA.pressureAltitude(ialtFt, altimeterInHg);
      var H = SA.scaleHeightFt, n = SA.pressureExponent;
      var delta = Math.pow(1 - palt / H, n);
      var t = oatC + 273.15;
      var sigma = delta / (t / T0);
      var dalt = H * (1 - Math.pow(sigma, 1 / (n - 1)));
      var qc = P0 * (Math.pow(1 + 0.2 * Math.pow(casKt / A0, 2), 3.5) - 1);
      var mach = delta > 0 ? Math.sqrt(5 * (Math.pow(qc / (delta * P0) + 1, 2 / 7) - 1)) : NaN;
      var tas = mach * A0 * Math.sqrt(t / T0);
      return { pressureAltitude: palt, densityAltitude: dalt, mach: mach, trueAirspeed: tas,
        isValid: sigma > 0 && isFinite(tas) };
    },
    casFor: function (target, valueOf) {
      if (!isFinite(target) || !(target > 0)) return NaN;
      var low = 0, high = 2000;
      var top = valueOf(high);
      if (!isFinite(top) || !(top >= target) || !(valueOf(low) <= target)) return NaN;
      for (var i = 0; i < 80; i++) {
        var mid = (low + high) / 2;
        var v = valueOf(mid);
        if (!isFinite(v)) return NaN;
        if (v < target) low = mid; else high = mid;
      }
      return (low + high) / 2;
    },
    casForTAS: function (tas, ialt, altim, oat) {
      return Airspeed.casFor(tas, function (c) { return Airspeed.solve(c, ialt, altim, oat).trueAirspeed; });
    },
    casForMach: function (mach, ialt, altim, oat) {
      return Airspeed.casFor(mach, function (c) { return Airspeed.solve(c, ialt, altim, oat).mach; });
    }
  };

  var WT = {
    signedAngle: function (d) {
      var mod = (d + 540) % 360;
      var floored = mod < 0 ? mod + 360 : mod;
      return floored - 180;
    },
    normalize360: function (d) { var m = d % 360; return m < 0 ? m + 360 : m; },
    headingDegrees: function (d) { var x = roundHA(d) % 360; if (x <= 0) x += 360; return x; },
    /** Course and TAS in a wind: heading and groundspeed. Null when the crosswind beats the TAS. */
    forward: function (tc, tas, wd, ws, variation, deviation) {
      if (!(tas > 0)) return null;
      var delta = WT.signedAngle(wd - tc);
      var dr = delta * Math.PI / 180;
      var ratio = ws * Math.sin(dr) / tas;
      if (!(Math.abs(ratio) < 1)) return null;
      var wca = Math.asin(ratio);
      var wcaDeg = wca * 180 / Math.PI;
      var th = WT.normalize360(tc + wcaDeg);
      var headwind = ws * Math.cos(dr);
      var gs = tas * Math.cos(wca) - headwind;
      var mh = variation == null ? null : WT.normalize360(th + variation);
      var ch = mh != null && deviation != null ? WT.normalize360(mh + deviation) : null;
      return { windCorrectionAngle: wcaDeg, trueHeading: th, groundspeed: gs, headwindComponent: headwind,
        signedWindAngle: delta, magneticHeading: mh, compassHeading: ch, makesProgress: gs >= 0.5 };
    },
    /** Heading, TAS, track and GS: the wind. A calm wind (under half a knot) has no direction. */
    inverse: function (th, tas, track, gs) {
      var hr = th * Math.PI / 180, tr = track * Math.PI / 180;
      var x = tas * Math.sin(hr) - gs * Math.sin(tr);
      var y = tas * Math.cos(hr) - gs * Math.cos(tr);
      var speed = Math.sqrt(x * x + y * y);
      return { fromDirection: speed < 0.5 ? null : WT.normalize360(Math.atan2(x, y) * 180 / Math.PI), speed: speed,
        crab: WT.signedAngle(th - track) };
    },
    airVector: function (tc, gs, wd, ws) {
      if (!isFinite(tc) || !isFinite(gs) || !(gs >= 0) || !isFinite(wd) || !isFinite(ws) || !(ws >= 0)) return null;
      var c = tc * Math.PI / 180, w = wd * Math.PI / 180;
      var x = gs * Math.sin(c) + ws * Math.sin(w);
      var y = gs * Math.cos(c) + ws * Math.cos(w);
      var tas = Math.sqrt(x * x + y * y);
      if (!(tas >= 0.5)) return null;
      return { tas: tas, trueHeading: WT.normalize360(Math.atan2(x, y) * 180 / Math.PI) };
    },
    groundVector: function (th, tas, wd, ws) {
      if (!isFinite(th) || !isFinite(tas) || !(tas > 0) || !isFinite(wd) || !isFinite(ws) || !(ws >= 0)) return null;
      var h = th * Math.PI / 180, w = wd * Math.PI / 180;
      var x = tas * Math.sin(h) - ws * Math.sin(w);
      var y = tas * Math.cos(h) - ws * Math.cos(w);
      var gs = Math.sqrt(x * x + y * y);
      if (!(gs >= 0.5)) return null;
      return { groundspeed: gs, track: WT.normalize360(Math.atan2(x, y) * 180 / Math.PI) };
    },
    trackAndAirspeed: function (th, gs, wd, ws) {
      if (!isFinite(th) || !isFinite(gs) || !(gs >= 0.5) || !isFinite(wd) || !isFinite(ws) || !(ws >= 0)) return null;
      var ratio = ws * Math.sin((wd - th) * Math.PI / 180) / gs;
      if (!(Math.abs(ratio) <= 1)) return null;
      var track = WT.normalize360(th - Math.asin(ratio) * 180 / Math.PI);
      var air = WT.airVector(track, gs, wd, ws);
      if (!air || !(Math.abs(WT.signedAngle(air.trueHeading - th)) < 0.01)) return null;
      return { track: track, tas: air.tas };
    }
  };

  var FC = {
    heading360: function (d) {
      if (!isFinite(d)) return NaN;
      var mod = d % 360;
      var pos = mod < 0 ? mod + 360 : mod;
      return pos < 0.0000001 ? 360 : pos;
    },
    reciprocal: function (d) { return FC.heading360(d + 180); },
    magneticHeading: function (th, variation) { return FC.heading360(th + variation); },
    compassHeading: function (th, variation, deviation) { return FC.heading360(th + variation + deviation); },
    etaSeconds: function (dep, enroute) {
      if (!isFinite(dep) || !isFinite(enroute)) return NaN;
      var total = (dep + enroute) % 86400;
      return total < 0 ? total + 86400 : total;
    },
    fuelBurned: function (rate, minutes) { return isFinite(rate) && isFinite(minutes) ? rate * minutes / 60 : NaN; },
    fuelRate: function (volume, minutes) { return isFinite(volume) && minutes > 0 ? volume / minutes * 60 : NaN; },
    enduranceMinutes: function (volume, rate) { return isFinite(volume) && rate > 0 ? volume / rate * 60 : NaN; },
    glideRatio: function (distanceNM, heightFt) {
      return isFinite(distanceNM) && heightFt > 0 ? distanceNM * Glide.feetPerNM / heightFt : NaN;
    },
    gradientFtPerNM: function (h, d) { return isFinite(h) && d > 0 ? h / d : NaN; },
    verticalSpeedForGradient: function (g, gs) { return isFinite(g) && isFinite(gs) ? g * gs / 60 : NaN; },
    percentMAC: function (cg, le, chord) {
      return isFinite(cg) && isFinite(le) && chord > 0 ? (cg - le) / chord * 100 : NaN;
    },
    trueHeading: function (ch, v, d) {
      return isFinite(ch) && isFinite(v) && isFinite(d) ? FC.heading360(ch - v - d) : NaN;
    },
    variation: function (ch, th, d) { return isFinite(ch) && isFinite(th) && isFinite(d) ? WT.signedAngle(ch - th - d) : NaN; },
    deviation: function (ch, th, v) { return isFinite(ch) && isFinite(th) && isFinite(v) ? WT.signedAngle(ch - th - v) : NaN; },
    enrouteSeconds: function (dep, eta) {
      if (!isFinite(dep) || !isFinite(eta)) return NaN;
      var total = (eta - dep) % 86400;
      return total < 0 ? total + 86400 : total;
    },
    departureSeconds: function (eta, enroute) { return FC.etaSeconds(eta, -enroute); },
    verticalSpeedFPM: function (h, d, gs) { return isFinite(h) && d > 0 && gs > 0 ? h / (d / gs * 60) : NaN; },
    distanceNM: function (h, rate, gs) {
      return isFinite(h) && rate > 0 && isFinite(gs) && gs >= 0 ? gs * (h / rate) / 60 : NaN;
    },
    heightFt: function (rate, d, gs) { return isFinite(rate) && isFinite(d) && d >= 0 && gs > 0 ? rate * (d / gs * 60) : NaN; },
    totalWeight: function (item, dcg, dist) {
      return isFinite(item) && isFinite(dist) && dcg !== 0 && isFinite(dcg) ? item * dist / dcg : NaN;
    },
    cgChange: function (item, total, dist) {
      return isFinite(item) && isFinite(dist) && total !== 0 && isFinite(total) ? item * dist / total : NaN;
    },
    shiftDistance: function (item, total, dcg) {
      return isFinite(total) && isFinite(dcg) && item !== 0 && isFinite(item) ? total * dcg / item : NaN;
    },
    cg: function (pct, le, chord) { return isFinite(pct) && isFinite(le) && isFinite(chord) ? le + pct * chord / 100 : NaN; },
    leadingEdge: function (pct, cg, chord) { return isFinite(pct) && isFinite(cg) && isFinite(chord) ? cg - pct * chord / 100 : NaN; },
    chord: function (pct, cg, le) {
      if (!isFinite(cg) || !isFinite(le) || pct === 0 || !isFinite(pct)) return NaN;
      var c = (cg - le) * 100 / pct;
      return c > 0 ? c : NaN;
    }
  };

  var TSD = {
    timeMinutes: function (d, gs) { return gs > 0 ? d / gs * 60 : NaN; },
    groundspeedKt: function (d, t) { return t > 0 ? d / (t / 60) : NaN; },
    distanceNM: function (gs, t) { return gs * t / 60; }
  };

  var Glide = {
    feetPerNM: 6076.1,
    distanceNM: function (ratio, h) { return isFinite(ratio) && isFinite(h) ? ratio * h / Glide.feetPerNM : NaN; },
    heightForDistance: function (d, ratio) { return ratio > 0 && isFinite(d) ? d * Glide.feetPerNM / ratio : NaN; }
  };

  var Crosswind = {
    signedAngle: function (windFrom, runway) {
      var mod = (windFrom - runway + 540) % 360;
      var floored = mod < 0 ? mod + 360 : mod;
      return floored - 180;
    },
    components: function (runway, windFrom, speed, gust) {
      var diff = Crosswind.signedAngle(windFrom, runway);
      var absR = Math.abs(diff) * Math.PI / 180;
      var cross = speed * Math.sin(absR);
      var head = speed * Math.cos(diff * Math.PI / 180);
      var side = (Math.abs(diff) < 0.5 || Math.abs(Math.abs(diff) - 180) < 0.5) ? 'none' : (diff > 0 ? 'right' : 'left');
      var g = gust != null && gust > speed ? gust * Math.sin(absR) : null;
      return { signedAngleDeg: diff, crosswind: cross, headwind: head, side: side, gustCrosswind: g };
    }
  };

  var Holding = {
    norm360: function (d) { var x = roundHA(d) % 360; if (x <= 0) x += 360; return x; },
    solve: function (heading, radial, turn) {
      var inbound = Holding.norm360(radial + 180);
      var outbound = Holding.norm360(radial);
      var r = (((heading - inbound) % 360) + 360) % 360;
      if (turn === 'left') r = (360 - r) % 360;
      var entry = r > 110 && r <= 180 ? 'Teardrop' : (r > 180 && r < 290 ? 'Parallel' : 'Direct');
      return { entry: entry, inboundCourse: inbound, outboundHeading: outbound, relativeAngle: r };
    }
  };

  var Trip = {
    compute: function (legs, tas, gph, variation, deviation, departureSeconds) {
      var rows = [], totalDistance = 0, totalSeconds = 0, totalFuel = 0, unsolved = false;
      var clockAt = departureSeconds == null ? null : departureSeconds;
      var hasFuel = (gph || 0) > 0;
      legs.forEach(function (leg) {
        var complete = isFinite(leg.distanceNM) && leg.distanceNM > 0 && isFinite(leg.trueCourse) &&
          isFinite(leg.windDir) && isFinite(leg.windSpeed);
        if (!(tas > 0) || !complete) { rows.push({ status: 'incomplete' }); unsolved = true; return; }
        var s = WT.forward(leg.trueCourse, tas, leg.windDir, leg.windSpeed, variation, deviation);
        if (!s) { rows.push({ status: 'crosswindExceedsTAS' }); unsolved = true; return; }
        if (!s.makesProgress) { rows.push({ status: 'noProgress' }); unsolved = true; return; }
        var seconds = leg.distanceNM / s.groundspeed * 3600;
        var fuel = hasFuel ? gph * seconds / 3600 : null;
        totalDistance += leg.distanceNM;
        totalSeconds += seconds;
        if (fuel != null) totalFuel += fuel;
        if (clockAt != null) clockAt += seconds;
        rows.push({ status: 'solved', compassHeading: WT.headingDegrees(s.compassHeading != null ? s.compassHeading : s.trueHeading),
          groundspeedKt: s.groundspeed, eteSeconds: seconds, etaSeconds: clockAt, fuelGallons: fuel });
      });
      return { rows: rows, totals: { distanceNM: totalDistance, eteSeconds: totalSeconds, etaSeconds: clockAt,
        fuelGallons: totalFuel, hasFuel: hasFuel, hasUnsolvedLegs: unsolved } };
    }
  };

  var WB = {
    moment: function (w, arm) { return w * arm; },
    arm: function (w, m) { return w > 0 ? m / w : NaN; },
    effectiveMoment: function (item) {
      if (!isFinite(item.weight)) return NaN;
      if (item.driver === 'moment') return isFinite(item.moment) ? item.moment : NaN;
      return isFinite(item.arm) ? item.weight * item.arm : NaN;
    },
    totals: function (items) {
      if (!items.length) return { weight: 0, moment: 0, cg: NaN, isComplete: false };
      var w = 0, m = 0, complete = true;
      items.forEach(function (it) {
        var em = WB.effectiveMoment(it);
        if (!isFinite(em) || !isFinite(it.weight)) { complete = false; return; }
        w += it.weight; m += em;
      });
      var ok = complete && w > 0;
      return { weight: w, moment: m, cg: ok ? m / w : NaN, isComplete: ok };
    },
    weightToShift: function (tw, dcg, dist) {
      if (!isFinite(tw) || !isFinite(dcg) || !isFinite(dist) || dist === 0) return NaN;
      return tw * dcg / dist;
    }
  };

  var MATH = { SA: SA, AirData: AirData, Airspeed: Airspeed, WindTriangle: WT, FC: FC, TSD: TSD, Glide: Glide,
    Crosswind: Crosswind, Holding: Holding, Trip: Trip, WB: WB,
    Units: { toBase: toBase, fromBase: fromBase, convert: convert, hms: hms, parseDuration: parseDuration,
      dimensions: DIMENSIONS, units: DIM_UNITS, classicSymbol: CLASSIC_SYMBOL,
      fuelPounds: function (gal, fuel) { return gal * (fuel === 'jetA' ? JETA_LB_PER_GAL : AVGAS_LB_PER_GAL); } } };

  // ============================================================================================ quantities, format

  function isPhys(q) { return has(DIM_UNITS, q); }
  function isPhysUnit(u) { return has(CLASSIC_SYMBOL, u); }
  function quantityUnits(q) {
    if (isPhys(q)) return DIM_UNITS[q];
    if (q === 'duration') return ['hms', 'min', 'hr'];
    return ['none'];
  }
  function isTimeLike(q) { return q === 'duration' || q === 'clock'; }
  function allowsNegative(q) {
    return q === 'angle' || q === 'count' || q === 'percent' || q === 'gradient' || q === 'temperature' ||
      q === 'altitude' || q === 'verticalSpeed';
  }

  function clockText(seconds) {
    if (!isNum(seconds) || Math.abs(seconds) >= 1e12) return '--:--:--';
    var whole = Math.floor(seconds + 0.001);
    var w = ((whole % 86400) + 86400) % 86400;
    return pad2(Math.floor(w / 3600)) + ':' + pad2(Math.floor((w % 3600) / 60)) + ':' + pad2(w % 60);
  }

  /** The text a canonical value shows in `unit` (ClassicFormat.text). */
  function fmtValue(value, q, unit, isOutput) {
    if (!isNum(value)) return '--';
    if (isPhys(q)) {
      if (!isPhysUnit(unit)) return fmtNumber(value, 2);
      var shown = fromBase(value, unit);
      if (q === 'altitude' || q === 'temperature') return fmtNumber(shown, 0);
      if (q === 'verticalSpeed') return fmtNumber(shown, unit === 'footPerMinute' ? (isOutput ? 0 : 2) : 2);
      return fmtNumber(shown, 2);
    }
    switch (q) {
      case 'duration':
        if (unit === 'min') return fmtNumber(value, 2);
        if (unit === 'hr') return fmtNumber(value / 60, 2);
        return hms(value * 60);
      case 'clock': return clockText(value);
      case 'heading': {
        var whole = roundHA(FC.heading360(value));
        return pad3(whole === 0 ? 360 : whole);
      }
      case 'angle': {
        var r = isOutput ? roundHA(value) : value;
        var t = fmtNumber(Math.abs(r), isOutput ? 0 : 2);
        if (r > 0.004) return '+' + t;
        if (r < -0.004) return '-' + t;
        return '0';
      }
      case 'runway': {
        var h = FC.heading360(value);
        var wd = roundHA(h);
        if (Math.abs(h - roundHA(h)) < 0.005 && wd % 10 === 0) return pad2(wd / 10);
        return pad3(wd) + '°';
      }
      case 'ratio': return fmtNumber(value, 1);
      case 'gradient': return fmtNumber(value, 2);
      case 'mach': return value.toFixed(3);
      case 'percent': return fmtNumber(value, 1);
      case 'arm': case 'moment': return fmtNumber(value, 2);
      default: return fmtNumber(value, 0);
    }
  }

  function refusal(q, label) {
    if (q === 'runway') return label + ' takes a runway number, 1 to 36, or its heading, such as 270 or 020.';
    if (q === 'clock') return label + ' takes a time of day: 9:30, 0930 or 9.5.';
    if (q === 'duration') return label + ' takes a time: 1:30 is 1 h 30 min; a plain number is in the unit shown.';
    return 'Not a number. C clears the line.';
  }

  function unitLabel(q, unit) {
    if (isPhys(q)) return isPhysUnit(unit) ? CLASSIC_SYMBOL[unit] : '';
    switch (q) {
      case 'duration': return unit === 'min' ? 'MIN' : (unit === 'hr' ? 'HR' : 'HMS');
      case 'clock': return 'LCL';
      case 'heading': case 'angle': return '°';
      case 'runway': return 'RWY';
      case 'ratio': return ': 1';
      case 'gradient': return 'FT/NM';
      case 'mach': return 'MACH';
      case 'percent': return '%';
      case 'arm': return 'IN';
      case 'moment': return 'LB-IN';
      default: return '';
    }
  }

  /** "1430" or "0930" is hours and minutes; "9.5" or "14" is hours. Never wrapped. */
  function clockSeconds(text, value) {
    if (value < 0) return null;
    var digits = String(text).trim();
    var whole = digits.length > 0 && /^\d+$/.test(digits);
    if (whole && digits.length >= 3) {
      if (digits.length > 4) return null;
      var n = parseInt(digits, 10);
      var h = Math.floor(n / 100), m = n % 100;
      if (h >= 24 || m >= 60) return null;
      return h * 3600 + m * 60;
    }
    if (!(value < 24)) return null;
    return value * 3600;
  }

  /** What was typed on a line, as a canonical value, or null. */
  function parseEntry(text, q, unit) {
    var r = evaluateExpr(text);
    if (!r) return null;
    if (q === 'duration') {
      if (r.isTime) return r.value / 60;
      return unit === 'min' ? r.value : r.value * 60;
    }
    if (q === 'clock') {
      if (r.isTime) return r.value >= 0 && r.value < 86400 ? r.value : null;
      return clockSeconds(text, r.value);
    }
    if (r.isTime) return null;
    if (isPhys(q)) return isPhysUnit(unit) ? toBase(r.value, unit) : r.value;
    if (q === 'heading') return FC.heading360(r.value);
    if (q === 'runway') {
      if (!(r.value >= 0 && r.value <= 360)) return null;
      var raw = String(text).trim();
      var three = raw.length === 3 && /^\d{3}$/.test(raw);
      return three || r.value > 36 ? r.value : r.value * 10;
    }
    return r.value;
  }

  // ---- arithmetic on an entry line (ClassicExpression)

  function tokenize(text) {
    var tokens = [], current = '', negateNext = false;
    function flush() {
      if (!current) return true;
      var cur = current;
      current = '';
      var sign = negateNext ? -1 : 1;
      negateNext = false;
      if (cur.indexOf(':') >= 0) {
        var secs = parseDuration(cur, 1);
        if (secs === null) return false;
        tokens.push({ num: sign * secs, isTime: true });
      } else {
        if (cur === '.') return false;
        var v = parseDecimal(cur);
        if (v === null) return false;
        tokens.push({ num: sign * v, isTime: false });
      }
      return true;
    }
    var chars = String(text).replace(/ /g, '');
    for (var i = 0; i < chars.length; i++) {
      var ch = chars.charAt(i);
      if ((ch >= '0' && ch <= '9') || ch === '.' || ch === ':') {
        current += ch;
      } else if (ch === '+' || ch === '×' || ch === '÷' || ch === '*' || ch === '/') {
        if (!flush()) return null;
        tokens.push({ op: ch === '*' ? '×' : (ch === '/' ? '÷' : ch) });
      } else if (ch === '-' || ch === '−') {
        var lastIsOp = tokens.length > 0 && !!tokens[tokens.length - 1].op;
        if (!current && (!tokens.length || lastIsOp)) {
          negateNext = !negateNext;
        } else {
          if (!flush()) return null;
          tokens.push({ op: '−' });
        }
      } else {
        return null;
      }
    }
    if (!flush()) return null;
    return tokens;
  }

  function combine(l, op, r) {
    if (op === '+' || op === '−') {
      var sign = op === '+' ? 1 : -1;
      if (l.isTime || r.isTime) {
        var a = l.isTime ? l.value : l.value * 3600;
        var b = r.isTime ? r.value : r.value * 3600;
        return { value: a + sign * b, isTime: true };
      }
      return { value: l.value + sign * r.value, isTime: false };
    }
    if (op === '×') {
      if (l.isTime && r.isTime) return null;
      return { value: l.value * r.value, isTime: l.isTime || r.isTime };
    }
    if (op === '÷') {
      if (r.value === 0) return null;
      if (l.isTime && r.isTime) return { value: l.value / r.value, isTime: false };
      if (r.isTime) return null;
      return { value: l.value / r.value, isTime: l.isTime };
    }
    return null;
  }

  /** + − × ÷ with precedence, a leading minus, and h:mm:ss times (the CX-3 guide's time rules). */
  function evaluateExpr(text) {
    var tokens = tokenize(text);
    if (!tokens || !tokens.length) return null;
    var values = [], ops = [];
    function prec(op) { return op === '×' || op === '÷' ? 2 : 1; }
    function apply() {
      if (!ops.length) return false;
      var op = ops.pop();
      if (values.length < 2) return false;
      var rhs = values.pop(), lhs = values.pop();
      var c = combine(lhs, op, rhs);
      if (!c) return false;
      values.push(c);
      return true;
    }
    var expectNumber = true;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (!t.op) {
        if (!expectNumber) return null;
        values.push({ value: t.num, isTime: t.isTime });
        expectNumber = false;
      } else {
        if (expectNumber) return null;
        while (ops.length && prec(ops[ops.length - 1]) >= prec(t.op)) {
          if (!apply()) return null;
        }
        ops.push(t.op);
        expectNumber = true;
      }
    }
    if (expectNumber) {
      if (!ops.length) return null;
      ops.pop();
    }
    while (ops.length) { if (!apply()) return null; }
    if (values.length !== 1 || !isFinite(values[0].value)) return null;
    return values[0];
  }

  /** CALC display: eight significant digits, or h:mm:ss for a time. */
  function displayResult(r) {
    if (r.isTime) return hms(r.value);
    var v = r.value;
    if (!isFinite(v)) return 'Error';
    if (v !== 0 && (Math.abs(v) >= 1e8 || Math.abs(v) < 1e-6)) return fmtG(v, 6);
    var intDigits = Math.max(1, Math.trunc(Math.log10(Math.max(Math.abs(v), 1))) + 1);
    var decimals = Math.max(0, Math.min(7, 8 - intDigits));
    return fmtNumber(v, decimals, 0, false);
  }

  function toggleLastNumberSign(text) {
    if (!text) return '-';
    var chars = text.split('');
    var i = chars.length;
    while (i > 0 && /[0-9.:]/.test(chars[i - 1])) i--;
    if (i > 0 && chars[i - 1] === '-') chars.splice(i - 1, 1); else chars.splice(i, 0, '-');
    return chars.join('');
  }

  var FORMAT = { number: fmtNumber, hms: hms, clock: clockText, text: fmtValue, refusal: refusal, unitLabel: unitLabel,
    parse: parseEntry, clockSeconds: clockSeconds, evaluate: evaluateExpr, display: displayResult,
    toggleLastNumberSign: toggleLastNumberSign, parseDuration: parseDuration };

  // ===================================================================================================== storage

  function createMemoryStorage(initial) {
    var data = initial ? clone(initial) : {};
    return {
      get: function (k) { return has(data, k) ? clone(data[k]) : undefined; },
      set: function (k, v) { if (v === undefined) delete data[k]; else data[k] = clone(v); },
      remove: function (k) { delete data[k]; },
      dump: function () { return clone(data); }
    };
  }

  /** One JSON blob in localStorage (`fd.classic.v1`); in memory when storage throws (private windows, blocked).
   *  Every read and write starts from what is stored now, and a write changes only its own key: a second tab, or a
   *  page brought back by the Back button, never saves its older copy over what the other one stored (review r1 M1).
   *  The blob is parsed again only when its text changed. */
  function createBlobStorage(local, blobKey) {
    blobKey = blobKey || 'fd.classic.v1';
    var data = {}, lastRaw = null, usable = !!local;
    function refresh() {
      if (!usable) return;
      var raw;
      try { raw = local.getItem(blobKey); } catch (e) { usable = false; return; }
      if (raw === lastRaw) return;
      lastRaw = raw;
      var parsed = null;
      try { parsed = raw ? JSON.parse(raw) : null; } catch (e) { parsed = null; }
      data = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    }
    function save() {
      if (!usable) return;
      var raw = JSON.stringify(data);
      try { local.setItem(blobKey, raw); lastRaw = raw; } catch (e) { /* full or blocked: in memory only */ }
    }
    refresh();
    return {
      get: function (k) { refresh(); return has(data, k) ? clone(data[k]) : undefined; },
      set: function (k, v) { refresh(); if (v === undefined) delete data[k]; else data[k] = clone(v); save(); },
      remove: function (k) { refresh(); if (has(data, k)) { delete data[k]; save(); } },
      dump: function () { refresh(); return clone(data); }
    };
  }

  // ===================================================================================================== catalog

  var MENUS = ['flt', 'plan', 'timer', 'calc', 'wb', 'set'];
  var MENU_STATUS = { flt: 'E6-B', plan: 'TRIP', timer: 'TIMER', calc: 'CALC', wb: 'W/B', set: 'SET' };
  var MENU_TITLE = { flt: 'Flight functions', plan: 'Trip plan', timer: 'Timers', calc: 'Calculator',
    wb: 'Weight and balance', set: 'Settings' };
  var FLT_FUNCTIONS = ['conversions', 'altitude', 'cloud-base', 'std-atmosphere', 'airspeed', 'fuel', 'ground-speed',
    'glide', 'climb-descent', 'top-of-descent', 'wind-component', 'heading-gs', 'wind-correction', 'eta', 'to-from',
    'compass-heading', 'holding'];

  /** FD-1052: the CX-3's shared values, one storage key each, read and written by every function that holds it. */
  var SHARED_CELLS = new Set(['fd.tools.palt', 'fd.tools.densityalt.oat', 'fd.tools.windtri.tas', 'fd.tools.tsd.gs',
    'fd.tools.tsd.dist', 'fd.tools.tsd.time', 'fd.tools.descent.alt', 'fd.tools.windtri.ws', 'fd.tools.windtri.wd',
    'fd.tools.windtri.iTh', 'fd.tools.windtri.tc', 'fd.tools.descent.rate']);

  /** The website's cross-tool quantities (assets/tools.js FD.shared) each stored value stands for. The site signs
   *  magVarDeg west plus, east minus, as the app does (wind-correction-calculator varSigned), so no conversion. */
  var CELL_QUANTITY = {
    'fd.tools.windtri.tas': 'tasKt', 'fd.tools.tsd.gs': 'groundspeedKt', 'fd.tools.densityalt.altim': 'altimeterInHg',
    'fd.tools.densityalt.oat': 'oatC', 'fd.tools.windtri.wd': 'windDirDeg', 'fd.tools.windtri.ws': 'windSpeedKt',
    'fd.tools.windtri.var': 'magVarDeg', 'fd.tools.classic.chdg.var': 'magVarDeg', 'fd.tools.fuel.rate': 'fuelFlowGph',
    'fd.tools.tsd.dist': 'distanceNm'
  };
  /** The app's SharedQuantity tolerances (used when the page has no FD.shared.meta). */
  var QUANTITY_TOLERANCE = { altimeterInHg: 0.005, fuelFlowGph: 0.05, windDirDeg: 0.5, magVarDeg: 0.5 };
  /** True Airspeed hands on an OAT aloft and its altimeter; no field calculation takes them (SharedQuantity.accepts). */
  var ALTITUDE_TAKERS = ['true-airspeed', 'classic.airspeed'];

  var RANGES = (function () {
    var r = {
      'fd.tools.crosswind.runway': [0, 360], 'fd.tools.crosswind.windDir': [0, 360],
      'fd.tools.crosswind.windSpeed': [0, 150], 'fd.tools.crosswind.gust': [0, 200],
      'fd.tools.densityalt.elev': [-1500, 60000], 'fd.tools.densityalt.altim': [27, 32],
      'fd.tools.densityalt.oat': [-80, 60], 'fd.tools.densityalt.dew': [-60, 40],
      'fd.tools.tas.cas': [40, 500], 'fd.tools.tas.ialt': [-1500, 60000], 'fd.tools.tas.baro': [27, 32],
      'fd.tools.tas.oat': [-80, 60],
      'fd.tools.tsd.dist': [0, 3000], 'fd.tools.tsd.gs': [1, 800], 'fd.tools.tsd.time': [0, 6000],
      'fd.tools.descent.alt': [0, 45000], 'fd.tools.descent.gs': [30, 600], 'fd.tools.descent.rate': [100, 4000],
      'fd.tools.descent.dist': [1, 500], 'fd.tools.descent.glideRatio': [1, 60], 'fd.tools.descent.glideAGL': [0, 45000],
      'fd.tools.windtri.tc': [0, 360], 'fd.tools.windtri.tas': [30, 1000], 'fd.tools.windtri.wd': [0, 360],
      'fd.tools.windtri.ws': [0, 200], 'fd.tools.windtri.var': [-30, 30],
      'fd.tools.windtri.iTh': [0, 360], 'fd.tools.windtri.iTas': [30, 600], 'fd.tools.windtri.iTrack': [0, 360],
      'fd.tools.windtri.iGs': [0, 800],
      'fd.tools.holding.hdg': [0, 360], 'fd.tools.holding.radial': [0, 360],
      'fd.tools.fuel.rate': [1, 200], 'fd.tools.fuel.usable': [0, 500],
      'fd.tools.wb.shift.tw': [1, 100000], 'fd.tools.wb.shift.dcg': [0, 100], 'fd.tools.wb.shift.darm': [1, 600],
      'fd.tools.classic.conv.dur': [0, 6000], 'fd.tools.classic.stdatm.alt': [-2000, 65617],
      'fd.tools.classic.fuel.dur': [0, 6000], 'fd.tools.classic.glide.dist': [0, 1000],
      'fd.tools.classic.eta.dep': [0, 86399], 'fd.tools.classic.eta.dur': [0, 6000],
      'fd.tools.classic.tofrom.from': [0, 360], 'fd.tools.classic.chdg.th': [0, 360],
      'fd.tools.classic.chdg.var': [-180, 180], 'fd.tools.classic.chdg.dev': [-30, 30],
      'fd.tools.classic.mac.mac': [0.1, 10000], 'fd.tools.classic.mac.cg': [0, 100000],
      'fd.tools.classic.mac.lmac': [0, 100000], 'fd.tools.classic.cd.set': [0, 6000],
      'fd.tools.classic.alt.dalt': [-5000, 40000], 'fd.tools.classic.cloud.base': [0, 30000],
      'fd.tools.classic.stdatm.pres': [1, 35], 'fd.tools.classic.stdatm.oat': [-60, 60],
      'fd.tools.palt': [-1500, 60000], 'fd.tools.classic.fuel.wt': [0, 100000], 'fd.tools.classic.airspeed.tas': [30, 1000],
      'fd.tools.classic.airspeed.mach': [0.05, 3], 'fd.tools.classic.hgs.gs': [1, 800],
      'fd.tools.classic.hgs.thdg': [0, 360], 'fd.tools.classic.eta.eta': [0, 86399],
      'fd.tools.classic.tofrom.to': [0, 360], 'fd.tools.classic.chdg.chdg': [0, 360],
      'fd.tools.classic.shift.item': [0, 100000], 'fd.tools.classic.mac.pct': [-100, 200]
    };
    var conv = { temperature: [-100, 150], distance: [0, 10000], speed: [0, 1000], altitude: [0, 60000],
      pressure: [0, 40], volume: [0, 10000], fuelFlow: [0, 1000], weight: [0, 100000], verticalSpeed: [0, 10000] };
    DIMENSIONS.forEach(function (d) { r['fd.tools.conv.' + d] = conv[d]; });
    return r;
  })();

  var ISA_WARMEST_C = 15 + 2000 * 0.0019812;
  var FOUND_WIND_HINT = 'Found from GS, TAS, TCrs and THdg. Type a wind to plan with it instead.';
  var TRIP_KEY = 'fd.tools.tripplan.v1';
  var WB_KEY = 'fd.tools.wb.v1';
  var THEME_KEY = 'fd.tools.classic.theme';
  var FAVORITE_KEY = 'fd.tools.classic.favorite';
  var THEMES = [['standard', 'Standard'], ['night', 'Night'], ['daylight', 'Daylight']];

  function makeCatalog(store, nowMs) {
    // ---- refs and lines

    function defaultsRef(k, fallback, range) {
      return {
        key: k, range: range || null,
        get: function () { var v = store.get(k); return v === undefined || v === null ? fallback : Number(v); },
        set: function (v) { store.set(k, v); },
        isSet: function () { var v = store.get(k); return v !== undefined && v !== null; }
      };
    }
    function key(k, fallback) { return defaultsRef(k, fallback, RANGES[k] || null); }

    function makeLine(p) {
      return {
        id: p.id, label: p.label, quantity: p.quantity || 'count', kind: p.kind, ref: p.ref || null,
        hint: p.hint == null ? null : p.hint, shared: p.shared || null, publishes: p.publishes !== false,
        global: !!p.global, derived: !!p.derived, onCommit: p.onCommit || null, clearable: p.clearable !== false,
        unit: p.unit || null, answerHint: p.answerHint || null,
        options: p.options || null, index: p.index || null, select: p.select || null,
        confirm: p.confirm == null ? null : p.confirm, perform: p.perform || null
      };
    }
    function input(id, label, q, ref, hint, sharedQ, publishes) {
      var s = sharedQ !== undefined ? sharedQ : (ref.key ? CELL_QUANTITY[ref.key] || null : null);
      return makeLine({ id: id, label: label, quantity: q, kind: 'input', ref: ref, hint: hint, shared: s,
        publishes: publishes !== false });
    }
    function output(id, label, q, hint) { return makeLine({ id: id, label: label, quantity: q, kind: 'output', hint: hint }); }
    function answering(line, text) { line.answerHint = text; return line; }

    // ---- solve groups

    function makeGroup(lineIDs) {
      var g = {
        lineIDs: lineIDs, writesBack: true, writeBackStep: null, reset: null, relations: null, answerSets: null,
        turnNote: null, defaultAnswers: [],
        solved: function () { return []; }, setSolved: function () {},
        solvable: function (answers) {
          if (g.answerSets) return g.answerSets.some(function (s) { return setEq(s, answers); });
          if (!g.relations) return true;
          var known = new Set(lineIDs.filter(function (x) { return answers.indexOf(x) < 0; }));
          var progress = true;
          while (progress) {
            progress = false;
            g.relations.forEach(function (rel) {
              var unknown = rel.filter(function (x) { return !known.has(x); });
              if (unknown.length === 1) { known.add(unknown[0]); progress = true; }
            });
          }
          return answers.every(function (x) { return known.has(x); });
        },
        sourceRelation: function (answer, answers) {
          if (g.answerSets || !g.relations) return lineIDs;
          var known = new Set(lineIDs.filter(function (x) { return answers.indexOf(x) < 0; }));
          var progress = true;
          while (progress) {
            progress = false;
            for (var i = 0; i < g.relations.length; i++) {
              var rel = g.relations[i];
              var unknown = rel.filter(function (x) { return !known.has(x); });
              if (unknown.length !== 1) continue;
              if (unknown[0] === answer) return rel;
              known.add(unknown[0]);
              progress = true;
            }
          }
          return null;
        },
        related: function (line) {
          var rels = g.answerSets == null ? (g.relations || [lineIDs]) : [lineIDs];
          var pool = [];
          rels.forEach(function (r) { if (r.indexOf(line) >= 0) pool = pool.concat(r); });
          return lineIDs.filter(function (x) { return x !== line && pool.indexOf(x) >= 0; });
        }
      };
      return g;
    }

    /** A group whose answers persist under `k` as "tas,mach"; a saved choice that cannot solve reads as the default. */
    function stored(k, lines, defaults, relations, answerSets) {
      var g = makeGroup(lines);
      g.relations = relations || null;
      g.answerSets = answerSets || null;
      g.defaultAnswers = defaults.slice();
      g.solved = function () {
        var raw = store.get(k);
        var saved = (typeof raw === 'string' ? raw : '').split(',').filter(function (s) { return s.length > 0; });
        var valid = saved.length === defaults.length && new Set(saved).size === saved.length &&
          saved.every(function (x) { return lines.indexOf(x) >= 0; }) && g.solvable(saved);
        return valid ? saved : defaults.slice();
      };
      g.setSolved = function (arr) { store.set(k, arr.join(',')); };
      g.reset = function () { store.set(k, defaults.join(',')); };
      return g;
    }

    /** Ground Speed's answer, kept under the TSD tool's own key and words, as the app does (no pending choice). */
    function groundSpeedGroup() {
      var K = 'fd.tools.tsd.solve';
      var g = makeGroup(['dist', 'dur', 'gs']);
      g.defaultAnswers = ['dur'];
      g.solved = function () {
        var t = store.get(K);
        return [t === 'distance' ? 'dist' : (t === 'groundspeed' ? 'gs' : 'dur')];
      };
      g.setSolved = function (arr) {
        store.set(K, arr[0] === 'dist' ? 'distance' : (arr[0] === 'gs' ? 'groundspeed' : 'time'));
      };
      g.reset = function () { store.set(K, 'time'); };
      return g;
    }

    function fn(p) {
      return { id: p.id, title: p.title, menu: p.menu, lines: p.lines, groups: p.groups || [],
        solve: p.solve || function () { return {}; }, toolID: p.toolID || null, toolName: p.toolName || null,
        note: p.note || null, deadEnd: p.deadEnd || null };
    }

    // ---- FLT functions

    function conversions() {
      var dur = input('dur', 'Dur', 'duration', key('fd.tools.classic.conv.dur', 90),
        'In minutes; CONV UNIT shows hours (75 is 1.25 HR) or h:mm:ss.');
      dur.unit = 'min';
      return fn({ id: 'conversions', title: 'Unit Conversions', menu: 'flt', lines: [
        input('dist', 'Dist', 'distance', key('fd.tools.conv.distance', 100), null, null),
        input('spd', 'Spd', 'speed', key('fd.tools.conv.speed', 120), null, null),
        input('alt', 'Alt', 'altitude', key('fd.tools.conv.altitude', 5000), null, null),
        input('temp', 'Temp', 'temperature', key('fd.tools.conv.temperature', 15), null, null),
        input('pres', 'Pres', 'pressure', key('fd.tools.conv.pressure', 29.92), null, null),
        input('vol', 'Vol', 'volume', key('fd.tools.conv.volume', 10), null, null),
        input('rate', 'Rate', 'fuelFlow', key('fd.tools.conv.fuelFlow', 9.5), null, null),
        input('wt', 'Wt', 'weight', key('fd.tools.conv.weight', 1000), null, null),
        input('roc', 'RoC', 'verticalSpeed', key('fd.tools.conv.verticalSpeed', 500), null, null),
        dur
      ], toolID: 'conversions', toolName: 'Conversions',
        note: 'CONV UNIT converts the highlighted line. Type a value first if you like.' });
    }

    /** The altimeter setting that makes `indicatedFt` read as `pressureFt`, or null. */
    function altimeterFor(indicatedFt, pressureFt) {
      var ratio = 1 - (pressureFt - indicatedFt) / SA.scaleHeightFt;
      if (!(ratio > 0)) return null;
      var baro = SA.seaLevelPressureInHg * Math.pow(ratio, SA.pressureExponent);
      return isFinite(baro) && baro > 0 ? baro : null;
    }

    function altitude() {
      return fn({ id: 'altitude', title: 'Altitude', menu: 'flt', lines: [
        input('ialt', 'IAlt', 'altitude', key('fd.tools.densityalt.elev', 5000), 'Indicated altitude.'),
        input('baro', 'Baro', 'pressure', key('fd.tools.densityalt.altim', 29.92), 'Altimeter setting.'),
        input('palt', 'PAlt', 'altitude', key('fd.tools.palt', 5000), 'Pressure altitude, IAlt at 29.92. Airspeed shares it.'),
        input('oat', 'OAT', 'temperature', key('fd.tools.densityalt.oat', 30),
          'Outside air temperature. Airspeed and Cloud Base share it.'),
        input('dalt', 'DAlt', 'altitude', key('fd.tools.classic.alt.dalt', 8580),
          'Density altitude. Type one to find the PAlt or OAT that gives it.')
      ],
      groups: [stored('fd.tools.classic.alt.solve', ['ialt', 'baro', 'palt', 'oat', 'dalt'], ['palt', 'dalt'],
        [['ialt', 'baro', 'palt'], ['palt', 'oat', 'dalt']])],
      solve: function (inp) {
        var ialt = inp.ialt, baro = inp.baro, palt = inp.palt, oat = inp.oat, dalt = inp.dalt;
        for (var pass = 0; pass < 2; pass++) {
          if (palt == null && ialt != null && baro != null && baro > 0) palt = SA.pressureAltitude(ialt, baro);
          if (palt == null && dalt != null && oat != null) palt = AirData.pressureAltitudeForDA(dalt, oat);
          if (ialt == null && palt != null && baro != null && baro > 0) ialt = palt - SA.pressureAltitude(0, baro);
          if (baro == null && ialt != null && palt != null) baro = altimeterFor(ialt, palt);
          if (dalt == null && palt != null && oat != null) dalt = AirData.densityAltitude(palt, oat);
          if (oat == null && dalt != null && palt != null) oat = AirData.oatForDA(dalt, palt);
        }
        return { ialt: val(ialt), baro: val(baro), palt: val(palt), oat: val(oat), dalt: val(dalt) };
      },
      toolID: 'density-altitude', toolName: 'Density Altitude',
      note: 'DAlt is the standard altitude with the same air density, as the Visual tool shows it.' });
    }

    function cloudBase() {
      return fn({ id: 'cloud-base', title: 'Cloud Base', menu: 'flt', lines: [
        input('oat', 'OAT', 'temperature', key('fd.tools.densityalt.oat', 30),
          'Temperature at the field. Altitude and Airspeed share it.'),
        input('dewp', 'Dewp', 'temperature', key('fd.tools.densityalt.dew', 3), 'Surface dew point.'),
        input('base', 'Base', 'altitude', key('fd.tools.classic.cloud.base', 10800),
          'Convective cloud base above the field (AGL).')
      ],
      groups: [stored('fd.tools.classic.cloud.solve', ['oat', 'dewp', 'base'], ['base'])],
      solve: function (inp) {
        var oat = inp.oat, dew = inp.dewp, base = inp.base;
        if (base == null && oat != null && dew != null && dew <= oat) base = AirData.cloudBaseAGL(oat, dew);
        if (oat == null && base != null && dew != null) oat = AirData.oatForCloudBase(base, dew);
        if (dew == null && base != null && oat != null) dew = AirData.dewForCloudBase(base, oat);
        return { oat: val(oat), dewp: val(dew), base: val(base) };
      },
      toolID: 'density-altitude', toolName: 'Density Altitude',
      note: 'Base is above ground level. Add the field elevation for MSL.' });
    }

    function standardAtmosphere() {
      return fn({ id: 'std-atmosphere', title: 'Standard Atmosphere', menu: 'flt', lines: [
        input('alt', 'Alt', 'altitude', key('fd.tools.classic.stdatm.alt', 0), 'Pressure altitude.'),
        input('oat', 'OAT', 'temperature', key('fd.tools.classic.stdatm.oat', 15),
          'ISA temperature. Type one to find its altitude, up to 36,089 ft.'),
        input('pres', 'Pres', 'pressure', key('fd.tools.classic.stdatm.pres', 29.92),
          'Standard pressure. Type one to find its altitude.'),
        makeLine({ id: 'hpa', label: 'Pres', quantity: 'pressure', kind: 'output' })
      ],
      groups: [stored('fd.tools.classic.stdatm.solve', ['alt', 'oat', 'pres'], ['oat', 'pres'])],
      solve: function (inp) {
        var none = { alt: null, oat: null, pres: null, hpa: null };
        var alt = inp.alt;
        if (alt == null && inp.pres != null) alt = SA.pressureAltitudeForPressure(inp.pres);
        if (alt == null && inp.oat != null) {
          var t = inp.oat;
          if (!(t >= -56.5 - 1e-9 && t <= ISA_WARMEST_C)) return none;
          alt = Math.min((15 - t) / 0.0019812, 36089);
        }
        if (alt == null || !isFinite(alt) || !(alt <= 65617)) return none;
        var pres = inp.pres != null ? inp.pres : SA.pressureInHg(alt);
        return { alt: val(alt), oat: val(inp.oat != null ? inp.oat : SA.exactIsaTempC(alt)), pres: val(pres),
          hpa: val(pres) };
      },
      note: 'International standard atmosphere, valid to 65,617 ft.',
      deadEnd: function (answers, inp) {
        var t = inp.oat;
        if (!answers.has('alt') || t == null || !(t < -56.5 - 1e-9 || t > ISA_WARMEST_C)) return null;
        return 'ISA runs from 19 °C at -2,000 ft to -56.5 °C at 36,089 ft and above.';
      } });
    }

    function airspeed() {
      var standard = SA.seaLevelPressureInHg;
      return fn({ id: 'airspeed', title: 'Airspeed', menu: 'flt', lines: [
        input('cas', 'CAS', 'speed', key('fd.tools.tas.cas', 125), 'Calibrated airspeed.'),
        input('palt', 'PAlt', 'altitude', key('fd.tools.palt', 5000),
          'Pressure altitude, the altimeter read at 29.92. Altitude shares it.'),
        // The OAT aloft: Airspeed never hands its OAT on (the app's altitudeTakers, FD-1051).
        input('oat', 'OAT', 'temperature', key('fd.tools.densityalt.oat', 30),
          'Outside air temperature. Altitude and Cloud Base share it.', undefined, false),
        input('tas', 'TAS', 'speed', key('fd.tools.windtri.tas', 110), 'True airspeed. Type one to find the CAS that gives it.'),
        input('mach', 'MACH', 'mach', key('fd.tools.classic.airspeed.mach', 0.221), 'Mach number. Type one to find the CAS and TAS.'),
        output('dalt', 'DAlt', 'altitude')
      ],
      groups: [stored('fd.tools.classic.airspeed.solve', ['cas', 'tas', 'mach'], ['tas', 'mach'])],
      solve: function (inp) {
        var none = { cas: null, tas: null, mach: null, dalt: null };
        var palt = inp.palt, oat = inp.oat;
        if (palt == null || oat == null) return none;
        var cas = inp.cas;
        if (cas == null && inp.tas != null) cas = Airspeed.casForTAS(inp.tas, palt, standard, oat);
        else if (cas == null && inp.mach != null) cas = Airspeed.casForMach(inp.mach, palt, standard, oat);
        if (cas == null || !isFinite(cas)) return none;
        var r = Airspeed.solve(cas, palt, standard, oat);
        if (!r.isValid) return none;
        return { cas: val(cas), tas: val(r.trueAirspeed), mach: val(r.mach), dalt: val(r.densityAltitude) };
      },
      toolID: 'true-airspeed', toolName: 'True Airspeed', note: 'Enter CAS, TAS or Mach; the other two are solved.' });
    }

    function fuel() {
      return fn({ id: 'fuel', title: 'Fuel', menu: 'flt', lines: [
        input('dur', 'Dur', 'duration', key('fd.tools.tsd.time', 51.3), 'Time: 1:30 is 1 h 30 min; a plain number is hours.'),
        input('rate', 'Rate', 'fuelFlow', key('fd.tools.fuel.rate', 9.5), 'Fuel flow.', 'fuelFlowGph'),
        input('vol', 'Vol', 'volume', key('fd.tools.classic.fuel.vol', 38), 'Fuel burned, or on board.'),
        input('wt', 'Wt', 'weight', key('fd.tools.classic.fuel.wt', 228), 'Avgas at 6.0 lb per US gallon. Type one to find the Vol.')
      ],
      groups: [stored('fd.tools.classic.fuel.solve', ['dur', 'rate', 'vol'], ['dur']),
        stored('fd.tools.classic.fuel.wtSolve', ['vol', 'wt'], ['wt'])],
      solve: function (inp) {
        var dur = inp.dur, rate = inp.rate, vol = inp.vol;
        if (vol == null && inp.wt != null) vol = inp.wt / AVGAS_LB_PER_GAL;
        if (dur == null && rate != null && vol != null) dur = FC.enduranceMinutes(vol, rate);
        if (rate == null && dur != null && vol != null) rate = FC.fuelRate(vol, dur);
        if (vol == null && dur != null && rate != null) vol = FC.fuelBurned(rate, dur);
        return { dur: val(dur), rate: val(rate), vol: val(vol),
          wt: val(inp.wt != null ? inp.wt : (vol != null ? vol * AVGAS_LB_PER_GAL : null)) };
      },
      toolID: 'fuel-endurance', toolName: 'Fuel & Endurance',
      note: 'Enter any two of Dur, Rate and Vol; the line left empty is solved. Wt gives Vol.' });
    }

    function groundSpeed() {
      return fn({ id: 'ground-speed', title: 'Ground Speed', menu: 'flt', lines: [
        input('dist', 'Dist', 'distance', key('fd.tools.tsd.dist', 92.3), 'Leg distance.'),
        input('dur', 'Dur', 'duration', key('fd.tools.tsd.time', 51.3), 'Time: 0:02:32 or 1:30; a plain number is hours.'),
        input('gs', 'GS', 'speed', key('fd.tools.tsd.gs', 108), 'Groundspeed.')
      ],
      groups: [groundSpeedGroup()],
      solve: function (inp) {
        if (inp.dist != null && inp.gs != null) return { dur: val(TSD.timeMinutes(inp.dist, inp.gs)) };
        if (inp.dist != null && inp.dur != null) return { gs: val(TSD.groundspeedKt(inp.dist, inp.dur)) };
        if (inp.gs != null && inp.dur != null) return { dist: val(TSD.distanceNM(inp.gs, inp.dur)) };
        return { dist: null, dur: null, gs: null };
      },
      toolID: 'time-speed-distance', toolName: 'Time, Speed, Distance',
      note: 'Enter any two of Dist, Dur and GS; the line left empty is solved.' });
    }

    function glide() {
      return fn({ id: 'glide', title: 'Glide', menu: 'flt', lines: [
        input('rat', 'Rat', 'ratio', key('fd.tools.descent.glideRatio', 9), 'Glide ratio X : 1.'),
        input('desc', 'Desc', 'altitude', key('fd.tools.descent.glideAGL', 5000), 'Height to lose.'),
        input('dist', 'Dist', 'distance', key('fd.tools.classic.glide.dist', 7.4), 'Distance over the ground.')
      ],
      groups: [stored('fd.tools.classic.glide.solve', ['rat', 'desc', 'dist'], ['dist'])],
      solve: function (inp) {
        if (inp.rat != null && inp.desc != null) return { dist: val(Glide.distanceNM(inp.rat, inp.desc)) };
        if (inp.rat != null && inp.dist != null) return { desc: val(Glide.heightForDistance(inp.dist, inp.rat)) };
        if (inp.desc != null && inp.dist != null) return { rat: val(FC.glideRatio(inp.dist, inp.desc)) };
        return { rat: null, desc: null, dist: null };
      },
      toolID: 'descent-glide', toolName: 'Descent & Glide', note: 'Still air. Enter any two of Rat, Desc and Dist.' });
    }

    function descentTriad(inp, height, rate, distance) {
      var h = inp[height], r = inp[rate], d = inp[distance];
      var gs = inp.gs;
      if (gs != null && gs > 0) {
        if (r == null && h != null && d != null) r = FC.verticalSpeedFPM(h, d, gs);
        if (d == null && h != null && r != null) d = FC.distanceNM(h, r, gs);
        if (h == null && r != null && d != null) h = FC.heightFt(r, d, gs);
      }
      function finite(x) { return x != null && isFinite(x) ? x : null; }
      return { height: finite(h), rate: finite(r), distance: finite(d) };
    }

    function climbDescent() {
      return fn({ id: 'climb-descent', title: 'Climb & Descent', menu: 'flt', lines: [
        input('desc', 'Desc', 'altitude', key('fd.tools.descent.alt', 6000), 'Height to climb or lose.'),
        input('dist', 'Dist', 'distance', key('fd.tools.tsd.dist', 92.3), 'Distance available.'),
        input('gs', 'GS', 'speed', key('fd.tools.tsd.gs', 108), 'Groundspeed.'),
        output('aoc', 'AoC/D', 'gradient'),
        output('rat', 'Rat', 'ratio'),
        input('roc', 'RoC/D', 'verticalSpeed', key('fd.tools.descent.rate', 500),
          'Vertical speed. Type one to find the distance or height instead.'),
        output('time', 'Time', 'duration')
      ],
      groups: [stored('fd.tools.classic.cd.solve', ['desc', 'dist', 'roc'], ['roc'])],
      solve: function (inp) {
        var t = descentTriad(inp, 'desc', 'roc', 'dist');
        var out = { desc: val(t.height), dist: val(t.distance), roc: val(t.rate) };
        if (t.height != null && t.distance != null && t.height > 0 && t.distance > 0) {
          out.aoc = val(FC.gradientFtPerNM(t.height, t.distance));
          out.rat = val(FC.glideRatio(t.distance, t.height));
        } else { out.aoc = null; out.rat = null; }
        out.time = t.distance != null && inp.gs != null && inp.gs > 0 ? val(t.distance / inp.gs * 60) : null;
        return out;
      },
      toolID: 'descent-glide', toolName: 'Descent & Glide', note: 'Enter GS and any two of Desc, Dist and RoC/D.' });
    }

    function topOfDescent() {
      return fn({ id: 'top-of-descent', title: 'Top of Descent', menu: 'flt', lines: [
        input('alt', 'Alt', 'altitude', key('fd.tools.descent.alt', 6000),
          'Cruise minus pattern altitude, or the crossing restriction.'),
        input('gs', 'GS', 'speed', key('fd.tools.tsd.gs', 108), 'Groundspeed in the descent.'),
        input('rate', 'Rate', 'verticalSpeed', key('fd.tools.descent.rate', 500), 'Planned descent rate.'),
        input('dist', 'Dist', 'distance', key('fd.tools.tsd.dist', 92.3),
          'Start down this far out. Type one to solve the rate or altitude instead.'),
        output('time', 'Time', 'duration'),
        output('aoc', 'AoD', 'gradient')
      ],
      groups: [stored('fd.tools.classic.tod.solve', ['alt', 'rate', 'dist'], ['dist'])],
      solve: function (inp) {
        var t = descentTriad(inp, 'alt', 'rate', 'dist');
        var out = { alt: val(t.height), rate: val(t.rate), dist: val(t.distance) };
        out.time = t.height != null && t.rate != null && t.height > 0 && t.rate > 0 ? val(t.height / t.rate) : null;
        out.aoc = t.height != null && t.distance != null && t.height > 0 && t.distance > 0 ?
          val(FC.gradientFtPerNM(t.height, t.distance)) : null;
        return out;
      },
      toolID: 'descent-glide', toolName: 'Descent & Glide', note: 'Enter GS and any two of Alt, Rate and Dist.' });
    }

    function windComponent() {
      return fn({ id: 'wind-component', title: 'Wind Component', menu: 'flt', lines: [
        input('wspd', 'WSpd', 'speed', key('fd.tools.windtri.ws', 15), 'Wind speed.'),
        input('wdir', 'WDir', 'heading', key('fd.tools.windtri.wd', 350), 'Wind from, degrees magnetic to match the runway.'),
        input('rwy', 'Rwy', 'runway', key('fd.tools.crosswind.runway', 270), 'Runway number (27) or its heading (270, 020).'),
        input('gust', 'Gust', 'speed', key('fd.tools.crosswind.gust', 0), 'Gusting to; 0 for a steady wind.'),
        output('xwnd', 'X Wnd', 'speed', 'Minus is from the left, plus from the right.'),
        output('hwnd', 'H Wnd', 'speed', 'Plus is a headwind, minus a tailwind.'),
        output('gxwnd', 'G XWnd', 'speed', 'Crosswind in the gust.')
      ],
      solve: function (inp) {
        if (inp.wspd == null || inp.wdir == null || inp.rwy == null) return { xwnd: null, hwnd: null, gxwnd: null };
        var gust = inp.gust != null ? inp.gust : 0;
        var c = Crosswind.components(inp.rwy, inp.wdir, inp.wspd, gust > inp.wspd ? gust : null);
        var signed = c.side === 'left' ? -c.crosswind : c.crosswind;
        var out = { xwnd: val(signed), hwnd: val(c.headwind) };
        out.gxwnd = c.gustCrosswind != null ? val(c.side === 'left' ? -c.gustCrosswind : c.gustCrosswind) : null;
        return out;
      },
      toolID: 'crosswind', toolName: 'Crosswind' });
    }

    function windDeadEnd(answers, inp) {
      var ws = inp.wspd, wd = inp.wdir;
      if (ws == null || wd == null) return null;
      var a = Array.from(answers);
      if (setEq(a, ['gs', 'thdg']) && inp.tcrs != null && inp.tas != null) {
        var s = WT.forward(inp.tcrs, inp.tas, wd, ws);
        if (!s) return 'No heading holds that course: the crosswind is stronger than the TAS.';
        if (s.groundspeed <= 0) return 'No groundspeed: this wind stops all progress on that course.';
      }
      if (setEq(a, ['tas', 'thdg']) && inp.tcrs != null && inp.gs != null && !WT.airVector(inp.tcrs, inp.gs, wd, ws)) {
        return 'No TAS: the wind alone gives that GS on that course.';
      }
      if (setEq(a, ['gs', 'tcrs']) && inp.thdg != null && inp.tas != null && !WT.groundVector(inp.thdg, inp.tas, wd, ws)) {
        return 'No track: the wind cancels the TAS on that heading.';
      }
      if (setEq(a, ['tas', 'tcrs']) && inp.thdg != null && inp.gs != null && !WT.trackAndAirspeed(inp.thdg, inp.gs, wd, ws)) {
        return 'No track gives that GS on that heading in this wind.';
      }
      return null;
    }

    function solveHeadingGroundspeed(inp) {
      var none = { tcrs: null, tas: null, wca: null, thdg: null, mhdg: null, gs: null };
      var wd = inp.wdir, ws = inp.wspd;
      if (wd == null || ws == null) return none;
      var tc = inp.tcrs, tas = inp.tas, th = inp.thdg, gs = inp.gs;
      if (tc != null && tas != null) {
        var s = WT.forward(tc, tas, wd, ws);
        if (!s) return none;
        th = s.trueHeading;
        gs = s.groundspeed > 0 ? s.groundspeed : null;
      } else if (tc != null && gs != null) {
        var air = WT.airVector(tc, gs, wd, ws);
        tas = air ? air.tas : null;
        th = air ? air.trueHeading : null;
      } else if (th != null && tas != null) {
        var ground = WT.groundVector(th, tas, wd, ws);
        gs = ground ? ground.groundspeed : null;
        tc = ground ? ground.track : null;
      } else if (th != null && gs != null) {
        var made = WT.trackAndAirspeed(th, gs, wd, ws);
        tc = made ? made.track : null;
        tas = made ? made.tas : null;
      } else {
        return none;
      }
      var out = { tcrs: val(tc), tas: val(tas), thdg: val(th), gs: val(gs) };
      out.wca = th != null && tc != null ? val(WT.signedAngle(th - tc)) : null;
      out.mhdg = th != null && inp['var'] != null ? val(FC.magneticHeading(th, inp['var'])) : null;
      return out;
    }

    function headingGroundspeed() {
      return fn({ id: 'heading-gs', title: 'Heading & GS', menu: 'flt', lines: [
        input('tcrs', 'TCrs', 'heading', key('fd.tools.windtri.tc', 288), 'True course.'),
        input('tas', 'TAS', 'speed', key('fd.tools.windtri.tas', 110), 'True airspeed.'),
        input('wdir', 'WDir', 'heading', key('fd.tools.windtri.wd', 350), 'Wind from, degrees true.'),
        input('wspd', 'WSpd', 'speed', key('fd.tools.windtri.ws', 15), 'Wind speed.'),
        input('var', 'Var', 'angle', key('fd.tools.windtri.var', 0), 'Variation: west plus, east minus (17E is -17).', 'magVarDeg'),
        output('wca', 'WCA', 'angle', 'Plus is a crab to the right.'),
        input('thdg', 'THdg', 'heading', key('fd.tools.windtri.iTh', 295), 'True heading. Type one to see the track and GS it gives.'),
        output('mhdg', 'MHdg', 'heading'),
        input('gs', 'GS', 'speed', key('fd.tools.tsd.gs', 108), 'Groundspeed. Type one to find the TAS it needs.')
      ],
      groups: [stored('fd.tools.classic.hgs.speed', ['tas', 'gs'], ['gs']),
        stored('fd.tools.classic.hgs.dir', ['tcrs', 'thdg'], ['thdg'])],
      solve: solveHeadingGroundspeed,
      toolID: 'heading-groundspeed', toolName: 'Heading & Groundspeed',
      note: 'Type GS to find the TAS it needs, or THdg to see where a heading takes you.',
      deadEnd: windDeadEnd });
    }

    function solveWindCorrection(inp) {
      var gs = inp.gs, tas = inp.tas, tc = inp.tcrs, th = inp.thdg, ws = inp.wspd, wd = inp.wdir, calm = false;
      if (ws != null && wd != null) {
        if (gs == null && tas != null && tc != null && th == null) {
          var s = WT.forward(tc, tas, wd, ws);
          if (s) { th = s.trueHeading; gs = s.groundspeed > 0 ? s.groundspeed : null; }
        } else if (gs != null && tas == null && tc != null && th == null) {
          var air = WT.airVector(tc, gs, wd, ws);
          tas = air ? air.tas : null;
          th = air ? air.trueHeading : null;
        } else if (gs == null && tas != null && tc == null && th != null) {
          var over = WT.groundVector(th, tas, wd, ws);
          gs = over ? over.groundspeed : null;
          tc = over ? over.track : null;
        } else if (gs != null && tas == null && tc == null && th != null) {
          var made = WT.trackAndAirspeed(th, gs, wd, ws);
          tc = made ? made.track : null;
          tas = made ? made.tas : null;
        }
      } else if (ws == null && wd == null && th != null && tas != null && tc != null && gs != null) {
        var w = WT.inverse(th, tas, tc, gs);
        ws = w.speed;
        wd = w.fromDirection;
        calm = w.fromDirection == null;
      }
      var out = { gs: val(gs), tas: val(tas), tcrs: val(tc), thdg: val(th), wspd: val(ws), wdir: calm ? 'Calm' : val(wd) };
      out.wca = th != null && tc != null ? val(WT.signedAngle(th - tc)) : null;
      return out;
    }

    function windCorrection() {
      var group = stored('fd.tools.classic.windcorr.solve', ['gs', 'tas', 'tcrs', 'thdg', 'wspd', 'wdir'], ['wspd', 'wdir'],
        null, [['gs', 'tcrs'], ['gs', 'thdg'], ['tas', 'tcrs'], ['tas', 'thdg'], ['wspd', 'wdir']]);
      group.turnNote = 'To find the wind instead, C clears WSpd and WDir.';
      return fn({ id: 'wind-correction', title: 'Wind Correction', menu: 'flt', lines: [
        answering(input('gs', 'GS', 'speed', key('fd.tools.tsd.gs', 108), 'Groundspeed.'),
          'GS is what the TAS makes good. Type a GS to find the TAS it needs.'),
        answering(input('tas', 'TAS', 'speed', key('fd.tools.windtri.tas', 110), 'True airspeed.'),
          'TAS is what that GS needs. Type a TAS to find the GS it gives.'),
        answering(input('tcrs', 'TCrs', 'heading', key('fd.tools.windtri.tc', 288), 'True course, or the GPS track.'),
          'TCrs is the track THdg makes good. Type your course to find its heading.'),
        answering(input('thdg', 'THdg', 'heading', key('fd.tools.windtri.iTh', 295), 'True heading.'),
          'THdg is the heading that holds TCrs. Type a heading to see where it goes.'),
        answering(input('wspd', 'WSpd', 'speed', key('fd.tools.windtri.ws', 15),
          'Wind speed. To find the wind instead, C clears WSpd and WDir.'), FOUND_WIND_HINT),
        answering(input('wdir', 'WDir', 'heading', key('fd.tools.windtri.wd', 350),
          'Wind from (true). To find the wind instead, C clears WSpd and WDir.'), FOUND_WIND_HINT),
        output('wca', 'WCA', 'angle', 'THdg minus TCrs: plus is a crab to the right.')
      ],
      groups: [group], solve: solveWindCorrection,
      toolID: 'heading-groundspeed', toolName: 'Heading & Groundspeed',
      note: 'Enter GS or TAS, TCrs or THdg and the wind. Or all four to find the wind.',
      deadEnd: windDeadEnd });
    }

    function eta() {
      return fn({ id: 'eta', title: 'Estimated Time Arrival', menu: 'flt', lines: [
        input('dep', 'Dep', 'clock', key('fd.tools.classic.eta.dep', 12 * 3600), 'Departure time, 9:30.'),
        input('dur', 'Dur', 'duration', key('fd.tools.tsd.time', 51.3), 'Time enroute: 2:30, or 2.5 for hours; 0:45 for minutes.'),
        input('eta', 'ETA', 'clock', key('fd.tools.classic.eta.eta', 14 * 3600 + 30 * 60),
          'Arrival time. Type one to find the departure or the time enroute.')
      ],
      groups: [stored('fd.tools.classic.eta.solve', ['dep', 'dur', 'eta'], ['eta'])],
      solve: function (inp) {
        var dep = inp.dep, dur = inp.dur, a = inp.eta;
        if (a == null && dep != null && dur != null) a = FC.etaSeconds(dep, dur * 60);
        if (dur == null && dep != null && a != null) dur = FC.enrouteSeconds(dep, a) / 60;
        if (dep == null && a != null && dur != null) dep = FC.departureSeconds(a, dur * 60);
        return { dep: val(dep), dur: val(dur), eta: val(a) };
      },
      note: 'Same clock in, same clock out: local or UTC. An ETA before Dep is the next day.' });
    }

    function toFrom() {
      return fn({ id: 'to-from', title: 'To - From', menu: 'flt', lines: [
        input('from', 'From', 'heading', key('fd.tools.classic.tofrom.from', 150), 'The radial you are on.'),
        input('to', 'To', 'heading', key('fd.tools.classic.tofrom.to', 330), 'The course to the station.')
      ],
      groups: [stored('fd.tools.classic.tofrom.solve', ['from', 'to'], ['to'])],
      solve: function (inp) {
        if (inp.from != null) return { to: val(FC.reciprocal(inp.from)) };
        if (inp.to != null) return { from: val(FC.reciprocal(inp.to)) };
        return { from: null, to: null };
      } });
    }

    function compassHeading() {
      return fn({ id: 'compass-heading', title: 'Compass Heading', menu: 'flt', lines: [
        input('thdg', 'THdg', 'heading', key('fd.tools.windtri.iTh', 295), 'True heading.'),
        input('var', 'Var', 'angle', key('fd.tools.classic.chdg.var', 4), 'West plus, east minus: west is best.', 'magVarDeg', false),
        input('dev', 'Dev', 'angle', key('fd.tools.classic.chdg.dev', 4), 'From the compass card.'),
        output('mhdg', 'MHdg', 'heading'),
        input('chdg', 'CHdg', 'heading', key('fd.tools.classic.chdg.chdg', 211),
          'Compass heading. Type one to find THdg, Var or Dev instead.')
      ],
      groups: [stored('fd.tools.classic.chdg.solve', ['thdg', 'var', 'dev', 'chdg'], ['chdg'])],
      solve: function (inp) {
        var th = inp.thdg, v = inp['var'], d = inp.dev, ch = inp.chdg;
        if (ch == null && th != null && v != null && d != null) ch = FC.compassHeading(th, v, d);
        if (th == null && ch != null && v != null && d != null) th = FC.trueHeading(ch, v, d);
        if (v == null && ch != null && th != null && d != null) v = FC.variation(ch, th, d);
        if (d == null && ch != null && th != null && v != null) d = FC.deviation(ch, th, v);
        var out = { thdg: val(th), 'var': val(v), dev: val(d), chdg: val(ch) };
        out.mhdg = th != null && v != null ? val(FC.magneticHeading(th, v)) : null;
        return out;
      },
      note: 'CHdg = THdg + Var + Dev; enter 0 for none. Enter three; the line left empty is solved.' });
    }

    function holding() {
      var turnKey = 'fd.tools.holding.turn';
      var turn = makeLine({ id: 'turn', label: 'Turn', kind: 'toggle', options: ['Right', 'Left'],
        index: function () { return store.get(turnKey) === 'left' ? 1 : 0; },
        select: function (i) { store.set(turnKey, i === 1 ? 'left' : 'right'); },
        hint: 'ENTER switches right and left turns.' });
      return fn({ id: 'holding', title: 'Holding Pattern', menu: 'flt', lines: [
        turn,
        input('head', 'Head', 'heading', key('fd.tools.holding.hdg', 155), 'Your heading at the fix.'),
        input('radial', 'Radial', 'heading', key('fd.tools.holding.radial', 270), 'The holding radial.'),
        makeLine({ id: 'entry', label: 'Entry', kind: 'output' }),
        output('inbound', 'Inbound', 'heading'),
        output('outbound', 'Outbnd', 'heading')
      ],
      solve: function (inp) {
        if (inp.head == null || inp.radial == null) return { entry: null, inbound: null, outbound: null };
        var s = Holding.solve(inp.head, inp.radial, store.get(turnKey) === 'left' ? 'left' : 'right');
        return { entry: s.entry, inbound: val(s.inboundCourse), outbound: val(s.outboundHeading) };
      },
      toolID: 'holding-entry', toolName: 'Holding Entry' });
    }

    // ---- PLAN: the trip plan store

    function blankLeg(name) { return { name: name, distanceNM: 0, trueCourse: 0, windDir: 0, windSpeed: 0 }; }
    function tripDefault() {
      return { tas: 110, gph: 9.5, variation: 0, deviation: 0, departureOn: false, departureSeconds: 12 * 3600,
        legs: [blankLeg('Leg 1')] };
    }
    function tripLoad() {
      var o = store.get(TRIP_KEY);
      if (!o || typeof o !== 'object' || !Array.isArray(o.legs)) return tripDefault();
      var d = tripDefault();
      Object.keys(d).forEach(function (k) { if (!has(o, k)) o[k] = d[k]; });
      return o;
    }
    function tripSave(p) { store.set(TRIP_KEY, p); }
    var TRIP_EXAMPLE = { tas: 110, gph: 9.5, variation: -17, deviation: 0, departureOn: true, departureSeconds: 12 * 3600,
      legs: [
        { name: 'KRNT-S18', distanceNM: 92.3, trueCourse: 288, windDir: 350, windSpeed: 3 },
        { name: 'S18-W04', distanceNM: 57.3, trueCourse: 170, windDir: 200, windSpeed: 6 },
        { name: 'W04-KRNT', distanceNM: 84.2, trueCourse: 69, windDir: 140, windSpeed: 5 }
      ] };

    function legRef(index, field, range, entered) {
      return {
        key: null, range: range,
        get: function () { var p = tripLoad(); return p.legs[index] ? Number(p.legs[index][field]) : NaN; },
        set: function (v) { var p = tripLoad(); if (!p.legs[index]) return; p.legs[index][field] = v; tripSave(p); },
        isSet: function () { var p = tripLoad(); return !!p.legs[index] && entered(p.legs[index]); }
      };
    }
    function planRef(field, range) {
      return {
        key: null, range: range,
        get: function () { return Number(tripLoad()[field]); },
        set: function (v) { var p = tripLoad(); p[field] = v; tripSave(p); },
        isSet: function () { return true; }
      };
    }
    function computedPlan() {
      var s = tripLoad();
      return Trip.compute(s.legs, s.tas, s.gph > 0 ? s.gph : null, s.variation, s.deviation,
        s.departureOn ? s.departureSeconds : null);
    }
    function legTitle(index, name) {
      var base = 'Leg ' + (index + 1);
      var trimmed = String(name || '').trim();
      return !trimmed || trimmed === base ? base : base + ' ' + trimmed;
    }

    function tripLeg(index) {
      var plan = tripLoad();
      if (!plan.legs[index]) return null;
      var later = index > 0;
      function global(l) { l.global = later; return l; }
      function windEntered(leg) { return leg.windDir > 0 || leg.windSpeed > 0; }
      var lines = [
        input('dist', 'Dist', 'distance', legRef(index, 'distanceNM', [0, 3000], function (l) { return l.distanceNM > 0; }),
          'Leg distance.'),
        input('tcrs', 'TCrs', 'heading', legRef(index, 'trueCourse', [0, 360], function (l) { return l.trueCourse > 0; }),
          'True course.'),
        global(input('tas', 'TAS', 'speed', planRef('tas', [1, 600]), 'True airspeed, the same on every leg.', 'tasKt', false)),
        input('wdir', 'WDir', 'heading', legRef(index, 'windDir', [0, 360], windEntered), 'Wind from, degrees true.'),
        input('wspd', 'WSpd', 'speed', legRef(index, 'windSpeed', [0, 200], windEntered), 'Wind speed.'),
        global(input('var', 'Var', 'angle', planRef('variation', [-30, 30]), 'Variation: west plus, east minus (17E is -17).',
          'magVarDeg', false)),
        global(input('dev', 'Dev', 'angle', planRef('deviation', [-20, 20]), 'Deviation from the compass card.')),
        global(input('rate', 'Rate', 'fuelFlow', planRef('gph', [0, 100]), 'Fuel flow; 0 skips fuel.', 'fuelFlowGph', false))
      ];
      if (later) {
        lines.push(output('dep', 'Dep', 'clock', 'Departs when the leg before arrives.'));
      } else {
        lines.push(input('dep', 'Dep', 'clock', {
          key: null, range: [0, 86399],
          get: function () { return Number(tripLoad().departureSeconds); },
          set: function (v) { var p = tripLoad(); p.departureSeconds = roundHA(v); p.departureOn = true; tripSave(p); },
          isSet: function () { return true; }
        }, 'Departure time: 12:00 or 1200.'));
      }
      lines.push(output('chdg', 'CHdg', 'heading', 'Compass heading to fly.'), output('gs', 'GS', 'speed'),
        output('ete', 'ETE', 'duration'), output('eta', 'ETA', 'clock'), output('fuel', 'Fuel', 'volume'));
      lines.forEach(function (l) { if (l.kind === 'input') l.clearable = false; });
      return fn({ id: 'plan.leg.' + index, title: legTitle(index, plan.legs[index].name), menu: 'plan', lines: lines,
        solve: function () {
          var p = computedPlan();
          var row = p.rows[index];
          if (!row) return {};
          var out = {};
          if (index > 0) out.dep = p.rows[index - 1].etaSeconds != null ? val(p.rows[index - 1].etaSeconds) : null;
          out.chdg = row.compassHeading != null ? val(row.compassHeading) : null;
          out.gs = row.groundspeedKt != null ? val(row.groundspeedKt) : null;
          out.ete = row.eteSeconds != null ? val(row.eteSeconds / 60) : null;
          out.eta = row.etaSeconds != null ? val(row.etaSeconds) : null;
          out.fuel = row.fuelGallons != null ? val(row.fuelGallons) : null;
          return out;
        },
        toolID: 'trip-planner', toolName: 'Trip Planner', note: 'TAS, Var, Dev, Rate and Dep carry from leg to leg.' });
    }

    function tripTotal() {
      return fn({ id: 'plan.total', title: 'Total Trip', menu: 'plan', lines: [
        output('dist', 'Dist', 'distance'), output('ete', 'ETE', 'duration'), output('eta', 'ETA', 'clock'),
        output('fuel', 'Fuel', 'volume', 'Fuel for the legs, before any reserve.')
      ],
      solve: function () {
        var t = computedPlan().totals;
        return { dist: val(t.distanceNM), ete: val(t.eteSeconds / 60), eta: t.etaSeconds != null ? val(t.etaSeconds) : null,
          fuel: t.hasFuel ? val(t.fuelGallons) : null };
      },
      toolID: 'trip-planner', toolName: 'Trip Planner', note: 'Totals cover the solved legs.' });
    }

    // ---- W/B: the load store

    function wbItem(name, driver) { return { name: name, weight: 0, arm: 0, moment: 0, driver: driver || 'arm' }; }
    function wbDefault() {
      return { items: [wbItem('Empty aircraft', 'moment'), wbItem('Front seats'), wbItem('Rear seats'), wbItem('Fuel'),
        wbItem('Baggage')], maxGross: 0, forwardCG: 0, aftCG: 0 };
    }
    function synced(it) {
      if (it.driver === 'moment') it.arm = WB.arm(it.weight, it.moment); else it.moment = WB.moment(it.weight, it.arm);
      return it;
    }
    var WB_EXAMPLE = { items: [
      synced({ name: 'Empty aircraft', weight: 1495, arm: 0, moment: 151593, driver: 'moment' }),
      synced({ name: 'Front seats', weight: 380, arm: 64, moment: 0, driver: 'arm' }),
      synced({ name: 'Rear seat', weight: 150, arm: 75, moment: 0, driver: 'arm' }),
      synced({ name: 'Fuel (30 gal)', weight: 180, arm: 96, moment: 0, driver: 'arm' })
    ], maxGross: 0, forwardCG: 0, aftCG: 0 };
    function wbLoad() {
      var o = store.get(WB_KEY);
      if (!o || typeof o !== 'object' || !Array.isArray(o.items)) return wbDefault();
      o.items.forEach(function (it) {
        ['weight', 'arm', 'moment'].forEach(function (f) { it[f] = it[f] === null || it[f] === undefined ? NaN : Number(it[f]); });
      });
      return o;
    }
    function wbSave(s) { store.set(WB_KEY, s); }

    function itemRef(index, range, apply, read) {
      return {
        key: null, range: range,
        get: function () { var s = wbLoad(); return s.items[index] ? read(s.items[index]) : NaN; },
        set: function (v) { var s = wbLoad(); if (!s.items[index]) return; apply(s.items[index], v); wbSave(s); },
        isSet: function () { var s = wbLoad(); return !!s.items[index] && read(s.items[index]) !== 0; }
      };
    }

    function weightBalance() {
      var s = wbLoad();
      var lines = [];
      s.items.forEach(function (item, index) {
        var name = item.name ? item.name : 'Item ' + (index + 1);
        lines.push(makeLine({ id: 'item.' + index, label: 'ITEM ' + (index + 1) + '  ' + name.toUpperCase(), kind: 'action',
          confirm: 'ENTER again removes item ' + (index + 1) + '.',
          perform: function () {
            var cur = wbLoad();
            if (!cur.items[index]) return null;
            cur.items.splice(index, 1);
            wbSave(cur);
            return 'Item ' + (index + 1) + ' removed.';
          },
          hint: 'ENTER twice removes this item.' }));
        lines.push(input('item.' + index + '.wt', 'Wt', 'weight', itemRef(index, [0, 100000], function (it, v) {
          it.weight = v;
          if (it.driver === 'arm') it.moment = WB.moment(v, it.arm);
          else if (v > 0) it.arm = WB.arm(v, it.moment);
        }, function (it) { return it.weight; })));
        var arm = input('item.' + index + '.arm', 'Arm', 'arm', itemRef(index, [0, 1000], function (it, v) {
          it.arm = v; it.driver = 'arm'; it.moment = WB.moment(it.weight, v);
        }, function (it) { return it.arm; }), 'Arm from the datum; the moment follows.');
        arm.derived = item.driver === 'moment';
        var mom = input('item.' + index + '.mom', 'Mom', 'moment', itemRef(index, [0, 100000000], function (it, v) {
          it.moment = v; it.driver = 'moment';
          if (it.weight > 0) it.arm = WB.arm(it.weight, v);
        }, function (it) { return it.moment; }), 'Moment; the arm follows.');
        mom.derived = item.driver === 'arm';
        lines.push(arm, mom);
      });
      lines.forEach(function (l) { if (l.kind === 'input') l.clearable = false; });
      lines.push(makeLine({ id: 'add', label: 'Add item', kind: 'action', perform: function () {
        var cur = wbLoad();
        cur.items.push(wbItem('Item ' + (cur.items.length + 1)));
        wbSave(cur);
        // The app adds "Name it in Visual mode."; the website's W&B page keeps its own load, so the web says less.
        return 'Item ' + cur.items.length + ' added.';
      } }));
      lines.push(makeLine({ id: 'totals', label: 'TOTALS', kind: 'header' }));
      lines.push(output('total.wt', 'Wt', 'weight'), output('total.mom', 'Mom', 'moment'), output('total.cg', 'CG', 'arm'));
      return fn({ id: 'wb', title: 'Weight and Balance', menu: 'wb', lines: lines,
        solve: function () {
          var t = WB.totals(wbLoad().items);
          if (!t.isComplete) return { 'total.wt': null, 'total.mom': null, 'total.cg': null };
          return { 'total.wt': val(t.weight), 'total.mom': val(t.moment), 'total.cg': val(t.cg) };
        },
        toolID: 'weight-balance', toolName: 'Weight & Balance',
        note: 'Enter weight, then arm or moment; the other follows. Arms and limits come from your POH.' });
    }

    function weightShift() {
      return fn({ id: 'wb.shift', title: 'Weight Shift', menu: 'wb', lines: [
        input('tw', 'Total Wt', 'weight', key('fd.tools.wb.shift.tw', 7500)),
        input('dcg', 'ΔCG', 'arm', key('fd.tools.wb.shift.dcg', 1), 'CG change you need.'),
        input('darm', 'ΔArm', 'arm', key('fd.tools.wb.shift.darm', 120), 'How far the item moves.'),
        input('item', 'Item Wt', 'weight', key('fd.tools.classic.shift.item', 62.5), 'Weight to move.')
      ],
      groups: [stored('fd.tools.classic.shift.solve', ['tw', 'dcg', 'darm', 'item'], ['item'])],
      solve: function (inp) {
        var tw = inp.tw, dcg = inp.dcg, darm = inp.darm, item = inp.item;
        if (item == null && tw != null && dcg != null && darm != null) item = WB.weightToShift(tw, dcg, darm);
        if (tw == null && item != null && dcg != null && darm != null) tw = FC.totalWeight(item, dcg, darm);
        if (dcg == null && item != null && tw != null && darm != null) dcg = FC.cgChange(item, tw, darm);
        if (darm == null && item != null && tw != null && dcg != null) darm = FC.shiftDistance(item, tw, dcg);
        return { tw: val(tw), dcg: val(dcg), darm: val(darm), item: val(item) };
      },
      toolID: 'weight-balance', toolName: 'Weight & Balance', note: 'Enter any three; the line left empty is solved.' });
    }

    function percentMAC() {
      return fn({ id: 'wb.mac', title: '%MAC', menu: 'wb', lines: [
        input('mac', 'MAC', 'arm', key('fd.tools.classic.mac.mac', 180.7), 'Length of the mean aerodynamic chord.'),
        input('cg', 'CG', 'arm', key('fd.tools.classic.mac.cg', 910.2)),
        input('lmac', 'LMAC', 'arm', key('fd.tools.classic.mac.lmac', 860.2), 'Leading edge of the MAC.'),
        input('pct', '%MAC', 'percent', key('fd.tools.classic.mac.pct', 27.7))
      ],
      groups: [stored('fd.tools.classic.mac.solve', ['mac', 'cg', 'lmac', 'pct'], ['pct'])],
      solve: function (inp) {
        var mac = inp.mac, cg = inp.cg, lmac = inp.lmac, pct = inp.pct;
        if (pct == null && mac != null && cg != null && lmac != null) pct = FC.percentMAC(cg, lmac, mac);
        if (cg == null && pct != null && lmac != null && mac != null) cg = FC.cg(pct, lmac, mac);
        if (lmac == null && pct != null && cg != null && mac != null) lmac = FC.leadingEdge(pct, cg, mac);
        if (mac == null && pct != null && cg != null && lmac != null) mac = FC.chord(pct, cg, lmac);
        return { mac: val(mac), cg: val(cg), lmac: val(lmac), pct: val(pct) };
      },
      note: 'Enter any three; the line left empty is solved.' });
    }

    // ---- TIMER

    function stopwatchAt(prefix) {
      function start() { var t = Number(store.get(prefix + '.start') || 0); return t > 0 ? t : null; }
      function acc() { return Number(store.get(prefix + '.acc') || 0); }
      var sw = {
        isRunning: function () { return start() != null; },
        elapsed: function (ms) {
          var s = start();
          return acc() + (s != null ? Math.max(0, ms / 1000 - s) : 0);
        },
        toggle: function () {
          var s = start(), t = nowMs() / 1000;
          if (s != null) { store.set(prefix + '.acc', acc() + Math.max(0, t - s)); store.set(prefix + '.start', 0); }
          else store.set(prefix + '.start', t);
        },
        reset: function () { store.set(prefix + '.acc', 0); store.set(prefix + '.start', 0); }
      };
      return sw;
    }
    var timers = { stopwatch: stopwatchAt('fd.tools.classic.sw'), countdown: stopwatchAt('fd.tools.classic.cd') };

    function stopwatch() {
      return fn({ id: 'timer.stopwatch', title: 'Stopwatch', menu: 'timer', lines: [
        makeLine({ id: 'time', label: 'Time', quantity: 'duration', kind: 'output' }),
        makeLine({ id: 'run', label: timers.stopwatch.isRunning() ? 'Stop' : 'Start', kind: 'action',
          perform: function () { timers.stopwatch.toggle(); return null; } }),
        makeLine({ id: 'reset', label: 'Reset', kind: 'action', perform: function () { timers.stopwatch.reset(); return null; } })
      ],
      solve: function () { return { time: val(timers.stopwatch.elapsed(nowMs()) / 60) }; },
      note: 'Runs on while you use other functions.' });
    }

    function countdown() {
      var set = input('set', 'Set', 'duration', key('fd.tools.classic.cd.set', 2.5), 'Count down from, in minutes: 2.5, or 0:02:30.');
      set.unit = 'min';
      set.onCommit = function () { timers.countdown.reset(); };
      return fn({ id: 'timer.countdown', title: 'Count Down', menu: 'timer', lines: [
        set,
        makeLine({ id: 'time', label: 'Left', quantity: 'duration', kind: 'output' }),
        makeLine({ id: 'run', label: timers.countdown.isRunning() ? 'Stop' : 'Start', kind: 'action',
          perform: function () { timers.countdown.toggle(); return null; } }),
        makeLine({ id: 'reset', label: 'Reset', kind: 'action', perform: function () { timers.countdown.reset(); return null; } })
      ],
      solve: function (inp) {
        var total = (inp.set != null ? inp.set : 0) * 60;
        return { time: val((total - timers.countdown.elapsed(nowMs())) / 60) };
      },
      note: 'Keeps counting past zero, shown with a minus.' });
    }

    // ---- SET

    function themeIndex() {
      var t = store.get(THEME_KEY);
      for (var i = 0; i < THEMES.length; i++) if (THEMES[i][0] === t) return i;
      return 0;
    }
    function settings() {
      return fn({ id: 'settings', title: 'Settings', menu: 'set', lines: [
        makeLine({ id: 'theme', label: 'Theme', kind: 'toggle', options: THEMES.map(function (t) { return t[1]; }),
          index: themeIndex, select: function (i) { store.set(THEME_KEY, THEMES[i][0]); },
          hint: 'Standard, night (green), or daylight.' }),
        makeLine({ id: 'favorite', label: '★', kind: 'output', hint: 'Hold ★ on any function to make it the favorite.' })
      ],
      solve: function () {
        var id = store.get(FAVORITE_KEY);
        var title = 'None';
        if (id === 'calc') title = 'Calculator';
        else if (typeof id === 'string') { var f = byId(id); if (f) title = f.title; }
        return { favorite: title };
      } });
    }

    // ---- lookup and menus

    function byId(id) {
      switch (id) {
        case 'conversions': return conversions();
        case 'altitude': return altitude();
        case 'cloud-base': return cloudBase();
        case 'std-atmosphere': return standardAtmosphere();
        case 'airspeed': return airspeed();
        case 'fuel': return fuel();
        case 'ground-speed': return groundSpeed();
        case 'glide': return glide();
        case 'climb-descent': return climbDescent();
        case 'top-of-descent': return topOfDescent();
        case 'wind-component': return windComponent();
        case 'heading-gs': return headingGroundspeed();
        case 'wind-correction': return windCorrection();
        case 'eta': return eta();
        case 'to-from': return toFrom();
        case 'compass-heading': return compassHeading();
        case 'holding': return holding();
        case 'plan.total': return tripTotal();
        case 'wb': return weightBalance();
        case 'wb.shift': return weightShift();
        case 'wb.mac': return percentMAC();
        case 'timer.stopwatch': return stopwatch();
        case 'timer.countdown': return countdown();
        case 'settings': return settings();
        default: {
          var m = /^plan\.leg\.(\d+)$/.exec(String(id));
          return m ? tripLeg(parseInt(m[1], 10)) : null;
        }
      }
    }

    function menuItems(menu) {
      switch (menu) {
        case 'flt':
          return FLT_FUNCTIONS.map(function (id) { return { id: id, title: byId(id).title, open: id }; });
        case 'plan': {
          var plan = tripLoad();
          var items = plan.legs.map(function (leg, i) {
            var def = 'Leg ' + (i + 1);
            return { id: 'plan.leg.' + i, title: def, detail: !leg.name || leg.name === def ? null : leg.name,
              open: 'plan.leg.' + i };
          });
          items.push({ id: 'plan.add', title: 'Add leg', confirm: null, run: function () {
            var p = tripLoad();
            p.legs.push(blankLeg('Leg ' + (p.legs.length + 1)));
            tripSave(p);
            return { message: null, open: 'plan.leg.' + (p.legs.length - 1) };
          } });
          items.push({ id: 'plan.total', title: 'Total trip', open: 'plan.total' });
          items.push({ id: 'plan.example', title: 'Load worked example',
            confirm: 'ENTER again replaces your legs with the KRNT example.', run: function () {
              tripSave(clone(TRIP_EXAMPLE));
              return { message: 'Worked example loaded: KRNT, S18, W04, KRNT.', open: null };
            } });
          items.push({ id: 'plan.clear', title: 'Clear trip', confirm: 'ENTER again clears every leg.', run: function () {
            var p = tripLoad();
            p.legs = [blankLeg('Leg 1')];
            tripSave(p);
            return { message: 'Trip cleared.', open: null };
          } });
          return items;
        }
        case 'timer':
          return [{ id: 'timer.stopwatch', title: 'Stopwatch', open: 'timer.stopwatch' },
            { id: 'timer.countdown', title: 'Count down', open: 'timer.countdown' }];
        case 'wb':
          return [{ id: 'wb', title: 'Weight and balance', open: 'wb' },
            { id: 'wb.shift', title: 'Weight shift', open: 'wb.shift' },
            { id: 'wb.mac', title: '%MAC', open: 'wb.mac' }];
        default:
          return [];
      }
    }

    return { fn: byId, menuItems: menuItems, timers: timers, tripLoad: tripLoad, tripSave: tripSave, wbLoad: wbLoad,
      wbSave: wbSave, tripExample: function () { return clone(TRIP_EXAMPLE); },
      wbExample: function () { return clone(WB_EXAMPLE); }, ranges: RANGES };
  }

  // ====================================================================================================== engine

  var K = {
    favorite: FAVORITE_KEY, screen: 'fd.tools.classic.screen', units: 'fd.tools.classic.units',
    memory: 'fd.tools.classic.memory', cleared: 'fd.tools.classic.cleared', entryOrder: 'fd.tools.classic.entryOrder',
    written: 'fd.tools.classic.written', unsettled: 'fd.tools.classic.unsettled', blocked: 'fd.tools.classic.blocked',
    arrived: 'fd.tools.classic.arrived', forgotten: 'fd.tools.classic.forgotten', theme: THEME_KEY
  };

  var KEY_CHARS = { '0': '0', '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
    dot: '.', colon: ':', plus: '+', minus: '−', mul: '×', div: '÷' };
  var TYPE_KEYS = { '.': 'dot', ':': 'colon', '+': 'plus', '-': 'minus', '−': 'minus', '×': 'mul', '*': 'mul',
    '÷': 'div', '/': 'div', '±': 'sign', '=': 'equals' };

  /** "THdg", "THdg and WSpd", "THdg, WSpd and WDir". */
  function list(items, conj) {
    if (items.length < 2) return items[0] || '';
    return items.slice(0, -1).join(', ') + ' ' + conj + ' ' + items[items.length - 1];
  }
  function isClassicOwn(line) { return !!(line.ref && line.ref.key && line.ref.key.indexOf('fd.tools.classic.') === 0); }
  function lineById(f, id) { for (var i = 0; i < f.lines.length; i++) if (f.lines[i].id === id) return f.lines[i]; return null; }
  function sameLines(a, b) { return a.lineIDs.join(',') === b.lineIDs.join(','); }
  function answerIDs(f) {
    var s = new Set();
    f.groups.forEach(function (g) { g.solved().forEach(function (x) { s.add(x); }); });
    return s;
  }
  function sameNumber(a, b, q) {
    if (!isNum(a) || !isNum(b)) return false;
    var tol;
    if (q === 'duration') tol = 0.051;
    else if (q === 'clock' || q === 'heading' || q === 'angle' || q === 'runway' || q === 'altitude') tol = 0.51;
    else if (q === 'distance' || q === 'speed' || q === 'temperature') tol = 0.051;
    else if (q === 'pressure') tol = 0.0051;
    else if (q === 'verticalSpeed') tol = 5.1;
    else tol = Math.max(Math.abs(b), 1) * 1e-6;
    return Math.abs(a - b) <= tol;
  }
  function storedAnswer(value, line, group) {
    var s = value;
    if (group.writeBackStep != null) s = roundHA(value / group.writeBackStep) * group.writeBackStep;
    else if (line.quantity === 'clock') s = Math.floor(value + 0.001);
    else if (line.quantity === 'duration') s = Math.floor(value * 60 + 0.001) / 60;
    if (line.ref && line.ref.range) s = Math.min(Math.max(s, line.ref.range[0]), line.ref.range[1]);
    return s;
  }
  /** A heading arrives as the whole degree its function showed, an altitude as the whole foot. */
  function lineValue(v, line) {
    if (line.quantity === 'heading') return FC.heading360(roundHA(v));
    if (line.quantity === 'altitude') return roundHA(v);
    return v;
  }
  function sameOutput(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= Math.max(Math.abs(a), 1) * 1e-9;
    if (typeof a === 'string' && typeof b === 'string') return a === b;
    if (a === null && (b === null || b === undefined)) return true;
    return false;
  }
  function isValue(o) { return typeof o === 'number'; }

  /** The Classic flight computer's state machine (ClassicEngine): a stack of menus and function screens, a cursor,
   *  the entry buffer, memory, favourite, units per line. `storage` is {get,set,remove} of JSON values; `clock`
   *  returns epoch milliseconds; `options.shared` is the site's FD.shared (or a function returning it). */
  function createEngine(storage, clock, options) {
    options = options || {};
    var store = storage || createMemoryStorage();
    var nowMs = typeof clock === 'function' ? clock : function () { return Date.now(); };
    var sharedSource = options.shared;
    var cat = makeCatalog(store, nowMs);

    var stack = [{ menu: 'flt' }];
    var cursor = 0, buffer = '', message = null, tape = [], lastResult = null;
    var cursorStack = [], clearedWithoutKey = {}, pendingConfirm = null, heldKey = null, handedAnswers = {};
    // Units and memory are read from storage each time (code review r2 C1): a SET UNIT or M in another tab is kept.
    var memory = null;
    function storedMemory() { var m = store.get(K.memory); memory = isNum(m) ? m : null; return memory; }
    storedMemory();

    function dictOf(k) { var v = store.get(k); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
    function sharedAdapter() {
      var s = typeof sharedSource === 'function' ? sharedSource() : sharedSource;
      return s && typeof s.publish === 'function' && typeof s.suggest === 'function' ? s : null;
    }
    function tolerance(q) {
      var s = sharedAdapter();
      if (s && s.meta && s.meta[q] && isNum(s.meta[q].tol)) return s.meta[q].tol;
      return has(QUANTITY_TOLERANCE, q) ? QUANTITY_TOLERANCE[q] : 0.5;
    }
    function valuesMatch(q, a, b) { return isNum(a) && isNum(b) && Math.abs(a - b) <= tolerance(q); }
    function publish(q, v) {
      var s = sharedAdapter();
      if (!s || !isNum(v)) return;
      try { s.publish(q, v, 'classic', 'Classic E6-B'); } catch (e) { /* the page's store is optional */ }
    }

    function screen() { return stack[stack.length - 1] || { menu: 'flt' }; }
    function screenText() { var s = screen(); return s.menu ? 'menu:' + s.menu : 'fn:' + s.fn; }
    function currentFn() { var s = screen(); return s.fn && s.fn !== 'calc' ? cat.fn(s.fn) : null; }
    function isCalc() { return screen().fn === 'calc'; }

    restoreScreen();

    function menuTitle() {
      var s = screen();
      if (s.menu) return MENU_STATUS[s.menu];
      if (s.fn === 'calc') return MENU_STATUS.calc;
      var f = cat.fn(s.fn);
      return f ? MENU_STATUS[f.menu] : '';
    }
    function title() {
      var s = screen();
      if (s.menu) return MENU_TITLE[s.menu];
      if (s.fn === 'calc') return 'Calculator';
      var f = cat.fn(s.fn);
      return f ? f.title : '';
    }
    function needsTicking() {
      var s = screen();
      return (s.fn === 'timer.stopwatch' && cat.timers.stopwatch.isRunning()) ||
        (s.fn === 'timer.countdown' && cat.timers.countdown.isRunning());
    }

    // ---- opening screens

    function open(id) {
      if (id === 'calc') return openMenu('calc');
      if (id === 'settings') return openMenu('set');
      var f = cat.fn(id);
      if (!f) return;
      clearEntry();
      message = null;
      stack = [{ menu: f.menu }, { fn: id }];
      cursorStack = [0];
      cursor = firstSelectableIndex(id);
      saveScreen();
      settle(f);
    }

    function openMenu(menu) {
      if (MENUS.indexOf(menu) < 0) return;
      clearEntry();
      message = null;
      if (menu === 'calc') stack = [{ fn: 'calc' }];
      else if (menu === 'set') stack = [{ fn: 'settings' }];
      else stack = [{ menu: menu }];
      cursorStack = [];
      cursor = 0;
      saveScreen();
    }

    /** The face appeared on a restored function: settle it, as an opening does (the app's carryIntoScreen). */
    function resume() {
      var f = currentFn();
      if (f) settle(f);
    }

    function push(next) {
      clearEntry();
      cursorStack.push(cursor);
      stack.push(next);
      cursor = next.fn ? firstSelectableIndex(next.fn) : 0;
      saveScreen();
      if (next.fn) { var f = cat.fn(next.fn); if (f) settle(f); }
    }

    function pop() {
      if (stack.length <= 1) return;
      clearEntry();
      stack.pop();
      cursor = cursorStack.length ? cursorStack.pop() : 0;
      saveScreen();
    }

    // ---- rows

    function rows() {
      var s = screen();
      if (s.menu) {
        return cat.menuItems(s.menu).map(function (item, i) {
          return { id: item.id, label: (i + 1) + '  ' + item.title, detail: item.detail || '',
            value: pendingConfirm === item.id ? 'ENTER?' : '', unit: '', icon: 'menu', selectable: true, editing: false,
            alert: false, remembered: false };
        });
      }
      if (s.fn === 'calc') return calcRows();
      var f = cat.fn(s.fn);
      return f ? functionRows(f) : [];
    }

    function functionRows(f) {
      var ev = evaluate(f);
      return f.lines.map(function (line, index) {
        var unit = unitFor(line, f);
        var row = { id: line.id, label: line.label, detail: '', value: '', unit: unitLabel(line.quantity, unit),
          icon: 'none', selectable: true, editing: false, alert: false, remembered: false };
        var editingHere = index === cursor && buffer !== '';
        if (line.kind === 'input') {
          var ref = line.ref;
          if (editingHere) {
            row.value = buffer; row.editing = true; row.icon = 'missing';
          } else if (ev.answers.has(line.id)) {
            row.value = outText(ev.outputs[line.id], line, unit);
            row.icon = outIcon(ev.outputs[line.id]);
            if (index === cursor) {
              var held = heldNumber(line, f, ev);
              if (held != null) { row.value = fmtValue(held, line.quantity, unit, false); row.remembered = true; }
            }
          } else if (isEmpty(line, f)) {
            row.icon = 'missing';
            var remembered = index === cursor ? rememberedValue(line, f) : null;
            if (remembered != null) {
              row.value = fmtValue(remembered, line.quantity, unit, false);
              row.remembered = true;
            } else {
              row.value = '--';
            }
          } else {
            var stored = ref.get();
            row.value = isNum(stored) ? fmtValue(stored, line.quantity, unit, false) : '--';
            row.icon = line.derived ? 'calculated' : (line.global ? 'global' : (isNum(stored) ? 'entered' : 'missing'));
          }
        } else if (line.kind === 'output') {
          row.value = outText(ev.outputs[line.id], line, unit);
          row.icon = outIcon(ev.outputs[line.id]);
          if (isValue(ev.outputs[line.id]) && f.id === 'timer.countdown' && ev.outputs[line.id] < 0) row.alert = true;
        } else if (line.kind === 'toggle') {
          var i = line.index();
          row.value = line.options[i] || '';
          row.icon = 'entered';
          row.unit = '';
        } else if (line.kind === 'action') {
          row.value = pendingConfirm === line.id ? 'ENTER?' : '';
          row.icon = 'action';
          row.unit = '';
        } else {
          row.icon = 'header'; row.selectable = false; row.unit = '';
        }
        return row;
      });
    }

    function outText(o, line, unit) {
      if (isValue(o)) return fmtValue(o, line.quantity, unit, true);
      if (typeof o === 'string') return o;
      return '--';
    }
    function outIcon(o) { return isValue(o) || typeof o === 'string' ? 'calculated' : 'missing'; }

    function calcRows() {
      var out = tape.slice(-6).map(function (t, i) {
        return { id: 'tape.' + i, label: t, detail: '', value: '', unit: '', icon: 'none', selectable: false, editing: false,
          alert: false, remembered: false };
      });
      var current = buffer !== '' ? buffer : (lastResult ? displayResult(lastResult) : '0');
      out.push({ id: 'entry', label: storedMemory() == null ? '' : 'M', detail: '', value: current, unit: '', icon: 'none',
        selectable: false, editing: buffer !== '', alert: false, remembered: false });
      return out;
    }

    /** The line under the LCD: a status message, a shared-value offer, the line's hint, or the default. */
    function hint() {
      if (message != null) return message;
      var s = screen();
      if (s.menu) return '▲ ▼ choose, ENTER opens. FLT, PLAN, TIMER, CALC, W/B jump to a menu.';
      if (s.fn === 'calc') return '+ − × ÷ with time as h:mm:ss. C clears, M stores.';
      var f = cat.fn(s.fn);
      if (!f) return '';
      if (!f.lines[cursor]) return f.note || '';
      var line = f.lines[cursor];
      if (buffer !== '') return line.hint || f.note || 'Type a value and press ENTER.';
      if (f.deadEnd) {
        var dead = f.deadEnd(answerIDs(f), evaluate(f).inputs);
        if (dead) return dead;
      }
      var offer = sharedOffer(line, f);
      if (offer) {
        var u = unitFor(line, f);
        return '= uses ' + fmtValue(offer.value, line.quantity, u, false) + ' ' + unitLabel(line.quantity, u) + ' from ' +
          offer.sourceToolName + '.';
      }
      if (answerIDs(f).has(line.id)) {
        var held = heldNumber(line, f);
        if (held != null) {
          return 'ENTER takes ' + fmtValue(held, line.quantity, unitFor(line, f), false) + ' back, or type a new value.';
        }
        if (blockedAnswers(f).has(line.id)) return line.label + ' waits for an entry. Enter a value here to solve again.';
        var ev = evaluate(f);
        if (has(ev.beyondRange, line.id)) return beyondRangeText(line, ev.beyondRange[line.id], f);
        var note = pairNote(f, ev);
        if (note) return note;
        if (isValue(ev.outputs[line.id]) && line.answerHint) return line.answerHint;
        return line.label + ' is calculated. Type a value here to solve another line instead.';
      }
      if (line.kind === 'input' && isEmpty(line, f)) {
        var remembered = rememberedValue(line, f);
        if (remembered != null) {
          return 'ENTER takes ' + fmtValue(remembered, line.quantity, unitFor(line, f), false) + ' back, or type a new value.';
        }
      }
      var pn = pairNote(f, evaluate(f));
      if (pn) return pn;
      return line.hint || f.note || 'Type a value and press ENTER.';
    }

    function pairNote(f, ev) {
      var group = null;
      for (var i = 0; i < f.groups.length; i++) if (f.groups[i].answerSets) { group = f.groups[i]; break; }
      if (!f.note || !group) return null;
      var solvedAny = group.solved().some(function (id) { var o = ev.outputs[id]; return isValue(o) || typeof o === 'string'; });
      return solvedAny ? null : f.note;
    }

    // ---- keys

    function press(key) {
      if (heldKey && heldKey.key === key && nowMs() - heldKey.at < 30000) { heldKey = null; return; }
      heldKey = null;
      message = null;
      if (key !== 'enter') pendingConfirm = null;
      switch (key) {
        case 'flt': case 'plan': case 'timer': case 'calc': case 'wb':
          openMenu(key); break;
        case 'set':
          if (screen().fn === 'settings') pop(); else push({ fn: 'settings' });
          break;
        case 'star': openFavorite(); break;
        case 'back': if (buffer !== '') buffer = ''; else pop(); break;
        case 'up': move(-1); break;
        case 'down': move(1); break;
        default: {
          var s = screen();
          if (s.fn === 'calc') calcPress(key);
          else if (s.fn) { var f = cat.fn(s.fn); if (f) functionPress(key, f); }
          else if (s.menu) menuPress(key);
        }
      }
    }

    function tapRow(index) {
      message = null;
      var s = screen();
      if (s.menu) {
        cursor = index;
        activateMenuItem();
        return;
      }
      if (s.fn === 'calc') return;
      var f = cat.fn(s.fn);
      if (!f || !f.lines[index]) return;
      if (cursor !== index) {
        commitIfTyping(f);
        cursor = index;
        pendingConfirm = null;
      } else if (f.lines[index].kind === 'toggle' || f.lines[index].kind === 'action') {
        functionPress('enter', f);
      }
    }

    function saveFavorite() {
      var s = screen();
      if (!s.fn || s.fn === 'settings') { message = 'Open a function first, then hold ★.'; return; }
      store.set(K.favorite, s.fn);
      heldKey = { key: 'star', at: nowMs() };
      var f = s.fn === 'calc' ? null : cat.fn(s.fn);
      message = '★ is now ' + (s.fn === 'calc' ? 'Calculator' : (f ? f.title : s.fn)) + '.';
    }

    function openFavorite() {
      var id = store.get(K.favorite);
      if (typeof id !== 'string') { message = 'Hold ★ on any function to save it as your favorite.'; return; }
      if (id === 'calc') { openMenu('calc'); return; }
      if (!cat.fn(id)) { message = 'The favorite is gone. Hold ★ on a function to save a new one.'; return; }
      if (screen().fn === id) return;
      open(id);
    }

    function move(delta) {
      var s = screen();
      if (s.menu) {
        var count = cat.menuItems(s.menu).length;
        if (!count) return;
        cursor = Math.min(Math.max(cursor + delta, 0), count - 1);
        return;
      }
      if (s.fn === 'calc') return;
      var f = cat.fn(s.fn);
      if (!f) return;
      commitIfTyping(f);
      var next = cursor + delta;
      while (f.lines[next] && f.lines[next].kind === 'header') next += delta;
      if (f.lines[next]) cursor = next;
    }

    function menuPress(key) {
      if (key === 'enter') { activateMenuItem(); return; }
      if (/^[1-9]$/.test(key)) {
        var d = parseInt(key, 10);
        if (d <= cat.menuItems(screen().menu).length) cursor = d - 1;
      }
    }

    function activateMenuItem() {
      var s = screen();
      if (!s.menu) return;
      var items = cat.menuItems(s.menu);
      var item = items[cursor];
      if (!item) return;
      if (item.open) { push({ fn: item.open }); return; }
      if (item.confirm && pendingConfirm !== item.id) {
        pendingConfirm = item.id;
        message = item.confirm;
        return;
      }
      pendingConfirm = null;
      var result = item.run();
      message = result.message;
      if (result.open) push({ fn: result.open });
    }

    function functionPress(key, f) {
      var line = f.lines[cursor];
      if (!line) return;
      switch (key) {
        case 'enter': {
          if (buffer !== '') {
            if (commit(buffer, line, f)) advance(f);
            return;
          }
          if (line.kind === 'toggle') {
            line.select((line.index() + 1) % Math.max(line.options.length, 1));
          } else if (line.kind === 'action') {
            if (line.confirm && pendingConfirm !== line.id) {
              pendingConfirm = line.id;
              message = line.confirm;
              return;
            }
            pendingConfirm = null;
            message = line.perform();
            var fresh = cat.fn(f.id);
            if (fresh) cursor = Math.min(cursor, Math.max(fresh.lines.length - 1, 0));
          } else if (line.kind === 'input') {
            var answers = answerIDs(f);
            if (answers.has(line.id) && heldNumber(line, f) != null) {
              uncleared(f, line);
              markEntered(line, f, true);
              afterChange(f, line);
            } else if (!answers.has(line.id)) {
              if (isEmpty(line, f)) {
                if (rememberedValue(line, f) != null) {
                  uncleared(f, line);
                  markEntered(line, f, true);
                  afterChange(f, line);
                }
              } else {
                markEntered(line, f, true);
                afterChange(f, null);
              }
            }
            advance(f);
          } else {
            advance(f);
          }
          return;
        }
        case 'clear': {
          if (buffer !== '') { buffer = ''; return; }
          if (line.kind !== 'input') return;
          if (!line.clearable) message = 'Type a new value. Here C clears only what you\'ve typed.';
          else if (answerIDs(f).has(line.id)) message = line.label + ' is calculated. Type a value here to solve another line instead.';
          else if (!isEmpty(line, f)) { clearLine(line, f); afterChange(f, null); }
          return;
        }
        case 'bksp':
          if (buffer !== '') buffer = buffer.slice(0, -1);
          return;
        case 'sign': {
          if (line.kind !== 'input') { refuseTyping(line); return; }
          if (buffer === '' && !allowsNegative(line.quantity)) { message = line.label + ' can\'t be negative.'; return; }
          if (buffer === '' && (isEmpty(line, f) || answerIDs(f).has(line.id))) {
            buffer = '-';
          } else if (buffer === '') {
            var cur = line.ref.get();
            if (!isNum(cur) || !inRange(-cur, line, f)) return;
            write(line, f, -cur);
            uncleared(f, line);
            markEntered(line, f, true);
            afterChange(f, line);
          } else {
            buffer = toggleLastNumberSign(buffer);
          }
          return;
        }
        case 'equals': {
          if (buffer === '' && takeOffer(line, f)) return;
          if (buffer === '') return;
          var r = evaluateExpr(buffer);
          if (!r) return;
          buffer = r.isTime ? hms(r.value) : displayResult(r);
          return;
        }
        case 'sqrt': {
          if (line.kind !== 'input') { refuseTyping(line); return; }
          var base;
          if (buffer === '') { var shownT = shownText(line, f); var e = shownT != null ? evaluateExpr(shownT) : null; base = e ? e.value : null; }
          else { var e2 = evaluateExpr(buffer); base = e2 ? e2.value : null; }
          if (base == null || !(base >= 0)) return;
          buffer = displayResult({ value: Math.sqrt(base), isTime: false });
          return;
        }
        case 'mem': {
          var waiting = buffer === '' || '+−×÷-'.indexOf(buffer.charAt(buffer.length - 1)) >= 0;
          var isAnswer = answerIDs(f).has(line.id);
          if (line.kind === 'input' && waiting && !(isAnswer && buffer === '')) {
            if (storedMemory() == null) { message = 'Memory is empty. Put the cursor on a number, then M to store it.'; return; }
            buffer += displayResult({ value: memory, isTime: false });
          } else {
            var rb = buffer !== '' ? evaluateExpr(buffer) : null;
            if (rb && !rb.isTime) { storeMemory(rb.value); return; }
            var st = shownText(line, f);
            var rs = st != null ? evaluateExpr(st) : null;
            if (rs && !rs.isTime) storeMemory(rs.value);
          }
          return;
        }
        case 'setunit':
          cycleUnit(line, f, true);
          return;
        case 'convunit': {
          var before = unitFor(line, f);
          var typed = buffer !== '' ? parseEntry(buffer, line.quantity, before) : null;
          cycleUnit(line, f, false);
          if (typed != null) {
            buffer = fmtValue(typed, line.quantity, unitFor(line, f), false).replace(/,/g, '').replace(/°/g, '');
          }
          return;
        }
        default: {
          var ch = KEY_CHARS[key];
          if (ch === undefined) return;
          if (line.kind !== 'input') { refuseTyping(line); return; }
          if (ch === ':' && !isTimeLike(line.quantity)) { message = 'The colon is for times (h:mm:ss).'; return; }
          if (buffer === '' && '+−×÷'.indexOf(ch) >= 0) {
            var shown = shownText(line, f);
            if (shown == null) return;
            buffer = shown;
          }
          if (buffer.length >= 18) return;
          buffer += ch;
        }
      }
    }

    /** The number a line shows, as typable text (no grouping commas). */
    function shownText(line, f) {
      var unit = unitFor(line, f);
      var v = null;
      if (line.ref && !answerIDs(f).has(line.id)) {
        v = isEmpty(line, f) ? null : line.ref.get();
      } else {
        var o = evaluate(f).outputs[line.id];
        if (isValue(o)) v = o;
      }
      if (v == null || !isNum(v)) return null;
      return fmtValue(v, line.quantity, unit, line.ref == null).replace(/,/g, '').replace(/°/g, '');
    }

    function refuseTyping(line) {
      if (line.kind === 'output') message = line.label + ' is calculated.';
      else if (line.kind === 'toggle') message = 'ENTER switches ' + line.label + '.';
    }

    function advance(f) {
      var next = cursor + 1;
      while (f.lines[next]) {
        if (f.lines[next].kind === 'input' || f.lines[next].kind === 'toggle') { cursor = next; return; }
        next++;
      }
      for (var i = 0; i < f.lines.length; i++) if (f.lines[i].kind === 'output') { cursor = i; return; }
    }

    function commitIfTyping(f) {
      if (buffer === '' || !f.lines[cursor]) return;
      commit(buffer, f.lines[cursor], f);
      buffer = '';
    }

    /** Writes a typed entry to its line; false (and says why) when it does not parse or is out of range. */
    function commit(textIn, line, f) {
      if (!line.ref) { buffer = ''; return false; }
      var unit = unitFor(line, f);
      var parsed = parseEntry(textIn, line.quantity, unit);
      if (parsed == null) { message = refusal(line.quantity, line.label); return false; }
      if (parsed < 0 && !allowsNegative(line.quantity)) { message = line.label + ' can\'t be negative.'; return false; }
      if (!inRange(parsed, line, f)) return false;
      if (line.quantity === 'runway') {
        var heading = roundHA(FC.heading360(parsed));
        var number = roundHA(heading / 10) % 36;
        message = 'Runway ' + pad2(number === 0 ? 36 : number) + ' = ' + pad3(heading) + '°.';
      }
      if (line.quantity === 'temperature' && parsed < -273.15) { message = 'Colder than absolute zero.'; return false; }
      write(line, f, roundEntry(parsed, line));
      buffer = '';
      uncleared(f, line);
      if (line.onCommit) line.onCommit();
      markEntered(line, f, true);
      afterChange(f, line);
      return true;
    }

    function inRange(v, line, f) {
      var r = line.ref && line.ref.range;
      if (!r || inRangeArr(v, r)) return true;
      var unit = unitFor(line, f);
      message = line.label + ' takes ' + fmtValue(r[0], line.quantity, unit, false) + ' to ' +
        fmtValue(r[1], line.quantity, unit, false) + ' ' + unitLabel(line.quantity, unit) + '.';
      return false;
    }

    function roundEntry(v, line) {
      if (line.quantity === 'duration') return roundHA(v * 60) / 60;
      if (line.quantity === 'clock') return roundHA(v);
      return v;
    }

    // ---- entries and answers

    function markEntered(line, f, byPilot) {
      if (byPilot) setArrived(line, f, false);
      var order = entryOrder(f);
      f.groups.forEach(function (g) {
        if (g.solved().indexOf(line.id) >= 0) moveAnswer(line.id, g, f, order, byPilot, null, new Set());
      });
      if (byPilot) pilotWorked(f, line);
      noteNewest(line, f);
    }

    function pilotWorked(f, line) {
      unclearAnswers(f);
      var touched = f.groups.filter(function (g) { return g.lineIDs.indexOf(line.id) >= 0; });
      var blocked = blockedAnswers(f);
      var released = new Set();
      blocked.forEach(function (id) {
        if (id === line.id || touched.some(function (g) { return g.lineIDs.indexOf(id) >= 0; })) released.add(id);
      });
      if (released.size) {
        var left = new Set();
        blocked.forEach(function (id) { if (!released.has(id)) left.add(id); });
        setBlocked(left, f);
      }
    }

    function blockedAnswers(f) {
      var arr = dictOf(K.blocked)[f.id];
      return new Set(Array.isArray(arr) ? arr : []);
    }
    function setBlocked(ids, f) {
      var all = dictOf(K.blocked);
      if (!ids.size) delete all[f.id]; else all[f.id] = Array.from(ids).sort();
      store.set(K.blocked, all);
    }

    function moveAnswer(id, group, f, order, byPilot, cause, visited) {
      var answers = group.solved();
      var slot = answers.indexOf(id);
      if (slot < 0) return;
      if (group.answerSets && cause == null) {
        var pairEmpty = regroup(id, group, answers, f, order, true);
        if (pairEmpty) { takePair(pairEmpty, id, group, f, order, byPilot); return; }
      }
      var next = replacement(id, group, answers, f, order, cause != null, cause != null);
      if (next == null) {
        var pair = regroup(id, group, answers, f, order, false);
        if (!pair) return;
        takePair(pair, id, group, f, order, byPilot);
        return;
      }
      if (cause != null) {
        var nextLine = lineById(f, next);
        if (nextLine && !isStrictlyEmpty(nextLine) && !isClassicOwn(nextLine)) {
          var emptied = [];
          group.lineIDs.forEach(function (lineID) {
            if (lineID === id || answers.indexOf(lineID) >= 0) return;
            var l = lineById(f, lineID);
            if (!l) return;
            if (!isEmpty(l, f)) markUnsettled(l, f);
            emptied.push(l.label);
          });
          var again = replacement(id, group, answers, f, order, false, false);
          if (again != null) next = again;
          var lbl = (lineById(f, id) || {}).label || id;
          message = lbl + ' now comes from ' + cause + '. Enter ' + emptied.join(' or ') + ' to solve again.';
        }
      }
      answers[slot] = next;
      group.setSolved(answers);
      if (byPilot && cause == null) {
        sayCalculated([next], group, f, order, order[order.length - 1] === next);
      }
      var nl = lineById(f, next);
      if (nl) dropClearMark(nl);
      var seen = new Set(visited);
      seen.add(group.lineIDs.join(','));
      f.groups.forEach(function (other) {
        if (!seen.has(other.lineIDs.join(',')) && other.solved().indexOf(next) >= 0) {
          var causeLabel = (lineById(f, id) || {}).label || id;
          moveAnswer(next, other, f, order, byPilot, causeLabel, seen);
        }
      });
    }

    function takePair(pair, id, group, f, order, byPilot) {
      var answers = group.solved();
      var shownBefore = evaluate(f).outputs;
      group.setSolved(pair);
      pair.forEach(function (lineID) {
        if (answers.indexOf(lineID) < 0) { var l = lineById(f, lineID); if (l) dropClearMark(l); }
      });
      answers.forEach(function (lineID) {
        if (lineID === id || pair.indexOf(lineID) >= 0) return;
        var l = lineById(f, lineID);
        if (!l || !l.ref || !l.ref.isSet() || isEmpty(l, f)) return;
        markUnsettled(l, f);
        if (typeof shownBefore[lineID] === 'string') setForgotten(l, f);
      });
      if (byPilot) sayCalculated(pair.filter(function (x) { return answers.indexOf(x) < 0; }), group, f, order, false);
    }

    function sayCalculated(ids, group, f, order, takingTurns) {
      if (!group.answerSets || message != null) return;
      var typed = f.lines.filter(function (l) { return ids.indexOf(l.id) >= 0 && order.indexOf(l.id) >= 0; })
        .map(function (l) { return l.label; });
      if (!typed.length) return;
      var said = list(typed, 'and') + ' ' + (typed.length === 1 ? 'is' : 'are') + ' calculated now.';
      message = takingTurns ? (group.turnNote ? said + ' ' + group.turnNote : said) : said;
    }

    function replacement(id, group, answers, f, order, preferOwn, strictEmpty) {
      var others = group.lineIDs.filter(function (x) { return x !== id && answers.indexOf(x) < 0; });
      function otherSolving(lineID) {
        for (var i = 0; i < f.groups.length; i++) {
          var g = f.groups[i];
          if (!sameLines(g, group) && g.solved().indexOf(lineID) >= 0) return g;
        }
        return null;
      }
      function age(lineID) {
        var other = otherSolving(lineID);
        if (other) {
          var solvedThere = other.solved();
          var m = -1;
          other.lineIDs.forEach(function (s) {
            if (solvedThere.indexOf(s) >= 0) return;
            var i = order.indexOf(s);
            if (i > m) m = i;
          });
          return m;
        }
        return order.indexOf(lineID);
      }
      var byAge = others.slice().sort(function (a, b) {
        return cmpTuple([age(a), group.lineIDs.indexOf(a)], [age(b), group.lineIDs.indexOf(b)]);
      });
      function isEmptyLine(lineID) {
        if (otherSolving(lineID)) return false;
        var l = lineById(f, lineID);
        if (!l) return false;
        return strictEmpty ? isStrictlyEmpty(l) : isEmpty(l, f);
      }
      function solvable(candidate) {
        var trial = answers.slice();
        var s = trial.indexOf(id);
        if (s >= 0) trial[s] = candidate;
        return group.solvable(trial);
      }
      for (var i = 0; i < byAge.length; i++) if (isEmptyLine(byAge[i]) && solvable(byAge[i])) return byAge[i];
      function isOwn(lineID) { var l = lineById(f, lineID); return l ? isClassicOwn(l) : false; }
      var entries = preferOwn ? byAge.filter(isOwn).concat(byAge.filter(function (x) { return !isOwn(x); })) : byAge;
      var source = group.sourceRelation(id, answers) || [];
      var pools = [source, group.related(id), group.lineIDs];
      for (var p = 0; p < pools.length; p++) {
        for (var j = 0; j < entries.length; j++) {
          if (pools[p].indexOf(entries[j]) >= 0 && solvable(entries[j])) return entries[j];
        }
      }
      return null;
    }

    function regroup(id, group, answers, f, order, emptyOnly) {
      if (!group.answerSets) return null;
      var sets = group.answerSets.slice();
      function isEmptyLine(lineID) { var l = lineById(f, lineID); return l ? isEmpty(l, f) : false; }
      if (emptyOnly) {
        sets = sets.filter(function (s) {
          return s.filter(function (x) { return answers.indexOf(x) < 0; }).every(isEmptyLine);
        });
      } else {
        var arrived = arrivedLines(f);
        var clear = sets.filter(function (s) { return s.every(function (x) { return !arrived.has(x); }); });
        if (clear.some(function (s) { return s.indexOf(id) < 0; })) sets = clear;
      }
      var otherAnswers = [];
      f.groups.forEach(function (g) { if (!sameLines(g, group)) otherAnswers = otherAnswers.concat(g.solved()); });
      function rank(lineID) {
        var gi = group.lineIDs.indexOf(lineID);
        return [isEmptyLine(lineID) ? 0 : 1, order.indexOf(lineID), gi < 0 ? 0 : gi];
      }
      var ranked = sets.filter(function (s) {
        return s.length === answers.length && s.indexOf(id) < 0 &&
          s.every(function (x) { return otherAnswers.indexOf(x) < 0; });
      }).map(function (s) {
        return { set: s, kept: s.filter(function (x) { return answers.indexOf(x) >= 0; }).length,
          ranks: s.map(rank).sort(cmpTuple) };
      });
      function precedes(a, b) {
        if (a.kept !== b.kept) return a.kept > b.kept;
        for (var i = 0; i < Math.min(a.ranks.length, b.ranks.length); i++) {
          var c = cmpTuple(a.ranks[i], b.ranks[i]);
          if (c !== 0) return c < 0;
        }
        return a.ranks.length < b.ranks.length;
      }
      var best = null;
      ranked.forEach(function (r) { if (best === null || precedes(r, best)) best = r; });
      if (!best) return null;
      return group.lineIDs.filter(function (x) { return best.set.indexOf(x) >= 0; });
    }

    function noteNewest(line, f) {
      var order = entryOrder(f).filter(function (x) { return x !== line.id; });
      order.push(line.id);
      var all = dictOf(K.entryOrder);
      all[f.id] = order;
      store.set(K.entryOrder, all);
    }

    function unclearAnswers(f) {
      var answers = answerIDs(f);
      f.lines.forEach(function (l) { if (answers.has(l.id) && isCleared(l)) uncleared(f, l); });
    }

    function entryOrder(f) { var o = dictOf(K.entryOrder)[f.id]; return Array.isArray(o) ? o : []; }

    /** After every change: store each answer on its line and hand what the pilot produced to the site's tools. */
    function afterChange(f, changed) {
      var fresh = cat.fn(f.id);
      if (!fresh) return;
      var ev = evaluate(fresh);
      writeBack(fresh, ev);
      if (changed && message == null) {
        for (var i = 0; i < fresh.lines.length; i++) {
          if (has(ev.beyondRange, fresh.lines[i].id)) {
            message = beyondRangeText(fresh.lines[i], ev.beyondRange[fresh.lines[i].id], fresh);
            break;
          }
        }
      }
      if (changed && changed.publishes && changed.shared && !ev.answers.has(changed.id) && has(ev.inputs, changed.id)) {
        publish(changed.shared, ev.inputs[changed.id]);
      }
      var handed = Object.assign({}, handedAnswers[fresh.id] || {});
      fresh.lines.forEach(function (l) { if (l.kind === 'input' && !ev.answers.has(l.id)) delete handed[l.id]; });
      fresh.lines.forEach(function (l) {
        if (!l.publishes || !l.shared) return;
        if (!(ev.answers.has(l.id) || l.kind !== 'input')) return;
        var o = ev.outputs[l.id];
        if (!isValue(o)) return;
        if (has(handed, l.id) && valuesMatch(l.shared, handed[l.id], o)) return;
        handed[l.id] = o;
        publish(l.shared, o);
      });
      handedAnswers[fresh.id] = handed;
    }

    function writeBack(f, ev) {
      f.groups.forEach(function (g) {
        if (!g.writesBack) return;
        if (g.answerSets && !g.solved().every(function (id) { return isValue(ev.outputs[id]); })) return;
        g.solved().forEach(function (id) {
          var v = ev.outputs[id];
          if (!isValue(v)) return;
          var line = lineById(f, id);
          if (!line || !line.ref) return;
          if (setByVisual(line, f)) return;
          var s = storedAnswer(v, line, g);
          if (!line.ref.isSet() || Math.abs(line.ref.get() - s) > 0.0000001) write(line, f, s);
        });
      });
    }

    /** On opening a function: adopt numbers set elsewhere, store its answers, note what it last handed over. */
    function settle(f) {
      adoptChanges(f);
      var ev = evaluate(f);
      writeBack(f, ev);
      if (message == null) {
        var cl = f.lines.filter(function (l) { return ev.answers.has(l.id) && isCleared(l); })[0];
        if (cl) message = cl.label + ' was cleared in another function. Enter a value here to solve again.';
      }
      var blocked = blockedAnswers(f);
      if (message == null) {
        var w = f.lines.filter(function (l) { return blocked.has(l.id) && ev.answers.has(l.id); })[0];
        if (w) message = w.label + ' waits for an entry. Enter a value here to solve again.';
      }
      var handed = {};
      f.lines.forEach(function (l) {
        if (!l.shared || !(ev.answers.has(l.id) || l.kind !== 'input')) return;
        if (isValue(ev.outputs[l.id])) handed[l.id] = ev.outputs[l.id];
      });
      handedAnswers[f.id] = handed;
    }

    /** Solves from the entered lines only: answers and empty lines (never entered, or cleared) are left out. */
    function evaluate(f) {
      var answers = answerIDs(f);
      var inputs = {};
      f.lines.forEach(function (l) {
        if (!l.ref || answers.has(l.id) || isEmpty(l, f)) return;
        var v = l.ref.get();
        if (isNum(v)) inputs[l.id] = v;
      });
      var outputs = f.solve(Object.assign({}, inputs));
      var beyond = {};
      f.lines.forEach(function (l) {
        if (!answers.has(l.id)) return;
        var o = outputs[l.id];
        if (!isValue(o) || !l.ref || !l.ref.range || inRangeArr(o, l.ref.range)) return;
        beyond[l.id] = o;
        outputs[l.id] = null;
      });
      var hidden = new Set();
      f.lines.forEach(function (l) { if (answers.has(l.id) && isCleared(l)) hidden.add(l.id); });
      blockedAnswers(f).forEach(function (id) { if (answers.has(id)) hidden.add(id); });
      hidden.forEach(function (id) {
        var l = lineById(f, id);
        var storedV = l && l.ref ? l.ref.get() : 1;
        var base = isNum(storedV) ? storedV : 1;
        var one = Object.assign({}, inputs), two = Object.assign({}, inputs);
        one[id] = base;
        two[id] = base * 1.1 + 1;
        var first = f.solve(one), second = f.solve(two);
        Object.keys(first).forEach(function (k) { if (!sameOutput(first[k], second[k])) outputs[k] = null; });
        Object.keys(second).forEach(function (k) {
          if (first[k] === undefined && !sameOutput(second[k], undefined)) outputs[k] = null;
        });
        outputs[id] = null;
      });
      return { inputs: inputs, outputs: outputs, answers: answers, beyondRange: beyond };
    }

    // ---- units

    function unitKey(f, line) {
      var scope = f.id.indexOf('plan.leg.') === 0 ? 'plan.leg' : f.id;
      var lineID = line.id.indexOf('item.') === 0 ? line.id.split('.').pop() : line.id;
      return scope + '.' + lineID;
    }
    function unitFor(line, f) {
      var options = quantityUnits(line.quantity);
      var storedU = dictOf(K.units)[unitKey(f, line)];
      if (storedU && options.indexOf(storedU) >= 0) return storedU;
      if (f.id === 'std-atmosphere' && line.id === 'hpa') return 'hectopascal';
      if (line.unit && options.indexOf(line.unit) >= 0) return line.unit;
      return options[0];
    }
    /** CONV UNIT changes the highlighted line; SET UNIT changes every line of that kind on the screen. */
    function cycleUnit(line, f, wholeScreen) {
      var options = quantityUnits(line.quantity);
      if (options.length <= 1) { message = line.label + ' has one unit.'; return; }
      var current = unitFor(line, f);
      var idx = options.indexOf(current);
      var next = options[((idx < 0 ? 0 : idx) + 1) % options.length];
      var targets = wholeScreen ? f.lines.filter(function (l) { return l.quantity === line.quantity; }) : [line];
      var units = dictOf(K.units);
      targets.forEach(function (t) { units[unitKey(f, t)] = next; });
      store.set(K.units, units);
      var label = unitLabel(line.quantity, next);
      message = wholeScreen ? (line.quantity === 'duration' ? 'Times' : 'This screen') + ' now in ' + label + '.' :
        line.label + ' in ' + label + '.';
    }

    // ---- persistence

    function saveScreen() { store.set(K.screen, screenText()); }
    function restoreScreen() {
      var saved = store.get(K.screen);
      if (typeof saved !== 'string') return;
      if (saved.indexOf('menu:') === 0) {
        var m = saved.slice(5);
        if (MENUS.indexOf(m) >= 0 && m !== 'calc' && m !== 'set') stack = [{ menu: m }];
      } else if (saved === 'fn:calc') {
        stack = [{ fn: 'calc' }];
      } else if (saved.indexOf('fn:') === 0) {
        var id = saved.slice(3);
        if (id === 'settings') { stack = [{ fn: 'settings' }]; return; }
        var f = cat.fn(id);
        if (f) {
          stack = [{ menu: f.menu }, { fn: id }];
          cursorStack = [0];
          cursor = firstSelectableIndex(id);
        }
      }
    }
    function firstSelectableIndex(id) {
      var f = cat.fn(id);
      if (!f) return 0;
      for (var i = 0; i < f.lines.length; i++) if (f.lines[i].kind === 'input' || f.lines[i].kind === 'toggle') return i;
      return 0;
    }
    function clearEntry() { buffer = ''; pendingConfirm = null; }

    // ---- sharing with the site's Visual calculators (FD.shared)

    /** A value another site tool published for this line, offered on the hint line; "=" takes it. Never on an answer. */
    function sharedOffer(line, f) {
      var q = line.shared, ref = line.ref;
      if (!q || !ref || answerIDs(f).has(line.id)) return null;
      var current = ref.get();
      if (!isNum(current)) return null;
      var s = sharedAdapter();
      if (!s) return null;
      var empty = ref.key ? isEmpty(line, f) : false;
      var e;
      try { e = s.suggest(q, empty ? NaN : current, 'classic'); } catch (err) { e = null; }
      if (!e || !isNum(e.v)) return null;
      if ((q === 'oatC' || q === 'altimeterInHg') && ALTITUDE_TAKERS.indexOf(e.t) >= 0) return null;
      var v = ref.key ? lineValue(e.v, line) : e.v;
      if (ref.key && !empty && valuesMatch(q, v, current)) return null;
      if (ref.range && !inRangeArr(v, ref.range)) return null;
      return { value: e.v, sourceToolName: e.n || 'another tool' };
    }

    function takeOffer(line, f) {
      var offer = sharedOffer(line, f);
      if (!offer) return false;
      var taken = line.ref.key == null ? offer.value : lineValue(offer.value, line);
      if (!inRange(taken, line, f)) return true;
      write(line, f, taken);
      uncleared(f, line);
      if (line.onCommit) line.onCommit();
      markEntered(line, f, true);
      afterChange(f, null);
      message = 'Took ' + offer.sourceToolName + '\'s value.';
      return true;
    }

    function beyondRangeText(line, v, f) {
      var unit = unitFor(line, f);
      var label = unitLabel(line.quantity, unit);
      var r = line.ref && line.ref.range;
      if (!r) return line.label + ' is out of range. Change an entry.';
      function show(x) { return fmtValue(x, line.quantity, unit, true); }
      return line.label + ' would be ' + show(v) + ' ' + label + ', outside ' + show(r[0]) + ' to ' + show(r[1]) +
        '. Change an entry.';
    }

    function shown(v, line, f) {
      var unit = unitFor(line, f);
      var t = fmtValue(v, line.quantity, unit, false);
      var label = unitLabel(line.quantity, unit);
      return t + (label === '' || label === '°' ? label : ' ' + label);
    }

    // ---- numbers set outside a function (another Classic function sharing the cell, or a link)

    function writtenMarks() { return dictOf(K.written); }
    function markKey(f, k) { return f.id + '|' + k; }

    function write(line, f, v) {
      if (!line.ref) return;
      line.ref.set(v);
      if (!line.ref.key) return;
      var marks = writtenMarks();
      marks[markKey(f, line.ref.key)] = line.ref.get();
      store.set(K.written, marks);
    }

    function setByVisual(line, f) {
      var ref = line.ref;
      if (!ref || !ref.key || !ref.isSet()) return false;
      var marks = writtenMarks();
      var mk = markKey(f, ref.key);
      if (!has(marks, mk)) return true;
      return marks[mk] !== ref.get();
    }

    /** FD-1052: a shared cell another function changed arrives here as an entry; an answer it contradicts leaves
     *  the lines that gave the old answer empty here (unsettle), as the CX-3 clears them. */
    function adoptChanges(f) {
      var changed = f.lines.filter(function (l) { return setByVisual(l, f); });
      if (!changed.length) return;
      var answersBefore = answerIDs(f);
      function isCell(l) { return SHARED_CELLS.has((l.ref && l.ref.key) || ''); }
      var changedIDs = new Set(changed.map(function (l) { return l.id; }));
      var visualOnly = new Set(changed.filter(function (l) { return !isCell(l) && answersBefore.has(l.id); })
        .map(function (l) { return l.id; }));
      f.groups.forEach(function (g) {
        if (!g.lineIDs.some(function (x) { return changedIDs.has(x); })) return;
        if (g.lineIDs.some(function (x) { return visualOnly.has(x); }) && g.reset) g.reset();
      });
      var answersAfterReset = answerIDs(f);
      var note = null;
      changed.forEach(function (line) {
        if (!isCell(line) || isCleared(line)) return;
        var ev = evaluate(f);
        if (!ev.answers.has(line.id) || !line.ref) { noteNewest(line, f); return; }
        var solved = ev.outputs[line.id];
        if (!isValue(solved)) {
          if (f.groups.some(function (g) {
            return g.answerSets && g.solved().indexOf(line.id) >= 0 && setEq(g.solved(), g.defaultAnswers);
          })) return;
          markEntered(line, f, false);
          return;
        }
        if (sameNumber(line.ref.get(), solved, line.quantity)) return;
        var emptied = unsettle(line, f);
        if (note == null) {
          var names = emptied.labels.length === 0 ? 'a value here' : list(emptied.labels, emptied.needsAll ? 'and' : 'or');
          var number = isTimeLike(line.quantity) ? fmtValue(line.ref.get(), line.quantity, unitFor(line, f), false) :
            shown(line.ref.get(), line, f);
          if (emptied.needsAll) {
            var nowAnswers = answerIDs(f);
            var solving = f.lines.filter(function (l) { return nowAnswers.has(l.id); }).map(function (l) { return l.label; });
            note = line.label + ' changed elsewhere. Enter ' + names + ' to solve ' + list(solving, 'and') + '.';
          } else {
            note = line.label + ' changed elsewhere to ' + number + '. Enter ' + names + ' to solve again.';
          }
        }
      });
      var ev2 = evaluate(f);
      var blocked = blockedAnswers(f);
      f.lines.forEach(function (line) {
        if (!(ev2.answers.has(line.id) && (!answersBefore.has(line.id) || !answersAfterReset.has(line.id)))) return;
        var ref = line.ref;
        if (!ref || !ref.isSet() || isCleared(line) || blocked.has(line.id)) return;
        var o = ev2.outputs[line.id];
        if (isValue(o) && sameNumber(ref.get(), o, line.quantity)) return;
        blocked.add(line.id);
        if (note == null && changed.length) note = changed[0].label + ' changed elsewhere. Enter a value here to solve again.';
      });
      var nowAns = answerIDs(f);
      var keep = new Set();
      blocked.forEach(function (id) { if (nowAns.has(id)) keep.add(id); });
      setBlocked(keep, f);
      var marks = writtenMarks();
      changed.forEach(function (l) { if (l.ref && l.ref.key) marks[markKey(f, l.ref.key)] = l.ref.get(); });
      store.set(K.written, marks);
      if (note != null) message = note;
    }

    function heldNumber(line, f, ev) {
      var ref = line.ref;
      if (!ref || !ref.isSet()) return null;
      if (!(blockedAnswers(f).has(line.id) || isUnsettled(line, f)) || isForgotten(line, f)) return null;
      ev = ev || evaluate(f);
      if (isValue(ev.outputs[line.id])) return null;
      if (has(ev.beyondRange, line.id)) return null;
      var v = ref.get();
      return isNum(v) ? v : null;
    }

    function unsettle(line, f) {
      var emptied = [], needsAll = false;
      var order = entryOrder(f);
      f.groups.forEach(function (group) {
        if (group.solved().indexOf(line.id) < 0) return;
        var answers = group.solved();
        var source = group.sourceRelation(line.id, answers) || group.lineIDs;
        source.forEach(function (id) {
          if (id === line.id || answers.indexOf(id) >= 0) return;
          if (f.groups.some(function (g) { return !sameLines(g, group) && g.solved().indexOf(id) >= 0; })) return;
          var entry = lineById(f, id);
          if (!entry || isEmpty(entry, f)) return;
          markUnsettled(entry, f);
          emptied.push(id);
        });
        moveAnswer(line.id, group, f, order, false, null, new Set());
        if (group.answerSets) {
          var answersNow = group.solved();
          emptied = group.lineIDs.filter(function (id) {
            var l = lineById(f, id);
            return id !== line.id && answersNow.indexOf(id) < 0 && (l ? isEmpty(l, f) : false);
          });
          needsAll = true;
          setArrived(line, f, true);
        }
      });
      noteNewest(line, f);
      return { labels: emptied.map(function (id) { return (lineById(f, id) || {}).label; }).filter(Boolean),
        needsAll: needsAll };
    }

    /** Every keyed line of `f` as seen now, with no line left empty by a conflict (the app's prepareClassic end). */
    function noteSeen(f) {
      var marks = writtenMarks();
      f.lines.forEach(function (l) {
        if (l.ref && l.ref.key && l.ref.isSet()) marks[markKey(f, l.ref.key)] = l.ref.get();
      });
      store.set(K.written, marks);
      [K.unsettled, K.blocked, K.arrived, K.forgotten].forEach(function (k) {
        var all = dictOf(k);
        if (has(all, f.id)) { delete all[f.id]; store.set(k, all); }
      });
    }

    function arrivedLines(f) {
      var marks = dictOf(K.arrived)[f.id];
      var out = new Set();
      if (!marks) return out;
      f.lines.forEach(function (l) {
        if (l.ref && l.ref.key && has(marks, l.ref.key) && marks[l.ref.key] === l.ref.get()) out.add(l.id);
      });
      return out;
    }
    function setArrived(line, f, arrived) {
      if (!line.ref || !line.ref.key) return;
      var all = dictOf(K.arrived);
      var marks = all[f.id] || {};
      if (!arrived && !has(marks, line.ref.key)) return;
      if (arrived) marks[line.ref.key] = line.ref.get(); else delete marks[line.ref.key];
      if (Object.keys(marks).length) all[f.id] = marks; else delete all[f.id];
      store.set(K.arrived, all);
    }
    function isForgotten(line, f) {
      if (!line.ref || !line.ref.key) return false;
      var marks = dictOf(K.forgotten)[f.id];
      if (!marks || !has(marks, line.ref.key)) return false;
      return marks[line.ref.key] === line.ref.get();
    }
    function setForgotten(line, f) {
      if (!line.ref || !line.ref.key) return;
      var all = dictOf(K.forgotten);
      var marks = all[f.id] || {};
      marks[line.ref.key] = line.ref.get();
      all[f.id] = marks;
      store.set(K.forgotten, all);
    }
    function isUnsettled(line, f) {
      if (!line.ref || !line.ref.key) return false;
      var marks = dictOf(K.unsettled)[f.id];
      if (!marks || !has(marks, line.ref.key)) return false;
      return marks[line.ref.key] === line.ref.get();
    }
    function markUnsettled(line, f) {
      if (!line.ref || !line.ref.key) return;
      var all = dictOf(K.unsettled);
      var marks = all[f.id] || {};
      marks[line.ref.key] = line.ref.get();
      all[f.id] = marks;
      store.set(K.unsettled, all);
    }

    // ---- empty lines

    function isEmpty(line, f) {
      if (!line.ref) return false;
      return !line.ref.isSet() || isCleared(line) || isUnsettled(line, f);
    }
    function isCleared(line) {
      var ref = line.ref;
      if (!ref) return false;
      if (!ref.key) return !!clearedWithoutKey[line.id];
      var marks = dictOf(K.cleared);
      if (!has(marks, ref.key)) return false;
      var mark = marks[ref.key], cur = ref.get();
      return mark === cur || ((mark === null || Number.isNaN(mark)) && Number.isNaN(cur));
    }
    function isStrictlyEmpty(line) {
      if (!line.ref) return false;
      return !line.ref.isSet() || isCleared(line);
    }
    function dropClearMark(line) {
      if (!line.ref || !line.ref.key) { delete clearedWithoutKey[line.id]; return; }
      var marks = dictOf(K.cleared);
      if (!has(marks, line.ref.key)) return;
      delete marks[line.ref.key];
      store.set(K.cleared, marks);
    }
    function rememberedValue(line, f) {
      var ref = line.ref;
      if (!ref || !ref.isSet() || !(isCleared(line) || isUnsettled(line, f)) || isForgotten(line, f)) return null;
      var v = ref.get();
      return isNum(v) ? v : null;
    }
    function clearLine(line) {
      var ref = line.ref;
      if (!ref) return;
      if (!ref.key) { clearedWithoutKey[line.id] = true; return; }
      var marks = dictOf(K.cleared);
      marks[ref.key] = ref.get();
      store.set(K.cleared, marks);
    }
    function uncleared(f, line) {
      if (!line.ref || !line.ref.key) { delete clearedWithoutKey[line.id]; return; }
      var k = line.ref.key;
      var unsettled = dictOf(K.unsettled);
      if (unsettled[f.id] && has(unsettled[f.id], k)) { delete unsettled[f.id][k]; store.set(K.unsettled, unsettled); }
      var marks = dictOf(K.cleared);
      if (!has(marks, k)) return;
      delete marks[k];
      store.set(K.cleared, marks);
    }

    /** Hold C: empty every entered line of the screen. */
    function clearScreen() {
      message = null;
      buffer = '';
      var s = screen();
      if (!s.fn || s.fn === 'calc') {
        if (s.fn === 'calc') press('clear');
        return;
      }
      var f = cat.fn(s.fn);
      if (!f) return;
      var answers = answerIDs(f);
      var any = false;
      f.lines.forEach(function (l) {
        if (l.kind === 'input' && l.clearable && !answers.has(l.id) && !isEmpty(l, f)) { clearLine(l, f); any = true; }
      });
      if (any) afterChange(f, null);
      heldKey = { key: 'clear', at: nowMs() };
      message = any ? 'Screen cleared. Enter new values.' : 'Nothing to clear here.';
    }

    // ---- CALC

    function calcPress(key) {
      switch (key) {
        case 'enter': case 'equals': {
          if (buffer === '') return;
          var r = evaluateExpr(buffer);
          if (!r) { message = 'Error. C clears.'; return; }
          tape.push(buffer + ' = ' + displayResult(r));
          if (tape.length > 20) tape.splice(0, tape.length - 20);
          lastResult = r;
          buffer = '';
          return;
        }
        case 'clear': buffer = ''; lastResult = null; tape = []; return;
        case 'bksp': if (buffer !== '') buffer = buffer.slice(0, -1); return;
        case 'sign':
          if (buffer === '' && lastResult) lastResult = { value: -lastResult.value, isTime: lastResult.isTime };
          else buffer = toggleLastNumberSign(buffer);
          return;
        case 'sqrt': {
          var base = buffer === '' ? lastResult : evaluateExpr(buffer);
          if (!base || base.isTime || !(base.value >= 0)) { message = 'Square root needs a positive number.'; return; }
          var res = { value: Math.sqrt(base.value), isTime: false };
          tape.push('√' + displayResult(base) + ' = ' + displayResult(res));
          lastResult = res;
          buffer = '';
          return;
        }
        case 'mem': {
          var waiting = (buffer === '' && !lastResult) || '+−×÷'.indexOf(buffer.charAt(buffer.length - 1)) >= 0 && buffer !== '';
          if (waiting) {
            if (storedMemory() == null) { message = 'Memory is empty. Finish a number, then M to store it.'; return; }
            buffer += displayResult({ value: memory, isTime: false });
          } else if (buffer !== '') {
            var rb = evaluateExpr(buffer);
            if (rb && !rb.isTime) storeMemory(rb.value);
          } else if (lastResult && !lastResult.isTime) {
            storeMemory(lastResult.value);
          }
          return;
        }
        case 'colon':
          if (buffer === '') {
            if (lastResult) {
              lastResult = lastResult.isTime ? { value: lastResult.value / 3600, isTime: false } :
                { value: lastResult.value * 3600, isTime: true };
            }
            return;
          }
          break;
        default: break;
      }
      var ch = KEY_CHARS[key];
      if (ch === undefined) return;
      if (buffer === '' && '+−×÷'.indexOf(ch) >= 0 && lastResult) {
        buffer = lastResult.isTime ? hms(lastResult.value) : displayResult(lastResult);
      }
      if (buffer.length >= 24) return;
      buffer += ch;
    }

    function storeMemory(v) {
      memory = v;
      store.set(K.memory, v);
      message = 'M = ' + displayResult({ value: v, isTime: false });
    }

    // ---- links from the site's Visual pages (#function&line=value)

    function linkValue(raw, line) {
      var s = String(raw).trim();
      if (isTimeLike(line.quantity) && s.indexOf(':') >= 0) {
        var secs = parseDuration(s, 1);
        if (secs === null) return null;
        return line.quantity === 'duration' ? secs / 60 : secs;
      }
      if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
      var v = parseFloat(s);
      if (!isFinite(v)) return null;
      if (line.quantity === 'heading') {
        if (!(v >= 0 && v <= 360)) return null;
        v = FC.heading360(v);
      }
      return v;
    }

    /** Opens `id` (a function or a menu) with `params` ([[lineId, value], ...]) entered in the order given, after
     *  the function's groups go back to their default answers and every input line not seeded is emptied (as C does,
     *  with no number for ENTER to take back): Classic then shows the Visual page's calculation and nothing older
     *  (review r1 M2: a stale gust or Var the page did not have). A toggle line takes one of its options by name (the
     *  holding turn). A value the line refuses is left out, its line emptied, and the hint says so. Only the FLT
     *  functions take values from a link; a link never writes the trip plan or the W&B load (review r1 C7). */
    function applyLink(id, params) {
      if (MENUS.indexOf(id) >= 0) { openMenu(id); return true; }
      var f = cat.fn(id);
      if (!f) return false;
      params = (params || []).filter(function (p) { return p && p.length === 2; });
      var refused = [];
      if (params.length && FLT_FUNCTIONS.indexOf(f.id) >= 0) {
        var seedIDs = new Set();
        var valid = [], toggles = [];
        params.forEach(function (p) {
          var line = lineById(f, p[0]);
          if (!line) return;
          if (line.kind === 'toggle') {
            // By name, or by the one option it starts ("R" or "L" from the Visual page's turn select).
            var want = String(p[1]).trim().toLowerCase();
            var names = (line.options || []).map(function (o) { return String(o).toLowerCase(); });
            var at = names.indexOf(want);
            if (at < 0 && want) {
              var starts = names.filter(function (n) { return n.indexOf(want) === 0; });
              if (starts.length === 1) at = names.indexOf(starts[0]);
            }
            if (at >= 0) toggles.push([line, at]);
            return;
          }
          if (line.kind !== 'input' || !line.ref) return;
          seedIDs.add(line.id);
          var v = linkValue(p[1], line);
          var ok = v != null && !(v < 0 && !allowsNegative(line.quantity)) &&
            !(line.ref.range && !inRangeArr(v, line.ref.range)) &&
            !(line.quantity === 'temperature' && v < -273.15);
          if (ok) valid.push([line.id, v]);
          else { refused.push(line); seedIDs.delete(line.id); }
        });
        if (valid.length || toggles.length || refused.length) {
          toggles.forEach(function (t) { t[0].select(t[1]); });
          f.groups.forEach(function (g) { if (g.reset) g.reset(); });
          var emptied = [];
          var grouped = new Set();
          f.groups.forEach(function (g) { g.lineIDs.forEach(function (x) { grouped.add(x); }); });
          f.lines.forEach(function (l) {
            if (l.kind !== 'input' || !l.ref || seedIDs.has(l.id)) return;
            // A shared value outside the groups is other functions' number too: a link leaves it as it is (code
            // review r2 C2). Group lines are emptied so the page's answer line is solved here.
            if (!grouped.has(l.id) && l.ref.key && SHARED_CELLS.has(l.ref.key)) return;
            clearLine(l, f);
            emptied.push(l);
          });
          valid.forEach(function (p) {
            var fresh = cat.fn(f.id);
            var line = lineById(fresh, p[0]);
            write(line, fresh, roundEntry(p[1], line));
            uncleared(fresh, line);
            if (line.onCommit) line.onCommit();
            markEntered(line, fresh, true);
          });
          var done = cat.fn(f.id);
          var answers = answerIDs(done);
          done.lines.forEach(function (l) { if (answers.has(l.id)) dropClearMark(l); });
          noteSeen(done);
          emptied.forEach(function (l) {
            if (!answers.has(l.id) && isCleared(l)) setForgotten(l, done);
          });
        }
      }
      open(id);
      if (refused.length) {
        var line = refused[0], r = line.ref.range;
        var unit = unitFor(line, cat.fn(f.id));
        message = r
          ? line.label + ' takes ' + fmtValue(r[0], line.quantity, unit, false) + ' to ' +
            fmtValue(r[1], line.quantity, unit, false) + ' ' + unitLabel(line.quantity, unit) + '; enter it here.'
          : line.label + ' did not come across; enter it here.';
      }
      return true;
    }

    // ---- public

    var api = {
      press: press,
      type: function (s) {
        String(s).split('').forEach(function (ch) {
          var k = /[0-9]/.test(ch) ? ch : TYPE_KEYS[ch];
          if (!k) throw new Error('no key for ' + ch);
          press(k);
        });
      },
      tapRow: tapRow,
      rows: rows,
      hint: hint,
      screen: screenText,
      open: open,
      openMenu: openMenu,
      resume: resume,
      applyLink: applyLink,
      saveFavorite: saveFavorite,
      clearScreen: clearScreen,
      /** The face's release of a hold it already acted on (the release never counts as a tap). */
      cancelHold: function () { heldKey = null; },
      cursor: function () { return cursor; },
      buffer: function () { return buffer; },
      message: function () { return message; },
      memory: function () { return storedMemory(); },
      menuTitle: menuTitle,
      title: title,
      isCalc: isCalc,
      needsTicking: needsTicking,
      theme: function () {
        var t = store.get(K.theme);
        return t === 'night' || t === 'daylight' ? t : 'standard';
      },
      currentFunctionID: function () { var s = screen(); return s.fn || null; },
      currentMenu: function () {
        var s = screen();
        if (s.menu) return s.menu;
        if (s.fn === 'calc') return 'calc';
        var f = cat.fn(s.fn);
        return f ? f.menu : 'flt';
      },
      answerIDs: function (id) { var f = cat.fn(id); return f ? Array.from(answerIDs(f)) : []; },
      fn: function (id) { return cat.fn(id); },
      catalog: cat,
      storage: store
    };
    return api;
  }

  // ======================================================================================================== face

  var VISUAL = {
    conversions: '/tools/aviation-unit-converter/', altitude: '/tools/density-altitude-calculator/',
    'cloud-base': '/tools/cloud-base-calculator/', 'std-atmosphere': '/tools/density-altitude-calculator/',
    airspeed: '/tools/true-airspeed-calculator/', fuel: '/tools/fuel-burn-calculator/',
    'ground-speed': '/tools/flight-time-calculator/', glide: '/tools/descent-glide-calculator/',
    'climb-descent': '/tools/climb-gradient-calculator/', 'top-of-descent': '/tools/descent-glide-calculator/',
    'wind-component': '/tools/crosswind-calculator/', 'heading-gs': '/tools/wind-correction-calculator/',
    'wind-correction': '/tools/wind-correction-calculator/', eta: '/tools/flight-time-calculator/', 'to-from': '/tools/',
    'compass-heading': '/tools/wind-correction-calculator/', holding: '/tools/holding-pattern-calculator/',
    wb: '/tools/weight-balance-calculator/', 'wb.shift': '/tools/weight-balance-calculator/',
    'wb.mac': '/tools/weight-balance-calculator/'
  };
  function visualHref(id) {
    if (id === 'plan' || (id && String(id).indexOf('plan.') === 0)) return '/tools/navlog-generator/';
    return has(VISUAL, id) ? VISUAL[id] : '/tools/';
  }

  var KEYPAD = [
    [['flt', 'FLT', 'menu'], ['plan', 'PLAN', 'menu'], ['up', '▲', 'fn'], ['timer', 'TIMER', 'menu'], ['calc', 'CALC', 'menu']],
    [['back', 'BACK', 'fn'], ['star', '★', 'fn'], ['enter', 'ENTER', 'enter'], ['wb', 'W/B', 'menu'], ['set', 'SET', 'fn']],
    [['mem', 'M', 'fn'], ['setunit', 'SET\nUNIT', 'fn'], ['down', '▼', 'fn'], ['convunit', 'CONV\nUNIT', 'fn'], ['div', '÷', 'op']],
    [['clear', 'C', 'fn'], ['7', '7', 'digit'], ['8', '8', 'digit'], ['9', '9', 'digit'], ['mul', '×', 'op']],
    [['bksp', 'BKSP', 'fn'], ['4', '4', 'digit'], ['5', '5', 'digit'], ['6', '6', 'digit'], ['minus', '−', 'op']],
    [['colon', ':', 'fn'], ['1', '1', 'digit'], ['2', '2', 'digit'], ['3', '3', 'digit'], ['plus', '+', 'op']],
    [['sign', '±', 'fn'], ['dot', '.', 'digit'], ['0', '0', 'digit'], ['sqrt', '√', 'fn'], ['equals', '=', 'op']]
  ];
  var PHYSICAL_KEYS = { Enter: 'enter', '=': 'equals', Backspace: 'bksp', Escape: 'clear', Delete: 'clear',
    ArrowUp: 'up', ArrowDown: 'down', '.': 'dot', ':': 'colon', '+': 'plus', '-': 'minus', '*': 'mul', '/': 'div' };
  var HOLD_MS = 600;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var CHECK_SVG = '<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="8" ' +
    'fill="currentColor"/><path d="M4.6 8.4l2.2 2.2 4.6-4.8" fill="none" stroke="var(--fdc-ink)" stroke-width="1.9" ' +
    'stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function iconHTML(icon) {
    switch (icon) {
      case 'missing': return '<span class="fdc-ico fdc-ico-q">?</span>';
      case 'entered': return '<span class="fdc-ico fdc-ico-ok">' + CHECK_SVG + '</span>';
      case 'calculated': return '<span class="fdc-ico fdc-ico-eq">=</span>';
      case 'global': return '<span class="fdc-ico fdc-ico-dot"></span>';
      case 'action': return '<span class="fdc-ico fdc-ico-act">▶</span>';
      case 'none': return '';
      default: return '<span class="fdc-ico fdc-ico-none"></span>';
    }
  }

  function rowHTML(row, selected, index, calc) {
    var cls = 'fdc-row' + (selected ? ' is-sel' : '') + (row.icon === 'header' ? ' is-header' : '') +
      (calc ? ' is-calc' : '') + (row.id === 'entry' && calc ? ' is-entry' : '');
    var h = '<div class="' + cls + '" data-index="' + index + '">' + iconHTML(row.icon) +
      '<span class="fdc-lab"><span class="fdc-label">' + esc(row.label) + '</span>' +
      (row.detail ? '<span class="fdc-detail">' + esc(row.detail) + '</span>' : '') + '</span>';
    if (row.value !== '') {
      h += '<span class="fdc-val' + (row.editing ? ' is-editing' : '') + (row.alert ? ' is-alert' : '') +
        (row.remembered ? ' is-remembered' : '') + '">' + esc(row.value) + '</span>';
    }
    if (row.unit) h += '<span class="fdc-unit">' + esc(row.unit) + '</span>';
    else if (row.icon === 'menu') h += '<span class="fdc-chev">›</span>';
    return h + '</div>';
  }

  /** Renders the face into `container` (adds class "fdc"). Calling it again on the same container returns the
   *  face already there. opts: start (a function id or a menu), onScreen(info), storage, clock. */
  function mount(container, opts) {
    if (!container || !container.ownerDocument) throw new Error('FDClassic.mount needs an element');
    if (container.__fdClassic) return container.__fdClassic;
    opts = opts || {};
    var doc = container.ownerDocument;
    var win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var nowMs = typeof opts.clock === 'function' ? opts.clock : function () { return Date.now(); };
    var storage = opts.storage;
    if (!storage) {
      var local = null;
      try { local = win && win.localStorage; } catch (e) { local = null; }
      storage = createBlobStorage(local, 'fd.classic.v1');
    }
    var engine = createEngine(storage, nowMs, {
      shared: function () { return win && win.FD && win.FD.shared ? win.FD.shared : null; }
    });

    container.classList.add('fdc');
    if (!container.hasAttribute('tabindex')) container.setAttribute('tabindex', '-1');
    var keyHTML = '';
    KEYPAD.forEach(function (row) {
      row.forEach(function (k) {
        var label = k[1];
        var size = k[2] === 'digit' || k[2] === 'op' ? 'big' :
          (label.indexOf('\n') >= 0 ? 'tiny' : (label.length <= 1 ? 'mid' : 'small'));
        keyHTML += '<button type="button" class="fdc-key fdc-k-' + k[2] + ' fdc-s-' + size + '" data-key="' + k[0] + '">' +
          esc(label).replace('\n', '<br>') + '</button>';
      });
    });
    container.innerHTML =
      '<div class="fdc-bezel"><div class="fdc-lcd">' +
      '<div class="fdc-status"><span class="fdc-menu"></span><span class="fdc-title"></span>' +
      '<span class="fdc-mflag" hidden>M</span><span class="fdc-clock"></span></div>' +
      '<div class="fdc-rows"></div>' +
      '<div class="fdc-hint"><span class="fdc-hint-text"></span></div>' +
      '</div></div>' +
      '<div class="fdc-keys">' + keyHTML + '</div>';

    var q = function (sel) { return container.querySelector(sel); };
    var menuEl = q('.fdc-menu'), titleEl = q('.fdc-title'), mEl = q('.fdc-mflag'), clockEl = q('.fdc-clock'),
      rowsEl = q('.fdc-rows'), hintEl = q('.fdc-hint'), hintText = q('.fdc-hint-text'), keysEl = q('.fdc-keys');
    var destroyed = false, timer = null, lastScreen = null, lastScrollKey = null;
    var hour12 = false;
    try { hour12 = !!new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12; } catch (e) { hour12 = false; }

    function clockNow() {
      var d = new Date(nowMs());
      var h = d.getHours();
      if (hour12) h = h % 12 || 12;
      return pad2(h) + ':' + pad2(d.getMinutes());
    }

    function info() {
      var id = engine.currentFunctionID() || engine.currentMenu();
      return { id: id, title: engine.title(), menu: engine.currentMenu(), visualHref: visualHref(id) };
    }

    function render() {
      if (destroyed) return;
      container.setAttribute('data-theme', engine.theme());
      menuEl.textContent = engine.menuTitle();
      titleEl.textContent = engine.title();
      mEl.hidden = engine.memory() == null;
      clockEl.textContent = clockNow();
      var calc = engine.isCalc();
      var cursor = engine.cursor();
      var rows = engine.rows();
      var html = '';
      for (var i = 0; i < rows.length; i++) html += rowHTML(rows[i], !calc && i === cursor, i, calc);
      rowsEl.innerHTML = html;
      hintText.textContent = engine.hint();
      hintEl.classList.toggle('is-msg', engine.message() != null);
      fitHint();
      var scrollKey = engine.screen() + '|' + cursor + '|' + rows.length;
      if (scrollKey !== lastScrollKey) {
        lastScrollKey = scrollKey;
        if (calc) rowsEl.scrollTop = rowsEl.scrollHeight;
        else scrollIntoLCD(rowsEl.children[cursor]);
      }
      var s = engine.screen();
      if (s !== lastScreen) {
        lastScreen = s;
        followHash();
        if (typeof opts.onScreen === 'function') {
          try { opts.onScreen(info()); } catch (e) { /* the page's callback */ }
        }
      }
      schedule();
    }

    /** The address names the screen on show (#altitude, #flt), so it can be shared, and a jump link to the function
     *  just left changes the hash again and opens it (review r1 S2). */
    function followHash() {
      if (!win || !win.location || !win.history || typeof win.history.replaceState !== 'function') return;
      var id = engine.currentFunctionID() || engine.currentMenu();
      if (!id || String(win.location.hash || '') === '#' + id) return;
      try {
        win.history.replaceState(win.history.state, '', win.location.pathname + win.location.search + '#' + id);
      } catch (e) { /* file:// or sandboxed */ }
    }

    /** The app's two hint lines with minimumScaleFactor 0.85: shrink a long hint before it is cut. */
    function fitHint() {
      hintText.style.fontSize = '';
      if (hintText.scrollHeight <= hintText.clientHeight + 1) return;
      // Steps down from the size the stylesheet gives (smaller on short screens), never up.
      var base = 12;
      try { base = parseFloat(win.getComputedStyle(hintText).fontSize) || 12; } catch (e) { base = 12; }
      var steps = [0.92, 0.85];
      for (var i = 0; i < steps.length && hintText.scrollHeight > hintText.clientHeight + 1; i++) {
        hintText.style.fontSize = (base * steps[i]).toFixed(2) + 'px';
      }
    }

    function scrollIntoLCD(el) {
      if (!el) return;
      var top = el.offsetTop - rowsEl.offsetTop;
      var bottom = top + el.offsetHeight;
      if (top < rowsEl.scrollTop) rowsEl.scrollTop = Math.max(0, top - 4);
      else if (bottom > rowsEl.scrollTop + rowsEl.clientHeight) rowsEl.scrollTop = bottom - rowsEl.clientHeight + 4;
    }

    function schedule() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (destroyed || doc.hidden) return;
      var delay = engine.needsTicking() ? 500 : 60000 - (nowMs() % 60000) + 50;
      timer = setTimeout(render, delay);
    }

    function flash(k) {
      var b = keysEl.querySelector('[data-key="' + k + '"]');
      if (!b) return;
      b.classList.add('is-pressed');
      setTimeout(function () { b.classList.remove('is-pressed'); }, 120);
    }

    // ---- keypad: taps, and holds on ★ (save the favorite) and C (clear the screen)
    var holdTimer = null, holdFired = null, suppressClick = null;
    function keyOf(e) {
      var b = e.target && e.target.closest ? e.target.closest('.fdc-key') : null;
      return b && keysEl.contains(b) ? b : null;
    }
    function endHold(b) {
      if (b) b.classList.remove('is-pressed');
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (holdFired) { suppressClick = holdFired; holdFired = null; }
    }
    function onPointerDown(e) {
      var b = keyOf(e);
      if (!b) return;
      suppressClick = null;
      b.classList.add('is-pressed');
      var k = b.getAttribute('data-key');
      if (k === 'star' || k === 'clear') {
        if (holdTimer) clearTimeout(holdTimer);
        holdTimer = setTimeout(function () {
          holdTimer = null;
          holdFired = k;
          if (k === 'star') engine.saveFavorite(); else engine.clearScreen();
          engine.cancelHold();
          render();
        }, HOLD_MS);
      }
    }
    function onPointerUp(e) { endHold(keyOf(e)); }
    function onPointerCancel(e) { endHold(keyOf(e)); }
    function onPointerOut(e) {
      var b = keyOf(e);
      if (b && (!e.relatedTarget || !b.contains(e.relatedTarget))) endHold(b);
    }
    function onClick(e) {
      var b = keyOf(e);
      if (!b) return;
      var k = b.getAttribute('data-key');
      if (suppressClick === k) { suppressClick = null; return; }
      suppressClick = null;
      engine.press(k);
      render();
      // A tap or click leaves focus on the face, not on the key (code review r2 S1): Enter from a keyboard is then
      // the computer's ENTER, never the last key clicked again. A key pressed from the keyboard (Tab, then Enter or
      // Space) keeps its focus.
      if (e.detail > 0) {
        try { container.focus({ preventScroll: true }); } catch (err) { container.focus(); }
      }
    }
    function onContextMenu(e) { if (keyOf(e)) e.preventDefault(); }
    function onRowClick(e) {
      var r = e.target && e.target.closest ? e.target.closest('.fdc-row') : null;
      if (!r || !rowsEl.contains(r)) return;
      engine.tapRow(parseInt(r.getAttribute('data-index'), 10));
      render();
    }

    // ---- the physical keyboard. Typing keys work while the face has focus or nothing on the page does; the keys a
    // page uses itself (arrows scroll it, Escape closes a menu, Enter and Space press a focused button) work only
    // inside the face, and Enter or Space on a focused key presses that key (review r1 S1, C8).
    // Once any calculator key comes from the keyboard (digits, the arrows), Enter is ENTER even while a key has
    // focus: a pilot who tabbed to the keypad and typed or moved means the computer's ENTER (UX review r1 F9,
    // r2 R2-9). Focus moving to another key, or a tap, starts over.
    var FACE_ONLY = { ArrowUp: 1, ArrowDown: 1, Escape: 1, Delete: 1, Backspace: 1 };
    var kbTyped = false;
    function onKeyDown(e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      var a = doc.activeElement;
      var inFace = !!(a && container.contains(a));
      var idle = !a || a === doc.body || a === doc.documentElement;
      if (!inFace && !idle) return;
      if (inFace && a !== container && (e.key === ' ' || (e.key === 'Enter' && !kbTyped))) return;
      if (!inFace && has(FACE_ONLY, e.key)) return;
      var k = /^[0-9]$/.test(e.key) ? e.key : PHYSICAL_KEYS[e.key];
      if (!k) return;
      e.preventDefault();
      kbTyped = true;
      engine.press(k);
      flash(k === 'equals' ? 'equals' : k);
      render();
    }
    // Safari does not focus a button on a click, so a tap on the face gives the face focus: the arrows then move the
    // cursor instead of scrolling the page.
    function onFacePointerDown() {
      kbTyped = false;
      var a = doc.activeElement;
      if (!a || !container.contains(a)) {
        try { container.focus({ preventScroll: true }); } catch (e) { container.focus(); }
      }
    }
    // Focus moving to another key starts over: Enter there presses that key until digits are typed again.
    function onFaceFocusIn() { kbTyped = false; }
    // Another tab, or the Back button, may have changed what is stored: show it.
    function onStorage(e) { if (!e || e.key === null || e.key === 'fd.classic.v1') render(); }
    function onPageShow(e) { if (e && e.persisted) render(); }
    function onHashChange() { if (applyHash()) render(); }
    function onVisibility() { if (!doc.hidden) render(); else schedule(); }

    function applyHash() {
      if (!win || !win.location) return false;
      var raw = String(win.location.hash || '').replace(/^#/, '');
      if (!raw) return false;
      var parts = raw.split('&');
      var id;
      try { id = decodeURIComponent(parts[0]); } catch (e) { return false; }
      var params = [];
      parts.slice(1).forEach(function (p) {
        var i = p.indexOf('=');
        if (i <= 0) return;
        try { params.push([decodeURIComponent(p.slice(0, i)), decodeURIComponent(p.slice(i + 1))]); } catch (e) { /* skip */ }
      });
      if (!engine.applyLink(id, params)) return false;
      if (parts.length > 1 && win.history && typeof win.history.replaceState === 'function') {
        try {
          win.history.replaceState(win.history.state, '', win.location.pathname + win.location.search + '#' + parts[0]);
        } catch (e) { /* file:// or sandboxed */ }
      }
      return true;
    }

    keysEl.addEventListener('pointerdown', onPointerDown);
    keysEl.addEventListener('pointerup', onPointerUp);
    keysEl.addEventListener('pointercancel', onPointerCancel);
    keysEl.addEventListener('pointerout', onPointerOut);
    keysEl.addEventListener('click', onClick);
    keysEl.addEventListener('contextmenu', onContextMenu);
    rowsEl.addEventListener('click', onRowClick);
    doc.addEventListener('keydown', onKeyDown);
    doc.addEventListener('visibilitychange', onVisibility);
    container.addEventListener('pointerdown', onFacePointerDown);
    container.addEventListener('focusin', onFaceFocusIn);
    if (win) {
      win.addEventListener('hashchange', onHashChange);
      win.addEventListener('storage', onStorage);
      win.addEventListener('pageshow', onPageShow);
    }

    if (!applyHash()) {
      var start = opts.start;
      if (start && MENUS.indexOf(start) >= 0) engine.openMenu(start);
      else if (start && engine.fn(start)) engine.open(start);
      else engine.resume();
    }
    render();

    var handle = {
      engine: engine,
      render: render,
      destroy: function () {
        destroyed = true;
        if (timer) clearTimeout(timer);
        if (holdTimer) clearTimeout(holdTimer);
        keysEl.removeEventListener('pointerdown', onPointerDown);
        keysEl.removeEventListener('pointerup', onPointerUp);
        keysEl.removeEventListener('pointercancel', onPointerCancel);
        keysEl.removeEventListener('pointerout', onPointerOut);
        keysEl.removeEventListener('click', onClick);
        keysEl.removeEventListener('contextmenu', onContextMenu);
        rowsEl.removeEventListener('click', onRowClick);
        doc.removeEventListener('keydown', onKeyDown);
        doc.removeEventListener('visibilitychange', onVisibility);
        container.removeEventListener('pointerdown', onFacePointerDown);
        container.removeEventListener('focusin', onFaceFocusIn);
        if (win) {
          win.removeEventListener('hashchange', onHashChange);
          win.removeEventListener('storage', onStorage);
          win.removeEventListener('pageshow', onPageShow);
        }
        container.innerHTML = '';
        container.classList.remove('fdc');
        container.removeAttribute('data-theme');
        delete container.__fdClassic;
      }
    };
    container.__fdClassic = handle;
    return handle;
  }

  // ===================================================================================================== exports

  var api = {
    mount: mount,
    createEngine: createEngine,
    createMemoryStorage: createMemoryStorage,
    createBlobStorage: createBlobStorage,
    visualHref: visualHref,
    fltFunctions: FLT_FUNCTIONS.slice(),
    sharedCells: Array.from(SHARED_CELLS),
    _math: MATH,
    _format: FORMAT,
    _engine: { storedAnswer: storedAnswer, sameNumber: sameNumber, lineValue: lineValue }
  };
  if (typeof window !== 'undefined') window.FDClassic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
