function evidenceChart(p,rows,ch,w=540,h=246,format,brand){
 const [type,title,...js]=ch, k=p.dims.length, n=rows.length
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const values=rows.flatMap(r=>js.map(j=>r[k+j]))
 const horizontal=type==='B'||type==='I'
 const m=js.length, pct=p.formats[js[0]].includes('%')
 const color=[brand,'#bd772b','#328c86'], hi=Math.max(0,...values),lo=Math.min(0,...values)
 const high=hi||(!lo?1:0),low=lo,span=high-low
 const x0=horizontal?Math.min(140,Math.max(65,Math.max(...rows.map(r=>r[0].length))*7.4+9)):66
 const W=w-x0-24,H=h-42, step=horizontal?H/n:W/n
 const x=v=>x0+W*(v-low)/span,y=v=>12+H*(high-v)/span
 const f=(v,j)=>format(v,p.formats[j])
 const tick=v=>pct?(v*100).toFixed(1)+'%':Math.abs(v)>=1e6?(v/1e6).toFixed(1)+'m':Math.abs(v)>=1000?(v/1000).toFixed(1)+'k':+v.toFixed(span<.1?4:span<10?2:1)
 const text=(a,b,v,anchor='middle')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'" font-size="13" fill="#334e61">'+esc(v)+'</text>'
 const line=(a,b,c,d,col='#dbe3e6',size=1)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+col+'" stroke-width="'+size+'"/>'
 let svg=''
 for(let i=0;i<=4;i++){
  const v=low+i*span/4
  svg+=horizontal?line(x(v),12,x(v),12+H)+text(x(v),H+34,tick(v)):line(x0,y(v),x0+W,y(v))+text(x0-8,y(v)+4,tick(v),'end')
 }
 if(low<0)svg+=horizontal?line(x(0),10,x(0),H+12,'#92432a',2):line(x0,y(0),x0+W,y(0),'#92432a',2)
 const band=Math.min(42,.72*step/m)
 rows.forEach((r,i)=>{
  const z=(i+.5)*step,a=x0+z,b=12+z
  if(horizontal)svg+=text(x0-8,b+5,r[0],'end')
  else if(i%Math.max(1,Math.ceil((r[0].length*7+8)/step))===0)svg+=text(a,H+34,r[0])
  const tip=esc(r[0]+' · '+js.map(j=>p.metrics[j]+' '+f(r[k+j],j)).join(' / '))
  svg+='<g><title>'+tip+'</title>'
  if(type==='I'){
   const [v,l,u]=js.map(j=>r[k+j])
   svg+=line(x(l),b,x(u),b,color[0],4)+line(x(l),b-8,x(l),b+8,color[0],2)+line(x(u),b-8,x(u),b+8,color[0],2)+'<circle cx="'+x(v)+'" cy="'+b+'" r="7" fill="'+color[1]+'"/>'+text(Math.min(x0+W-46,Math.max(x0+46,x(v))),b-15,tick(v))
  }else js.forEach((j,q)=>{
   const v=r[k+j], shift=band*(q-m/2),clr=color[q]
   if(type==='L'){
    if(i)svg+=line(a-step,y(rows[i-1][k+j]),a,y(v),clr,3)
    svg+='<circle r="4" cx="'+a+'" cy="'+y(v)+'" fill="'+clr+'"/>'
   }else if(horizontal)svg+=line(x(0),b+shift+band/2,x(v),b+shift+band/2,clr,band*.91)
   else svg+=line(a+shift+band/2,y(0),a+shift+band/2,y(v),clr,band*.91)
  })
  svg+='</g>'
 })
 const legend=type==='I'?'<span style="color:#995319">● Estimate</span>　━ 95% CI':js.map((j,i)=>'<span style="color:'+color[i]+'">● '+esc(p.metrics[j])+'</span>').join('　')
 return '<b>'+esc(title)+'</b><div class="cp-key" style="font-size:14px;margin:6px 0">'+legend+'</div><svg role="img" aria-label="'+esc(title)+'" viewBox="0 0 '+w+' '+h+'" style="width:100%;display:block;height:auto">'+svg+'</svg>'
}


