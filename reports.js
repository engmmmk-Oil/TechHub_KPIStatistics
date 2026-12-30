/* ============================================================================
   Tech Hub Reports — APC style kit v3
   Mirrors report.js from /style_kit (cool gray, gold, Arial, native charts).
   Entry: window.TechHubReport(kind, model, options) -> Blob
   kind: 'xls' | 'ppt' | 'pdf'
============================================================================ */
{
  /* ---------- Brand (v3) ---------- */
  const G   = '474454',   // Cool gray — title bars, headers, series 1
        O   = 'CFBF9A',   // Gold — line under title, series 2
        DGO = 'A08A55',   // Dark gold — series 2 when labels are white on it
        W   = 'F4F2F1',   // Soft white — background, total rows
        INK = '2B2934',   // Body text
        MU  = '6A6674',   // Muted text
        LN  = 'DDD8D3';   // Hairline

  const SIG   = ['Mohamed Mostafa',
                 'Global Operations Support Manager',
                 'Global Operations Support (GOS) | Technical Hub',
                 'Alkhorayef Petroleum Company'];
  const LEGAL = '(c) Alkhorayef Petroleum Company. Confidential. Controlled document.';

  const CDN   = 'lib/',
        LIB   = {
          ppt: ['pptxgen.bundle.js'],
          xls: ['exceljs.min.js','jszip.min.js'],
          pdf: ['jspdf.umd.min.js','jspdf.plugin.autotable.min.js']
        },
        got   = {};

  const loadLib = async (k) => {
    for (const u of LIB[k]) {
      await (got[u] ??= new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = CDN + u;
        s.onload = ok;
        s.onerror = () => { delete got[u]; no(new Error('lib ' + u)); };
        document.head.append(s);
      }));
    }
  };

  const xe = (s) => String(s).replace(/[&<>"]/g, c =>
    ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

  /* ---------- PowerPoint ---------- */
  async function ppt(M, o) {
    const P = new PptxGenJS();
    P.layout = 'LAYOUT_WIDE';            // 13.33 x 7.5 in
    P.title  = o.title;
    P.author = SIG[0];
    P.company = SIG[3];
    P.theme  = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
    const F = 'Arial';
    const logo = 'data:image/jpeg;base64,' + o.logo;

    /* Master: cool gray title bar + gold line + logo top-right + footer */
    P.defineSlideMaster({
      title: 'APC',
      background: { color: 'FFFFFF' },
      objects: [
        { rect: { x:0,    y:0,    w:13.33, h:1.05, fill:{ color:G } } },
        { rect: { x:0,    y:1.05, w:13.33, h:0.06, fill:{ color:O } } },
        { rect: { x:11.45,y:0.17, w:1.6,   h:0.71, fill:{ color:'FFFFFF' } } },
        { image:{ data:logo, x:11.5, y:0.2, w:1.5, h:0.573 } },
        { text: { text: `${LEGAL}  Data to ${o.asOf}`,
                  options:{ x:0.5, y:7.08, w:10, h:0.3, fontFace:F, fontSize:10, color:MU, margin:0 } } }
      ],
      slideNumber: { x:12.4, y:7.08, w:0.5, h:0.3, fontFace:F, fontSize:10, color:MU, align:'right' }
    });

    const S = (title) => {
      const s = P.addSlide({ masterName: 'APC' });
      s.addText(title, { x:0.5, y:0.12, w:10.7, h:0.8, fontFace:F, fontSize:24, bold:true,
                         color:'FFFFFF', valign:'middle', margin:0, fit:'shrink' });
      return s;
    };
    const c = (t, x={}) => ({ text:String(t), options:{ fontFace:F, fontSize:13, color:INK,
                              valign:'middle', border:{type:'solid',pt:0.75,color:LN}, ...x } });
    const h = (t, x={}) => c(t, { bold:true, color:'FFFFFF', fill:{color:G}, ...x });

    /* Cover */
    const cover = (titleTxt, subTxt) => {
      const s = P.addSlide();
      s.background = { color:G };
      s.addShape('rect', { x:0, y:0,   w:13.33, h:2.1,  fill:{color:'FFFFFF'} });
      s.addShape('rect', { x:0, y:2.1, w:13.33, h:0.08, fill:{color:O} });
      s.addImage({ data:logo, x:0.6, y:0.45, w:3.14, h:1.2 });
      s.addText(titleTxt, { x:0.7, y:2.75, w:11.9, h:1.1, fontFace:F, fontSize:38, bold:true,
                             color:'FFFFFF', margin:0 });
      s.addText(subTxt,   { x:0.7, y:3.85, w:11.9, h:0.6, fontFace:F, fontSize:18, color:O, margin:0 });
      s.addText(SIG.map((t,i)=>({ text:t, options:{ bold: !i, breakLine:true } })),
                { x:0.7, y:5.05, w:8, h:1.4, fontFace:F, fontSize:15, color:'FFFFFF', margin:0, valign:'top' });
      s.addText(LEGAL, { x:0.7, y:6.95, w:11, h:0.3, fontFace:F, fontSize:11, color:'DCD8E3', margin:0 });
    };
    cover(o.title, `Data to ${o.asOf}  ·  Scope: ${o.scopeLabel}`);

    const ax = { catAxisLabelFontFace:F, valAxisLabelFontFace:F, catAxisLabelFontSize:13,
                 valAxisLabelFontSize:11, catAxisLabelColor:INK, valAxisLabelColor:MU,
                 valGridLine:{color:'E8E4E1', size:0.5}, catGridLine:{style:'none'},
                 dataLabelFontFace:F, dataLabelFontSize:12, showValue:true,
                 legendFontFace:F, legendFontSize:13, legendColor:INK };

    /* --- Slide: KPI headline tiles --- */
    {
      const s = S(`Tech Hub performance : ${M.scopeLabel}`);
      const kpis = [
        ['Total requests', String(M.total)],
        ['SLA compliance', M.slaPct + '%'],
        ['Median response', M.medHr + ' hr'],
        ['High-priority avg', M.hpHr + ' hr'],
        ['Countries', String(M.countries)],
        ['Value wins', String(M.wins)],
      ];
      kpis.forEach(([k,v], i) => {
        const x = 0.5 + (i%3) * 4.3, y = 1.5 + Math.floor(i/3) * 2.7;
        s.addText(v, { x, y, w:4, h:1.1, fontFace:F, fontSize:46, bold:true, color:G,
                       margin:0, valign:'middle' });
        s.addText(k, { x, y:y+1.05, w:4, h:0.55, fontFace:F, fontSize:16, color:INK,
                       margin:0, valign:'middle' });
      });
    }

    /* --- Slide: Monthly trend --- */
    if (M.monthly.length) {
      const s = S('Volume trend: requests per month');
      s.addChart('bar',
        [{ name:'Requests', labels:M.monthly.map(x=>x[0]), values:M.monthly.map(x=>x[1]) }],
        { x:0.4, y:1.35, w:12.5, h:5.55, barDir:'col', barGrouping:'clustered',
          chartColors:[G], showLegend:false, ...ax, dataLabelPosition:'outEnd' });
    }

    /* --- Slide: SLA (donut) --- */
    {
      const s = S(`SLA compliance : ${M.slaMet} of ${M.slaMet + M.slaMiss} met`);
      const parts = [['Met', M.slaMet, G]];
      if (M.slaMiss > 0) parts.push(['Missed', M.slaMiss, DGO]);
      s.addChart('doughnut',
        [{ name:'SLA', labels:parts.map(x=>x[0]), values:parts.map(x=>x[1]) }],
        { x:0.5, y:1.4, w:6.3, h:5.5, holeSize:58, chartColors:parts.map(x=>x[2]),
          showPercent:false, showValue:true, showLegend:true, legendPos:'b',
          legendFontFace:F, legendFontSize:13, dataLabelFontFace:F, dataLabelFontSize:16,
          dataLabelFontBold:true, dataLabelColor:'FFFFFF', dataBorder:{pt:1, color:'FFFFFF'} });
      // Response vs target
      s.addText('Response vs target', { x:7.2, y:1.5, w:5.5, h:0.5, fontFace:F, fontSize:16,
                                         bold:true, color:INK, margin:0 });
      const rvt = [
        ['Average target (hrs)', M.avgTargetHr],
        ['Average actual (hrs)', M.avgActualHr],
        ['Under target (hrs)',   M.underTargetHr],
      ];
      rvt.forEach(([k,v], i) => {
        const y = 2.1 + i * 0.95;
        s.addText(String(v), { x:7.2, y, w:2.4, h:0.7, fontFace:F, fontSize:30, bold:true,
                                color:G, margin:0, valign:'middle' });
        s.addText(k,          { x:9.6, y, w:3.6, h:0.7, fontFace:F, fontSize:14, color:INK,
                                margin:0, valign:'middle' });
      });
    }

    /* --- Slide: By region --- */
    if (M.regions.length) {
      const s = S('Requests by region');
      s.addChart('bar',
        [{ name:'Requests', labels:M.regions.map(x=>x[0]), values:M.regions.map(x=>x[1]) }],
        { x:0.4, y:1.35, w:12.5, h:5.55, barDir:'bar', catAxisOrientation:'maxMin',
          valAxisHidden:true, barGapWidthPct:40, chartColors:[G],
          showLegend:false, ...ax, dataLabelPosition:'outEnd' });
    }

    /* --- Slide: By category --- */
    if (M.categories.length) {
      const s = S('Requests by category');
      s.addChart('bar',
        [{ name:'Requests', labels:M.categories.map(x=>x[0]), values:M.categories.map(x=>x[1]) }],
        { x:0.4, y:1.35, w:12.5, h:5.55, barDir:'bar', catAxisOrientation:'maxMin',
          valAxisHidden:true, barGapWidthPct:40, chartColors:[G],
          showLegend:false, ...ax, dataLabelPosition:'outEnd' });
    }

    /* --- Slide: Value flags (4 KPIs) --- */
    {
      const s = S('Value captured : NPT, production, cost, opportunity');
      const vals = M.values;
      s.addChart('bar',
        [{ name:'Wins', labels:vals.map(x=>x[0]), values:vals.map(x=>x[1]) }],
        { x:0.4, y:1.35, w:12.5, h:5.55, barDir:'col', barGrouping:'clustered',
          chartColors:[G], showLegend:false, ...ax, dataLabelPosition:'outEnd',
          barGapWidthPct:40 });
    }

    /* --- Slide: Adoption matrix (region x category) --- */
    if (M.matrix.rows.length && M.matrix.cols.length) {
      const s = S('Adoption matrix : region against category');
      const rows = [[ h(''), ...M.matrix.cols.map(x => h(x, {align:'center'})) ]];
      M.matrix.rows.forEach((rName, i) => {
        const row = [c(rName, {bold:true, fill:{color:W}})];
        M.matrix.cols.forEach((_, j) => {
          const v = M.matrix.data[i][j] || 0;
          const bg = v === 0 ? 'FFFFFF' : v >= M.matrix.max * 0.5 ? 'E9DFC8' : 'EFECE9';
          row.push({ text:String(v), options:{ fontFace:F, fontSize:14, bold:v>0, color:INK,
                     align:'center', valign:'middle', fill:{color:bg},
                     border:{type:'solid',pt:2,color:'FFFFFF'} } });
        });
        rows.push(row);
      });
      const nCols = M.matrix.cols.length;
      const firstW = 2.5, rest = (12.3 - firstW) / nCols;
      s.addTable(rows, { x:0.5, y:1.45, w:12.3, colW:[firstW, ...Array(nCols).fill(rest)],
                         rowH:Array(M.matrix.rows.length+1).fill(0.65) });
      s.addText('Shaded cells carry the half-max or more. Blank cells had no request in scope.',
                { x:0.5, y:6.45, w:12.3, h:0.4, fontFace:F, fontSize:12, color:MU, margin:0 });
    }

    /* --- Closing --- */
    cover('Thank you', 'Questions: Global Operations Support (GOS) - Tech Hub');
    return P.write({ outputType: 'blob' });
  }

  /* ---------- Excel (native charts via chartXml, counts as formulas) ---------- */
  function chartXml({title, dir, stack, cats, ser}) {
    const tx = (sz, col, b) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${sz}" b="${b?1:0}"><a:solidFill><a:srgbClr val="${col}"/></a:solidFill><a:latin typeface="Arial"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`;
    const fill = c => `<c:spPr><a:solidFill><a:srgbClr val="${c}"/></a:solidFill></c:spPr>`;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1300" b="1"/></a:pPr><a:r><a:rPr lang="en-US" sz="1300" b="1"><a:solidFill><a:srgbClr val="${G}"/></a:solidFill><a:latin typeface="Arial"/></a:rPr><a:t>${xe(title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:barChart><c:barDir val="${dir}"/><c:grouping val="${stack?'stacked':'clustered'}"/><c:varyColors val="0"/>${ser.map((s,i)=>`<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>${xe(s.nref)}</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${xe(s.name)}</c:v></c:pt></c:strCache></c:strRef></c:tx>${fill(s.color)}<c:invertIfNegative val="0"/><c:dLbls><c:numFmt formatCode="0;;;" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${tx(1000, s.lab || INK, 1)}<c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls><c:cat><c:strRef><c:f>${xe(cats.ref)}</c:f><c:strCache><c:ptCount val="${cats.v.length}"/>${cats.v.map((v,k)=>`<c:pt idx="${k}"><c:v>${xe(v)}</c:v></c:pt>`).join('')}</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>${xe(s.ref)}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${s.v.length}"/>${s.v.map((v,k)=>`<c:pt idx="${k}"><c:v>${v}</c:v></c:pt>`).join('')}</c:numCache></c:numRef></c:val></c:ser>`).join('')}<c:gapWidth val="50"/>${stack?'<c:overlap val="100"/>':''}<c:axId val="111"/><c:axId val="112"/></c:barChart><c:catAx><c:axId val="111"/><c:scaling><c:orientation val="${dir==='bar'?'maxMin':'minMax'}"/></c:scaling><c:delete val="0"/><c:axPos val="${dir==='bar'?'l':'b'}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>${tx(1000, INK)}<c:crossAx val="112"/><c:crosses val="autoZero"/></c:catAx><c:valAx><c:axId val="112"/><c:scaling><c:orientation val="minMax"/><c:min val="0"/></c:scaling><c:delete val="1"/><c:axPos val="${dir==='bar'?'b':'l'}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="111"/><c:crosses val="autoZero"/></c:valAx></c:plotArea>${ser.length>1?`<c:legend><c:legendPos val="b"/><c:overlay val="0"/>${tx(1000, INK)}</c:legend>`:''}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>`;
  }
  const col = n => { let s=''; while(n) { s=String.fromCharCode(65+(n-1)%26)+s; n=(n-1)/26|0; } return s; };

  async function xls(M, o) {
    const B = new ExcelJS.Workbook();
    B.creator = SIG[0];
    const A = { name:'Arial', size:10, color:{argb:'FF'+INK} };
    const bd = { style:'thin', color:{argb:'FF'+LN} };
    const box = { top:bd, left:bd, bottom:bd, right:bd };
    const fl = c => ({ type:'pattern', pattern:'solid', fgColor:{argb:'FF'+c} });

    const put = (w, a, v, x={}) => {
      const cell = w.getCell(a);
      cell.value = v;
      cell.font = { ...A, ...x.font };
      cell.alignment = { vertical:'middle', wrapText:!x.nowrap, horizontal:x.h };
      if (x.bg) cell.fill = fl(x.bg);
      if (!x.plain) cell.border = box;
      if (x.nf) cell.numFmt = x.nf;
      return cell;
    };
    const title = (w, t, sub, n) => {
      for (let i=1; i<=n; i++) { w.getCell(1,i).fill = fl(G); w.getCell(2,i).fill = fl(G); }
      put(w, 'A1', t,   { plain:1, nowrap:1, font:{size:15, bold:true, color:{argb:'FFFFFFFF'}}, bg:G });
      put(w, 'A2', sub, { plain:1, nowrap:1, font:{size:10, color:{argb:'FF'+O}}, bg:G });
      w.getRow(1).height = 28;
      w.getRow(2).height = 18;
      w.views = [{ showGridLines:false }];
    };
    const heads = (w, r, H) => H.forEach((t,i) =>
      put(w, col(i+1)+r, t, { font:{bold:true, color:{argb:'FFFFFFFF'}}, bg:G, h:'center' }));
    const sign  = (w, r) => SIG.forEach((t,i) =>
      put(w, 'A' + (r+i), t, { plain:1, nowrap:1, font:{bold:!i, color:{argb:'FF'+G}} }));
    const page  = (w, land) => { w.pageSetup = { paperSize:9, orientation:land?'landscape':'portrait',
      fitToPage:true, fitToWidth:1, fitToHeight:land?0:1 }; };

    const draw = [];
    const logo = B.addImage({ base64:'data:image/jpeg;base64,'+o.logo, extension:'jpeg' });

    /* ------- Sheet 1: Summary ------- */
    const w = B.addWorksheet('Summary');
    [30, 16, 16, 16, 16].forEach((x,i) => w.getColumn(i+1).width = x);
    title(w, `Tech Hub performance : ${M.scopeLabel}`,
          `Data to ${o.asOf}. Counts are formulas on the "Records" sheet.`, 5);
    w.addImage(logo, { tl:{col:0, row:2.2}, ext:{width:140, height:53} });
    w.getRow(3).height = 50;

    const RN = n => `Records!$${n}$2:$${n}$${1 + Math.max(M.records.length, 1)}`;
    const f  = (formula, result) => ({ formula, result });
    const big = (r, k, v) => { put(w,'A'+r, k, {font:{bold:true}}); put(w,'B'+r, v, {h:'center', font:{bold:true,size:12}}); };

    heads(w, 5, ['KPI', 'Value', '', '', '']);
    big(6,  'Total requests',     f(`COUNTA(${RN('A')})`, M.total));
    big(7,  'SLA compliance',     f(`IFERROR(COUNTIF(${RN('N')},"Succeeded")/(COUNTIF(${RN('N')},"Succeeded")+COUNTIF(${RN('N')},"Noncompliant")),0)`, (M.slaMet/(M.slaMet+M.slaMiss||1)))); w.getCell('B7').numFmt='0%';
    big(8,  'SLA met',            f(`COUNTIF(${RN('N')},"Succeeded")`, M.slaMet));
    big(9,  'SLA missed',         f(`COUNTIF(${RN('N')},"Noncompliant")`, M.slaMiss));
    big(10, 'Median response (h)', M.medHr);
    big(11, 'High-pri avg (h)',    M.hpHr);
    big(12, 'Avg actual (h)',      M.avgActualHr);
    big(13, 'Avg target (h)',      M.avgTargetHr);
    big(14, 'Under target (h)',    M.underTargetHr);
    big(15, 'Countries',           f(`SUMPRODUCT((${RN('B')}<>"")/COUNTIF(${RN('B')},${RN('B')}&""))`, M.countries));
    big(16, 'Regions',             M.regionCount);
    big(17, 'NPT reduction wins',  f(`COUNTIF(${RN('T')},"Yes")`, M.vNpt));
    big(18, 'Production recovery', f(`COUNTIF(${RN('U')},"Yes")`, M.vProd));
    big(19, 'Cost optimized',      f(`COUNTIF(${RN('S')},"Yes")`, M.vCost));
    big(20, 'Unlocked opportunity', f(`COUNTIF(${RN('V')},"Yes")`, M.vUnlk));
    big(21, 'Value wins total',    M.wins);

    /* Monthly table */
    let r = 23;
    heads(w, r, ['Month','Requests','','','']); const mh=r, m0=r+1;
    M.monthly.forEach((x, i) => {
      put(w, 'A' + (m0+i), x[0]);
      put(w, 'B' + (m0+i), x[1], { h:'center' });
    });
    if (!M.monthly.length) put(w, 'A'+m0, 'No records in scope');
    const m1 = m0 + Math.max(M.monthly.length, 1) - 1;

    /* Regions table */
    r = m1 + 2;
    heads(w, r, ['Region','Requests','','','']); const rh=r, r0=r+1;
    M.regions.forEach((x, i) => {
      put(w, 'A' + (r0+i), x[0]);
      put(w, 'B' + (r0+i), x[1], { h:'center' });
    });
    if (!M.regions.length) put(w, 'A'+r0, 'No records in scope');
    const r1 = r0 + Math.max(M.regions.length, 1) - 1;

    /* Categories table */
    r = r1 + 2;
    heads(w, r, ['Category','Requests','','','']); const ch=r, c0=r+1;
    M.categories.forEach((x, i) => {
      put(w, 'A' + (c0+i), x[0]);
      put(w, 'B' + (c0+i), x[1], { h:'center' });
    });
    if (!M.categories.length) put(w, 'A'+c0, 'No records in scope');
    const c1 = c0 + Math.max(M.categories.length, 1) - 1;

    /* Value flags table */
    r = c1 + 2;
    heads(w, r, ['Value flag','Count','','','']); const vh=r, v0=r+1;
    M.values.forEach((x, i) => {
      put(w, 'A' + (v0+i), x[0]);
      put(w, 'B' + (v0+i), x[1], { h:'center', font:{bold:true} });
    });
    const v1 = v0 + M.values.length - 1;
    sign(w, v1 + 3);
    page(w);

    /* Attach native Office charts (clustered bar/col) */
    const S = `'Summary'!`;
    const C = [];
    if (M.monthly.length)
      C.push({ at:[3,22,6,43], x:{
        title:'Requests per month', dir:'col',
        cats:{ ref:`${S}$A$${m0}:$A$${m1}`, v:M.monthly.map(x=>x[0]) },
        ser:[{ name:'Requests', nref:`${S}$B$${mh}`, ref:`${S}$B$${m0}:$B$${m1}`,
               v:M.monthly.map(x=>x[1]), color:G }]
      }});
    if (M.regions.length)
      C.push({ at:[3,44,6,65], x:{
        title:'By region', dir:'bar',
        cats:{ ref:`${S}$A$${r0}:$A$${r1}`, v:M.regions.map(x=>x[0]) },
        ser:[{ name:'Requests', nref:`${S}$B$${rh}`, ref:`${S}$B$${r0}:$B$${r1}`,
               v:M.regions.map(x=>x[1]), color:G, lab:'FFFFFF' }]
      }});
    if (M.categories.length)
      C.push({ at:[3,66,6,87], x:{
        title:'By category', dir:'bar',
        cats:{ ref:`${S}$A$${c0}:$A$${c1}`, v:M.categories.map(x=>x[0]) },
        ser:[{ name:'Requests', nref:`${S}$B$${ch}`, ref:`${S}$B$${c0}:$B$${c1}`,
               v:M.categories.map(x=>x[1]), color:G, lab:'FFFFFF' }]
      }});
    C.push({ at:[3,88,6,109], x:{
      title:'Value captured', dir:'col',
      cats:{ ref:`${S}$A$${v0}:$A$${v1}`, v:M.values.map(x=>x[0]) },
      ser:[{ name:'Wins', nref:`${S}$B$${vh}`, ref:`${S}$B$${v0}:$B$${v1}`,
             v:M.values.map(x=>x[1]), color:G }]
    }});
    draw.push(C);

    /* ------- Sheet 2: Adoption matrix ------- */
    const m = B.addWorksheet('Adoption matrix');
    [30, 16, 16, 16, 16, 16, 16, 16].forEach((x,i)=> m.getColumn(i+1).width = x);
    title(m, `Adoption matrix : region against category (${M.scopeLabel})`,
          `Cells show the number of tickets in scope.`, Math.max(2, M.matrix.cols.length + 1));
    m.addImage(logo, { tl:{col:0, row:2.2}, ext:{width:120, height:46} });
    m.getRow(3).height = 50;
    heads(m, 5, ['Region \\ Category', ...M.matrix.cols]);
    const mrow0 = 6;
    M.matrix.rows.forEach((rn, i) => {
      put(m, 'A'+(mrow0+i), rn, { font:{bold:true}, bg:W });
      M.matrix.cols.forEach((_, j) => {
        const v = M.matrix.data[i][j] || 0;
        put(m, col(j+2)+(mrow0+i), v,
            { h:'center', font:{bold:v>0}, bg:v===0 ? undefined : v >= M.matrix.max*0.5 ? 'E9DFC8':'EFECE9' });
      });
    });
    sign(m, mrow0 + M.matrix.rows.length + 2);
    page(m, 1);

    /* ------- Sheet 3: Records (full list, used by formulas) ------- */
    const l = B.addWorksheet('Records');
    title(l, `Tickets in scope: ${M.scopeLabel}`,
          `Data to ${o.asOf}. Use filters. Columns match data.csv.`, 22);
    const H = ['id','region','country','customer','request_title','ticket_summary','priority',
               'status_reason','response_done','segment','category','sub_category','created_by',
               'resolved_by','sla_status','created_on','response_date','acceptance_date',
               'request_type','cost_optimized','npt_reduction','production_recovery',
               'unlocked_opportunity'];
    H.forEach((t,i) => put(l, col(i+1)+1, t, { font:{bold:true, color:{argb:'FFFFFFFF'}}, bg:G, h:'center' }));
    M.records.forEach((rec, i) => {
      H.forEach((k, j) => {
        put(l, col(j+1) + (2+i), rec[k] ?? '', { font:{size:9} });
      });
    });
    [12, 14, 14, 24, 40, 40, 14, 14, 10, 20, 20, 24, 20, 20, 12, 14, 14, 14, 16, 14, 14, 14, 16]
      .forEach((x,i) => l.getColumn(i+1).width = x);
    l.autoFilter = `A1:${col(H.length)}${1 + Math.max(M.records.length, 1)}`;
    l.views = [{ state:'frozen', xSplit:1, ySplit:1, showGridLines:false }];
    page(l, 1);
    l.pageSetup.printTitlesRow = '1:1';

    /* Inject native charts into drawings */
    const z = await JSZip.loadAsync(await B.xlsx.writeBuffer());
    let id = 0, ct = await z.file('[Content_Types].xml').async('string');
    for (let i = 0; i < draw.length; i++) {
      const dp = `xl/drawings/drawing${i+1}.xml`,
            rp = `xl/drawings/_rels/drawing${i+1}.xml.rels`;
      let d = await z.file(dp).async('string'),
          rels = await z.file(rp).async('string');
      for (const chart of draw[i]) {
        id++;
        z.file(`xl/charts/chart${id}.xml`, chartXml(chart.x));
        ct = ct.replace('</Types>',
          `<Override PartName="/xl/charts/chart${id}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/></Types>`);
        rels = rels.replace('</Relationships>',
          `<Relationship Id="rIdC${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart${id}.xml"/></Relationships>`);
        const [a, b, e, g] = chart.at;
        d = d.replace('</xdr:wsDr>',
          `<xdr:twoCellAnchor><xdr:from><xdr:col>${a}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${b}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${e}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${g}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${100+id}" name="Chart ${id}" descr="${xe(chart.x.title)}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rIdC${id}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>`);
      }
      z.file(dp, d.replace(' editAs="oneCell"',''));
      z.file(rp, rels);
    }
    z.file('[Content_Types].xml', ct);
    return z.generateAsync({ type:'blob', compression:'DEFLATE' });
  }

  /* ---------- PDF (A4 landscape) ---------- */
  async function pdf(M, o) {
    const D = new jspdf.jsPDF({ orientation:'landscape', unit:'mm', format:'a4' });
    const t = s => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
                 .replace(/[^\x20-\x7e\xa0-\xff]/g,'');
    const fill = c => D.setFillColor('#'+c);
    const ink  = (c, z, b) => { D.setTextColor('#'+c); D.setFontSize(z); D.setFont('helvetica', b?'bold':'normal'); };
    let first = true;

    const pg = (ti) => {
      if (!first) D.addPage();
      first = false;
      fill(G);   D.rect(0, 0, 297, 20, 'F');
      fill(O);   D.rect(0, 20, 297, 1.2, 'F');
      fill('FFFFFF'); D.rect(255, 3, 34, 14, 'F');
      D.addImage('data:image/jpeg;base64,'+o.logo, 'JPEG', 256, 4, 32, 12.2);
      ink('FFFFFF', 16, 1);
      D.text(t(ti), 12, 12.8, { maxWidth:236 });
    };

    /* Page 1 - Headline */
    pg(`Tech Hub performance : ${M.scopeLabel}`);
    const kpis = [
      ['Total requests', String(M.total)],
      ['SLA compliance', M.slaPct + '%'],
      ['Median response (h)', String(M.medHr)],
      ['High-pri avg (h)', String(M.hpHr)],
      ['Countries', String(M.countries)],
      ['Value wins', String(M.wins)],
    ];
    kpis.forEach(([k, v], i) => {
      const x = 12 + (i % 3) * 95, y = 38 + Math.floor(i/3) * 34;
      ink(G, 32, 1); D.text(v, x, y);
      ink(MU, 11);   D.text(k, x, y + 7);
    });

    /* Signature on p1 */
    ink(INK, 11, 1); D.text(SIG[0], 12, 180);
    ink(MU, 9); SIG.slice(1).forEach((s, i) => D.text(s, 12, 186 + i*5));

    /* Page: Monthly trend */
    if (M.monthly.length) {
      pg('Volume trend: requests per month');
      const max = Math.max(1, ...M.monthly.map(x => x[1]));
      const barW = 240 / Math.max(M.monthly.length, 1);
      const chartH = 110, baseY = 165;
      ink(MU, 9); D.text('tickets', 11, 50);
      M.monthly.forEach((x, i) => {
        const bx = 18 + i * barW;
        const bh = x[1] / max * chartH;
        fill(G); D.rect(bx, baseY - bh, barW - 4, bh, 'F');
        ink(INK, 10, 1); D.text(String(x[1]), bx + (barW-4)/2, baseY - bh - 2, { align:'center' });
        ink(INK, 10);    D.text(t(x[0]), bx + (barW-4)/2, baseY + 5, { align:'center' });
      });
    }

    /* Page: SLA + Response vs Target */
    pg(`SLA compliance : ${M.slaMet} of ${M.slaMet + M.slaMiss} met`);
    const cx = 70, cy = 95, R = 42;
    const pct = (M.slaMet + M.slaMiss) ? M.slaMet / (M.slaMet + M.slaMiss) : 1;
    // Full ring = gold (missed), arc = gray (met)
    fill(DGO); D.circle(cx, cy, R, 'F');
    // Approximate the "met" arc with filled slices
    const steps = Math.max(1, Math.round(pct * 60));
    for (let s = 0; s < steps; s++) {
      const a1 = -Math.PI/2 + (s / 60) * 2 * Math.PI;
      const a2 = -Math.PI/2 + ((s+1) / 60) * 2 * Math.PI;
      const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
      const x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
      fill(G); D.triangle(cx, cy, x1, y1, x2, y2, 'F');
    }
    fill('FFFFFF'); D.circle(cx, cy, R * 0.55, 'F');
    ink(G, 28, 1);    D.text(Math.round(pct * 100) + '%', cx, cy + 2, { align:'center' });
    ink(INK, 11);     D.text('SLA met', cx, cy + 11, { align:'center' });

    // Right side: Response vs target table
    const X = 155;
    ink(INK, 14, 1); D.text('Response vs target', X, 50);
    const rvt = [
      ['Avg target (hrs)',  M.avgTargetHr],
      ['Avg actual (hrs)',  M.avgActualHr],
      ['Under target (hrs)', M.underTargetHr],
    ];
    rvt.forEach(([k, v], i) => {
      const y = 62 + i * 18;
      ink(G, 24, 1);  D.text(String(v), X, y);
      ink(INK, 11);   D.text(k,          X + 42, y - 2);
    });

    /* Page: By region */
    if (M.regions.length) {
      pg('Requests by region');
      const mx = Math.max(1, ...M.regions.map(x => x[1]));
      M.regions.forEach((x, i) => {
        const y = 36 + i * 14;
        ink(INK, 11.5);      D.text(t(x[0]), 12, y + 5);
        fill(G);
        const l = (165 / mx) * x[1];
        if (l) D.rect(72, y, l, 8, 'F');
        ink(INK, 11.5, 1);   D.text(String(x[1]), 74 + l, y + 5.5);
      });
    }

    /* Page: By category */
    if (M.categories.length) {
      pg('Requests by category');
      const mx = Math.max(1, ...M.categories.map(x => x[1]));
      const rh = Math.min(12, 150 / Math.max(M.categories.length, 1));
      M.categories.forEach((x, i) => {
        const y = 32 + i * rh;
        ink(INK, 10.5);      D.text(t(x[0]), 12, y + rh * 0.55);
        fill(G);
        const l = (155 / mx) * x[1];
        if (l) D.rect(90, y + 1, l, rh * 0.7, 'F');
        ink(INK, 10.5, 1);   D.text(String(x[1]), 92 + l, y + rh * 0.55);
      });
    }

    /* Page: Value flags */
    pg('Value captured : NPT, production, cost, opportunity');
    const vMax = Math.max(1, ...M.values.map(x => x[1]));
    const chW = 220 / M.values.length;
    M.values.forEach((x, i) => {
      const bx = 20 + i * chW;
      const bh = (x[1] / vMax) * 110;
      fill(G); D.rect(bx, 170 - bh, chW - 10, bh, 'F');
      ink(INK, 12, 1); D.text(String(x[1]), bx + (chW-10)/2, 170 - bh - 2, { align:'center' });
      ink(INK, 11);    D.text(t(x[0]), bx + (chW-10)/2, 175, { align:'center', maxWidth:chW-6 });
    });

    /* Page: Adoption matrix */
    if (M.matrix.rows.length && M.matrix.cols.length) {
      pg('Adoption matrix : region against category');
      D.autoTable({
        startY: 30,
        margin: { left:12, right:12 },
        head: [['Region \\ Category', ...M.matrix.cols.map(t)]],
        body: M.matrix.rows.map((rn, i) => [
          { content: t(rn), styles:{ fontStyle:'bold', fillColor:'#'+W } },
          ...M.matrix.cols.map((_, j) => {
            const v = M.matrix.data[i][j] || 0;
            return { content: v > 0 ? String(v) : '',
                     styles:{ halign:'center', fontStyle:v>0?'bold':'normal',
                              fillColor: v === 0 ? '#FFFFFF' :
                                        v >= M.matrix.max * 0.5 ? '#E9DFC8' : '#EFECE9' } };
          })
        ]),
        styles: { font:'helvetica', fontSize:10, textColor:'#'+INK, lineColor:'#'+LN, lineWidth:0.1 },
        headStyles: { fillColor:'#'+G, textColor:'#FFFFFF', halign:'center' }
      });
      ink(MU, 9);
      D.text('Shaded cells carry the half-max or more. Blank cells had no request in scope.',
             12, D.lastAutoTable.finalY + 8);
    }

    /* Closing signature page */
    pg('Thank you');
    ink(INK, 14, 1); D.text(SIG[0], 12, 50);
    ink(MU, 11);
    SIG.slice(1).forEach((s, i) => D.text(s, 12, 58 + i*6));
    ink(INK, 11); D.text('Questions: Global Operations Support (GOS) - Tech Hub', 12, 85);

    /* Footer on every page */
    const n = D.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      D.setPage(i);
      ink(MU, 8.5);
      D.text(`${LEGAL}  Data to ${o.asOf}`, 12, 203);
      D.text(`${i} of ${n}`, 285, 203, { align:'right' });
    }
    return D.output('blob');
  }

  /* ---------- Entry point ---------- */
  window.TechHubReport = async (kind, model, options) => {
    await loadLib(kind);
    return { ppt, xls, pdf }[kind](model, options);
  };
}
