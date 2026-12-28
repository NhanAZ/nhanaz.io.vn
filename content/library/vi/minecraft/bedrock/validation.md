---
path: /library/minecraft/bedrock/validation/
kind: wiki
title: "Kiểm thử tương thích Bedrock"
description: "Phân biệt kiểm thử tự động, phiên thực và bằng chứng hỗ trợ server."
category: technology
topics: [minecraft, bedrock, testing, bes]
translationKey: bedrock-validation
order: 34
---

## Kiểm thử tương thích chứng minh điều gì

Một bộ test cục bộ chứng minh triển khai khớp kỳ vọng của test trong môi trường đó. Nó chưa chứng minh kỳ vọng khớp mọi server Bedrock. Để đánh giá tương thích, cần phối hợp fixture, kiểm thử loopback và bằng chứng phiên thực được phép. Mỗi tầng có phạm vi khác nhau. Một lần kết nối thành công không tự xác nhận client đồ họa đã hiển thị đúng hoặc mọi plugin đã xử lý đúng.

Trang này theo [quy trình kiểm thử thực tế](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md), [hướng dẫn release](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/releasing.md) và [hợp đồng capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) tại revision đã ghim. Quy trình của dự án là nguồn cho các gate được mô tả. Không coi nó là cam kết rằng mọi server công cộng cho phép kiểm thử. Kiểm tra chính sách và quyền của chủ hệ thống trước khi kết nối.

## Tầng kiểm thử cục bộ

Fixture kiểm tra mã hóa, giải mã, biên độ dài và các trường hợp dữ liệu không hợp lệ. Chọn byte kỳ vọng độc lập từ hợp đồng, giữ phiên bản nguồn. Một vòng ghi rồi đọc bằng cùng thư viện có thể bỏ sót lỗi hai chiều giống nhau. Khi thay đổi codec, thêm ca biên và so với nguồn độc lập nếu có.

Loopback tích hợp của dự án dùng RakNet, login offline, trao đổi pack không có pack, StartGame, spawn và chuyển tiếp packet có kiểu theo hai hướng. Nó kiểm tra shutdown, byte packet, view giải mã, metadata kết nối và GameData. Nó không kiểm tra xác thực Microsoft, routing công cộng, pack thật hay hành vi hiển thị client bán lẻ.

Nếu sửa một nhánh không được loopback đi qua, bổ sung test tập trung. Thay đổi transfer cần kiểm tra rewrite, kết nối hop kế và trao đổi pack khi có. Một login packs-only ở hop đầu không kiểm tra được nhánh này. Thay đổi giải mã pack cần fixture và bằng chứng đường giải mã được hỗ trợ.

## Chọn phép thử theo thay đổi

Với thay đổi parser, giữ cùng payload và so trường đã giải mã trước sau. Với thay đổi bridge, kiểm tra cả dữ liệu đầu vào và sự kiện chuyển tiếp tại đúng ranh giới. Với thay đổi xác thực, tách chính sách cache cục bộ khỏi phản hồi nhà cung cấp và endpoint. Với thay đổi viewer, kiểm tra asset, HTTP và JavaScript cùng kiểm tra trình duyệt khi giao diện thay đổi.

Lập bảng thay đổi, đường chạy, bằng chứng và điều chưa kiểm tra. Nếu một test không đi qua đường đã sửa, nó có thể vẫn hữu ích cho hồi quy chung nhưng chưa đủ cho kết luận cụ thể. Khi chưa rõ tác động runtime, điều tra đường gọi và bổ sung phép thử theo phạm vi.

## Đóng dấu bản dựng

Quy trình dự án yêu cầu commit revision cần thử, cây làm việc sạch, quality gate và bản dựng có revision. Script build từ chối cây bẩn để tránh gắn bằng chứng với commit không chứa mã đang chạy.

~~~powershell
.	oolsquality.ps1
.	oolsuild.ps1 -Version dev
.inedrock-engineering-suite.exe version
~~~

