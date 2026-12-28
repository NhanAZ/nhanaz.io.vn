---
kind: blog
title: "Golem và bài toán kiểm thử Minecraft bằng tác nhân tự động"
description: "Hai cách quan sát hành vi server và giới hạn của từng cách kiểm thử."
category: technology
topics: [minecraft, bedrock, golem, testing, mcp]
translationKey: golem-testing
path: /posts/golem-va-bai-toan-kiem-thu-minecraft/
date: "2026-12-27"
order: 25
---

## Một lệnh chạy được chưa chứng minh plugin đúng

Giả sử plugin có lệnh nhận vật phẩm khi người chơi có quyền. Một tác nhân gửi lệnh, CLI trả thành công, nhưng túi đồ không đổi. Nếu bài thử chỉ nhìn mã thoát, nó sẽ báo xanh. Người viết plugin lại cần biết sự kiện có bị hủy, quyền có được kiểm tra và vật phẩm có thực sự vào đúng ô hay không. Đây là ba quan sát khác nhau.

Golem cung cấp đường mô phỏng người chơi bên trong server thử nghiệm và đường client Bedrock qua mạng. Bài này tập trung vào cách thiết kế phép thử có kết quả kiểm chứng được. Ví dụ plugin nhận vật phẩm là tình huống minh họa, không phải lời kể về một lỗi cụ thể của server công khai. [Tài liệu Golem](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) mô tả hợp đồng mô phỏng.

## Chọn đúng môi trường

Mô phỏng phù hợp cho server bỏ được, nơi ta kiểm soát world, plugin và dữ liệu. Companion có thể đổi quyền, inventory và trạng thái thế giới. Một thư mục data có quyền ghi cho phép điều khiển người chơi mô phỏng và chạy PHP tin cậy với quyền plugin. Chỉ cấp quyền cho người có trách nhiệm quản trị môi trường thử.

Đường network đi qua giao thức, đăng nhập và gói tài nguyên. Nó hữu ích khi câu hỏi là client có kết nối và tới spawn hay không. Mô phỏng trong server không chứng minh luồng mạng. Ngược lại, một phiên mạng đến spawn không chứng minh một handler plugin đã cập nhật inventory. [Golem Network](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) giải thích đường kết nối riêng.

## Kiểm tra khả năng trước khi gửi hành động

Bản runtime mô phỏng và companion phải tương thích. Quy trình build của dự án kiểm tra revision và hash của nguồn runtime. Khi server khởi động, companion kiểm tra lại nguồn đã khóa. Nếu không khớp, không tiếp tục gửi yêu cầu với giả định mọi hành động đều có sẵn.

Sau khi server sẵn sàng, dùng capabilities để xem các thao tác và tham số thực sự được hỗ trợ. Tên người chơi không phân biệt hoa thường. Chọn tên dành riêng cho thử nghiệm, tránh tên người đang online, đã lưu hoặc có quyền operator. Người chơi mô phỏng tồn tại qua các lần gọi CLI nên cần biết trạng thái ban đầu.

## Một kịch bản có trạng thái

Kịch bản nên bắt đầu bằng kiểm tra môi trường, tạo người chơi thử, đặt trạng thái đầu vào, thực hiện hành động và kiểm tra kết quả. Khi xong, dọn người chơi do companion quản lý. Nếu một bước thất bại, giữ journal và kiểm tra trạng thái còn lại trước khi chạy lại. Reset có thể ngắt người chơi mô phỏng và bỏ quyền operator mà factory đã cấp.

Đừng giả định mọi thao tác đều hoàn tác được. Một plugin có thể đã ghi vào kho dữ liệu hoặc gửi thông báo sang hệ thống khác. Hãy dùng world và dịch vụ thử riêng. Nếu cần kiểm tra tác dụng bên ngoài, cấu hình một đích giả có thể kiểm tra và dọn dữ liệu của nó theo hợp đồng riêng.

## Thực hiện thành công và hiệu ứng thành công

