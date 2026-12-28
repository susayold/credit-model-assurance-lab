"use strict";
const $ = (s) => document.querySelector(s),
  { study: d, http: h, gates, findings } = LAB,
  repo = "https://github.com/susayold/credit-model-assurance-lab",
  source = repo + "/blob/" + d.commit + "/",
  run = repo + "/actions/runs/" + d.run;
const defaults = {
  lang: "vi",
  case: "round",
  cut: "20",
  minutes: "15",
  sample: "199",
  filter: "all",
  finding: "V07",
  metric: "oe",
};
let s, page, gate, study, control, cell, english;
const t = (a, b) => (english ? b : a),
  num = (v, n = 0) =>
    v == null
      ? "—"
      : v.toLocaleString(english ? "en-US" : "vi-VN", {
          minimumFractionDigits: n,
          maximumFractionDigits: n,
        }),
  pct = (v, n = 2) => num(v * 100, n) + "%",
  signed = (v) => (v > 0 ? "+" : "") + num(v);
const labels = () => ({
  home: t("Tổng quan", "Overview"),
  compare: t("So sánh", "Compare"),
  api: "API",
  impact: t("Tác động", "Impact"),
  findings: t("Phát hiện", "Findings"),
  release: t("Phát hành", "Release"),
  studies: t("Thẩm định tín dụng", "Credit validation"),
  report: "Power BI",
  proof: t("Tài liệu", "Evidence"),
});
const cases = () => ({
  clean: t("Bản chuẩn", "Baseline"),
  round: t("Làm tròn trước khi gắn cờ", "Premature rounding"),
  odds: t("Chia đôi odds", "Halved odds"),
  feed: t("PAY_0 bị gán 0", "PAY_0 zeroed"),
  mapping: t("Đảo thứ tự biến", "Reversed features"),
  version: t("Sai phiên bản", "Stale version"),
  reasons: t("Sai mã lý do", "Wrong reasons"),
  leak: t("Trùng lịch sử giữa các tập", "Fold overlap"),
  restore: t("Đã khôi phục", "Restored build"),
});
const checks = () => ({
  identity: t("Phiên bản và mã băm", "Version & digest"),
  schema: t("Thứ tự biến", "Feature order"),
  partition: t("Phân tách mẫu", "Sample separation"),
  probability: t("Đối chiếu xác suất", "Probability parity"),
  flags: t("Cờ rà soát", "Review flags"),
  reasons: t("Mã lý do", "Reason order"),
  performance: t("Tái tạo chỉ số", "Metric reproduction"),
  contract: t("Định dạng và gọi lặp", "Contract & replay"),
});
function description() {
  return {
    clean: t(
      "Bản chuẩn khớp kết quả đối chiếu. Dữ liệu Đài Loan chưa đủ để áp dụng tại thị trường khác.",
      "Baseline matches the reference. This Taiwan sample does not establish transferability.",
    ),
    round: t(
      "Lỗi làm tròn được tạo có chủ đích. Xác suất trả về vẫn đúng nhưng làm tròn trước khi so với ngưỡng khiến một số hồ sơ bị gắn cờ sai.",
      "A rounding defect was introduced for this test. Scores still match, but rounding before the cutoff check changes review flags.",
    ),
    odds: t(
      "Chia đôi odds giữ nguyên thứ tự rủi ro nhưng làm tổng số sự kiện dự báo giảm.",
      "Halving odds preserves ranking while lowering the expected event count.",
    ),
    feed:
      t("Tỷ lệ PAY_0 bằng 0 tăng từ ", "Zero PAY_0 share rises from ") +
      pct(d.zero_rate) +
      t(
        " lên 100%. Chỉ so với mô hình cây gốc.",
        " to 100%. Compare only with the clean tree model.",
      ),
    mapping: t(
      "Đảo vector đầu vào của logistic làm sai điểm. Đổi thứ tự khóa JSON hợp lệ vẫn phải cho cùng kết quả.",
      "Reversing the numeric vector corrupts scores. Reordering named JSON keys must preserve results.",
    ),
    version: t(
      "Thay mã phiên bản trên bản sao phản hồi bị phát hiện dù xác suất đúng.",
      "A stale identifier on a response copy is detected despite identical scores.",
    ),
    reasons: t(
      "Thay danh sách lý do trên bản sao phản hồi bị phát hiện mà không cần thay điểm.",
      "Changing reasons on a response copy is detected without changing the score.",
    ),
    leak: t(
      "Một lịch sử bị sao chép giữa hai fold và bị chặn trước khi huấn luyện. Không chấm điểm mẫu nhiễm.",
      "A duplicated history across two folds is stopped before fitting. No contaminated scores were produced.",
    ),
    restore: t(
      "Khởi động lại đúng ảnh Docker gốc. Tất cả phản hồi tổng hợp khớp bản chuẩn. Phạm vi vẫn giới hạn ở nghiên cứu.",
      "The original Docker image was restarted. Synthetic responses match the baseline. Research use remains the limit.",
    ),
  }[s.case];
}
const p = (x) => "<p>" + x + "</p>",
  cap = (x) => '<p class="caption">' + x + "</p>",
  note = (x, w = false) =>
    '<div class="notice ' + (w ? "warn" : "") + '">' + x + "</div>",
  actions = (x) => '<div class="actions">' + x + "</div>",
  grid = (...x) => '<div class="grid">' + x.join("") + "</div>",
  panel = (h, x) =>
    '<section class="panel"><h2>' + h + "</h2>" + x + "</section>",
  title = (k, h, x) =>
    '<div><span class="over">' +
    k +
    "</span><h1>" +
    h +
    "</h1>" +
    p(x) +
    "</div>",
  tag = (x, k = "neutral") => '<span class="' + k + '">' + x + "</span>",
  result = (yes) => tag(yes ? "PASS" : "BLOCK", yes ? "ok" : "stop"),
  flag = (b) => (b ? t("Rà soát", "Review") : t("Không", "Clear")),
  stats = (...a) =>
    '<div class="stats">' +
    a
      .map(
        ([l, n, f]) =>
          '<div class="stat"><small>' +
          l +
          "</small><b>" +
          n +
          "</b><small>" +
          f +
          "</small></div>",
      )
      .join("") +
    "</div>";