Ghi commit đầy đủ và kiểm tra nó xuất hiện đúng trong bản dựng. Một file executable có tên giống nhau có thể đến từ commit khác. Khi sửa mã sau khi thử, kết quả cũ không tự áp dụng cho revision mới. Lưu phiên bản môi trường và lệnh đã chạy.

## Phép thử packs-only

Chế độ packs-only đăng nhập upstream, trao đổi pack rồi dừng trước spawn, không mở listener cho client đồ họa. Nó hữu ích cho thay đổi thuộc login hoặc trao đổi tài nguyên. Không kết hợp với listen hoặc theo transfer. Nếu không có pack được chào, không ghi rằng luồng pack đã hoàn tất khi chưa quan sát.

Báo cáo cho phép thử này thường có result incomplete và normal_session not_observed. Điều đó thể hiện phạm vi chưa đến spawn. Chỉ đánh dấu packs_exchange pass khi capture chứng minh trao đổi pack được chào hoàn tất. Một kết nối thành công chưa đủ để xác nhận bước cụ thể.

## Gate release

Quy trình release yêu cầu phiên Go Golem Network có xác thực cho mỗi server trong ma trận sáu baseline của dự án. Hoàn tất pack được chào, tới spawn lobby rồi quit ngay. Không chọn form, dùng item hoặc vào minigame cho gate tối thiểu. Các phép khảo sát tuyến thuộc công việc khác.

Kiểm tra spawn, traffic hai chiều, packet decoded, đóng sạch, toàn vẹn capture và lỗi giao thức chưa giải thích. Khi pack mã hóa được chào, cần một archive giải mã thành công cho mỗi pack và không có lỗi giải mã. Cờ decrypt-resource-packs được yêu cầu cho release theo tài liệu. Thiếu khóa hoặc định dạng chưa hỗ trợ làm gate không đạt đầy đủ.

Danh sách baseline và chính sách server có thể thay đổi. Kiểm tra tài liệu hiện hành và quyền thực hiện trước khi chạy. Một yêu cầu nội bộ của dự án không cấp quyền vượt quy tắc của server. Không dùng tài khoản thay thế để né biện pháp thực thi hoặc sửa gói nhằm vượt kiểm tra.

## Báo cáo và quyền riêng tư

Báo cáo đã làm sạch giữ revision, thời gian, phiên bản giao thức, bộ đếm và nhóm lỗi an toàn. Nó loại địa chỉ, payload, nội dung khóa và metadata pack nhạy cảm theo hợp đồng. Vẫn phải rà JSON trước khi chia sẻ. Capture gốc có thể chứa dữ liệu riêng tư và tài nguyên bên thứ ba.

Ghi từng kiểm tra là pass, fail, not_observed hoặc not_applicable theo đúng điều kiện. Not_applicable chỉ phù hợp khi luồng có điều kiện thực sự không áp dụng. Nếu server không truy cập được hoặc bằng chứng thiếu, giữ incomplete. Không bỏ baseline thất bại khỏi bảng để làm gate xanh.

## Kiểm tra độ sẵn sàng

Khi đủ báo cáo cùng revision, script kiểm tra release readiness xác nhận nhãn server, gate và revision. Nó không thay thế việc xem capture để hiểu bất thường. Nếu thay đổi runtime, xây lại bản đóng dấu và chạy lại các báo cáo bị ảnh hưởng theo quy trình dự án.

Ngoại lệ delta chỉ tài liệu cho phép tái sử dụng báo cáo trong phạm vi đường dẫn được cho phép và quan hệ tổ tiên commit phù hợp. Giữ tested_revision ban đầu. Thay đổi mã sản phẩm, workflow hoặc cấu hình ngoài allowlist yêu cầu ma trận mới. Kiểm tra chính script để biết allowlist tại revision sử dụng.

## Điều tra khi gate thất bại

Xác định mốc cuối có bằng chứng rồi phân loại lỗi công cụ, hiểu sai giao thức, hành vi server hợp lệ hoặc sự cố bên ngoài. Chạy phép thử tập trung trên fixture hay loopback khi có thể. Nếu sửa mã, ghi nguyên nhân và test hồi quy, xây bản mới rồi thử lại phạm vi cần thiết. Không thêm workaround riêng chỉ để một server đạt màu xanh.

