const replay=true, scenes=[{"id":"vehicle-wide","name":"Wide view","expected":"HWE1214","source":"Proton Persona by EurovisionNim","photo_url":"https://commons.wikimedia.org/wiki/File%3A2010-2013_Proton_Persona_%28CM%29_1.6_sedan%2C_Teksi_%282014-01-03%29.jpg","license":"https://creativecommons.org/licenses/by-sa/3.0/","modifications":"Crop, resize, diagnostic views","country":"Malaysia"},{"id":"vehicle-close","name":"Close-up","expected":"LT07FAF","source":"Heathrow TX4 by Unisouth","photo_url":"https://commons.wikimedia.org/wiki/File%3AA_TX4_Taxi_at_Heathrow_Airport_Terminal_5.jpg","license":"https://creativecommons.org/licenses/by-sa/3.0/","modifications":"Crop, resize, diagnostic views","country":"United Kingdom"},{"id":"vehicle-blur","name":"Blurred view","expected":"CD50VS","source":"NSW Ford Falcon by Jeremy","photo_url":"https://commons.wikimedia.org/wiki/File%3A2015_Ford_Falcon_%28FG_X%29_sedan%2C_NSW_Police_Force_%2818179928673%29.jpg","license":"https://creativecommons.org/licenses/by/2.0/","modifications":"Crop, resize, diagnostic views, simulated blur","country":"Australia"}];
async function loadReport(index){
 const response=await fetch('./'+scenes[index].id+'.json?v=review4')
 if(!response.ok)throw Error('Saved result unavailable. Select the scene to retry.')
 return response.json()
}
const {
  useState,
  useRef
} = React;
const jpg = s => 'data:image/jpeg;base64,' + s;
const detectors = ['OpenCV', 'HOG + SVM', 'YOLO11n'];
function exportText(r, kind) {
  const {
    diagnostics,
    annotated_jpeg_base64,
    ...report
  } = r;
  if (kind === 'json') return JSON.stringify(report, null, 2);
  const keys = ['text', 'reviewed_text', 'verified', 'tesseract', 'cnn', 'review', 'detection_confidence', 'box', 'paddle', 'hybrid', 'deferred'];
  return [keys.join(','), ...report.plates.map(p => keys.map(k => '"' + String(p[k] ?? "").replaceAll('"', '""') + '"').join(','))].join('\r\n');
}
function download(r, kind) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([exportText(r, kind)], {
    type: kind === 'csv' ? 'text/csv' : 'application/json'
  }));
  a.download = 'platextract.' + kind;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function Comparison({
  r,
  src
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("details", {
    className: "benchmark"
  }, /*#__PURE__*/React.createElement("summary", null, "Detection and OCR benchmarks"), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("p", null, "89 Malaysian validation images \xB7 95 annotated plates \xB7 one prediction per photo \xB7 IoU \u2265 0.50"), /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Detector"), /*#__PURE__*/React.createElement("th", null, "Precision"), /*#__PURE__*/React.createElement("th", null, "Recall"), /*#__PURE__*/React.createElement("th", null, "F1"))), /*#__PURE__*/React.createElement("tbody", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "OpenCV"), /*#__PURE__*/React.createElement("td", null, "29.69%"), /*#__PURE__*/React.createElement("td", null, "20.00%"), /*#__PURE__*/React.createElement("td", null, "23.90%")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "HOG + SVM"), /*#__PURE__*/React.createElement("td", null, "71.91%"), /*#__PURE__*/React.createElement("td", null, "67.37%"), /*#__PURE__*/React.createElement("td", null, "69.57%")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "YOLO11n"), /*#__PURE__*/React.createElement("td", null, "100%"), /*#__PURE__*/React.createElement("td", null, "93.68%"), /*#__PURE__*/React.createElement("td", null, "96.74%")))), /*#__PURE__*/React.createElement("p", null, "Allowing multiple YOLO boxes found all 95 targets and added 10 false positives. Reading the text was harder. The combined reader matched 57 of 88 provisional transcriptions (64.77%), up from 53 after filtering narrow strokes at the crop boundary. Seven uncertain labels were excluded. These development results use the same examples that informed the changes."))), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, "Compare detections side by side"), r ? /*#__PURE__*/React.createElement("div", {
    className: "three"
  }, r.diagnostics.candidates.map(c => /*#__PURE__*/React.createElement("section", {
    key: c.model
  }, /*#__PURE__*/React.createElement("h3", null, c.model), /*#__PURE__*/React.createElement("svg", {
    viewBox: '0 0 ' + r.width + ' ' + r.height,
    role: "img",
    "aria-label": c.model + ' ' + c.status
  }, /*#__PURE__*/React.createElement("image", {
    href: src,
    width: r.width,
    height: r.height
  }), c.box && /*#__PURE__*/React.createElement("rect", {
    x: c.box[0],
    y: c.box[1],
    width: c.box[2] - c.box[0],
    height: c.box[3] - c.box[1],
    fill: "none",
    vectorEffect: "non-scaling-stroke",
    stroke: "#62ffb4",
    strokeWidth: "3"
  })), /*#__PURE__*/React.createElement("small", null, c.box ? c.box.map(Math.round).join(' · ') + ' px' : c.status)))) : /*#__PURE__*/React.createElement("p", null, "Select a scene to compare predicted boxes. The image has no reference labels for scoring.")));
}
function Pipeline({
  r,
  src
}) {
  const steps = [['01', 'Original', src], ['02', 'Grayscale', jpg(r.diagnostics.grayscale)], ['03', 'Canny edges', jpg(r.diagnostics.edges)]];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h2", null, "Classical detector"), /*#__PURE__*/React.createElement("p", null, "OpenCV uses median filtering and edge detection to find plate candidates. YOLO11n processes the original image separately."), /*#__PURE__*/React.createElement("div", {
    className: "three"
  }, steps.map(([n, label, url]) => /*#__PURE__*/React.createElement("section", {
    key: n
  }, /*#__PURE__*/React.createElement("small", null, n), /*#__PURE__*/React.createElement("h3", null, label), /*#__PURE__*/React.createElement("img", {
    src: url,
    alt: label
  })))), /*#__PURE__*/React.createElement("h2", null, "YOLO11n crops and character segmentation"), !r.plates.length && /*#__PURE__*/React.createElement("p", null, "No crops available."), r.plates.map((p, i) => {
    const [x, y, right, bottom] = p.box;
    const strip = r.diagnostics.segments[i];
    return /*#__PURE__*/React.createElement("section", {
      className: "three",
      key: i
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("small", null, "Plate ", i + 1, " \xB7 Original crop"), /*#__PURE__*/React.createElement("svg", {
      viewBox: [x, y, right - x, bottom - y].join(' ')
    }, /*#__PURE__*/React.createElement("image", {
      href: src,
      width: r.width,
      height: r.height
    }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("small", null, "Ordered characters"), strip ? /*#__PURE__*/React.createElement("img", {
      src: jpg(strip),
      alt: "Segmented glyphs"
    }) : /*#__PURE__*/React.createElement("p", null, "No characters separated")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("small", null, "Tesseract / CNN"), /*#__PURE__*/React.createElement("h3", null, p.tesseract || '—', " / ", p.cnn || '—'), /*#__PURE__*/React.createElement("small", null, "Selected text"), /*#__PURE__*/React.createElement("strong", null, p.text || 'No text')));
  }));
}
// The build embeds the licensed photo manifest for both clients.