Một yêu cầu chat có thể được gửi thành công trong khi handler hủy sự kiện. Mã thoát của CLI phản ánh việc xử lý yêu cầu hoặc lỗi kịch bản, chưa chắc phản ánh thay đổi nghiệp vụ. Hãy kiểm tra inventory trước và sau, hoặc trạng thái plugin mà bạn có quyền đọc. Đối với lệnh bị từ chối, kết quả mong đợi có thể chính là không thay đổi.

Ví dụ, đặt một người chơi không có quyền vào trạng thái ban đầu đã biết. Gửi lệnh nhận vật phẩm rồi đọc inventory. Kiểm tra không có vật phẩm mới và đọc sự kiện liên quan nếu đã đăng ký. Tiếp theo, trong môi trường thử, cấp quyền theo cơ chế của server và lặp lại. Hai hàng kiểm tra phân biệt từ chối đúng với lệnh luôn thất bại.

## Chờ theo tick

Một hành động có thể lập lịch thay đổi ở tick sau. Đọc trạng thái ngay sau khi gửi yêu cầu có thể quá sớm. Golem có các thao tác chờ theo tick và waitFor cho điều kiện. Chọn giới hạn chờ hữu hạn, ghi rõ điều kiện, và kiểm tra giá trị cuối. Chờ cố định quá lâu làm test chậm; chờ quá ngắn tạo lỗi không ổn định.

Timeout theo đồng hồ là một giới hạn khác với tick. Khi server bị chậm, cùng số tick có thể tốn thời gian thực khác nhau. Đặt timeout của yêu cầu đủ lớn cho cửa sổ chờ, nhưng không vô hạn. Nếu timeout, xem server đã thực hiện phần nào trước khi dừng. Các hiệu ứng đã xảy ra không tự bị hoàn tác.

## Sự kiện giúp giải thích vì sao

Đăng ký sự kiện trước hành động cần quan sát. Một projection có thể ghi lớp sự kiện và trạng thái hủy tại vị trí observer trong thứ tự handler. Một handler chạy sau vẫn có thể đổi trạng thái. Vì vậy snapshot không tự là bằng chứng cuối cùng về hiệu ứng. Đọc trạng thái server sau hành động để bổ sung.

Nếu đăng ký lớp cha và lớp con, cùng một sự kiện có thể xuất hiện hơn một lần. Khi đếm, dùng lớp chính xác theo mục tiêu. Đừng cộng mọi dòng journal thành số lần người chơi hành động. Giữ cursor và phạm vi đăng ký để lần đọc sau không vô tình đếm lại dữ liệu cũ.

## Khi cần kiểm tra trường riêng của plugin

JSON action chỉ biểu diễn một tập thao tác chung. Với sự kiện custom hoặc dịch vụ plugin, một PHP script tin cậy có thể đọc đối tượng gốc trong server thử. Script có quyền plugin và không được sandbox. Chỉ chạy mã đã xem xét trong thư mục scripts được quản lý. Không đưa secret vào source vì journal có thể giữ bản source và hash.

Trả về một projection nhỏ gồm các trường cần xác nhận. Đừng trả toàn bộ world hoặc đối tượng plugin lớn. Nếu script chờ tick, dùng cơ chế chờ được hỗ trợ để không chặn main thread. Giới hạn thời gian của CLI không thể cưỡng bức dừng PHP tùy ý đang chặn server.

## Đọc journal đúng nghĩa

Journal mô phỏng ghi boot, sequence, thời gian và tick cùng yêu cầu, kết quả và projection. Nó khác capture mạng và không dùng bộ kiểm tra capture mạng thay thế. Byte packet do server mô phỏng serialize không phải byte nhận từ socket thật. Nếu câu hỏi liên quan nén hoặc transport, cần đường network phù hợp.

Các giới hạn số người chơi, subscription, inbox và kích thước journal được công bố trong tài liệu. Khi vượt giới hạn, companion có thể báo lỗi hoặc đóng người chơi. Một cursor quá cũ không được âm thầm coi là lịch sử đầy đủ. Đọc dữ liệu cần thiết trước khi clear inbox hay reset.

## Xây phép thử quyền theo hai nhánh