const studyDesign=[
 {
  "style": "B",
  "tag": "MODEL CHALLENGE",
  "vn": "Thẩm định mô hình",
  "charts": [
   [
    "B",
    "PD shock · event counts",
    1,
    2
   ],
   [
    "C",
    "Rank stability · AUC",
    4
   ],
   [
    "C",
    "Calibration · O/E",
    3
   ]
  ]
 },
 {
  "style": "F",
  "tag": "REVIEW CAPACITY",
  "vn": "Năng lực rà soát",
  "charts": [
   [
    "C",
    "Extra reviews and events",
    0,
    1
   ],
   [
    "L",
    "Event capture",
    6
   ],
   [
    "L",
    "Extra flag rate",
    2
   ]
  ]
 },
 {
  "style": "C",
  "tag": "OUT OF TIME",
  "vn": "Kiểm tra ngoài thời gian",
  "charts": [
   [
    "C",
    "Defaults vs forecast",
    1,
    2
   ],
   [
    "B",
    "Brier vs prevalence",
    5,
    6
   ],
   [
    "C",
    "Observed / expected",
    3
   ]
  ]
 },
 {
  "style": "E",
  "tag": "BAND TEST",
  "vn": "Kiểm tra nhóm điểm",
  "charts": [
   [
    "L",
    "Events by score band",
    2,
    3
   ],
   [
    "C",
    "Observed / expected",
    4
   ],
   [
    "L",
    "Bad rate",
    5
   ]
  ]
 },
 {
  "style": "A",
  "tag": "TRANSFER TEST",
  "vn": "Khả năng áp dụng",
  "charts": [
   [
    "C",
    "Charge-offs by vintage",
    1,
    2
   ],
   [
    "L",
    "O/E drift",
    5
   ],
   [
    "L",
    "Rank stability",
    3
   ]
  ]
 },
 {
  "style": "D",
  "tag": "CONCENTRATION",
  "vn": "Tập trung rủi ro",
  "charts": [
   [
    "C",
    "Volume and events",
    0,
    1
   ],
   [
    "L",
    "Bad rate",
    6
   ],
   [
    "C",
    "Calibration · O/E",
    5
   ]
  ]
 },
 {
  "style": "B",
  "tag": "RECALIBRATION",
  "vn": "Hiệu chỉnh lại",
  "charts": [
   [
    "B",
    "Forecast revision",
    1,
    2
   ],
   [
    "C",
    "Brier score",
    4
   ],
   [
    "B",
    "Observed / expected",
    5
   ]
  ]
 },
 {
  "style": "C",
  "tag": "OUTCOME BOUNDS",
  "vn": "Giới hạn quan sát",
  "charts": [
   [
    "B",
    "Default rate bounds",
    2,
    3
   ],
   [
    "C",
    "Unresolved share",
    4
   ],
   [
    "B",
    "Open cases",
    1
   ]
  ]
 }
]
const caseTitle=i=>english?creditStudy[i].title:['AUC và xác suất vỡ nợ','Ảnh hưởng của ngưỡng rà soát','Hiệu chỉnh theo thời gian','Sai lệch theo nhóm điểm','Khả năng áp dụng thẻ điểm','Tập trung rủi ro theo PD','Hiệu chỉnh trên năm 2014','Rủi ro khi thiếu kết quả'][i]
function chapterLinks(){
 return '<div class="cp-links"><a href="#studies"><small>MODEL RISK</small><h2>'+t('Thẩm định mô hình tín dụng','Credit model validation')+'</h2>'+t('Từ chất lượng xếp hạng đến khả năng áp dụng','From ranking to population transfer')+' ↗</a><a href="#report"><small>POWER BI</small><h2>'+t('Báo cáo bổ sung','Supplementary report')+'</h2>'+t('8 trang và 53 công thức DAX','8 pages and 53 DAX measures')+' ↗</a></div>'
}
function assuranceStudies(){
 return '<div class="cp-text"><small>MODEL ASSURANCE LAB</small><h1>'+t('Có nên dùng mô hình để quyết định tín dụng?','Is the score fit for credit decisions?')+'</h1><p>'+t('Tôi đánh giá khả năng xếp hạng, độ chính xác của xác suất và tác động khi đặt ngưỡng. Các mẫu UCI, thế chấp, LendingClub và Bondora có định nghĩa sự kiện riêng. Tôi giữ mô hình ở phạm vi nghiên cứu vì chưa có thẩm định độc lập trên danh mục triển khai.','I assessed discrimination, calibration and threshold impact on distinct UCI, mortgage, LendingClub and Bondora samples. I recommend research use only pending independent validation on the target portfolio.')+'</p>'+
 creditStudy.map((p,i)=>'<article><small>'+p.scope+'</small><h2>'+caseTitle(i)+'</h2><p>'+(english?p.headline:p.vi+' '+p.action)+'</p><a href="#report" data-study="'+i+'">'+t('Mở phân tích','Explore analysis')+' ↗</a>　<a href="'+p.source+'">'+t('Dữ liệu tổng hợp','Source aggregates')+' ↗</a></article>').join('')+
 '<article><h2>'+t('Giới hạn khi chuyển mô hình','Transfer limitations')+'</h2><p>'+t('Tôi đối chiếu 71 mục trên 14 đặc trưng của thẻ điểm do Daksh Balai công bố. Sai lệch tối đa 0,0498 điểm nằm trong mức làm tròn. Với 400.170 khoản chung giữa hai bản Bondora, ngày vỡ nợ muộn nhất giữ nguyên. Cần xác nhận phạm vi cập nhật trước khi diễn giải số ca mới bằng 0.','I checked 71 entries across 14 features in the published Daksh Balai scorecard. A maximum discrepancy of 0.0498 points is within rounding tolerance. Two Bondora releases share 400,170 loans and the same latest default date. Verify the refresh before interpreting zero new defaults.')+'</p><a href="'+repo+'/blob/main/validation_committee.md">Scorecard ↗</a>　<a href="'+repo+'/blob/main/snapshot_review.md">Bondora ↗</a></article></div>'
}