function highlight(value, other) {
  if (value.length !== other.length) return value;
  return Array.from(value, (c, i) => c === other[i] ? c : /*#__PURE__*/React.createElement("mark", {
    key: i
  }, c));
}
function Review({
  r,
  src,
  update,
  expected
}) {
  const [answer, setAnswer] = useState('');
  if (!r.plates.length) return /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h2", null, "0 plates detected"), /*#__PURE__*/React.createElement("p", null, "Try another photo with a clearer plate."));
  return /*#__PURE__*/React.createElement("div", null, r.plates.map((p, i) => {
    const strip = r.diagnostics.segments[i];
    const disagree = p.cnn !== p.text || p.cnn !== p.tesseract || p.paddle != null && p.paddle !== p.text || p.hybrid != null && p.hybrid !== p.text;
    const needsReview = p.review || disagree || p.detection_confidence < .5;
    const [left, top, right, bottom] = p.box;
    function revise(value) {
      setAnswer('');
      update(i, {
        ...p,
        reviewed_text: value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24),
        verified: false
      });
    }
    return /*#__PURE__*/React.createElement("section", {
      className: "review",
      key: i
    }, /*#__PURE__*/React.createElement("div", {
      className: "row"
    }, /*#__PURE__*/React.createElement("h2", null, "Plate review", r.plates.length > 1 ? ' ' + (i + 1) : ''), /*#__PURE__*/React.createElement("span", {
      className: "review-tag",
      "data-state": p.verified ? 'verified' : needsReview ? 'review' : 'pending'
    }, p.verified ? 'Verified' : p.deferred ? 'Check box' : needsReview ? 'Check reading' : 'Unverified')), /*#__PURE__*/React.createElement("div", {
      className: "row"
    }, /*#__PURE__*/React.createElement("small", null, "Plate detection ", (p.detection_confidence * 100).toFixed(1), "% \xB7 YOLO11n"), /*#__PURE__*/React.createElement("button", {
      className: "zoom",
      "aria-haspopup": "dialog",
      onClick: () => document.getElementById('zoom-' + i).showModal()
    }, "Zoom crop")), /*#__PURE__*/React.createElement("small", {
      className: "hint"
    }, "This score measures how confidently the detector located a plate."), /*#__PURE__*/React.createElement("dialog", {
      id: 'zoom-' + i,
      "aria-label": "Plate close-up"
    }, /*#__PURE__*/React.createElement("form", {
      method: "dialog"
    }, /*#__PURE__*/React.createElement("button", null, "Close")), /*#__PURE__*/React.createElement("svg", {
      viewBox: [left, top, right - left, bottom - top].join(' '),
      role: "img",
      "aria-label": "Full size plate crop"
    }, /*#__PURE__*/React.createElement("image", {
      href: src,
      width: r.width,
      height: r.height
    }))), /*#__PURE__*/React.createElement("svg", {
      className: "plate-focus",
      role: "img",
      "aria-label": "Enlarged number plate",
      viewBox: [left, top, right - left, bottom - top].join(' ')
    }, /*#__PURE__*/React.createElement("image", {
      href: src,
      width: r.width,
      height: r.height
    })), /*#__PURE__*/React.createElement("div", {
      className: "selection"
    }, /*#__PURE__*/React.createElement("span", null, "Model reading"), /*#__PURE__*/React.createElement("b", null, p.text || 'No text')), /*#__PURE__*/React.createElement("p", {
      "aria-live": "polite"
    }, answer || (p.verified ? 'Checked against photo.' : p.deferred ? 'Possible false detection. Check the box before entering a registration.' : !p.text ? 'Enter the characters from the photo.' : p.detection_confidence < .5 ? 'Weak detection. Check that the box contains a plate.' : disagree ? 'Readers disagree. Check the text against the photo.' : 'Readers agree. Check for missing characters.')), /*#__PURE__*/React.createElement("div", {
      className: "transcription"
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: 'text-' + i
    }, "Your transcription"), /*#__PURE__*/React.createElement("button", {
      className: "reset-reading",
      disabled: p.reviewed_text === p.text,
      onClick: () => revise(p.text)
    }, "Reset")), /*#__PURE__*/React.createElement("input", {
      id: 'text-' + i,
      maxLength: 24,
      autoComplete: "off",
      spellCheck: false,
      value: p.reviewed_text,
      onChange: e => revise(e.target.value)
    }), /*#__PURE__*/React.createElement("div", {
      className: "row"
    }, expected && r.plates.length === 1 ? /*#__PURE__*/React.createElement("button", {
      id: "check",
      onClick: () => {
        const correct = p.reviewed_text === expected;
        setAnswer((correct ? 'Correct. ' : 'Try again. ') + 'The reference is ' + expected + '.');
        update(i, {
          ...p,
          verified: correct
        });
      }
    }, "Check answer") : /*#__PURE__*/React.createElement("label", null, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      disabled: !p.reviewed_text,
      checked: p.verified,
      onChange: e => update(i, {
        ...p,
        verified: e.target.checked
      })
    }), "Checked against photo")), /*#__PURE__*/React.createElement("details", {
      className: "ocr"
    }, /*#__PURE__*/React.createElement("summary", null, "Compare OCR readings"), /*#__PURE__*/React.createElement("small", null, "Select a reading to edit it. Highlights show differences in equal-length readings."), /*#__PURE__*/React.createElement("dl", {
      className: "readers"
    }, [['Tesseract', p.tesseract || ''], ['Character CNN', p.cnn]].map(([name, value]) => /*#__PURE__*/React.createElement(React.Fragment, {
      key: name
    }, /*#__PURE__*/React.createElement("dt", null, name), /*#__PURE__*/React.createElement("dd", null, /*#__PURE__*/React.createElement("button", {
      disabled: !value,
      "aria-label": 'Use ' + name + ' reading ' + value,
      "aria-pressed": !!value && p.reviewed_text === value,
      onClick: () => revise(value)
    }, value ? highlight(value, name === 'Tesseract' ? p.cnn : p.tesseract || '') : 'No text')))))), p.hybrid != null ? /*#__PURE__*/React.createElement("details", {
      className: "compare-ocr"
    }, /*#__PURE__*/React.createElement("summary", null, "Compare enhanced OCR"), /*#__PURE__*/React.createElement("dl", {
      className: "readers"
    }, [['PaddleOCR', p.paddle || ''], ['Hybrid', p.hybrid]].map(([name, value]) => /*#__PURE__*/React.createElement(React.Fragment, {
      key: name
    }, /*#__PURE__*/React.createElement("dt", null, name), /*#__PURE__*/React.createElement("dd", null, /*#__PURE__*/React.createElement("button", {
      disabled: !value,
      "aria-label": 'Use ' + name + ' reading ' + value,
      "aria-pressed": !!value && p.reviewed_text === value,
      onClick: () => revise(value)
    }, value ? highlight(value, p.text) : 'No text'))))), /*#__PURE__*/React.createElement("small", null, "Experimental. Highlights show differences from the model selection for equal-length readings. Select a suggestion to edit it.")) : r.comparison && /*#__PURE__*/React.createElement("p", null, "Enhanced OCR unavailable. Standard readings are still available."), /*#__PURE__*/React.createElement("details", {
      className: "plate-details"
    }, /*#__PURE__*/React.createElement("summary", null, "Segmented characters"), strip ? /*#__PURE__*/React.createElement("img", {
      src: jpg(strip),
      alt: "Segmented plate characters"
    }) : /*#__PURE__*/React.createElement("p", null, "No characters separated")));
  }));
}
function asset(index) {
  return (replay ? './' : '/assets/') + scenes[index].id + '.jpg?v=review4';
}
function App() {
  const [r, setReport] = useState(null),
    [src, setSrc] = useState('');
  const [scene, setScene] = useState(0),
    [model, setModel] = useState(2),
    [stage, setStage] = useState(0);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    file = useRef(null);
  const [extra, setExtra] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const viewport = useRef(null);
  React.useEffect(() => {
    const panel = viewport.current;
    if (panel) panel.scrollLeft = expanded ? (panel.scrollWidth - panel.clientWidth) / 2 : 0;
  }, [expanded]);
  const menu = useRef(null);
  React.useEffect(() => {
    function dismiss(event) {
      if (menu.current?.open && !menu.current.contains(event.target)) menu.current.open = false;
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, []);
  function save(format) {
    if (r) download(r, format);
    if (menu.current) {
      menu.current.open = false;
      menu.current.querySelector('summary')?.focus();
    }
  }
  const cache = useRef(new Map());
  const current = scenes[scene];
  const dirty = !!r?.plates.some(p => p.verified || p.text !== p.reviewed_text);
  function canReplace() {
    return !dirty || window.confirm('Discard this review? Export first to keep your changes.');
  }
  React.useEffect(() => {
    void recognize(0);
  }, []);
  React.useEffect(() => () => {
    if (src.startsWith('blob:')) URL.revokeObjectURL(src);
  }, [src]);
  function clear() {
    setExpanded(false);
    setScene(-1);
    setSrc('');
    setReport(null);
    setError('');
    setStage(0);
    if (file.current) file.current.value = '';
  }
  async function recognize(index, upload) {
    if (busy || scene < 0 && !canReplace()) {
      if (file.current) file.current.value = '';
      return;
    }
    if (scene >= 0 && r) cache.current.set(scene, r);
    const saved = cache.current.get(index);
    clear();
    setScene(index);
    if (saved) {
      setSrc(asset(index));
      setReport(saved);
      return;
    }
    setBusy(true);
    try {
      const url = upload ? URL.createObjectURL(upload) : asset(index);
      setSrc(url);
      const data = await loadReport(index, url, upload, !upload || extra);
      data.comparison = !upload || extra;
      if (!upload) data.sample = scenes[index];
      data.plates = data.plates.map(p => ({
        ...p,
        reviewed_text: p.text
      }));
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recognition failed');
    } finally {
      setBusy(false);
    }
  }
  const choose = () => file.current?.click();
  const det = r?.diagnostics.candidates[model];
  const boxes = r?.plates.map(p => p.box) || [];
  const comparison = model !== 2 ? det?.box : null;
  const stages = ['Detection', 'Grayscale', 'Canny edges'];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("aside", null, /*#__PURE__*/React.createElement("h1", {
    className: "brand"
  }, "Plate", /*#__PURE__*/React.createElement("span", null, "Xtract")), !replay && /*#__PURE__*/React.createElement("div", {
    className: "actions"
  }, /*#__PURE__*/React.createElement("button", {
    disabled: busy,
    onClick: choose
  }, "Choose image"), src && /*#__PURE__*/React.createElement("button", {
    disabled: busy,
    onClick: () => {
      if (canReplace()) {
        cache.current.delete(scene);
        clear();
      }
    }
  }, "Clear")), !replay && /*#__PURE__*/React.createElement("label", {
    className: "extra"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: extra,
    disabled: busy,
    onChange: e => setExtra(e.target.checked)
  }), " Use enhanced OCR on upload"), /*#__PURE__*/React.createElement("nav", {
    "aria-label": "Sample photos"
  }, /*#__PURE__*/React.createElement("h2", null, "Choose a scene"), /*#__PURE__*/React.createElement("div", {
    className: "scenes"
  }, scenes.map((s, i) => /*#__PURE__*/React.createElement("div", {
    className: "scene",
    key: s.id
  }, /*#__PURE__*/React.createElement("img", {
    src: asset(i),
    alt: ""
  }), /*#__PURE__*/React.createElement("button", {
    "aria-label": s.name,
    title: s.country,
    disabled: busy,
    "aria-pressed": scene === i,
    onClick: () => recognize(i)
  }, s.name), /*#__PURE__*/React.createElement("small", null, s.country))))), /*#__PURE__*/React.createElement("nav", {
    "aria-label": "Detector comparison"
  }, /*#__PURE__*/React.createElement("h2", null, "Compare detectors"), /*#__PURE__*/React.createElement("div", null, detectors.map((name, i) => /*#__PURE__*/React.createElement("button", {
    key: name,
    "aria-pressed": model === i,
    onClick: () => {
      setModel(i);
      setStage(0);
    }
  }, name))), /*#__PURE__*/React.createElement("p", null, "Compare boxes on the same photo. OCR always uses the YOLO11n crop.")), /*#__PURE__*/React.createElement("input", {
    hidden: true,
    ref: file,
    type: "file",
    accept: "image/jpeg,image/png",
    onChange: e => {
      const f = e.target.files?.[0];
      if (f) void recognize(-1, f);
    }
  })), /*#__PURE__*/React.createElement("main", {
    onDragOver: e => e.preventDefault(),
    onDrop: e => {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f && !replay) void recognize(-1, f);
    }
  }, /*#__PURE__*/React.createElement("header", null, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "Number Plate Recognition"), /*#__PURE__*/React.createElement("small", null, replay ? 'Interactive demo · Precomputed results' : 'Local inference · Images stay on this device')), !!r?.plates.length && /*#__PURE__*/React.createElement("details", {
    className: "export",
    ref: menu,
    onBlur: e => {
      if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
    },
    onKeyDown: e => {
      if (e.key === 'Escape') {
        e.currentTarget.open = false;
        e.currentTarget.querySelector('summary')?.focus();
      }
    }
  }, /*#__PURE__*/React.createElement("summary", null, "Export"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("button", {
    onClick: () => save('csv')
  }, "Export CSV"), /*#__PURE__*/React.createElement("button", {
    onClick: () => save('json')
  }, "Export JSON")))), error && /*#__PURE__*/React.createElement("p", {
    role: "alert"
  }, error), /*#__PURE__*/React.createElement("div", {
    className: expanded ? 'workspace expanded' : 'workspace'
  }, /*#__PURE__*/React.createElement("section", {
    className: "viewer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "row"
  }, /*#__PURE__*/React.createElement("h2", null, current ? current.name + ' · ' + current.country : 'Your photo'), /*#__PURE__*/React.createElement("button", {
    className: "zoom",
    disabled: !r,
    "aria-pressed": expanded,
    onClick: () => setExpanded(!expanded)
  }, expanded ? 'Restore view' : 'Expand photo')), /*#__PURE__*/React.createElement("div", {
    className: "tools"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stages"
  }, stages.map((name, i) => /*#__PURE__*/React.createElement("button", {
    key: name,
    disabled: !r,
    "aria-pressed": stage === i,
    onClick: () => setStage(i)
  }, name))), /*#__PURE__*/React.createElement("strong", null, stage === 2 ? 'OpenCV' : stage === 1 ? 'Preprocessing' : detectors[model])), /*#__PURE__*/React.createElement("div", {
    className: "viewport",
    ref: viewport,
    tabIndex: expanded ? 0 : undefined,
    role: "region",
    "aria-label": "Vehicle preview"
  }, r ? /*#__PURE__*/React.createElement("svg", {
    viewBox: '0 0 ' + r.width + ' ' + r.height,
    role: "img",
    "aria-label": "Vehicle and plate detection"
  }, /*#__PURE__*/React.createElement("image", {
    href: stage === 0 ? src : jpg(stage === 1 ? r.diagnostics.grayscale : r.diagnostics.edges),
    width: r.width,
    height: r.height
  }), stage === 0 && comparison && /*#__PURE__*/React.createElement("rect", {
    x: comparison[0],
    y: comparison[1],
    width: comparison[2] - comparison[0],
    height: comparison[3] - comparison[1],
    fill: "none",
    stroke: "#ffb633",
    strokeDasharray: "5 4",
    vectorEffect: "non-scaling-stroke",
    strokeWidth: "2"
  }), stage === 0 && boxes.map(([x, y, right, bottom], i) => /*#__PURE__*/React.createElement("g", {
    key: i
  }, /*#__PURE__*/React.createElement("rect", {
    x: x,
    y: y,
    width: right - x,
    height: bottom - y,
    fill: "none",
    vectorEffect: "non-scaling-stroke",
    stroke: "#66ffb1",
    strokeWidth: "2"
  }), boxes.length > 1 && /*#__PURE__*/React.createElement("text", {
    x: x,
    y: Math.max(r.width * .04, y - 4),
    fontSize: r.width * .04,
    fill: "#66ffb1",
    stroke: "black",
    paintOrder: "stroke"
  }, i + 1)))) : src ? /*#__PURE__*/React.createElement("img", {
    className: "photo",
    src: src,
    alt: "Vehicle photo"
  }) : replay ? /*#__PURE__*/React.createElement("p", null, "Choose a scene.") : /*#__PURE__*/React.createElement("button", {
    className: "drop",
    disabled: busy,
    onClick: choose
  }, "Drop a vehicle photo here")), expanded && /*#__PURE__*/React.createElement("small", {
    className: "pan"
  }, "Swipe or use the arrow keys to inspect the enlarged photo."), /*#__PURE__*/React.createElement("p", {
    role: "status"
  }, busy ? 'Running detection and OCR…' : !r ? 'JPEG or PNG up to 10 MiB' : stage === 2 ? 'Canny edges feed the classical contour detector only.' : stage === 1 ? 'Grayscale preserves contrast for character extraction.' : !boxes.length ? comparison ? 'Dashed amber shows the comparison only. No YOLO11n plate detected.' : 'No plate detected.' : model === 2 ? 'The green rectangle shows the plate used for OCR.' : comparison ? 'Green shows the YOLO11n plate. Dashed amber shows the ' + det?.model + ' prediction.' : det?.model + ' found no box. Green shows the YOLO11n plate.')), r ? /*#__PURE__*/React.createElement(Review, {
    key: scene,
    r: r,
    src: src,
    expected: current?.expected,
    update: (i, p) => setReport({
      ...r,
      plates: r.plates.map((a, j) => i === j ? p : a)
    })
  }) : /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("h2", null, "Plate review"), /*#__PURE__*/React.createElement("p", null, busy ? 'Processing locally…' : 'Choose a scene or upload a vehicle photo.'))), r && /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, "Pipeline inspector ", replay ? '· Saved results' : '· ' + Math.round(r.inference_ms) + ' ms'), /*#__PURE__*/React.createElement(Pipeline, {
    r: r,
    src: src
  })), /*#__PURE__*/React.createElement(Comparison, {
    r: r,
    src: src
  }), /*#__PURE__*/React.createElement("footer", null, !replay && /*#__PURE__*/React.createElement("span", null, "Local inference \xB7 ", /*#__PURE__*/React.createElement("a", {
    href: "/classic"
  }, "Classic review")), /*#__PURE__*/React.createElement("p", null, "Sample reviews stay in this tab until reload. Export to keep them."), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, "Image credits and licences"), /*#__PURE__*/React.createElement("p", null, "Original plates. Photos cropped and resized, with simulated blur in Australia. Photo and diagnostic credits ", scenes.map(s => /*#__PURE__*/React.createElement("span", {
    key: s.id
  }, " \xB7 ", /*#__PURE__*/React.createElement("a", {
    href: s.photo_url
  }, s.source), " (", /*#__PURE__*/React.createElement("a", {
    href: s.license
  }, s.license.includes('by-sa') ? 'CC BY-SA' : 'CC BY', " ", s.license.slice(-4, -1)), ")")))))));
}
if (typeof document !== 'undefined') window.ReactDOM.createRoot(document.getElementById('root')).render( /*#__PURE__*/React.createElement(App, null));