Một fixture minh họa có thể có người chơi A không được phép, người chơi B được cấp quyền trong server thử. Cả hai bắt đầu với inventory rỗng và cùng lệnh. Sau mỗi lệnh, đợi điều kiện có giới hạn rồi đọc inventory và nhật ký. Nhánh A phải không nhận vật phẩm, nhánh B phải nhận đúng số lượng. Kiểm tra số lượng cụ thể để phát hiện nhân đôi.

Nếu cả hai không nhận, xem có sự kiện hủy hay lệnh chưa được đăng ký. Nếu cả hai nhận, xem kiểm tra quyền và trạng thái quyền ban đầu. Nếu chỉ một lần ngẫu nhiên lệch, đọc thứ tự tick và tác vụ nền. Một test chỉ kiểm tra B nhận được sẽ bỏ qua lỗi cho phép mọi người nhận.

## Khi nhiều người chơi tương tác

Một bài thử giao dịch có thể cần hai người chơi trong cùng world. Xác định vị trí và inventory ban đầu của từng người. Gửi hành động theo thứ tự trong một kịch bản, thay vì mở hai tiến trình CLI rồi hy vọng thứ tự giống nhau. Sau giao dịch, kiểm tra tổng số vật phẩm và phân bố giữa hai người.

Nếu một bước thất bại giữa chừng, đừng tự chạy lại hành động có thể đã có hiệu ứng. Đọc journal và trạng thái hiện tại. Có thể cần khởi tạo lại world thử trước khi lặp. Việc chỉ gửi lại bước cuối có thể biến lỗi giao dịch thành một tình huống đầu vào khác hoàn toàn.

## Bàn giao cho agent

Cho agent biết server thử nào được phép, revision plugin, quyền được cấp, trạng thái ban đầu và điều kiện đạt. Yêu cầu nó lưu kịch bản, output từng bước, journal liên quan và mốc đầu tiên lệch. Mỗi kết luận cần tham chiếu sequence hoặc tick, kèm điều chưa quan sát được.

Nếu agent dùng MCP, chỉ cấp các công cụ cần thiết. Chế độ simulation có simulate nhưng không cung cấp chạy PHP qua MCP. Không mở thêm quyền chạy code chỉ để thuận tiện. Khi cần kiểm tra plugin sâu hơn, người quản trị có thể xem xét script tin cậy riêng. [Hợp đồng MCP](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md) ghi ranh giới công cụ.

## Tiêu chí kết thúc

Một phép thử tốt có thể thất bại có ích. Nó cho biết yêu cầu nào được gửi, trạng thái nào thực sự đổi và điều kiện nào không đạt. Sau khi sửa plugin, chạy lại cùng fixture trên môi trường sạch và giữ kết quả trước sửa. Nếu test chỉ qua sau khi tăng thời gian chờ tùy tiện, tìm lại điều kiện đồng bộ còn thiếu.

Cuối cùng dọn tài nguyên thử theo phạm vi đã định và giữ bằng chứng cần thiết ở nơi riêng tư. Một báo cáo mô phỏng không chứng minh mọi client thật hoạt động. Nó chứng minh những hành động và trạng thái đã kiểm tra trong môi trường đã ghi. Giới hạn ấy giúp bài thử dùng được khi người khác đọc lại sau nhiều revision.
## Một menu kiểm thử có thể lặp lại

Tài liệu Golem đưa ví dụ mở menu bằng chat, đọc form, chọn nút rồi chờ thông báo. Với plugin thử của mình, hãy ghi trước lệnh mở menu, tên nút và thông báo mong đợi. Nếu menu thay đổi theo quyền, kiểm tra quyền và nội dung form trước khi chọn. Một chỉ số nút cố định dễ trỏ sang hành động khác khi plugin thêm mục.

Sau khi chọn, đợi thông báo trong giới hạn tick. Kiểm tra inbox ban đầu để tránh nhận nhầm một thông báo cũ. Nếu cần xóa inbox, đọc và lưu phần bằng chứng cần thiết trước. Nếu kịch bản dừng giữa chừng, bước reset cuối sẽ không chạy. Người quản trị cần kiểm tra journal rồi dọn trong một yêu cầu riêng.

## Chuyển động và quyền điều khiển