let cpIndex=0,cpFilter,cpDesign=true
document.addEventListener('click',event=>{
 const target=event.target.closest('[data-study]')
 if(target){cpIndex=+target.dataset.study;cpFilter=undefined;cpDesign=true}
})
function reportShell(){
 return `<div class="cp-text"><small>MODEL ASSURANCE　/　POWER BI</small><h1>${t("Thẩm định mô hình tín dụng","Credit model validation")}</h1>
 <p>${t("Tôi lập trình bản tương tác để minh họa báo cáo Power BI bằng dữ liệu tổng hợp. Tab Ảnh Power BI hiển thị thiết kế dự kiến. Để xem báo cáo trong Power BI Desktop, bạn có thể","I built this interactive web preview from the study aggregates. Power BI screenshots show the planned layouts. To inspect the report in Power BI Desktop, you can")} <a href="mailto:nguyen28052005@gmail.com?subject=Model%20Assurance%20PBIX">${t("xin file PBIX qua email","request the PBIX by email")} ↗</a>.</p></div>
 <div id="cp-board"></div><div id="cp-comment"></div><div class="cp-dax"><h2>53 DAX measures</h2>
 <input type="search" aria-label="DAX" placeholder="${t("Tìm công thức","Search measures")}">
 ${creditStudy.flatMap(p=>Object.entries(p.dax).map(([name,dax])=>`<details><summary>${name}</summary><pre>${name} = ${dax}</pre></details>`)).join('')}</div>`
}
function mountCreditStudy(){
 const el=$('#cp-board')
 const formatStudy=(n,f)=>f.endsWith('%')?pct(n):num(n,f.split('.')[1]?.length||0)
 function draw(){
  const p=creditStudy[cpIndex],k=p.dims.length,ms=p.metrics
  const choice=cpFilter??p.default
  const rows=p.rows.filter(r=>choice==='All'||r[k-1]===choice)
  const sum=j=>rows.reduce((s,r)=>s+r[k+j],0)
  const card=j=>{
   let value=sum(j),label=ms[j]
   if(p.anchor && choice==='All'){
    value=rows.find(r=>r[0]===p.anchor)[k+j]
    label=p.anchor+' · '+label
   }
   if(p.ratios[j]){const [a,b]=p.ratios[j];value=sum(a)/sum(b)}
   return `<div><small>${label}</small><strong>${formatStudy(value,p.formats[j])}</strong></div>`
  }
  const concept=studyDesign[cpIndex]
  function chart(ch){
   return '<div class="cp-chart">'+evidenceChart(p,rows,ch,rows.length>6?680:476,235,formatStudy,'#182c53')+'</div>'
  }
  el.innerHTML=`<div class="cp-tabs">${creditStudy.map((a,i)=>`<button data-index="${i}" aria-pressed="${i===cpIndex}">${a.id} · ${caseTitle(i)}</button>`).join('')}</div>
   <div class="cp-actions"><button data-change="-1" aria-label="Previous">←</button>${p.id} / 08<button data-change="1" aria-label="Next">→</button>
   <button id="cp-mode">${cpDesign?t('Tương tác','Interactive'):t('Ảnh Power BI','Power BI screenshot')}</button>
   <button id="cp-expand">${document.fullscreenElement?t('Thoát','Exit'):t('Toàn màn hình','Full screen')}</button></div>
   ${cpDesign?`<img alt="${p.title}" src="assurance-${p.id}.png?v=canvas155">`:`<div class="cp-sheet cp-${concept.style}">
   <div class="cp-top"><div><small>${p.id}　/　${p.scope}</small><h2>${caseTitle(cpIndex)}</h2></div>
   <label>${p.filter} <select>${[...(k===1?['All']:[]),...p.options].map(x=>`<option ${x===choice?'selected':''}>${x}</option>`).join('')}</select></label></div>
   <div class="cp-topic">${english?concept.tag:concept.vn}</div><div class="cp-numbers">${p.cards.map(card).join('')}</div><div class="cp-charts">${concept.charts.map(chart).join('')}</div>
   <div class="cp-table"><table><thead><tr>${p.dims.concat(ms).map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.slice(0,k).concat(ms.map((_,j)=>formatStudy(r[k+j],p.formats[j]))).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`}`
  const active=el.querySelector('[aria-pressed=true]')
  active.parentElement.scrollLeft=active.offsetLeft-30
  paintFinding($('#cp-comment'),english?p.headline:p.vi,english?'Key finding':'Nhận định',p.id,`${english?['Use both rank and calibration diagnostics on an independent sample.','Compare full precision scores with the cutoff before rounding for display.','The aggregate FM12 check cannot reproduce loan-level scores.','Inspect forecast deviations across all ten bands.','Check vintage mix and potential sample overlap.','Compare volume with default rates within each PD band.','A fresh holdout is required after the post-hoc adjustment.','Verify account closure before estimating lifetime risk.'][cpIndex]:p.action}`)

 }
 function step(i){cpIndex=(i+8)%8;cpFilter=undefined;draw()}
 el.onchange=e=>{cpFilter=e.target.value;draw()}
 el.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.index)step(+b.dataset.index)
  if(b.dataset.change)step(cpIndex+Number(b.dataset.change))
  if(b.id==='cp-mode'){cpDesign=!cpDesign;draw()}
  if(b.id==='cp-expand'){if(document.fullscreenElement)document.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen();else el.classList.toggle('cp-wide')}
 }
 el.onfullscreenchange=draw
 el.onkeydown=e=>{if(e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(cpIndex+(e.key==='ArrowRight'?1:-1));el.focus({preventScroll:true})}}
 el.tabIndex=0
 $('.cp-dax input').oninput=e=>document.querySelectorAll('.cp-dax details').forEach(d=>d.hidden=!d.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()))
 draw()
}

