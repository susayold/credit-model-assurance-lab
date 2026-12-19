const caseTitle=i=>english?creditStudy[i].title:['AUC và xác suất vỡ nợ','Ảnh hưởng của ngưỡng rà soát','Hiệu chỉnh theo thời gian','Sai lệch theo nhóm điểm','Khả năng áp dụng thẻ điểm','Tập trung rủi ro theo PD','Hiệu chỉnh trên năm 2014','Rủi ro khi thiếu kết quả'][i]
function chapterLinks(){
 return '<div class="cp-links"><a href="#studies"><small>MODEL RISK</small><h2>'+t('Thẩm định mô hình tín dụng','Credit model validation')+'</h2>'+t('Từ chất lượng xếp hạng đến khả năng áp dụng','From ranking to population transfer')+' ↗</a><a href="#report"><small>POWER BI</small><h2>'+t('Báo cáo bổ sung','Supplementary report')+'</h2>'+t('8 trang và 53 công thức DAX','8 pages and 53 DAX measures')+' ↗</a></div>'
}
function assuranceStudies(){
 return '<div class="cp-text"><small>MODEL ASSURANCE LAB</small><h1>'+t('Có nên dùng mô hình để quyết định tín dụng?','Is the score fit for credit decisions?')+'</h1><p>'+t('Tôi đánh giá khả năng xếp hạng, độ chính xác của xác suất và tác động khi đặt ngưỡng. Các mẫu UCI, thế chấp, LendingClub và Bondora có định nghĩa sự kiện riêng. Tôi giữ mô hình ở phạm vi nghiên cứu vì chưa có thẩm định độc lập trên danh mục triển khai.','I assessed discrimination, calibration and threshold impact on distinct UCI, mortgage, LendingClub and Bondora samples. I recommend research use only pending independent validation on the target portfolio.')+'</p>'+
 creditStudy.map((p,i)=>'<article><small>'+p.scope+'</small><h2>'+caseTitle(i)+'</h2><p>'+(english?p.headline:p.vi+' '+p.action)+'</p><a href="#report" data-study="'+i+'">'+t('Mở phân tích','Explore analysis')+' ↗</a>　<a href="'+p.source+'">'+t('Dữ liệu tổng hợp','Source aggregates')+' ↗</a></article>').join('')+
 '<article><h2>'+t('Giới hạn khi chuyển mô hình','Transfer limitations')+'</h2><p>'+t('Tôi đối chiếu 71 mục trên 14 đặc trưng của thẻ điểm do Daksh Balai công bố. Sai lệch tối đa 0,0498 điểm nằm trong mức làm tròn. Với 400.170 khoản chung giữa hai bản Bondora, ngày vỡ nợ muộn nhất giữ nguyên. Cần xác nhận phạm vi cập nhật trước khi diễn giải số ca mới bằng 0.','I checked 71 entries across 14 features in the published Daksh Balai scorecard. A maximum discrepancy of 0.0498 points is within rounding tolerance. Two Bondora releases share 400,170 loans and the same latest default date. Verify the refresh before interpreting zero new defaults.')+'</p><a href="'+repo+'/blob/main/validation_committee.md">Scorecard ↗</a>　<a href="'+repo+'/blob/main/snapshot_review.md">Bondora ↗</a></article></div>'
}

let cpIndex=0,cpFilter,cpDesign=false
document.addEventListener('click',event=>{
 const target=event.target.closest('[data-study]')
 if(target){cpIndex=+target.dataset.study;cpFilter=undefined;cpDesign=false}
})
function reportShell(){
 return `<div class="cp-text"><small>MODEL ASSURANCE　/　POWER BI</small><h1>${t("Thẩm định mô hình tín dụng","Credit model validation")}</h1>
 <p>${t("Tôi lập trình bản tương tác để minh họa báo cáo Power BI bằng dữ liệu tổng hợp. Tab Ảnh mẫu hiển thị thiết kế dự kiến. Để xem báo cáo trong Power BI Desktop, bạn có thể","I built this interactive web preview from the study aggregates. Design previews show the planned layouts. To inspect the report in Power BI Desktop, you can")} <a href="mailto:nguyen28052005@gmail.com?subject=Model%20Assurance%20PBIX">${t("xin file PBIX qua email","request the PBIX by email")} ↗</a>.</p></div>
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
  function chart([title,...js]){
   const max=Math.max(...rows.flatMap(r=>js.map(j=>r[k+j])))||1
   return `<div class="cp-chart"><b>${title}</b><div class="cp-key">${js.map((j,i)=>`<span class="tone${i}">● ${ms[j]}</span>`).join('')}</div>
    ${rows.map(r=>`<div class="cp-bar"><span>${r[0]}</span><div>${js.map((j,i)=>`<div title="${ms[j]} · ${formatStudy(r[k+j],p.formats[j])}"><i class="tone${i}" style="width:${Math.max(0,100*r[k+j]/max)}%"></i></div>`).join('')}</div><span>${js.map(j=>formatStudy(r[k+j],p.formats[j])).join(' / ')}</span></div>`).join('')}</div>`
  }
  el.innerHTML=`<div class="cp-tabs">${creditStudy.map((a,i)=>`<button data-index="${i}" aria-pressed="${i===cpIndex}">${a.id} · ${caseTitle(i)}</button>`).join('')}</div>
   <div class="cp-actions"><button data-change="-1" aria-label="Previous">←</button>${p.id} / 08<button data-change="1" aria-label="Next">→</button>
   <button id="cp-mode">${cpDesign?t('Tương tác','Interactive'):t('Ảnh mẫu','Design preview')}</button>
   <button id="cp-expand">${document.fullscreenElement?t('Thoát','Exit'):t('Toàn màn hình','Full screen')}</button></div>
   ${cpDesign?`<img alt="${p.title}" src="assurance-${p.id}.png">`:`<div class="cp-sheet">
   <div class="cp-top"><div><small>${p.id}　/　${p.scope}</small><h2>${caseTitle(cpIndex)}</h2></div>
   <label>${p.filter} <select>${[...(k===1?['All']:[]),...p.options].map(x=>`<option ${x===choice?'selected':''}>${x}</option>`).join('')}</select></label></div>
   <div class="cp-numbers">${p.cards.map(card).join('')}</div><div class="cp-charts">${p.charts.map(chart).join('')}</div>
   <div class="cp-table"><table><thead><tr>${p.dims.concat(ms).map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.slice(0,k).concat(ms.map((_,j)=>formatStudy(r[k+j],p.formats[j]))).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`}`
  const active=el.querySelector('[aria-pressed=true]')
  active.parentElement.scrollLeft=active.offsetLeft-30
  $('#cp-comment').innerHTML=`<small>${t('NHẬN ĐỊNH TRÊN MẪU GỐC','ORIGINAL STUDY FINDING')}　/　${p.id}</small><h2>${english?p.headline:p.vi}</h2><p>${english?['Use both rank and calibration diagnostics on an independent sample.','Compare full precision scores with the cutoff before rounding for display.','The aggregate FM12 check cannot reproduce loan-level scores.','Inspect forecast deviations across all ten bands.','Check vintage mix and potential sample overlap.','Compare volume with default rates within each PD band.','A fresh holdout is required after the post-hoc adjustment.','Verify account closure before estimating lifetime risk.'][cpIndex]:p.action}</p><a href="${p.source}">${t('Nguồn dữ liệu','Source aggregates')} ↗</a>`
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