Golem phân biệt move trả về ngay với walk hoặc walkTo chờ đến nơi. Khi dùng move, đọc trạng thái movement để biết pending, arrived, failed hay cancelled. Một lệnh move mới thay đích cũ. Kết quả cũ không được coi là hoàn tất đích mới. Nếu bài thử cần quan sát giữa đường, dùng đường không chặn và kiểm tra đúng trạng thái.

Tác vụ tự chủ có thể tiếp tục khi CLI đóng. Đọc state không tự dừng nó. Trước một phép thử yêu cầu trạng thái cố định, tắt autonomy hoặc dùng thao tác điều khiển trực tiếp theo hợp đồng. Ghi seed, profile và trait nếu cần tái hiện quyết định. Cùng seed không đảm bảo thế giới chạy giống hệt khi thứ tự sự kiện khác.

## Giới hạn của phép thử đặt block

placeBlock sử dụng đường tương tác của Player. Người chơi cần có item block trong tay và tọa độ chỉ block được click, kèm mặt phù hợp. Nếu block có tương tác riêng, trạng thái sneak có thể ảnh hưởng kết quả. Giá trị boolean của yêu cầu chỉ mô tả tương tác được chấp nhận ở đường đó. Để chứng minh block đã đặt, đọc trạng thái world bằng phép kiểm tra được phép.

Một fixture nên ghi block ban đầu, item trên tay, mặt click và vị trí kết quả. Kiểm tra cả trường hợp plugin hủy tương tác. Nếu block xuất hiện dù tương tác bị từ chối, kiểm tra fixture có vô tình thay world trực tiếp không. Giữ thế giới thử tách biệt vì thao tác có thể làm thay đổi dữ liệu thật.

## Một kịch bản cần điều kiện ban đầu

Trước khi chạy, đọc danh sách người chơi companion đang giữ. Reset tác động toàn bộ người chơi do companion sở hữu, nên chỉ dùng trên phiên thử riêng. Kiểm tra plugin và world đúng revision. Nếu setup không đạt, dừng trước hành động. Đừng cố sửa trạng thái bằng một lệnh không nằm trong phạm vi kiểm thử.

Sau mỗi bước quan trọng, lưu id và kết quả. Khi có lỗi, tìm bước đầu tiên sai thay vì chỉ đọc dòng cuối. Một lỗi timeout có thể xảy ra sau khi hành động đã thay đổi world. Chạy lại tự động có thể phát thêm vật phẩm hoặc lặp giao dịch. Chỉ thử lại khi biết trạng thái ban đầu đã được khôi phục.

## Đọc một kết quả chờ

Giả sử plugin lên lịch xác nhận ở tick sau. waitFor kiểm tra điều kiện theo tick đến giới hạn. Nếu điều kiện chỉ là chuỗi Confirmed trong inbox, một chuỗi cũ có thể làm bài thử qua ngay. Tách inbox theo pha hoặc kiểm tra một giá trị mới gắn với yêu cầu. Nếu không có định danh giao dịch, ghi giới hạn này trong báo cáo.

Nếu waitFor hết hạn, xem tick server có tiến không và sự kiện nào xuất hiện. Một handler không chạy khác một handler chạy rồi từ chối. Hai trường hợp đều có thể để inventory không đổi. Bằng chứng sự kiện giúp phân biệt, còn trạng thái cuối xác nhận hiệu ứng. Giữ cả hai trong báo cáo.

## Khi cần script có quyền plugin

Script tin cậy có thể đọc dịch vụ plugin mà JSON action không biểu diễn. Hãy trả projection nhỏ và định nghĩa trường nào là kết quả. Dùng cơ chế chờ theo tick được hỗ trợ nếu cần, tránh chặn main thread. Timeout của CLI có tính hợp tác đối với PHP tùy ý và không thể cưỡng bức ngắt code đang chặn server.

Một script kiểm thử có thể dùng finally để dọn trạng thái do chính nó tạo. Điều đó vẫn không hoàn tác mọi tác dụng của plugin ngoài phạm vi script. Giữ source và hash trong journal theo cơ chế dự án, không nhúng thông tin xác thực. Người xem xét script cần biết rõ quyền và tài nguyên mà nó có thể sửa.