function paintFinding(el,raw,label,page,detail=''){
 const en=label==='Key finding'
 const panel=document.createElement('div')
 panel.className='crBrief'
 const body=document.createElement('div')
 body.className='crBody'
 const t=raw.trim().replace(/([^.!?]) (Tôi đề xuất|Tôi sẽ|I would |I recommend )/g,'$1. $2')
 const end=t.search(/[.!?]\s+(?=[A-ZÀ-Ỹ0-9])/u)
 const lead=end>0?t.slice(0,end+1):t
 let tail=end>0?t.slice(end+1).trim():''
 const rec=tail.search(/(?:^|(?<=[.!?]\s))(?:Tôi đề xuất|Tôi sẽ|Nên |Cần kiểm định lại|I would |I recommend )/u)
 if(rec>=0){detail=tail.slice(rec).replace(/^Tôi đề xuất /,'').trim(); detail=detail.charAt(0).toUpperCase()+detail.slice(1);tail=tail.slice(0,rec).trim()}
 function cell(cls,title,str){
  const box=document.createElement('div'),tag=document.createElement('div'),value=document.createElement('div')
  box.className='crCell '+cls+'Box';tag.className='crTag';tag.textContent=title
  value.className=cls
  const pattern=/[+−-]?\d+(?:[.,]\d+)*(?:%|×|x\b| bp[s]?\b|(?= (?:giá trị|ngày đáo hạn|ô|hồ sơ|khoản vay|tuần|ca xấu|dòng)(?:\s|[.,]|$)))|\$[\d.,]+[MBK]?/gu
  let i=0
  for(const m of str.matchAll(pattern)){
   value.append(str.slice(i,m.index))
   const num=document.createElement('span');num.textContent=m[0];value.append(num);i=m.index+m[0].length
  }
  value.append(str.slice(i));box.append(tag,value);body.append(box)
 }
 cell('crLead',en?'Key finding':'Phát hiện chính',lead)
 if(tail)cell('crText',en?'Business context':'Ý nghĩa',tail)
 if(detail)cell('crAction',en?'Next step':'Đề xuất',detail)
 const cells=[...body.children]
 body.style.setProperty('--tracks',cells.map((c,i)=>Math.max(.88,Math.min(1.38,Math.sqrt(c.lastChild.textContent.length/75)*(i===0?1.13:1))).toFixed(2)+'fr').join(' '))
 panel.append(body);el.replaceChildren(panel)
}


