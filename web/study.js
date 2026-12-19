const creditStudy=[
 {
  "title": "Can ranking conceal a PD shift?",
  "scope": "UCI 350   /   DEVELOPMENT SAMPLE",
  "src": "release/impact",
  "dims": [
   "Treatment"
  ],
  "metrics": [
   "Accounts",
   "Observed",
   "Expected",
   "OE",
   "AUC",
   "Brier",
   "Slope",
   "Intercept"
  ],
  "rows": [
   [
    "Baseline",
    6017,
    1305,
    1302.33361544046,
    1.002,
    0.72351,
    0.145264,
    1.0616,
    0.0738
   ],
   [
    "Half odds",
    6017,
    1305,
    777.9826418463647,
    1.6774,
    0.72351,
    0.156136,
    1.0616,
    0.8097
   ],
   [
    "Tree",
    6017,
    1305,
    1288.8230766715178,
    1.0126,
    0.76254,
    0.137179,
    0.9451,
    -0.0424
   ]
  ],
  "charts": [
   [
    "Observed vs forecast",
    1,
    2
   ],
   [
    "Ranking · AUC",
    4
   ]
  ],
  "cards": [
   0,
   1,
   4
  ],
  "vi": "Khi giảm một nửa odds, AUC vẫn là 0,7235 nhưng O/E tăng từ 1,002 lên 1,677. Mô hình xếp hạng giống nhau vẫn có thể dự báo thiếu.",
  "headline": "Halving odds leaves AUC unchanged but raises O/E to 1.677. Validate calibration separately.",
  "action": "Đối chiếu cả ba phương pháp trên cùng 6.017 hồ sơ. Mặc định thẻ AUC là của mô hình gốc. Không cộng các phương pháp.",
  "id": "01",
  "layout": "wide",
  "filter": "Treatment",
  "options": [
   "Baseline",
   "Half odds",
   "Tree"
  ],
  "default": "All",
  "source": "https://github.com/susayold/credit-model-assurance-lab/blob/bb52f46/release/impact.json",
  "formats": [
   "#,0",
   "#,0",
   "#,0.00",
   "0.000",
   "0.0000",
   "0.000000",
   "0.0000",
   "0.0000"
  ],
  "anchor": "Baseline",
  "ratios": {},
  "dax": {
   "Ranking Accounts": "VAR pick = SELECTEDVALUE('Ranking'[Treatment], \"Baseline\") RETURN CALCULATE(MAX('Ranking'[Input Ranking Accounts]), 'Ranking'[Treatment] = pick)",
   "Ranking Observed": "VAR pick = SELECTEDVALUE('Ranking'[Treatment], \"Baseline\") RETURN CALCULATE(MAX('Ranking'[Input Ranking Observed]), 'Ranking'[Treatment] = pick)",
   "Ranking Expected": "VAR pick = SELECTEDVALUE('Ranking'[Treatment], \"Baseline\") RETURN CALCULATE(MAX('Ranking'[Input Ranking Expected]), 'Ranking'[Treatment] = pick)",
   "Ranking OE": "VAR pick = SELECTEDVALUE('Ranking'[Treatment], \"Baseline\") RETURN CALCULATE(MAX('Ranking'[Input Ranking OE]), 'Ranking'[Treatment] = pick)",
   "Ranking AUC": "VAR pick = SELECTEDVALUE('Ranking'[Treatment], \"Baseline\") RETURN CALCULATE(MAX('Ranking'[Input Ranking AUC]), 'Ranking'[Treatment] = pick)",
   "Ranking Brier": "VAR pick = SELECTEDVALUE('Ranking'[Treatment], \"Baseline\") RETURN CALCULATE(MAX('Ranking'[Input Ranking Brier]), 'Ranking'[Treatment] = pick)",
   "Ranking Slope": "VAR pick = SELECTEDVALUE('Ranking'[Treatment], \"Baseline\") RETURN CALCULATE(MAX('Ranking'[Input Ranking Slope]), 'Ranking'[Treatment] = pick)",
   "Ranking Intercept": "VAR pick = SELECTEDVALUE('Ranking'[Treatment], \"Baseline\") RETURN CALCULATE(MAX('Ranking'[Input Ranking Intercept]), 'Ranking'[Treatment] = pick)"
  }
 },
 {
  "title": "Review volume at the cutoff",
  "scope": "UCI 350   /   DISPLAY PRECISION",
  "src": "release/impact",
  "dims": [
   "Cutoff"
  ],
  "metrics": [
   "Extra flags",
   "Extra events",
   "Extra rate",
   "Before",
   "After",
   "Events after",
   "Capture rate"
  ],
  "rows": [
   [
    "10%",
    78,
    8,
    0.10256410256410256,
    5020,
    5098,
    1216,
    0.9318007662835249
   ],
   [
    "15%",
    70,
    6,
    0.08571428571428572,
    3801,
    3871,
    1020,
    0.7816091954022989
   ],
   [
    "20%",
    101,
    7,
    0.06930693069306931,
    2894,
    2995,
    946,
    0.724904214559387
   ],
   [
    "25%",
    101,
    28,
    0.27722772277227725,
    1309,
    1410,
    692,
    0.5302681992337165
   ],
   [
    "30%",
    16,
    6,
    0.375,
    1149,
    1165,
    609,
    0.4666666666666667
   ]
  ],
  "charts": [
   [
    "Additional reviews vs observed events",
    0,
    1
   ],
   [
    "Share of events captured",
    6
   ]
  ],
  "cards": [
   0,
   1,
   2
  ],
  "vi": "Cùng thêm 101 hồ sơ nhưng ở ngưỡng 20% có 7 trường hợp xấu, còn ở ngưỡng 25% có 28. Nên so sánh xác suất trước khi làm tròn.",
  "headline": "Both cutoffs add 101 reviews. Only seven additional events appear at 20% versus 28 at 25%.",
  "action": "Chọn từng ngưỡng để xem tỷ lệ xấu của nhóm bổ sung. Thẻ mặc định dùng ngưỡng 20%.",
  "id": "02",
  "layout": "rail",
  "filter": "Cutoff",
  "options": [
   "10%",
   "15%",
   "20%",
   "25%",
   "30%"
  ],
  "default": "All",
  "source": "https://github.com/susayold/credit-model-assurance-lab/blob/bb52f46/release/impact.json",
  "formats": [
   "#,0",
   "#,0",
   "0.00%",
   "#,0",
   "#,0",
   "#,0",
   "0.00%"
  ],
  "anchor": "20%",
  "ratios": {},
  "dax": {
   "Threshold Extra flags": "VAR pick = SELECTEDVALUE('Threshold'[Cutoff], \"20%\") RETURN CALCULATE(MAX('Threshold'[Input Threshold Extra flags]), 'Threshold'[Cutoff] = pick)",
   "Threshold Extra events": "VAR pick = SELECTEDVALUE('Threshold'[Cutoff], \"20%\") RETURN CALCULATE(MAX('Threshold'[Input Threshold Extra events]), 'Threshold'[Cutoff] = pick)",
   "Threshold Extra rate": "VAR pick = SELECTEDVALUE('Threshold'[Cutoff], \"20%\") RETURN CALCULATE(MAX('Threshold'[Input Threshold Extra rate]), 'Threshold'[Cutoff] = pick)",
   "Threshold Before": "VAR pick = SELECTEDVALUE('Threshold'[Cutoff], \"20%\") RETURN CALCULATE(MAX('Threshold'[Input Threshold Before]), 'Threshold'[Cutoff] = pick)",
   "Threshold After": "VAR pick = SELECTEDVALUE('Threshold'[Cutoff], \"20%\") RETURN CALCULATE(MAX('Threshold'[Input Threshold After]), 'Threshold'[Cutoff] = pick)",
   "Threshold Events after": "VAR pick = SELECTEDVALUE('Threshold'[Cutoff], \"20%\") RETURN CALCULATE(MAX('Threshold'[Input Threshold Events after]), 'Threshold'[Cutoff] = pick)",
   "Threshold Capture rate": "VAR pick = SELECTEDVALUE('Threshold'[Cutoff], \"20%\") RETURN CALCULATE(MAX('Threshold'[Input Threshold Capture rate]), 'Threshold'[Cutoff] = pick)"
  }
 },
 {
  "title": "Mortgage calibration over time",
  "scope": "FM12   /   AGGREGATE VALIDATION",
  "src": "fm12_intake",
  "dims": [
   "Sample"
  ],
  "metrics": [
   "Accounts",
   "Observed",
   "Expected",
   "OE",
   "AUC",
   "Brier",
   "Constant Brier"
  ],
  "rows": [
   [
    "OOS test",
    232515,
    596,
    597.2476037605483,
    0.997911077829877,
    0.7262598423408126,
    0.0025514544699757457,
    0.002556705137097633
   ],
   [
    "OOT test",
    352788,
    926,
    1037.261044873402,
    0.8927357337641255,
    0.7414562917749035,
    0.002612949971398284,
    0.0026179207255153823
   ]
  ],
  "charts": [
   [
    "Defaults vs forecast",
    1,
    2
   ],
   [
    "Brier score vs prevalence",
    5,
    6
   ]
  ],
  "cards": [
   1,
   2,
   3
  ],
  "vi": "Tập kiểm định muộn hơn có 926 sự kiện so với dự báo 1.037. O/E bằng 0,893 với khoảng xấp xỉ 95% từ 0,837 đến 0,952.",
  "headline": "Later O/E of 0.893 falls below one. Check calibration on a fresh sample before transfer.",
  "action": "Tách riêng FM12 khỏi nghiên cứu UCI. Chỉ có thể kiểm tra số tổng hợp của bên cung cấp.",
  "id": "03",
  "layout": "wide",
  "filter": "Sample",
  "options": [
   "OOS test",
   "OOT test"
  ],
  "default": "All",
  "source": "https://github.com/susayold/credit-model-assurance-lab/blob/bb52f46/fm12_intake.json",
  "formats": [
   "#,0",
   "#,0",
   "#,0.00",
   "0.000",
   "0.0000",
   "0.000000",
   "0.000000"
  ],
  "anchor": null,
  "ratios": {
   "3": [
    1,
    2
   ]
  },
  "dax": {
   "Mortgages Accounts": "SUM('Mortgages'[Input Mortgages Accounts])",
   "Mortgages Observed": "SUM('Mortgages'[Input Mortgages Observed])",
   "Mortgages Expected": "SUM('Mortgages'[Input Mortgages Expected])",
   "Mortgages OE": "DIVIDE(SUM('Mortgages'[Input Mortgages Observed]), SUM('Mortgages'[Input Mortgages Expected]))",
   "Mortgages AUC": "SELECTEDVALUE('Mortgages'[Input Mortgages AUC])",
   "Mortgages Brier": "SELECTEDVALUE('Mortgages'[Input Mortgages Brier])",
   "Mortgages Constant Brier": "SELECTEDVALUE('Mortgages'[Input Mortgages Constant Brier])"
  }
 },
 {
  "title": "Calibration across score bands",
  "scope": "MORTGAGES   /   2021Q2   /   FOUR-MONTH D3+",
  "src": "bands_v3",
  "dims": [
   "Band"
  ],
  "metrics": [
   "Fit count",
   "Accounts",
   "Observed",
   "Expected",
   "OE",
   "Bad rate"
  ],
  "rows": [
   [
    "B01",
    91324,
    179012,
    104,
    90.68192926503156,
    1.1468657630347099,
    0.0005809666391079928
   ],
   [
    "B02",
    91331,
    100452,
    63,
    63.97662902031948,
    0.984734597066543,
    0.0006271652132361725
   ],
   [
    "B03",
    91327,
    90599,
    56,
    64.5364512635282,
    0.86772667079771,
    0.000618108367642027
   ],
   [
    "B04",
    91377,
    88928,
    54,
    69.80321814031274,
    0.7736033013757848,
    0.0006072328175602735
   ],
   [
    "B05",
    91142,
    87142,
    77,
    75.07626097587583,
    1.0256237990427137,
    0.0008836152486745772
   ],
   [
    "B06",
    91343,
    86676,
    54,
    82.06373057587561,
    0.6580251667948722,
    0.0006230098297106465
   ],
   [
    "B07",
    91249,
    87970,
    53,
    92.3851530852676,
    0.5736852538533246,
    0.0006024781175400705
   ],
   [
    "B08",
    91300,
    84840,
    73,
    100.60942741999031,
    0.7255781279349123,
    0.0008604431871758604
   ],
   [
    "B09",
    91304,
    81940,
    73,
    114.93440368073799,
    0.6351448971082465,
    0.0008908957773980961
   ],
   [
    "B10",
    91284,
    68636,
    931,
    991.7169353066022,
    0.9387759418590238,
    0.013564310274491521
   ]
  ],
  "charts": [
   [
    "Events by band",
    2,
    3
   ],
   [
    "Observed / expected",
    4
   ]
  ],
  "cards": [
   1,
   2,
   4
  ],
  "vi": "Nhóm cao nhất có 931 trong 1.538 sự kiện. Nhóm thấp nhất lại có 104 sự kiện so với dự báo 90,68.",
  "headline": "Band 10 contains 931 events. Band 1 exceeds its forecast despite aggregate overprediction.",
  "action": "Đối chiếu mười nhóm trước khi điều chỉnh mức PD chung. Mẫu không trùng định nghĩa với FM12.",
  "id": "04",
  "layout": "trend",
  "filter": "Band",
  "options": [
   "B01",
   "B02",
   "B03",
   "B04",
   "B05",
   "B06",
   "B07",
   "B08",
   "B09",
   "B10"
  ],
  "default": "All",
  "source": "https://github.com/susayold/credit-model-assurance-lab/blob/bb52f46/bands_v3.json",
  "formats": [
   "#,0",
   "#,0",
   "#,0",
   "#,0.00",
   "0.000",
   "0.00%"
  ],
  "anchor": null,
  "ratios": {
   "4": [
    2,
    3
   ],
   "5": [
    2,
    1
   ]
  },
  "dax": {
   "Calibration Fit count": "SUM('Calibration'[Input Calibration Fit count])",
   "Calibration Accounts": "SUM('Calibration'[Input Calibration Accounts])",
   "Calibration Observed": "SUM('Calibration'[Input Calibration Observed])",
   "Calibration Expected": "SUM('Calibration'[Input Calibration Expected])",
   "Calibration OE": "DIVIDE(SUM('Calibration'[Input Calibration Observed]), SUM('Calibration'[Input Calibration Expected]))",
   "Calibration Bad rate": "DIVIDE(SUM('Calibration'[Input Calibration Observed]), SUM('Calibration'[Input Calibration Accounts]))"
  }
 },
 {
  "title": "Does the scorecard transfer?",
  "scope": "LENDINGCLUB   /   CLOSED 36-MONTH LOANS",
  "src": "lc_input",
  "dims": [
   "Vintage"
  ],
  "metrics": [
   "Loans",
   "Observed",
   "Expected",
   "AUC",
   "Brier",
   "OE"
  ],
  "rows": [
   [
    "2012",
    40187,
    5367,
    7546.984750531827,
    0.5935889110886439,
    0.11836817907027858,
    0.711144937668225
   ],
   [
    "2013",
    91783,
    11074,
    16821.892677059957,
    0.5923388764796391,
    0.11008733441412019,
    0.6583088010721666
   ],
   [
    "2014",
    147160,
    19620,
    26966.718114977182,
    0.5972368046034447,
    0.1173391460352863,
    0.7275635068511784
   ]
  ],
  "charts": [
   [
    "Observed vs forecast charge-offs",
    1,
    2
   ],
   [
    "Observed / expected",
    5
   ]
  ],
  "cards": [
   0,
   1,
   5
  ],
  "vi": "Trên 279.130 khoản, chỉ có 36.061 sự kiện so với khoảng 51.336 dự báo. Tái lập đúng cách tính điểm chưa đủ để đưa mô hình sang danh mục khác.",
  "headline": "Across 279,130 loans the scorecard predicts about 51,336 events versus 36,061 observed.",
  "action": "Đối chiếu từng năm và tình trạng hoàn tất hợp đồng. Mẫu có thể còn chồng lấn với dữ liệu công bố.",
  "id": "05",
  "layout": "rail",
  "filter": "Vintage",
  "options": [
   "2012",
   "2013",
   "2014"
  ],
  "default": "All",
  "source": "https://github.com/susayold/credit-model-assurance-lab/blob/bb52f46/lc_input.json",
  "formats": [
   "#,0",
   "#,0",
   "#,0.00",
   "0.0000",
   "0.000000",
   "0.000"
  ],
  "anchor": null,
  "ratios": {
   "5": [
    1,
    2
   ]
  },
  "dax": {
   "Vintage Loans": "SUM('Vintage'[Input Vintage Loans])",
   "Vintage Observed": "SUM('Vintage'[Input Vintage Observed])",
   "Vintage Expected": "SUM('Vintage'[Input Vintage Expected])",
   "Vintage AUC": "SELECTEDVALUE('Vintage'[Input Vintage AUC])",
   "Vintage Brier": "SELECTEDVALUE('Vintage'[Input Vintage Brier])",
   "Vintage OE": "DIVIDE(SUM('Vintage'[Input Vintage Observed]), SUM('Vintage'[Input Vintage Expected]))"
  }
 },
 {
  "title": "Risk concentration by PD band",
  "scope": "LENDINGCLUB   /   FROZEN SCORECARD",
  "src": "lc_input",
  "dims": [
   "PD band"
  ],
  "metrics": [
   "Loans",
   "Observed",
   "Expected",
   "AUC",
   "Brier",
   "OE",
   "Bad rate"
  ],
  "rows": [
   [
    "01 to 8%",
    6533,
    328,
    459.0600919754336,
    0.5183125822998762,
    0.048110123459145525,
    0.7145034075790513,
    0.05020664319608143
   ],
   [
    "02 to 12%",
    43334,
    3569,
    4474.882755142267,
    0.5278170747960744,
    0.07597098662492371,
    0.7975627955612287,
    0.0823602713804403
   ],
   [
    "03 to 18%",
    103010,
    11622,
    15426.611122697252,
    0.5315065100670389,
    0.10137589478496341,
    0.7533734990506432,
    0.11282399767012911
   ],
   [
    "04 to 25%",
    78926,
    11534,
    16625.233349951144,
    0.5229930631047709,
    0.12894160047740294,
    0.693764698348363,
    0.1461368877176089
   ],
   [
    "05 to 35%",
    40076,
    7371,
    11556.181648960861,
    0.5250875834884396,
    0.16103941668118932,
    0.6378404410649606,
    0.1839255414712047
   ],
   [
    "06 >35%",
    7251,
    1637,
    2793.6265738420116,
    0.5331646992998349,
    0.199808997714004,
    0.585976671086956,
    0.22576196386705283
   ]
  ],
  "charts": [
   [
    "Loan volume and events",
    0,
    1
   ],
   [
    "Observed bad rate",
    6
   ]
  ],
  "cards": [
   0,
   1,
   6
  ],
  "vi": "Nhóm điểm trên 35% có 1.637 sự kiện trong 7.251 khoản vay. Dự báo khoảng 2.794 sự kiện cho nhóm này.",
  "headline": "The highest PD band records 1,637 events versus about 2,794 expected. Revisit the risk scale.",
  "action": "Chọn từng nhóm để phân biệt quy mô danh mục và tỷ lệ xấu. Không lấy trung bình đơn giản các tỷ lệ.",
  "id": "06",
  "layout": "wide",
  "filter": "PD band",
  "options": [
   "01 to 8%",
   "02 to 12%",
   "03 to 18%",
   "04 to 25%",
   "05 to 35%",
   "06 >35%"
  ],
  "default": "All",
  "source": "https://github.com/susayold/credit-model-assurance-lab/blob/bb52f46/lc_input.json",
  "formats": [
   "#,0",
   "#,0",
   "#,0.00",
   "0.0000",
   "0.000000",
   "0.000",
   "0.00%"
  ],
  "anchor": null,
  "ratios": {
   "5": [
    1,
    2
   ],
   "6": [
    1,
    0
   ]
  },
  "dax": {
   "RiskBands Loans": "SUM('RiskBands'[Input RiskBands Loans])",
   "RiskBands Observed": "SUM('RiskBands'[Input RiskBands Observed])",
   "RiskBands Expected": "SUM('RiskBands'[Input RiskBands Expected])",
   "RiskBands AUC": "SELECTEDVALUE('RiskBands'[Input RiskBands AUC])",
   "RiskBands Brier": "SELECTEDVALUE('RiskBands'[Input RiskBands Brier])",
   "RiskBands OE": "DIVIDE(SUM('RiskBands'[Input RiskBands Observed]), SUM('RiskBands'[Input RiskBands Expected]))",
   "RiskBands Bad rate": "DIVIDE(SUM('RiskBands'[Input RiskBands Observed]), SUM('RiskBands'[Input RiskBands Loans]))"
  }
 },
 {
  "title": "What changed after recalibration?",
  "scope": "LENDINGCLUB   /   2014 POST-HOC CHECK",
  "src": "lc_input",
  "dims": [
   "Version"
  ],
  "metrics": [
   "Loans",
   "Observed",
   "Expected",
   "AUC",
   "Brier",
   "OE"
  ],
  "rows": [
   [
    "Original",
    147160,
    19620,
    26966.718114977182,
    0.5972368046034447,
    0.1173391460352863,
    0.7275635068511784
   ],
   [
    "Recalibrated",
    147160,
    19620,
    18173.581743590832,
    0.5972368046034447,
    0.11421119788256061,
    1.0795890582724161
   ]
  ],
  "charts": [
   [
    "Events vs forecast",
    1,
    2
   ],
   [
    "Brier score",
    4
   ]
  ],
  "cards": [
   1,
   2,
   5
  ],
  "vi": "Hiệu chỉnh trên 2012–2013 đưa O/E năm 2014 từ 0,728 lên 1,080. Brier cải thiện nhưng thứ hạng giữ nguyên.",
  "headline": "Recalibration moves 2014 O/E from 0.728 to 1.080. The same loans appear in both versions.",
  "action": "Đây là thử nghiệm sau khi đã xem kết quả. Thẻ mặc định dùng mô hình đã hiệu chỉnh. Cần một mẫu mới để xác nhận.",
  "id": "07",
  "layout": "wide",
  "filter": "Version",
  "options": [
   "Original",
   "Recalibrated"
  ],
  "default": "All",
  "source": "https://github.com/susayold/credit-model-assurance-lab/blob/bb52f46/lc_input.json",
  "formats": [
   "#,0",
   "#,0",
   "#,0.00",
   "0.0000",
   "0.000000",
   "0.000"
  ],
  "anchor": "Recalibrated",
  "ratios": {},
  "dax": {
   "Adjustment Loans": "VAR pick = SELECTEDVALUE('Adjustment'[Version], \"Recalibrated\") RETURN CALCULATE(MAX('Adjustment'[Input Adjustment Loans]), 'Adjustment'[Version] = pick)",
   "Adjustment Observed": "VAR pick = SELECTEDVALUE('Adjustment'[Version], \"Recalibrated\") RETURN CALCULATE(MAX('Adjustment'[Input Adjustment Observed]), 'Adjustment'[Version] = pick)",
   "Adjustment Expected": "VAR pick = SELECTEDVALUE('Adjustment'[Version], \"Recalibrated\") RETURN CALCULATE(MAX('Adjustment'[Input Adjustment Expected]), 'Adjustment'[Version] = pick)",
   "Adjustment AUC": "VAR pick = SELECTEDVALUE('Adjustment'[Version], \"Recalibrated\") RETURN CALCULATE(MAX('Adjustment'[Input Adjustment AUC]), 'Adjustment'[Version] = pick)",
   "Adjustment Brier": "VAR pick = SELECTEDVALUE('Adjustment'[Version], \"Recalibrated\") RETURN CALCULATE(MAX('Adjustment'[Input Adjustment Brier]), 'Adjustment'[Version] = pick)",
   "Adjustment OE": "VAR pick = SELECTEDVALUE('Adjustment'[Version], \"Recalibrated\") RETURN CALCULATE(MAX('Adjustment'[Input Adjustment OE]), 'Adjustment'[Version] = pick)"
  }
 },
 {
  "title": "How missing outcomes affect PD",
  "scope": "BONDORA   /   ORIGINAL MATURITY WINDOW",
  "src": "monitor5_results",
  "dims": [
   "Status"
  ],
  "metrics": [
   "Loans",
   "Open cases",
   "Observed rate",
   "Upper stress",
   "Open share",
   "After term"
  ],
  "rows": [
   [
    "current",
    23990,
    10060,
    0.11829929137140476,
    0.5376406836181742,
    0.4193413922467695,
    2123
   ],
   [
    "overdue",
    3097,
    633,
    0.43590571520826604,
    0.6402970616725864,
    0.2043913464643203,
    334
   ]
  ],
  "charts": [
   [
    "Observed vs extreme assumption",
    2,
    3
   ],
   [
    "Unresolved share",
    4
   ]
  ],
  "cards": [
   0,
   1,
   4
  ],
  "vi": "Ở nhóm đúng hạn, tỷ lệ quan sát là 11,83%. Nếu toàn bộ trường hợp thiếu trạng thái cuối kỳ đều vỡ nợ, mức cực đoan là 53,76%.",
  "headline": "The upper stress assumes every unresolved case defaults. It is a sensitivity test, not a confidence interval.",
  "action": "Kiểm tra nguồn cập nhật và hồ sơ chưa đóng trước khi dùng tỷ lệ vỡ nợ. Xem thêm monitor5_input.json.",
  "id": "08",
  "layout": "rail",
  "filter": "Status",
  "options": [
   "current",
   "overdue"
  ],
  "default": "All",
  "source": "https://github.com/susayold/credit-model-assurance-lab/blob/bb52f46/monitor5_results.json",
  "formats": [
   "#,0",
   "#,0",
   "0.00%",
   "0.00%",
   "0.00%",
   "#,0"
  ],
  "anchor": null,
  "ratios": {
   "4": [
    1,
    0
   ]
  },
  "dax": {
   "Endpoints Loans": "SUM('Endpoints'[Input Endpoints Loans])",
   "Endpoints Open cases": "SUM('Endpoints'[Input Endpoints Open cases])",
   "Endpoints Observed rate": "SELECTEDVALUE('Endpoints'[Input Endpoints Observed rate])",
   "Endpoints Upper stress": "SELECTEDVALUE('Endpoints'[Input Endpoints Upper stress])",
   "Endpoints Open share": "DIVIDE(SUM('Endpoints'[Input Endpoints Open cases]), SUM('Endpoints'[Input Endpoints Loans]))",
   "Endpoints After term": "SUM('Endpoints'[Input Endpoints After term])"
  }
 }
]