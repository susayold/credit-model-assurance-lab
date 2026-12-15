# Credit Model Assurance Lab | Báo cáo kiểm định mô phỏng
13/12/2026 • snapshot-logit-v1 • SIMULATED_INDEPENDENT_REVIEW

## Quyết định hội đồng giả lập

**CONDITIONAL — chỉ giữ làm mốc so sánh nghiên cứu.** Phiên bản logistic tái tạo được trên tập phát triển, nhưng không được dùng để quyết định hạn mức, ước lượng PD pháp lý hoặc suy rộng sang Việt Nam. Bản đối chứng phi tuyến có Brier thấp hơn trên cùng đầu vào. Chưa phê duyệt thay mô hình. Nếu dùng ngoài phạm vi, thay schema, thay tập người vay hoặc nhận dữ liệu mới, kết luận hết hiệu lực và phải kiểm định lại trước khi sử dụng.

Đây là kiểm định do cùng tác giả thực hiện qua repo và cách tính riêng. Không có bên thứ ba xác nhận. Phạm vi kết thúc ở chính xác suất nhãn tháng sau của bộ UCI, không bao gồm simulator hoặc các tham số mortgage.

## Tài sản và nguồn gốc

- [Dữ liệu gốc](https://doi.org/10.24432/C55S3H), I-C Yeh, CC BY 4.0. 30.000 dòng, một ID mỗi dòng. Tập Đài Loan tĩnh, dữ liệu hành vi 6 tháng. Tỷ lệ sự kiện toàn file đã biết trước khi chia.
- [Bàn giao](https://github.com/susayold/creditoptima-risk-strategy/actions/runs/49127047432) từ commit 0d31dcd71a7f8ff5fb6a52aaa008c068aeebb60c. intake.json chốt SHA-256 của reference.json. File gồm mean, scale, bốn trọng số, intercept, thứ tự biến và mã băm dữ liệu, phép chia, điểm làm tròn. Không có hàng khách hàng.
- Đầu vào LIMIT_BAL, PAY_0, BILL_AMT1 và PAY_AMT1. Chuẩn hóa theo train. PAY_0 được coi là số nên giả định hiệu ứng tuyến tính theo mã trạng thái cần được thách thức. Không sử dụng ID hoặc nhân khẩu học để tính điểm. Không có kết luận công bằng giữa nhóm được bảo vệ.
- Năm fold phân tầng theo nhãn, nhóm các hồ sơ có lịch sử X trùng khớp. Fold 2–4 huấn luyện, 1 kiểm định phát triển và 0 để riêng. Các hàng trùng bốn biến snapshot vẫn có thể xuất hiện ở các nhóm khác nhau. Không gọi đây là OOT. Cả hai bên dùng chung thư viện chia mẫu, nên hash xác nhận nhất quán nhưng không chứng minh thiết kế chia mẫu tối ưu.

## Đối soát triển khai

[Run nhận mô hình](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49127180382) xác minh hash nguồn, membership và schema. Tính z bằng tổng từng hệ số nhân đầu vào chuẩn hóa, áp sigmoid ổn định số học, so từng dòng với dự báo của bản tái huấn luyện. Sai lệch tuyệt đối lớn nhất 1,055 × 10⁻¹⁵ dưới ngưỡng 10⁻⁸. Hash điểm làm tròn tám chữ số trùng. Brier 0,1452643561 và AUC 0,7235128050 khớp ngưỡng 10⁻¹⁰. Không cấp phép triển khai API.

## Kết quả và phản biện

[Run đối chứng](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49127477112) có 6.017 quan sát validation, 1.305 sự kiện. O/E là số sự kiện chia tổng xác suất.

| Phiên bản | AUC | Brier | O/E | Hệ số dốc hiệu chỉnh |
|---|---:|---:|---:|---:|
| Logistic cố định | 0,72351 | 0,145264 | 1,0020 | 1,0616 |
| Boosting cùng bốn biến | 0,76254 | 0,137179 | 1,0126 | 0,9451 |
| Logistic với odds bị giảm một nửa | 0,72351 | 0,156136 | 1,6774 | 1,0616 |
| Boosting khi PAY_0 bị đặt 0 | 0,61750 | 0,169425 | 1,4139 | 0,6542 |

Chênh lệch Brier logistic trừ boosting 0,00809. Khoảng 95% [0,00562, 0,01042] từ 2.000 lần lấy mẫu lại theo nhóm X, cố định hai mô hình. Validation đã dùng để khám phá trước đây. Khoảng này không tính bất định huấn luyện và không xác nhận cải thiện trên cohort mới.

| Tỷ số hóa đơn trên hạn mức | N | Events | O/E | Slope |
|---|---:|---:|---:|---:|
| Âm | 109 | 21 | 0,9092 | 0,4131 |
| [0%,30%) | 2.804 | 510 | 1,0696 | 0,8366 |
| [30%,80%) | 1.487 | 348 | 0,9326 | 1,6376 |
| [80%,100%] | 1.186 | 290 | 0,9551 | 1,3139 |
| Trên 100% | 431 | 136 | 1,0824 | 0,9486 |

O/E toàn mẫu gần 1 nhưng nhóm thấp và trên 100% có số sự kiện vượt dự báo. Cần xem xét theo thời gian trước bất kỳ tái hiệu chỉnh nào. Nhóm hóa đơn âm sát ngưỡng tối thiểu 20 sự kiện, chỉ đọc mô tả. Tỷ số trên 100% không đủ để kết luận vi phạm hợp đồng.

## Findings và kiểm tra lại

Theo [sổ phát hiện](findings.md), V01 và V02 là giới hạn thật còn mở với biện pháp hạn chế sử dụng. V03–V05 là lỗi cài có chủ đích. Khi đảo trường, bộ kiểm tra schema từ chối và phép tính ổn định tránh tràn số. Khi odds bị dịch chuyển, AUC không phát hiện được lỗi nhưng O/E tăng mạnh. Phục hồi xác suất ban đầu đưa O/E về 1,002. Khi thay PAY_0 bằng 0, Brier tăng khoảng 0,03225. Lần chạy lại trên X gốc khớp chính xác từng xác suất. Đây là kiểm tra khôi phục input, chưa kiểm thử cảnh báo tại hệ thống thật.

Trước lần nghiên cứu kế tiếp, chủ mô hình cần so sánh mã PAY_0 dạng danh mục, kiểm tra cohort mới, thiết kế giám sát phân phối và chặn feed hỏng. Reviewer phải xác minh digest mới và đối chiếu theo nhóm trước khi đóng các giới hạn thật. Không hạ ngưỡng chỉ để thông qua.

## Tái lập và demo

Chọn Actions → research → Run workflow trên GitHub hosted. Xem lần lượt intake.json, dòng Frozen verification, kết quả nhóm, Challenger snapshot, Seeded và Restored. Đối chiếu CI trong challenge.py. Trường hợp thay đổi commit, không ghi đè báo cáo cũ. Phiên bản báo cáo này áp dụng cho hai run liên kết ở trên.


## Phụ lục kiểm tra ngưỡng • 14/12/2026
[Run 49146606689](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49146606689) thử ngưỡng kỹ thuật 0,20 trên 6.017 quan sát phát triển. Tính độc lập và tính lại khớp hoàn toàn khi giữ đủ độ chính xác. Có 2.894 điểm từ 0,20 trở lên. Nếu làm tròn đến hai chữ số theo half-up trước khi so, số này tăng thành 2.995. Có 101 điểm đổi nhóm (1,68%). V07 yêu cầu chỉ làm tròn lúc hiển thị. V06 chặn tên phiên bản cũ và alias không xác định. Đây là thử nghiệm bổ sung sau báo cáo, không xác lập ngưỡng kinh doanh. Giữ nguyên kết luận CONDITIONAL.

## V09 · Group separation before fitting

[Hosted check](https://github.com/susayold/credit-model-assurance-lab/actions/runs/49448362084) confirmed the five-fold membership digest before model fitting. On 23,914 development records, reversing the target and injecting a future repayment field left the approved feature matrix unchanged. The 6,086 reserved rows did not enter this check. The history fingerprint cannot identify borrowers under different histories. The [findings register](findings.md) lists owners and retest conditions. V01, V02 and the separate FM12 calibration finding V08 remain open.