;(()=>{const style=document.createElement('style');style.textContent=".finding:not([hidden]),#cp-comment:has(.crBrief){display:block;background:#fff;border:0;padding:0;margin:0;box-shadow:none;border-radius:0;text-align:left}\n.crBrief{box-sizing:border-box;display:flex;align-items:flex-start;gap:18px;padding:23px clamp(18px,3vw,38px) 25px;background:linear-gradient(110deg,#f0faf9 0%,#f7faff 57%,#f2f6fe);border-top:1px solid #d7e8ea;position:relative;font-family:\"Segoe UI\",system-ui,sans-serif;overflow-wrap:anywhere;text-align:left;letter-spacing:normal}\n.crFlag{flex:none;width:44px;height:44px;display:grid;place-items:center;border-radius:14px;color:#087c72;background:#d4f4ee;border:1px solid #bde9df}\n.crBody{max-width:980px;min-width:0}\n.crTag{font:700 12px/1.5 \"Segoe UI\",system-ui,sans-serif;color:#096c65;letter-spacing:.085em;text-transform:uppercase;margin:0 0 5px}\n.crLead{font:650 clamp(18px,1.5vw,22px)/1.4 \"Segoe UI\",system-ui,sans-serif;color:#122c4a;letter-spacing:-.015em;text-wrap:pretty}\n.crLead span{color:#007469;font-weight:750}\n.crText{margin-top:7px;color:#3e5670;font:400 16px/1.58 \"Segoe UI\",system-ui,sans-serif;text-wrap:pretty}\ndialog .finding:not([hidden]){max-height:24dvh;overflow:auto}\ndialog .crBrief{padding:12px 4vw;background:#132a46;border-color:#29415e}\ndialog .crFlag{display:none}\ndialog .crTag,dialog .crLead span{color:#7ae3cf}\ndialog .crLead{color:white;font-size:17px}\ndialog .crText{color:#d6e4f5;font-size:15px;margin-top:3px}\n@media(max-width:660px){.crBrief{padding:17px 16px 20px;gap:0}.crFlag{position:absolute;right:14px;top:12px;width:29px;height:29px;border-radius:9px}.crFlag svg{width:16px}.crTag{margin-bottom:11px}.crLead{font-size:17px}.crText{font-size:15px}}\n";document.head.append(style)})()

;(()=>{const st=document.createElement("style");st.textContent=".finding:not([hidden]),#cp-comment:has(.crBrief){container-type:inline-size;display:block;padding:0;border:0;background:#fff;margin:0;border-radius:0}\n.crBrief,dialog .crBrief{display:block;background:white;padding:0;letter-spacing:normal;overflow-wrap:anywhere;border-top:1px solid #dce5ef;text-align:left}\n.crBody{display:grid;grid-template-columns:var(--tracks);padding:22px 0;max-width:none;gap:0;align-items:stretch}\n.crCell{min-width:0;padding:0 clamp(16px,2cqw,28px);border-left:1px solid #dce5ef}\n.crCell:first-child{border:0}\n.crCell .crTag{display:flex;align-items:center;gap:9px;margin:0 0 8px;font:700 12px/1.5 \"Segoe UI\",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#245678}\n.crTag:before{display:block;content:\"\";width:14px;height:3px;border-radius:3px;background:currentColor}\n.crTextBox .crTag{color:#5953a9}\n.crActionBox .crTag{color:#007567}\n.crCell .crLead,.crCell .crAction,.crCell .crText{margin:0;padding:0;font:400 16px/1.5 \"Segoe UI\",system-ui,sans-serif;letter-spacing:normal;color:#364e67;text-wrap:pretty}\n.crCell .crLead{font-weight:650;color:#132e4a;font-size:17px;line-height:1.42}\n.crCell .crLead span{color:#007569;font-weight:700}\n.crCell .crAction{color:#174c4a;font-weight:500}\n.crBody .crContext{grid-column:1/-1;border-top:1px solid #dce5ef;padding:11px 0 0;margin:17px 2cqw -5px;font:400 14px/1.5 \"Segoe UI\",system-ui,sans-serif;color:#53677d}\ndialog .crBody{padding:14px 0}\ndialog .finding:not([hidden]){max-height:36dvh;overflow:auto}\ndialog .crBrief{border-top:0}\n@container(max-width:780px){\n .crBody,dialog .crBody{grid-template-columns:1fr;padding:16px 18px;gap:13px}\n .crCell{padding:0;border:0}\n .crCell .crTag{margin-bottom:4px;font-size:11px}\n .crCell .crLead,.crCell .crText,.crCell .crAction{font-size:15px}\n .crBody .crContext{margin:0;font-size:13px}\n}\n";document.head.append(st)})();