## Kiểm tra giới hạn journal

Journal theo boot có giới hạn dung lượng và số projection trong bộ nhớ. Khi cursor hết hạn, không coi phần dữ liệu còn lại là toàn bộ lịch sử. Đọc những bản ghi cần thiết trước khi reset, đóng người chơi hoặc xóa inbox. Nếu phạm vi quan sát bị mất, đánh dấu phép thử chưa đủ bằng chứng.

Báo cáo cuối nên nêu điều kiện, trạng thái ban đầu, hành động, mốc chờ và giá trị thực tế. Thêm sequence và tick cho sự kiện liên quan. Một agent có thể dùng cấu trúc này để chỉ ra lỗi ở setup, xử lý hay xác nhận, rồi chuyển fixture nhỏ cho người sửa plugin.

## Một kịch bản JSON Lines có thể đọc lại

Một dòng có thể mang id để nối yêu cầu với phản hồi. Ví dụ kịch bản menu trong tài liệu lần lượt spawn, chat, đọc form, chọn nút và waitFor thông báo. Người viết cần thay lệnh, tên nút và chuỗi mong đợi theo plugin thực sự cài. id hỗ trợ truy vết bước lỗi, không tự biến hành động thành idempotent.

Khi chạy bằng input file, kịch bản dừng ở phản hồi thất bại đầu tiên. Điều này làm bước dọn cuối có thể bị bỏ qua. Hãy lưu file đầu vào và output từng dòng. Nếu timeout ở bước chọn nút, đọc trạng thái trước khi chọn lại vì server có thể đã xử lý. Sau đó mới quyết định dọn hay tái tạo môi trường.

## Phân biệt mô phỏng với kết nối mạng

Một bài thử permission trong server có thể gọi đường Player và handler plugin. Nó không đi qua xác thực, nén, RakNet hay client Bedrock thật. Bài thử network lại có thể xác nhận login và spawn mà không chạy lệnh plugin. Khi một thay đổi ảnh hưởng cả hai, giữ hai nhóm bằng chứng riêng.

Nếu mục tiêu chỉ là kiểm tra hành vi của handler, mô phỏng cho phép thiết lập trạng thái dễ hơn. Nếu lỗi chỉ xuất hiện sau trao đổi gói qua mạng, cần một đường network được phép với capture tương ứng. Không dùng byte packet tổng hợp từ mô phỏng để kết luận byte trên socket đã giống hệt.

## Khi chạy lại sau bản sửa

Giữ một fixture gây lỗi trước sửa. Ghi revision plugin, runtime và companion cùng cấu hình world. Chạy fixture sau sửa trên trạng thái ban đầu tương đương. Nếu lỗi biến mất nhưng cả quyền và cấu hình cũng đổi, chưa thể quy kết kết quả cho bản sửa.

Đối với test nhiều người chơi, kiểm tra cả tổng và phân bố tài nguyên. Một giao dịch có thể giữ tổng nhưng chuyển nhầm người, hoặc đúng người nhưng nhân đôi số lượng. Hai assertion riêng làm báo cáo chỉ ra loại sai khác. Khi test thất bại, giữ trạng thái cần thiết để phân tích trước khi reset.

## Đọc một kịch bản hai người chơi

Ví dụ nhỏ trong tài liệu tạo hai người chơi, liệt kê, đọc vị trí người thứ nhất và inventory người thứ hai rồi reset. Các thao tác ấy kiểm tra đường điều khiển cơ bản trước khi thêm plugin. Nếu tên đã tồn tại, setup phải thất bại thay vì sử dụng người chơi có sẵn. Nếu list không chứa cả hai, chưa nên chuyển sang kiểm tra giao dịch.

Với mỗi bước, lưu tên thao tác và trạng thái trả về. Vị trí giúp xác nhận người chơi ở world dự kiến; inventory là điểm xuất phát cho phép so sau. Reset chỉ được thực hiện trong phiên thử riêng vì nó ảnh hưởng mọi người chơi companion sở hữu. Khi kịch bản dừng trước reset, giữ journal và dọn có chủ đích sau khi kiểm tra.