Một lần thử chỉ xác nhận điều kiện đã quan sát. CLI không chứng minh hình ảnh, điều khiển hay gameplay của client đồ họa. Nếu câu hỏi cần những điều đó, thiết kế phép thử riêng có người vận hành và ghi phạm vi rõ.
## Xây bảng bằng chứng

Một bảng kiểm thử tốt có hàng cho từng đường chạy và cột cho revision, môi trường, điều kiện đầu, kết quả mong đợi và quan sát thực tế. Gắn mỗi kết luận với capture hoặc test cụ thể. Một dấu pass không có nguồn khó được người khác xác nhận. Nếu dữ liệu không đủ, ghi mốc cuối đã thấy và điều cần quan sát thêm.

Ví dụ thay đổi bộ đọc packet có ba hàng. Hàng fixture kiểm tra byte và kiểu trường ở biên. Hàng loopback kiểm tra bộ đọc khi luồng kết nối hoạt động. Hàng phiên thực được phép kiểm tra các dạng dữ liệu mà server thử cung cấp. Nếu phiên thực không có loại packet liên quan, hàng đó chưa xác nhận thay đổi, dù phiên đã spawn.

Khi sửa lỗi chỉ xuất hiện với một chuỗi sự kiện, giữ thứ tự và điều kiện trước lỗi trong fixture. Không chỉ lưu packet cuối nếu trạng thái từ packet trước quyết định cách đọc. Một test hồi quy cần thất bại với hành vi cũ và đạt với sửa đổi khi có thể kiểm tra an toàn.

## Đọc trạng thái có điều kiện

Pass có nghĩa điều kiện kiểm tra đã được chứng minh trong phạm vi nêu. Fail nghĩa quan sát trái kỳ vọng. Not_observed nghĩa thiếu bằng chứng hoặc chưa đến bước đó. Not_applicable chỉ dùng khi điều kiện của phép thử thực sự không áp dụng theo quy trình. Không chuyển lỗi kết nối thành not_applicable để hoàn thành gate.

Giả sử server không chào pack mã hóa. Việc giải mã pack có thể không áp dụng theo điều kiện được tài liệu cho phép. Nếu server chào pack mã hóa nhưng thiếu khóa, đó là thiếu hoặc lỗi bằng chứng. Hai tình huống có thể cùng không tạo archive giải mã, nhưng kết luận khác nhau.

Đối với traffic hai chiều, đếm packet decoded theo hướng trong capture đã đóng và xác minh. Không lấy số dòng tổng để chứng minh cả hai hướng. Nếu có raw mà không có decoded, xem lỗi giải mã và phạm vi codec. Một packet chưa hỗ trợ cần được giải thích theo gate, không tự coi là thành công.

## Thiết kế ca âm

Tạo fixture có độ dài sai, payload bị cắt hoặc thứ tự không hợp lệ. Kiểm tra lỗi xuất hiện ở ranh giới mong đợi và không bị biến thành kết quả thành công. Với loopback, dừng một đầu theo cách có kiểm soát và đọc lý do đóng. Giữ riêng lỗi dự kiến của ca âm với lỗi bất thường của bộ test.

Một test timeout nên xác định mốc đã gửi và mốc chưa nhận. Dùng deadline đủ ngắn cho test nhưng không dựa vào sleep cố định để đoán trạng thái. Khi cleanup thất bại, ghi cả lỗi gốc và lỗi dọn. Không đánh dấu cả test đạt chỉ vì tiến trình đã thoát.

## Rà bằng chứng sau thay đổi

Sau khi sửa runtime, so revision trong binary với commit cần kiểm tra. Nếu binary cũ, kết quả không áp dụng dù file có tên đúng. Chạy quality gate trên cây sạch theo quy trình dự án. Lưu lệnh và trạng thái, rồi tạo capture mới cho bản dựng tương ứng.

Nếu một báo cáo cũ được tái sử dụng cho delta tài liệu, kiểm tra quan hệ tổ tiên và toàn bộ đường dẫn thay đổi. Một file cấu hình runtime nằm ngoài allowlist làm ngoại lệ không còn áp dụng. Giữ tested_revision gốc trong báo cáo và ghi candidate riêng. Không sửa metadata để làm báo cáo trông như chạy trên commit mới.