function table(cols, rows, focus = -1) {
  return (
    '<div class="table" tabindex="0" role="region" aria-label="' +
    cols[0] +
    '"><table><thead><tr>' +
    cols.map((x) => '<th scope="col">' + x + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (r, i) =>
          '<tr class="' +
          (i === focus ? "active" : "") +
          '">' +
          r.map((x) => "<td>" + x + "</td>").join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function select(k, label, options) {
  return (
    "<label>" +
    label +
    '<select id="' +
    k +
    '">' +
    Object.entries(options)
      .map(
        ([v, l]) =>
          '<option value="' +
          v +
          '" ' +
          (v === s[k] ? "selected" : "") +
          ">" +
          l +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
const btn = (url, label, cl = "") =>
    '<a class="button ' + cl + '" href="' + url + '">' + label + "</a>",
  jump = (id, label, patch = {}, cl = "") => btn(url(id, patch), label, cl);
const csvButton = () =>
  '<button id="csv">' + t("Xuất CSV", "Export CSV") + "</button>";
const stages = () => [
  t("Chuẩn", "Clean"),
  t("Lỗi", "Seeded"),
  t("Khôi phục", "Restored"),
];
const pair = () => h.samples.slice(198, 200);
function pairTable() {
  return table(
    [
      "TWD",
      t("Xác suất", "Probability"),
      t("Chuẩn", "Clean"),
      t("Lỗi", "Fault"),
    ],
    pair().map((r) => [
      num(r.row.LIMIT_BAL),
      pct(r.actual.p, 8),
      flag(r.actual.review),
      flag((r.fault || r.actual).review),
    ]),
  );
}
const what = () =>
  gate.failed.map((k) => checks()[k]).join(" · ") ||
  t(
    "Đạt kỹ thuật, chỉ dùng cho nghiên cứu",
    "Technical pass, research use only",
  );
function home() {
  const r = s.case === "round";
  const focus = r
    ? "<div><h3>" +
      t("Hai hồ sơ cùng hiển thị 20,00%", "Both files display 20.00%") +
      "</h3>" +
      pairTable() +
      cap(
        t(
          "Docker · Hai ca giả lập chỉ khác 1 TWD. Ngưỡng API cố định ở 20%.",
          "Docker · Two synthetic inputs differ by 1 TWD. The API cutoff is fixed at 20%.",
        ),
      ) +
      "</div>"
    : "<div><h3>" +
      t("Kiểm soát bản dựng", "Build checks") +
      "</h3>" +
      Object.keys(checks())
        .map(
          (k) =>
            '<div class="line">' +
            checks()[k] +
            result(gate.checks[k]) +
            "</div>",
        )
        .join("") +
      "</div>";
  return (
    '<section class="hero"><div><span class="over">' +
    (gate.technical === "PASS" ? tag(t("Đạt kỹ thuật", "Technical pass"), "ok") : tag(t("Đã chặn bản lỗi", "Faulty build blocked"), "stop")) +
    " &nbsp; " +
    cases()[s.case] +
    "</span><h1>" +
    (r
      ? t(
          "198 ca đều đạt. Vì sao vẫn chặn phát hành?",
          "198 cases passed. Why block release?",
        )
      : what()) +
    "</h1>" +
    p(description()) +
    actions(
      jump(
        r ? "api" : "release",
        r
          ? t("Xem hai ca sát ngưỡng →", "Inspect the pair →")
          : t("Xem quyết định →", "Inspect decision →"),
        r ? { sample: "199" } : {},
        "primary",
      ) + jump("impact", t("Đo tác động", "Measure impact"), {}, "ghost"),
    ) +
    "</div>" +
    focus +
    "</section>" +
    stats(
      [
        t("Hồ sơ UCI", "UCI records"),
        num(d.series.clean.metric.n),
        t("Tập kiểm định phát triển", "Development validation"),
      ],
      [
        t("Sự kiện", "Events"),
        num(d.series.clean.metric.events),
        t("Nhãn tháng kế tiếp", "Next-month labels"),
      ],
      [
        t("Lỗi làm tròn · Docker", "Rounding misses · Docker"),
        "12 / 24",
        t("Ca sát ngưỡng 20%", "20% boundary cases"),
      ],
      [
        t("Cờ thay đổi · UCI", "Changed flags · UCI"),
        cell ? num(cell[1][0] + cell[2][0]) : "—",
        cell
          ? cases()[s.case] + " · " + s.cut + "%"
          : t("Không có điểm mới", "No rescoring"),
      ],
    ) +
    grid(
      panel(
        t("Điểm đúng, cờ sai", "Scores match, flags differ"),
        p(
          t(
            "Cả 198 ca cũ đều bỏ lọt lỗi làm tròn. Khi bổ sung các cặp sát ngưỡng, Docker phát hiện 12 sai lệch. Sau khôi phục, không còn sai lệch.",
            "All 198 legacy cases miss the rounding defect. Boundary pairs expose 12 mismatches. Restoring the original image clears them.",
          ),
        ) +
          actions(
            jump("api", t("Mở bản ghi API", "API replay"), {
              case: "round",
              sample: "199",
            }),
          ),
      ),
      panel(
        t("AUC có đủ không?", "Is AUC enough?"),
        p(
          t(
            "Chia đôi odds giữ AUC ở 0,724 nhưng đẩy O/E từ 1,002 lên 1,677. Xem thay đổi ở cả ba chỉ tiêu.",
            "Halving odds leaves AUC at 0.724 while O/E moves from 1.002 to 1.677. Compare all three metrics.",
          ),
        ) +
          actions(
            jump("compare", t("Thử chia đôi odds", "Inspect halved odds"), {
              case: "odds",
            }),
          ),
      ),
    ) +
    note(
      t(
        "Kiểm định mô phỏng do cùng tác giả thực hiện. UCI và các ca API giả lập là hai tập riêng. Không sử dụng để phê duyệt tín dụng hoặc ước lượng PD pháp lý.",
        "Same-author research exercise. UCI and synthetic API tests are separate. No lending decisions or regulatory PD use.",
      ),
    )
  );
}
function noScores() {
  return panel(
    cases()[s.case],
    note(description(), true) +
      p(
        t(
          "Không phát sinh bộ điểm UCI mới trong phép thử này. Không tính ma trận giả định.",
          "This test produces no new UCI scores. No migration matrix is inferred.",
        ),
      ) +
      actions(
        jump("release", t("Xem kiểm soát", "View controls")) +
          jump(page, t("Thử lỗi làm tròn", "Inspect rounding"), {
            case: "round",
          }),
      ),
  );
}
function compare() {
  const top = title(
    "01 / UCI · fold 1",
    t("So sánh cùng mô hình", "Compare like with like"),
    description(),
  );
  if (!study) return top + noScores();
  const a = control.metric,
    b = study.metric;
  const metrics = {
      auc: "ROC-AUC",
      oe: "O/E",
      brier: "Brier",
      slope: t("Hệ số dốc", "Slope"),
      expected: t("Sự kiện dự báo", "Expected events"),
    },
    dec = { auc: 5, oe: 4, brier: 6, slope: 4, expected: 2 };
  const k = s.metric,
    max = Math.max(a[k], b[k], k === "oe" ? 1 : 0);
  function bar(l, n, c) {
    return (
      '<div class="bar"><span>' +
      l +
      '</span><div class="track"><i style="background:' +
      c +
      ";width:" +
      (100 * n) / max +
      '%"></i></div><b>' +
      num(n, dec[k]) +
      "</b></div>"
    );
  }
  return (
    top +
    (s.case === "round" ? cap(t(
      "Chênh lệch bằng 0 là đúng dự kiến. Lỗi chỉ thay đổi cờ rà soát, còn xác suất dùng để tính các chỉ số vẫn giữ nguyên.",
      "Zero differences are expected here. Rounding changes the review flags but leaves the probabilities used for these metrics intact."
    )) : "") +
    grid(
      panel(
        study.base === "tree" ? "Boosting" : "Logistic",
        table(
          [
            t("Chỉ tiêu", "Metric"),
            t("Chuẩn", "Base"),
            t("Đang xét", "Test"),
            "Δ",
          ],
          Object.keys(metrics).map((m) => [
            metrics[m],
            num(a[m], dec[m]),
            num(b[m], dec[m]),
            num(b[m] - a[m], dec[m]),
          ]),
        ),
      ),
      panel(
        t("Đọc kết quả", "Interpretation"),
        actions(
          select("metric", t("Biểu đồ", "Chart"), {
            oe: "O/E",
            auc: "ROC-AUC",
            brier: "Brier",
          }),
        ) +
          bar(t("Chuẩn", "Baseline"), a[k], "#107767") +
          bar(t("Đang xét", "Test"), b[k], "#334abe") +
          cap(t("Thang từ 0 đến ", "Scale from 0 to ") + num(max, dec[k])) +
          note(
            t(
              "AUC cao hơn cho thấy khả năng xếp hạng tốt hơn. Brier thấp hơn là tốt hơn. O/E gần 1 cho biết tổng dự báo gần thực tế.",
              "Higher AUC means better ranking. Lower Brier is better. O/E near one indicates aggregate agreement.",
            ),
          ),
      ),
    ) +
    panel(
      t("Đối chiếu các thử nghiệm", "Measured experiments"),
      table(
        [t("Mô hình", "Model"), "AUC", "O/E", "Brier"],
        Object.entries(d.series).map(([id, r]) => [
          jump("compare", id === "tree" ? "Boosting" : cases()[id], {
            case: id === "tree" ? "feed" : id,
          }),
          num(r.metric.auc, 5),
          num(r.metric.oe, 4),
          num(r.metric.brier, 6),
        ]),
        Object.keys(d.series).indexOf(gate.series),
      ) +
        cap(
          t(
            "Hàng Boosting là mốc của thử nghiệm PAY_0. Các hàng khác dùng logistic. Tập phát triển tĩnh, chưa kiểm định theo thời gian.",
            "Boosting is the reference for the PAY_0 test. Remaining cases use logistic scores. Static development sample without temporal validation.",
          ),
        ) +
        actions(
          csvButton() +
            jump("impact", t("Xem cờ thay đổi →", "Inspect flag changes →")),
        ),
    )
  );
}
function api() {
  const x = h.samples[+s.sample],
    a = x.expected,
    b = x.actual,
    c = x.fault || b,
    valid = x.status === 200;
  const sampleOptions = Object.fromEntries(
    h.samples.map((r, i) => [
      i,
      "#" +
        (i + 1) +
        " · " +
        r.group +
        " · " +
        (r.row.LIMIT_BAL ?? "—") +
        " / " +
        (r.row.PAY_0 ?? "—"),
    ]),
  );
  const json = (o) =>
    "<pre>" + JSON.stringify(o, null, 2).replaceAll("<", "&lt;") + "</pre>";
  const mutation =
    s.case === "reasons" || s.case === "version"
      ? h.stages[0].mutations[s.case]
      : null;
  return (
    title(
      "02 / FastAPI · Docker",
      t("Phát lại kiểm thử HTTP", "Replay HTTP checks"),
      t(
        "Bản ghi đã chạy trên Docker, chỉ dùng đầu vào giả lập. Ba cột luôn so sánh cùng yêu cầu. Ngưỡng API là 20%, tách khỏi ngưỡng UCI.",
        "Recorded Docker responses on synthetic inputs. All three stages use the same request. API flags use 20% independently of the UCI cutoff.",
      ),
    ) +
    (mutation
      ? note(description()) + json(mutation)
      : !["clean", "round", "restore"].includes(s.case)
        ? note(
            t(
              "Kịch bản này được kiểm tra ngoài HTTP. Bên dưới là phép thử Docker riêng cho lỗi làm tròn.",
              "This scenario is tested outside HTTP. The replay below is the separate Docker rounding test.",
            ),
          )
        : "") +
    panel(
      t("Chọn đầu vào", "Choose input"),
      actions(
        [198, 199, 0, 222, 238, 244]
          .map(
            (id, i) =>
              '<button data-sample="' +
              id +
              '" aria-pressed="' +
              (+s.sample === id) +
              '">' +
              [
                t("Cặp A", "Pair A"),
                t("Cặp B", "Pair B"),
                t("Lưới cũ", "Legacy"),
                t("Biên miền", "Domain edge"),
                t("Thử dữ liệu sai · 422", "Invalid input · 422"),
                t("Thiếu trường", "Missing field"),
              ][i] +
              "</button>",
          )
          .join(""),
      ) +
        actions(select("sample", t("Ca thử", "Case"), sampleOptions)) +
        pairTable() +
        cap(
          t(
            "Cặp A/B cố định · 3 trường còn lại bằng 0. Cờ được tính từ xác suất đầy đủ.",
            "Fixed A/B reference · remaining inputs are zero. Use full precision for flags.",
          ),
        ),
    ) +
    grid(
      panel(
        "POST /score · #" + (+s.sample + 1),
        json(x.row) +
          cap(
            t(
              "Đơn vị TWD. PAY_0 là mã trạng thái trả nợ.",
              "Integer TWD amounts. PAY_0 is a payment status.",
            ),
          ) +
          actions(csvButton()),
      ),
      panel(
        "HTTP " + x.status + (valid ? "" : t(" · Từ chối đúng dự kiến", " · Expected rejection")),
        valid
          ? table(
              [t("Chỉ tiêu", "Measure"), t("Kỳ vọng", "Expected"), ...stages()],
              [
                [
                  t("Xác suất", "Probability"),
                  ...[a, b, c, b].map((z) => pct(z.p, 8)),
                ],
                [t("Cờ", "Flag"), ...[a, b, c, b].map((z) => flag(z.review))],
                [
                  t("Độ lệch", "Error"),
                  "—",
                  ...[b, c, b].map((z) => Math.abs(z.p - a.p).toExponential(2)),
                ],
              ],
            ) +
              note(
                x.fault
                  ? t(
                      "Sai cờ ở bản lỗi. Khớp lại sau khôi phục.",
                      "Flag mismatch in seeded build. Restored response matches.",
                    )
                  : t(
                      "Cả ba lượt đều trả đúng cờ ở ca này.",
                      "All three stages agree for this file.",
                    ),
                !!x.fault,
              ) +
              cap(
                t("Thứ tự lý do khớp · ", "Matched reasons · ") +
                  (b.reasons.join(" → ") || "—"),
              ) +
              "<details><summary>JSON · " +
              t(
                "Kỳ vọng / chuẩn / lỗi / khôi phục",
                "Expected / clean / fault / restore",
              ) +
              "</summary>" +
              json([a, b, c, b]) +
              "</details>"
          : note(
              t(
                "Đầu vào sai có chủ đích. Cả ba lượt đều từ chối đúng yêu cầu và không trả điểm. Lý do · ",
                "This deliberately invalid request was rejected at every stage. No score was expected. Validation reason · ",
              ) + b,
            ),
      ),
    ) +
    panel(
      t("Độ bao phủ", "Coverage"),
      table(
        [t("Bộ thử", "Suite"), "N", ...stages().map((x) => x + " Δ")],
        ["legacy", "pair", "edge"].map((k) => [
          k,
          h.stages[0].counts[k],
          ...h.stages.map((z) => z.failed[k]),
        ]),
      ) +
        cap(
          t(
            "Δ là số cờ sai. Mỗi lượt có 238 đầu vào hợp lệ, 476 so sánh lặp và 30 ca đầu vào sai được từ chối đúng dự kiến với HTTP 422 (6 cũ + 24 mới).",
            "Δ counts flag mismatches. Per stage, 238 valid inputs, 476 repeat comparisons and 30 expected HTTP 422 rejections (6 legacy + 24 additional).",
          ),
        ) +
        actions(btn(run, "GitHub Actions ↗")),
    )
  );
}
function impact() {
  const top = title(
    "03 / UCI · " + s.cut + "%",
    t("Hồ sơ nào đổi cờ?", "Which flags changed?"),
    description(),
  );
  if (!study) return top + noScores();
  const [[n0, e0], [up, ue], [down, de], [same, se]] = cell,
    m = +s.minutes;
  return (
    top +
    stats(
      ...[
        [t("Cờ ban đầu", "Original flags"), num(down + same), study.base],
        [t("Cờ mới", "New flags"), num(up + same), cases()[s.case]],
        [t("Đổi cờ", "Changed"), num(up + down), pct((up + down) / 6017)],
        [
          t("Chênh lệch ròng", "Net change"),
          signed(up - down),
          t("Lượt rà soát", "Reviews"),
        ],
      ],
    ) +
    grid(
      panel(
        t("Ma trận chuyển cờ", "Flag transitions"),
        '<div class="tally">' +
          cell
            .map(
              ([n, e], i) =>
                '<div class="' +
                (i === 1 || i === 2 ? "change" : "") +
                '"><span>' +
                flag(i > 1) +
                " → " +
                flag(i % 2) +
                "</span><b>" +
                num(n) +
                "</b><small>" +
                num(e) +
                t(" sự kiện", " events") +
                "</small></div>",
            )
            .join("") +
          "</div>" +
          cap(
            t(
              "Tổng 6.017 hồ sơ và 1.305 sự kiện. Hướng đọc từ chuẩn sang phiên bản đang xét.",
              "6,017 files and 1,305 events. Read from reference to candidate.",
            ),
          ),
      ),
      panel(
        t("Thời gian xử lý", "Workload"),
        actions(
          "<label>" +
            t("Phút mỗi lượt", "Minutes per file") +
            '<input id="minutes" type="number" min="0" max="1440" step="0.1" required value="' +
            s.minutes +
            '"></label>',
        ) +
          '<div id="hours" role="status"></div>' +
          cap(
            t(
              "Mỗi cờ tạo một lượt giả định. Số sự kiện phản ánh nhãn quan sát, không phải tổn thất hoặc hiệu quả can thiệp.",
              "One assumed review per flag. Events are observed labels, not financial losses or intervention effects.",
            ),
          ),
      ),
    ) +
    panel(
      t("Năm ngưỡng kiểm tra", "Five diagnostic cutoffs"),
      table(
        [
          t("Ngưỡng", "Cutoff"),
          t("Thêm", "Added"),
          t("Bớt", "Removed"),
          t("Sự kiện thêm", "Events in"),
          t("Sự kiện bớt", "Events out"),
          t("Ròng", "Net"),
        ],
        Object.entries(study.changes).map(([k, a]) => [
          jump("impact", k + "%", { cut: k }),
          ...[a[1][0], a[2][0], a[1][1], a[2][1], a[1][0] - a[2][0]].map((x) =>
            num(x),
          ),
        ]),
        Object.keys(study.changes).indexOf(s.cut),
      ) +
        actions(
          csvButton() + btn("impact.csv", t("Tải cả ma trận", "All matrices")),
        ),
    )
  );
}
function hours() {
  const a = $("#minutes"),
    o = $("#hours");
  if (!a) return;
  if (!a.validity.valid) {
    o.innerHTML = note(
      t(
        "Nhập từ 0 đến 1.440 phút, tối đa một số lẻ.",
        "Enter 0–1,440 minutes with at most one decimal.",
      ),
      true,
    );
    $("#csv").disabled = true;
    return;
  }
  $("#csv").disabled = false;
  s.minutes = String(a.valueAsNumber);
  sync();
  o.innerHTML = table(
    [t("Thời gian", "Time"), t("Giờ", "Hours")],
    [
      [t("Thêm", "Added"), num((cell[1][0] * s.minutes) / 60, 2)],
      [t("Bớt", "Removed"), num((cell[2][0] * s.minutes) / 60, 2)],
      [t("Ròng", "Net"), num(((cell[1][0] - cell[2][0]) * s.minutes) / 60, 2)],
    ],
  );
}
const records = () => [
  [
    t("Thiếu kiểm định theo thời gian", "No temporal validation"),
    "Model owner",
    t(
      "Trước khi chuyển thị trường, cần mẫu mới có thời gian và nhãn trưởng thành.",
      "Before transfer, require a new dated sample with mature labels.",
    ),
  ],
  [
    t(
      "Dư nợ âm · 109 hồ sơ, 21 sự kiện",
      "Negative bills · 109 files, 21 events",
    ),
    "Validation",
    t(
      "Hệ số dốc 0,4131. Thu thập mẫu bổ sung và đo bất định trước khi mở rộng.",
      "Slope 0.4131. Add observations and quantify uncertainty before extending use.",
    ),
  ],
  [
    t("Sai thứ tự vector", "Feature order"),
    "Engineering",
    t(
      "Mỗi bản dựng phải khớp tên biến, thứ tự và điểm chuẩn.",
      "Match field order, names and scores at each build.",
    ),
  ],
  [
    t("Thay đổi odds", "Odds drift"),
    "Validation",
    t(
      "Mỗi bản sửa phải khôi phục điểm chuẩn và O/E.",
      "Reproduce baseline scores and O/E on every revision.",
    ),
  ],
  [
    t("Mất trạng thái trả nợ", "Lost payment status"),
    "Data quality",
    t(
      "Kiểm tra phân phối PAY_0 và chấm lại trên dữ liệu sạch mỗi lần đổi nguồn.",
      "Check PAY_0 distribution and rescore clean inputs at every feed change.",
    ),
  ],
  [
    t("Phiên bản cũ", "Stale model"),
    "Engineering",
    t(
      "Mỗi bản đóng gói phải đúng phiên bản và SHA.",
      "Match version and hash at every package build.",
    ),
  ],
  [
    t("Làm tròn trước khi đặt cờ", "Premature rounding"),
    "Reporting",
    t(
      "Kiểm tra cờ trước mỗi lần xuất. Đối chiếu 12 cờ sai và 0 sau khôi phục.",
      "Before export, check 12 seeded mismatches and zero after recovery.",
    ),
  ],
  [
    "FM12 · O/E 0.893",
    "Mortgage validation",
    t(
      "Mẫu riêng. Cần kỳ mới trước khi hiệu chỉnh. Khoảng 95% từ 0,837 đến 0,952.",
      "Separate study. Require another vintage before calibration. 95% interval 0.837–0.952.",
    ),
  ],
  [
    t("Trùng nhóm giữa các fold", "Fold contamination"),
    "Data engineering",
    t(
      "Mỗi lần huấn luyện phải chặn trùng và khớp mã băm phân tách.",
      "Reject history overlap and match split hash before each fit.",
    ),
  ],
  [
    t("Sai mã lý do", "Reason mismatch"),
    "Engineering",
    t(
      "So đúng hai đóng góp dương lớn nhất và quy tắc phá hòa trước phát hành.",
      "Compare up to two positive contributions and tie order before release.",
    ),
  ],
];
function registry() {
  const list = findings.filter(
      (r) => s.filter === "all" || r.status === s.filter,
    ),
    r = list.find((a) => a.id === s.finding) || list[0],
    rec = records(),
    choice = rec[+r.id.slice(1) - 1];
  const status = (r) =>
    r.status === "open"
      ? tag(t("Mở", "Open"), "stop")
      : tag(t("Đã thử lại", "Retested"), "ok");
  return (
    title(
      "04 / " + t("Theo dõi phát hiện", "Issue register"),
      t("Bằng chứng để đóng phát hiện", "What closes a finding?"),
      t(
        "Sổ này bao gồm mọi kịch bản. “Mở” là vấn đề nghiên cứu cần thêm bằng chứng. Vai trò được mô phỏng. Việc đạt kiểm tra kỹ thuật chưa giải quyết các hạn chế về dữ liệu.",
        "This register covers all scenarios. Open findings need more evidence. A blocked test build and a passing retest show how the control worked. Roles are illustrative.",
      ),
    ) +
    panel(
      r.id + " · " + choice[0],
      actions(status(r) + tag(choice[1]) + tag(r.priority)) +
        p(choice[2]) +
        (r.run
          ? table(
              [t("Bước", "Step"), t("Kết quả", "Status")],
              [
                [
                  t("Bản thử có lỗi", "Seeded defect") + " · " + cases()[r.case],
                  tag(t("Đã chặn bản lỗi", "Faulty build blocked"), "stop"),
                ],
                [
                  t("Kiểm tra lại", "Retest") +
                    " · " +
                    (r.case === "round"
                      ? "Docker"
                      : r.case === "feed"
                        ? "Boosting"
                        : t("Đối chứng sạch", "Clean control")),
                  r.status === "verified" ? tag(t("Đạt sau kiểm tra lại", "Retest passed"), "ok") : result(false),
                ],
              ],
            )
          : "") +
        cap(
          r.run
            ? t(
                "Đã kiểm tra lại bản đối chứng.",
                "Clean control rechecked.",
              )
            : t("Chưa có bằng chứng đóng phát hiện.", "Awaiting new evidence."),
        ) +
        actions(
          r.run
            ? jump(
                "release",
                t("Xem kiểm soát liên quan", "Inspect linked controls"),
                { case: r.case },
                "primary",
              ) + btn(run, "CI ↗")
            : btn(
                source + (r.id === "V08" ? "fm12_review.md" : "findings.md"),
                t("Đọc nguồn ↗", "Open study ↗"),
              ),
        ),
    ) +
    panel(
      t("Danh sách phát hiện", "Findings"),
      actions(
        select("filter", t("Trạng thái", "Status"), {
          all: t("Tất cả", "All"),
          open: t("Mở", "Open"),
          verified: t("Đã thử lại", "Retested"),
        }) + csvButton(),
      ) +
        table(
          [
            "ID",
            t("Phát hiện", "Issue"),
            t("Loại", "Type"),
            t("Mức độ", "Priority"),
            t("Phụ trách", "Owner"),
            t("Trạng thái", "Status"),
          ],
          list.map((x) => [
            jump("findings", x.id, { finding: x.id, case: x.case }),
            rec[+x.id.slice(1) - 1][0],
            x.kind,
            x.priority,
            rec[+x.id.slice(1) - 1][1],
            status(x),
          ]),
          list.indexOf(r),
        ),
    )
  );
}
function release() {
  return (
    title(
      "05 / " + cases()[s.case],
      gate.technical === "PASS"
        ? t("Đạt kỹ thuật · Chỉ nghiên cứu", "Technical pass · Research only")
        : t("Không phát hành bản thử này", "Do not release this test build"),
      description(),
    ) +
    grid(
      panel(
        t("Lý do quyết định", "Decision basis"),
        table(
          [t("Kiểm soát", "Check"), t("Kết quả", "Result")],
          Object.entries(gate.checks).map(([k, v]) => [checks()[k], result(v)]),
        ) +
          actions(
            csvButton() +
              jump("findings", t("Xem phát hiện", "Open finding"), {
                finding: findings.find((x) => x.case === s.case)?.id || "V01",
                filter: "all",
              }),
          ),
      ),
      panel(
        t("Diễn tập hoàn nguyên Docker", "Docker rollback rehearsal"),
        cap(
          t(
            "Chuỗi đo riêng cho lỗi làm tròn. Các lỗi khác dùng kiểm thử trên dữ liệu hoặc bản sao phản hồi.",
            "This sequence tests rounding only. Other defects use data tests or response copies.",
          ),
        ) +
          table(
            [t("Lượt", "Stage"), t("Cờ sai", "Mismatches"), "Image SHA"],
            h.stages.map((r, i) => [
              jump("release", stages()[i], { case: r.stage }),
              r.failed.pair,
              r.image.slice(7, 19),
            ]),
            h.stages.findIndex((x) => x.stage === s.case),
          ) +
          note(
            t(
              "Bản khôi phục chạy lại đúng ảnh gốc. 238 đầu vào hợp lệ và 30 ca bị từ chối mỗi lượt.",
              "The restored service uses the original image. Each stage covers 238 valid and 30 rejected inputs.",
            ),
          ) +
          cap("MLflow · " + h.mlflow.id) +
          cap(d.model + " · SHA-256 " + d.sha) +
          actions(btn(run, "GitHub Actions ↗")),
      ),
    ) +
    note(
      t(
        "Mỗi lần đổi bản dựng cần xác minh lại. Thiếu bằng chứng sẽ không được thông qua. V01 và V02 vẫn mở, V08 thuộc mô hình FM12 riêng.",
        "Recheck each new build. Incomplete evidence cannot clear a release. V01 and V02 remain open. V08 concerns the separate FM12 study.",
      ),
    )
  );
}
function proof() {
  const files = (xs) =>
    '<div class="files">' +
    xs
      .map(([u, l]) => '<a href="' + u + '">' + l + " <small>↗</small></a>")
      .join("") +
    "</div>";
  return (
    title(
      "06 / " + t("Bằng chứng", "Evidence"),
      t("Tái lập kết quả", "Reproduce the review"),
      t(
        "Báo cáo tiếng Anh dùng ngưỡng mẫu 20%. Xuất CSV tại từng mục để lấy cấu hình đang xem.",
        "English reports use a 20% example. Export CSV from each view for the current scenario.",
      ),
    ) +
    grid(
      panel(
        t("Bộ hồ sơ", "Review pack"),
        files([
          [
            "Decision-Memo.pdf",
            t("Tóm tắt quyết định", "Decision memo") + " · PDF",
          ],
          [
            "Validation-Report.pdf",
            t("Báo cáo & hoàn nguyên", "Validation & rollback") + " · PDF",
          ],
          [
            "Assurance.xlsx",
            t("Bảng kiểm và tác động", "Checks & impact") + " · Excel",
          ],
          ["impact.csv", t("Tất cả ma trận", "All migrations") + " · CSV"],
          [
            "receipt.json",
            t(
              "Kết quả API, MLflow và sổ phát hiện",
              "API, MLflow and findings",
            ) + " · JSON",
          ],
        ]),
      ),
      panel(
        t("Quy trình và nguồn", "Protocol & sources"),
        files([
          [source + "PROTOCOL.md", t("Tiêu chí đã khóa", "Locked protocol")],
          [run, "GitHub Actions · " + d.run],
          [source + "replay.py", "FastAPI · Docker"],
          [source + "impact.py", "UCI · Python"],
          [
            repo + "/blob/main/ASSURANCE.md",
            t("Phương pháp và tái lập", "Methods & replication"),
          ],
          ["https://doi.org/10.24432/C55S3H", "UCI · CC BY 4.0"],
        ]),
      ),
    ) +
    panel(
      t("Nghiên cứu riêng", "Separate studies"),
      cap(
        t(
          "Các kết quả dưới đây không tham gia quyết định UCI.",
          "These results are excluded from the UCI release decision.",
        ),
      ) +
        files([
          [
            source + "lc_review.md",
            "LendingClub · 279,130 · AUC 0.595 · O/E 0.702",
          ],
          [
            source + "snapshot_review.md",
            t(
              "Bondora · Hai bản dữ liệu cùng ngày vỡ nợ cuối",
              "Bondora · Two releases share a last default date",
            ),
          ],
          [source + "fm12_review.md", "FM12 · OOT O/E 0.893"],
          [
            "https://susayold.github.io/credit-risk-portfolio/creditparam/evidence/receipt.json",
            "CreditParam · Q2 + Q4/2021",
          ],
        ]) +
        cap(t("Dữ liệu nghiên cứu", "Research data")),
    )
  );
}
const pages = {
  home,
  compare,
  api,
  impact,
  findings: registry,
  release,
  studies: assuranceStudies,
  report: reportShell,
  proof,
};
function related(key) {
  return findings.find((x) => x.case === key)?.id || "V07";
}
function url(id, patch = {}) {
  if (patch.case && patch.case !== s.case && !patch.finding)
    patch = { ...patch, finding: related(patch.case), filter: "all" };
  const q = new URLSearchParams();
  for (const [k, x] of Object.entries({ ...s, ...patch }))
    if (x !== defaults[k]) q.set(k, x);
  return location.pathname + (q.size ? "?" + q.toString() : "") + "#" + id;
}
function sync() {
  const target = url(page);
  if (
    location.protocol !== "file:" &&
    location.pathname + location.search + location.hash !== target
  )
    history.replaceState(null, "", target);
}
function read() {
  const q = new URLSearchParams(location.search),
    v = q.get("minutes");
  page = Object.hasOwn(pages, location.hash.slice(1))
    ? location.hash.slice(1)
    : "home";
  s = { ...defaults };
  const allowed = {
    case: Object.keys(gates),
    lang: ["vi", "en"],
    cut: ["10", "15", "20", "25", "30"],
    filter: ["open", "verified", "all"],
    finding: findings.map((x) => x.id),
    metric: ["oe", "auc", "brier"],
  };
  for (const [k, vals] of Object.entries(allowed))
    if (vals.includes(q.get(k))) s[k] = q.get(k);
  if (v && /^\d{1,4}(\.\d)?$/.test(v) && +v <= 1440) s.minutes = String(+v);
  const sample = q.get("sample");
  if (sample && /^\d{1,3}$/.test(sample) && +sample < h.samples.length)
    s.sample = String(+sample);
}
function render(focus) {
  english = s.lang === "en";
  if (
    s.filter === "all" &&
    !new URLSearchParams(location.search).has("finding") &&
    focus === undefined &&
    s.finding === "V07"
  )
    s.finding = related(s.case);
  gate = gates[s.case];
  study = d.series[gate.series] || null;
  control = study ? d.series[study.base === "tree" ? "tree" : "clean"] : null;
  cell = study?.changes[s.cut];
  if (
    page === "findings" &&
    s.filter !== "all" &&
    !findings.some((r) => r.id === s.finding && r.status === s.filter)
  )
    s.finding = findings.find((r) => r.status === s.filter).id;
  sync();
  document.documentElement.lang = s.lang;
  $("#lang").textContent = english ? "VI" : "EN";
  $("#print").textContent = t("In", "Print");
  document.title =
    "Assurance Lab · " + labels()[page] + " | Nguyễn Phạm Khôi Nguyên";
  $("nav").innerHTML = Object.entries(labels())
    .map(
      ([k, l]) =>
        '<a data-nav="' +
        k +
        '" href="' +
        url(k) +
        '" ' +
        (k === page ? 'aria-current="page"' : "") +
        ">" +
        l +
        "</a>",
    )
    .join("");
  $(".brand").href = url("home");
  const options = Object.fromEntries(
    ["10", "15", "20", "25", "30"].map((v) => [v, v + "%"]),
  );
  $("#main").innerHTML =
    '<div class="toolbar">' +
    select("case", t("Kịch bản", "Scenario"), cases()) +
    select("cut", t("Ngưỡng UCI", "UCI cutoff"), options) +
    tag(
      t("Kiểm định · ", "Model check · ") + gate.technical +
        " · " +
        (page === "api"
          ? "API 20%"
          : study
            ? s.cut + "% UCI"
            : t("Kỹ thuật", "Technical")),
      gate.technical === "PASS" ? "ok" : "stop",
    ) +
    '<button id="reset">' +
    t("Đặt lại", "Reset") +
    "</button></div>" +
    pages[page]() +
    cap(
      t("Chỉ nghiên cứu", "Research only"),
    );
  if (page === "findings" || page === "proof") {
    const badge = $(".toolbar span");
    badge.className = "neutral";
    badge.textContent =
      page === "findings"
        ? t("Sổ kiểm định", "Register")
        : t("Hồ sơ chung", "Full record");
  }

  if (page === "home") {$("#main").insertAdjacentHTML("afterbegin",businessCover(english));$("#main").insertAdjacentHTML("beforeend",chapterLinks())}
  if (page === "report" || page === "studies") $(".toolbar")?.remove();
  if (page === "report") mountCreditStudy();
  if (page === "impact") hours();
  if (focus) $("#" + focus)?.focus({ preventScroll: true });
}
function download() {
  let rows = [];
  if (page === "impact")
    rows = cell.map(([n, e], i) => ({
      from_flag: i >> 1,
      to_flag: i % 2,
      files: n,
      events: e,
      minutes_per_file: s.minutes,
      net_hours: (((i % 2) - (i >> 1)) * n * s.minutes) / 60,
    }));
  if (page === "compare")
    rows = Object.entries(d.series).map(([id, a]) => ({
      id,
      ...a.metric,
      chart: s.metric,
    }));
  if (page === "api") {
    const r = h.samples[+s.sample];
    rows = h.stages.map((stage, i) => ({
      id: +s.sample + 1,
      api_cutoff_pct: 20,
      stage: stage.stage,
      group: r.group,
      input: JSON.stringify(r.row),
      status: r.status,
      expected: JSON.stringify(r.expected),
      actual: JSON.stringify((i === 1 && r.fault) || r.actual),
    }));
  }
  if (page === "release")
    rows = Object.entries(gate.checks).map(([key, pass]) => ({
      key,
      pass,
      verdict: gate.technical,
      scope: gate.scope,
    }));
  if (page === "findings")
    rows = findings
      .filter((r) => s.filter === "all" || r.status === s.filter)
      .map((r) => {
        const [issue, owner, requirement] = records()[+r.id.slice(1) - 1];
        const context = r.kind === "external" ? { case: null, run: null } : {};
        return { ...r, ...context, issue, owner, requirement };
      });
  // The register spans all cases and cutoffs. Its exports use each finding's
  // evidence, never the current simulator controls or an unrelated UCI run.
  rows = rows.map((x) => ({
    revision: page === "findings" && x.kind === "external" ? null : d.commit,
    run_id: page === "findings" ? x.run : d.run,
    scenario: page === "findings" ? x.case : s.case,
    uci_cutoff_pct: page === "findings" ? null : s.cut,
    ...x,
  }));
  const line = (a) =>
    a.map((x) => '"' + String(x ?? "").replaceAll('"', '""') + '"').join(",");
  const data = [
    line(Object.keys(rows[0])),
    ...rows.map((r) => line(Object.values(r))),
  ].join("\r\n");
  const a = document.createElement("a");
  a.download = "assurance-" + page + "-" + s.case + "-" + s.cut + ".csv";
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + data], { type: "text/csv;charset=utf-8" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
$("#lang").onclick = () => {
  s.lang = english ? "vi" : "en";
  render("lang");
};
$("#print").onclick = () => window.print();
$(".skip").onclick = (e) => {
  e.preventDefault();
  $("#main").focus();
};
$("#main").onchange = (e) => {
  if (e.target.matches("select") && page !== "report") {
    s[e.target.id] = e.target.value;
    if (e.target.id === "case") {
      s.finding = related(s.case);
      s.filter = "all";
    }
    render(e.target.id);
  }
};
$("#main").oninput = (e) => {
  if (e.target.id === "minutes") {
    hours();
    document.querySelectorAll('a[href*="#"]').forEach((a) => {
      const u = new URL(a.href);
      if (
        u.origin === location.origin &&
        u.pathname === location.pathname &&
        u.hash !== "#main"
      ) {
        if (s.minutes === "15") u.searchParams.delete("minutes");
        else u.searchParams.set("minutes", s.minutes);
        a.href = u.href;
      }
    });
  }
};
$("#main").onclick = (e) => {
  const a = e.target.closest("button");
  if (!a) return;
  if (a.id === "reset") {
    s = { ...defaults, lang: s.lang };
    render("reset");
  }
  if (a.dataset.sample) {
    s.sample = a.dataset.sample;
    render("sample");
  }
  if (a.id === "csv") download();
};
function route() {
  read();
  render();
  window.scrollTo(0, 0);
}
window.addEventListener("popstate", route);
route();

function businessCover(eng){
 const tr=(a,b)=>eng?b:a,content=[
  "Assurance Lab   /   Thẩm định mô hình|Assurance Lab   /   Model validation",
  "AUC không đổi. Có thể tin dự báo rủi ro?|Same AUC. Can we trust the forecast?",
  "Tôi thử giảm một nửa odds vỡ nợ trên cùng 6.017 chủ thẻ. Thứ tự rủi ro giữ nguyên, nhưng mô hình dự báo thiếu khoảng 527 trường hợp. Tôi đề xuất hoãn áp dụng cho đến khi kiểm định lại xác suất.|I halved the odds of default on the same 6,017 cardholders. Risk ranking held steady, yet the model missed about 527 events in aggregate. I would hold approval pending a fresh calibration review.",
  "So sánh mô hình|Compare models",
  "compare",
  "Thẩm định độc lập · Ngưỡng quyết định · Quản trị mô hình|Validation · Decision thresholds · Model governance",
  "Thử nghiệm theo kịch bản|Scenario workbench",
  [
    "Độ chính xác|Calibration",
    "Một thước đo chưa đủ|Beyond ranking",
    "Tỷ lệ thực tế trên dự báo tăng từ 1,002 lên 1,677 khi giảm odds. Tôi đối chiếu cả độ chính xác xác suất và khả năng xếp hạng trước khi đề xuất sử dụng.|The observed-to-expected ratio rose from 1.002 to 1.677 under the odds shift. I reviewed both probability accuracy and discrimination before making a recommendation.",
    "Xem bằng chứng|Review evidence",
    "studies"
  ],
  [
    "Vận hành|Operations",
    "101 lượt rà soát có giá trị gì?|What do 101 extra reviews buy?",
    "Trong thử nghiệm làm tròn, cùng tăng thêm 101 hồ sơ nhưng nhóm bổ sung có 7 ca xấu ở ngưỡng 20% và 28 ca ở ngưỡng 25%. Cần xem cả chất lượng và khối lượng công việc.|In the rounding test, 101 additional reviews contained seven events at a 20% cutoff and 28 at 25%. Staffing decisions need both volume and yield.",
    "Đo tác động|Measure impact",
    "impact"
  ],
  [
    "Quyết định|Governance",
    "Điều kiện để phê duyệt|Conditions for approval",
    "Tôi kiểm tra hồ sơ sát ngưỡng bằng xác suất chưa làm tròn và yêu cầu kiểm định lại trên mẫu độc lập trước khi mở rộng phạm vi sử dụng.|I checked borderline decisions at full precision and would require independent validation before expanding model use.",
    "Xem tiêu chí phê duyệt|Review release criteria",
    "release"
  ]
]
 const get=x=>x.split('|')[eng?1:0]
 return `<section class="biz assure"><div class="cover"><div class="copy"><div class="ey">${get(content[0])}</div>
 <h2 class="title">${get(content[1])}</h2><p>${get(content[2])}</p>
 <a class="go" href="${url("compare",{case:"odds"})}">${get(content[3])} <span>→</span></a></div>
 <div class="art"><div class="k">UCI　 /　 ${tr('Thử nghiệm odds','Odds stress')}<span>n = 6,017</span></div>
<div class="big">${tr('0,7235','0.7235')}</div><p>${tr('AUC ở cả hai phiên bản','AUC in both versions')}</p>
<div style="margin-top:24px">${[[tr('Ca thực tế','Observed events'),1305],[tr('Dự báo gốc','Baseline forecast'),1302],[tr('Dự báo khi chia đôi odds','Forecast with halved odds'),778]].map(([label,n],i)=>`<div class="key"><span>${label}</span><strong style="color:white">${n.toLocaleString(eng?'en-US':'vi-VN')}</strong></div><div class="meter"><i style="width:${100*n/1305}%;background:${i===2?'var(--lit)':'var(--soft)'}"></i></div>`).join('')}</div>
<div class="sub">${tr('Cùng mẫu kiểm định, cùng thứ tự rủi ro. Số ca dự báo được làm tròn đến đơn vị.','Same validation sample and ranking. Forecast counts rounded to whole events.')}</div></div></div>
 <div class="by"><span>${get(content[5])}</span><a href="#report">${tr('Báo cáo Power BI','Power BI report')}　↗</a></div>
 <div class="story">${content.slice(7).map(([tag,title,p,label,link,id],i)=>`<div><span class="k">0${i+1}　/　${get(tag)}</span><h3>${get(title)}</h3><p>${get(p)}</p><a href="${url(link,link==="impact"?{case:"round",cut:"20"}:{})}" ${id!=null?'data-study="'+id+'"':''}>${get(label)} →</a></div>`).join('')}</div>
 <div class="next">${get(content[6])}</div></section>`
}