## Đọc một báo cáo release

Mỗi baseline trong tài liệu có báo cáo riêng cho cùng revision runtime. Danh sách ở revision ghim gồm The Hive, Galaxite, Lifeboat, Mineville Zeqa, Enchanted và CubeCraft. Đây là danh sách của quy trình dự án, chưa phải quyền truy cập hoặc chấp thuận của từng server. Kiểm tra quy tắc hiện hành trước khi thực hiện. Nếu một đích không được phép hoặc không khả dụng, ghi giới hạn và giữ gate chưa hoàn tất.

Phiên tối thiểu dùng client Go, hoàn tất pack được chào, tới spawn lobby và đóng ngay. Không cần vào minigame hoặc chọn form. Với Enchanted, form hub tự gửi có thể được ghi nhưng không thuộc yêu cầu chọn tuyến của release. Khảo sát tuyến là một phép thử riêng, với quyền và mục tiêu riêng.

Báo cáo cần kết nối, xác thực, mốc pack, spawn, traffic hai chiều, giải mã và đóng sạch. Nếu có pack mã hóa, mỗi pack cần kết quả giải mã thành công theo hợp đồng và không có lỗi giải mã. Khi artifact tự động được bật, kiểm tra trạng thái hoàn tất và mốc nguồn của nó. Kiểm tra toàn vẹn capture vẫn là một bước độc lập.

Một báo cáo pass không chứng minh mọi server có cùng thứ tự packet. Các server có thể khác phần mềm, hạ tầng, gói tùy chọn và thời gian. So sánh cần hợp đồng giao thức và mốc có ý nghĩa, không yêu cầu hai luồng giống từng byte. Khi có lỗi chưa giải thích, giữ nó trong báo cáo để người rà soát quyết định.

## Ví dụ quyết định theo bằng chứng

Giả sử một phiên tới spawn, đóng sạch và verify đạt nhưng không có packet decoded ở hướng gửi. Gate traffic hai chiều chưa đạt. Kiểm tra producer, bộ lọc và raw event để phân biệt thiếu quan sát với lỗi giải mã. Không dùng số packet nhận để bù cho hướng gửi.

Một phiên khác có pack mã hóa nhưng việc tạo archive dẫn xuất thất bại. Bản gốc vẫn có thể toàn vẹn. Kiểm tra lỗi giải mã và phạm vi hỗ trợ của bộ đọc. Gate giải mã không đạt dù verify của dữ liệu chuẩn thành công. Không tự đánh dấu not_applicable vì thiếu khóa.

Một ca packs-only hoàn tất trao đổi nhưng không spawn là bằng chứng hữu ích cho thay đổi trao đổi pack. Kết quả incomplete theo hợp đồng release vì phiên bình thường chưa được quan sát. Nếu thay đổi liên quan transfer, cần ca bổ sung tới hop sau. Nếu không có pack nào được chào, ghi mốc thực tế thay vì khẳng định luồng pack đã chạy.

## Tách lỗi công cụ và điều kiện bên ngoài

Khi kết nối không thành công, ghi thời điểm, bản dựng, giai đoạn lỗi và mã lỗi đã làm sạch. So với đối chứng cục bộ và lịch sử có cùng điều kiện nếu được phép. Một dịch vụ ngoài có thể gián đoạn hoặc thay đổi chính sách. Không suy ra lỗi bộ đọc chỉ từ việc một endpoint từ chối kết nối.

Nếu lỗi tái hiện qua fixture, thu nhỏ dữ liệu và thêm kiểm thử hồi quy. Nếu chỉ xuất hiện ở phiên thực, xác định mốc sai lệch đầu tiên và loại bằng chứng cần thêm. Không thay đổi hành vi theo tên server chỉ để che lỗi. Mọi thay đổi runtime cần bản dựng mới và phạm vi thử lại tương ứng.

## Xác nhận sau cùng

Script check-release-readiness nhận revision 40 ký tự và kiểm tra đủ báo cáo bắt buộc cùng gate. Với ngoại lệ tài liệu, nó còn kiểm tra quan hệ tổ tiên và danh sách đường dẫn cho phép. Kết quả script không thay thế việc người rà soát xem bằng chứng bất thường. Lưu kết quả quality gate và revision của binary cùng hồ sơ.

Báo cáo công khai chỉ chứa dữ liệu đã được rà soát. Capture gốc cần được giữ theo quyền và chính sách lưu trữ. Không đưa cache đăng nhập, khóa pack hoặc tài nguyên bên thứ ba vào commit. Nếu cần trích bằng chứng, dùng tham chiếu được phép và ghi rõ cách tạo báo cáo đã làm sạch.

## Hồ sơ cho một thay đổi transfer

Giả sử thay đổi xử lý transfer. Ca đầu kiểm tra dữ liệu đích hợp lệ và rewrite theo hợp đồng. Ca tiếp theo kiểm tra kết nối hop sau, hoàn tất pack và spawn. Nếu transport hỗ trợ giữ GUID theo hợp đồng, kiểm tra bằng chứng tương ứng. Ca âm kiểm tra đích không hợp lệ và giới hạn hop. Không coi việc ping trước kết nối thất bại là lỗi chặn nếu nó được đánh dấu best_effort và luồng chính hoàn tất.

Ghi riêng thời gian ping, login và pack. Tài liệu mô tả ping khám phá tùy chọn có giới hạn riêng cho kết nối đầu và hop tiếp. Nếu hết thời hạn toàn phiên, xác định bước tiêu thời gian trước khi tăng timeout. Một ping thất bại không tự chứng minh server đích không thể kết nối.

Kết quả local phải có đường chạy tới hop sau. Nếu chỉ có kết nối đầu, đánh dấu phần transfer chưa được kiểm tra. Với phiên được phép ngoài mạng, ghi đích đã làm sạch và mốc từng hop. Không tự theo đích nằm ngoài phạm vi được phép. Giữ capture riêng cho mỗi lần thử và dùng báo cáo không chứa payload khi chia sẻ.

## Phân biệt kiểm thử tài liệu

Một thay đổi chỉ văn bản có thể không ảnh hưởng runtime, nhưng cần kiểm tra đường dẫn và hợp đồng được mô tả. Đối chiếu lệnh với help tại revision ghim, kiểm tra URL nguồn và tránh ghi kết quả chưa chạy như đã chạy. Nếu tài liệu thay đổi hướng dẫn sử dụng tính năng, rà cả ví dụ lệnh và điều kiện an toàn.

Khi dùng lại bằng chứng cũ, nói rõ revision đã kiểm thử. Một báo cáo của bản trước có thể hỗ trợ giải thích nhưng chưa tự xác nhận thay đổi mới. Chỉ áp dụng ngoại lệ được script và quy trình cho phép.

## Điều kiện dừng một lần thử

Xác định trước mốc dừng và ngân sách thời gian. Nếu server từ chối hoặc chính sách không cho phép, dừng và ghi nguyên nhân. Không thay tài khoản để vượt từ chối. Khi một lần thử bị gián đoạn, giữ trạng thái chưa hoàn tất và nguồn đã thu được. Chỉ chạy lại khi điều kiện và quyền truy cập được xác nhận.

Một báo cáo cuối cần phân biệt kết quả test cục bộ với quan sát live. Nếu không thực hiện phép thử live, ghi rõ điều đó. Đường dẫn tới fixture và lệnh tái hiện có thể đủ cho phần cục bộ mà không cần công khai capture riêng tư.

Khi xem lại một gate, kiểm tra cả tiêu chí đã định trước và kết quả thực. Một thay đổi tiêu chí sau khi chạy cần được giải thích trong hồ sơ. Nếu không, phép so giữa hai revision có thể đang đo hai điều khác nhau.

Mỗi lần thử cần mã định danh riêng để tránh nhầm kết quả của lần trước. Nếu cùng một revision được chạy lại, ghi nguyên nhân chạy lại và giữ cả hai kết quả.
