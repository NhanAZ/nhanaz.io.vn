---
path: /library/minecraft/bedrock/authentication/
kind: wiki
title: "Xác thực phiên Bedrock"
description: "Phân biệt danh tính tài khoản, xác thực kết nối và nhãn hiển thị trong công cụ."
category: technology
topics: [minecraft, bedrock, security]
translationKey: bedrock-authentication
order: 28
---

## Xác thực nằm ở đâu trong phiên

Một kết nối Bedrock qua proxy có hai đầu độc lập. Client kết nối tới proxy ở phía downstream, còn proxy mở kết nối tới server ở phía upstream. Mỗi đầu có bước thiết lập và trạng thái xác thực riêng. Việc client vào được proxy chưa chứng minh upstream đã chấp nhận tài khoản mà proxy dùng. Ngược lại, một token hợp lệ ở upstream không nói gì về danh tính được kiểm tra ở downstream.

Bài này giải thích cách đọc trạng thái và quản lý tài khoản của Bedrock Engineering Suite, dựa trên [hướng dẫn tài khoản](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) và [nghiên cứu giao diện xác thực](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/session-auth-interfaces.md) tại revision đã ghim. Các lệnh minh họa dành cho môi trường được phép kiểm thử. Không đưa token, mã thiết bị hoặc dữ liệu phiên thật vào ví dụ và báo cáo công khai.

## Ba loại thông tin dễ nhầm

Nhãn tài khoản là tên cục bộ để chọn bộ nhớ đệm. Nhãn không phải bằng chứng về tên Minecraft trong token. Một nhãn như TestAccount có thể được đổi tên mà không thay đổi danh tính phía nhà cung cấp. Khi đọc log, hãy xem nhãn là chỉ dẫn tìm cấu hình trên máy đang chạy.

Token là thông tin bí mật mà ứng dụng dùng để thực hiện quy trình xác thực hoặc làm mới theo hợp đồng nhà cung cấp. Nó có vòng đời riêng. Một nhãn tồn tại trong registry không bảo đảm token còn dùng được. Một file cache tồn tại cũng không chứng minh server sẽ chấp nhận phiên tiếp theo.

Metadata phiên mô tả điều đã được thương lượng hoặc báo cáo trong kết nối. Phiên bản giao thức và thông tin client tự báo là hai nguồn khác nhau. Khi chúng lệch nhau, giữ cả hai cùng vai trò kết nối. Không suy ra danh tính người chơi từ một chuỗi tên hiển thị hoặc một nhãn do người vận hành đặt.

## Đăng nhập lần đầu

Trên máy có bản dựng phù hợp, mở terminal tương tác và chạy lệnh đăng nhập. Hãy đọc lời nhắc của công cụ tại phiên bản đang dùng.

~~~powershell
.inedrock-engineering-suite.exe login
.inedrock-engineering-suite.exe accounts
~~~

Ở lần đầu, người dùng phải chọn nhãn cục bộ không rỗng. Tài khoản đăng nhập thành công đầu tiên trở thành mặc định. Khi đã có tài khoản, nhấn Enter ở lời nhắc có thể xác thực lại tài khoản mặc định. Dùng nhãn rõ ràng khi cần thêm hoặc xác thực lại một tài khoản khác.

~~~powershell
.inedrock-engineering-suite.exe login TestAccount
.inedrock-engineering-suite.exe use TestAccount
~~~

Luồng đăng nhập thiết bị có bước người dùng xác nhận với nhà cung cấp. Chỉ làm theo lời nhắc từ công cụ tin cậy và kiểm tra địa chỉ nhà cung cấp. Đừng gửi mã thiết bị vào chat của tác nhân hay dán token vào báo cáo lỗi. Tài liệu [OAuth device authorization](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code) mô tả cơ chế chung. Chi tiết phiên Minecraft cần được đối chiếu với triển khai của công cụ.

## Chọn đúng phía cần kiểm tra

Tùy chọn xác thực upstream của proxy điều khiển kết nối tới server. Tùy chọn cho phép client chưa xác thực lại tác động đến phía downstream. Hai thiết lập giải quyết hai câu hỏi khác nhau. Giữ kiểm tra mặc định khi làm việc với server thực và chỉ dùng cấu hình offline trong phòng thử nghiệm cục bộ được kiểm soát.

~~~powershell
.inedrock-engineering-suite.exe run --upstream "<UPSTREAM>" --auth device
~~~

Thay địa chỉ bằng endpoint được phép sử dụng. Nếu proxy không kết nối upstream, đọc lỗi của bước đó trước. Nếu client không vào được proxy, kiểm tra listener và trạng thái downstream riêng. Việc bật tùy chọn bỏ kiểm tra không phải cách sửa một cache hết hạn ở phía còn lại.

Một báo cáo tốt có vai trò kết nối, thời điểm, phiên bản công cụ và loại lỗi. Tránh ghi nguyên header, nội dung token hoặc mã đăng nhập. Nếu cần so sánh metadata giữa hai phía, chỉ giữ trường không nhạy cảm và giải thích cách lấy. Tên tài khoản cục bộ có thể xuất hiện trong chẩn đoán, vì vậy hãy làm sạch trước khi chia sẻ.

## Vòng đời cache và thời hạn cục bộ

Nhà cung cấp quyết định thời hạn token và khả năng làm mới. Công cụ có thể áp dụng thêm giới hạn tuổi cache cục bộ theo từng tài khoản. Hai thời hạn này cần được đọc riêng. Giới hạn cục bộ không thay đổi thời hạn do Microsoft cấp.

~~~powershell
.inedrock-engineering-suite.exe login --max-age 7d TestAccount
.inedrock-engineering-suite.exe accounts
~~~

Theo tài liệu BES, thời điểm kiểm tra cục bộ dựa trên thời gian sửa file token cộng với giới hạn đã cấu hình. Dùng lại file không đổi không dời hạn. Khi làm mới thành công và ghi token thay đổi, khoảng thời gian mới bắt đầu. Việc chạm hạn không tự ngắt phiên đang chạy. Hãy kiểm tra tại lúc thiết lập phiên mới.

Giới hạn nhận thời lượng dương theo giây nguyên, chẳng hạn 168h hoặc 7d. Giá trị none hoặc 0 bỏ giới hạn cục bộ. Một lần đăng nhập không truyền giới hạn có thể xóa chính sách cũ theo cách chạy và lựa chọn lời nhắc. Khi gia hạn cho môi trường MCP, truyền lại giới hạn dự định để tránh thay đổi chính sách ngoài ý muốn.

## Khác biệt giữa các trình gọi

Proxy và Golem network có thể bắt đầu xác thực thiết bị khi không làm mới được cache. MCP network yêu cầu đăng nhập riêng trong terminal. Khi connect_server trả lỗi trước khi tạo capture, kiểm tra trạng thái tài khoản tại máy chạy MCP rồi đăng nhập và thử lại. Giữ mã thiết bị ngoài phiên hội thoại với tác nhân.

Các truy vấn capture chỉ đọc và mô phỏng phía server không cần cache Microsoft theo hợp đồng dự án. Nếu một tác vụ chỉ phân tích file đã có, không nên yêu cầu đăng nhập chỉ vì file bắt nguồn từ một phiên mạng. Xác định công việc nào thực sự cần kết nối trước khi mở tài khoản.

## Quản lý nhiều tài khoản

Lệnh accounts cho biết lựa chọn mặc định và trạng thái cache. Lệnh use chỉ thay đổi lựa chọn cục bộ. Rename di chuyển cache hiện có và giữ chính sách tuổi cùng trạng thái mặc định theo tài liệu. Đích đã tồn tại phải được xử lý như xung đột, kể cả khi registry không liệt kê nó.

~~~powershell
.inedrock-engineering-suite.exe rename default ExampleAccount
.inedrock-engineering-suite.exe logout OtherAccount
~~~

Logout xóa cache cục bộ của tài khoản được chọn. Nó không thu hồi mọi phiên Microsoft và không đăng xuất ứng dụng khác. Nếu xóa mặc định trong khi còn tài khoản khác, công cụ chọn một nhãn còn lại theo thứ tự ổn định đã mô tả. Chạy accounts sau thao tác để biết lựa chọn hiện tại trước khi mở kết nối mới.

## Lưu trữ và ranh giới riêng tư

Trên Windows, tài liệu mô tả cache đơn ở thư mục AppData của BedrockEngineeringSuite, cache có tên trong thư mục accounts và registry ở accounts.json. Không đưa nội dung những file này vào Git. Quyền chỉ dành cho người dùng được áp dụng ở nền tảng hỗ trợ, nhưng vẫn cần bảo vệ bản sao lưu, thư mục đồng bộ và log.

Khi chẩn đoán, ưu tiên trạng thái có hay không có cache, nhãn đã làm sạch, thời hạn và mã lỗi. Không đính kèm file token để chứng minh lỗi. Nếu cần gửi dữ liệu cho người bảo trì, tạo trường hợp tối thiểu không chứa bí mật và mô tả cách tái hiện bằng tài khoản thử nghiệm của chính người vận hành.

## Một ca lỗi có thể tái hiện

Giả sử accounts cho thấy tài khoản mặc định có giới hạn một tuần. Một phiên đang chạy vẫn hoạt động sau hạn, nhưng lần kết nối mới qua MCP thất bại. Đầu tiên xác nhận thời điểm bắt đầu phiên và thời hạn cục bộ. Sau đó kiểm tra lỗi có xuất hiện trước khi capture được tạo hay không. Hai quan sát này giúp phân biệt chính sách cache với lỗi đường truyền.

Nếu đúng là hết tuổi cục bộ, người vận hành đăng nhập trong terminal với giới hạn dự định, kiểm tra accounts rồi thử lại cùng endpoint được phép. Nếu lỗi vẫn xuất hiện, ghi loại lỗi mới và kiểm tra bước kết nối tương ứng. Không ghi rằng server từ chối token khi chưa có bằng chứng từ phía server.

## Kiểm tra khi bàn giao cho tác nhân

Một tác nhân có thể đọc trạng thái đã làm sạch, xác định chế độ và đề xuất bước kiểm tra. Nó không cần biết token hay mã thiết bị. Ghi rõ lệnh đã chạy, phiên bản công cụ, phía kết nối, thời điểm và kết quả. Phân biệt quan sát trực tiếp với suy luận từ thời hạn.

Để kiểm chứng chính sách, dùng tài khoản thử nghiệm và tình huống có kiểm soát. So sánh trạng thái trước và sau khi đổi mặc định, đổi tên hoặc đăng nhập lại. Đừng thử logout trên tài khoản đang phục vụ công việc nếu chưa có kế hoạch khôi phục. Các thao tác trên cache có thể ảnh hưởng phiên kết nối sau đó.

## Nguồn và giới hạn

[Hướng dẫn xác thực BES](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) mô tả hành vi công cụ tại revision được ghim. [Tài liệu access token](https://learn.microsoft.com/en-us/entra/identity-platform/access-tokens) và [refresh token](https://learn.microsoft.com/en-us/entra/identity-platform/refresh-tokens) giải thích vòng đời phía nhà cung cấp. Những trang này không cam kết mọi token Minecraft có cùng thời hạn.

Trang này không hướng dẫn trích xuất token hoặc vượt kiểm tra danh tính. Khi giao diện lệnh thay đổi, đọc help của bản dựng và đối chiếu revision trước khi áp dụng. Chỉ kiểm thử hệ thống mà mình có quyền sử dụng.
## Mô hình trạng thái cho người vận hành

Có thể mô tả một lần kết nối bằng các trạng thái chưa chọn tài khoản, đã chọn nhãn, kiểm tra cache, làm mới nếu cần, thiết lập phiên và kết thúc. Đây là mô hình chẩn đoán, chưa phải tên trạng thái chính thức trong mã. Ghi sự kiện tại từng bước để biết bước nào thực sự xảy ra. Khi lỗi trước thiết lập phiên, trạng thái xác thực phía server có thể chưa được quan sát.

Một chuyển tiếp từ cache hợp lệ sang làm mới chỉ có nghĩa ứng dụng thử nhà cung cấp. Kết quả làm mới không tự chứng minh server đích chấp nhận kết nối. Tương tự, nhãn mặc định đổi trong registry không thay đổi phiên đã thiết lập. Nếu cần đối chiếu một phiên, giữ nhãn được ghi tại thời điểm tạo phiên cùng thời gian và vai trò.

## Hai đồng hồ và một phiên đang chạy

Giả sử file được ghi lúc 10 giờ ngày thứ nhất và giới hạn cục bộ là 24 giờ. Nếu không có lần ghi mới, hạn cục bộ là 10 giờ ngày kế tiếp. Một phiên mở lúc 9 giờ 59 có thể tiếp tục sau 10 giờ theo chính sách được mô tả. Phiên mới tại hoặc sau hạn phải xử lý giới hạn. Nếu token được làm mới và file thực sự thay đổi trước hạn, thời điểm sửa mới có thể bắt đầu một khoảng mới.

Ví dụ này dùng cùng một múi giờ để dễ đọc. Khi ghi báo cáo, dùng thời gian có múi giờ và ghi rõ đồng hồ máy. Đồng hồ hệ thống sai hoặc thời gian file thay đổi do sao chép có thể làm kết quả chẩn đoán khác dự kiến. Đừng sửa thời gian file để chữa lỗi. Xác nhận trạng thái bằng công cụ và đăng nhập lại theo quy trình.

## Phân biệt lỗi thiết bị với lỗi kết nối

OAuth device authorization cho phép một thiết bị khởi tạo yêu cầu và người dùng hoàn tất xác nhận ở trình duyệt. Ứng dụng chờ kết quả theo quy tắc của nhà cung cấp. Việc người dùng xác nhận có thể thất bại hoặc hết hạn trước khi ứng dụng nhận kết quả. Một lỗi ở giai đoạn này xảy ra trước kết nối game và cần được phân loại riêng.

Nếu xác thực hoàn tất mà phiên game vẫn không mở, kiểm tra kết quả thương lượng và phản hồi endpoint. Không kết luận người dùng nhập sai mã chỉ từ một lỗi kết nối sau đó. Khi công cụ chạy không tương tác, giữ đầu ra máy đọc tách khỏi thông báo cần người vận hành. Kiểm tra tài liệu của từng trình gọi vì khả năng khởi động luồng thiết bị khác nhau.

## Ma trận kiểm thử có kiểm soát

Dùng tài khoản thử nghiệm được phép và một endpoint cục bộ phù hợp. Trường hợp đầu có cache dùng được và không có giới hạn tuổi. Ghi kết quả kiểm tra cache và bước kết nối. Trường hợp thứ hai có chính sách tuổi đã đến hạn. Ghi xem công cụ yêu cầu người vận hành đăng nhập trước khi tạo capture hay chưa. Không ghi bí mật vào fixture.

Trường hợp thứ ba thử đổi nhãn và kiểm tra chính sách tuổi được giữ. Trường hợp thứ tư chọn mặc định khác rồi đọc trạng thái mới. Cuối cùng, với một tài khoản thử không còn cần dùng, kiểm tra logout chỉ tác động cache được chọn. Mỗi trường hợp cần điều kiện ban đầu, thao tác, kết quả mong đợi và kết quả thực tế. Tránh chạy các phép thử thay đổi trạng thái đồng thời trên cùng registry.

## Thông tin tối thiểu cho báo cáo lỗi

Ghi phiên bản công cụ, hệ điều hành, chế độ chạy và vai trò kết nối. Thêm trạng thái cache đã làm sạch, thời hạn theo múi giờ, mã lỗi và bước thất bại đầu tiên. Nếu có capture, chỉ nêu mã định danh nội bộ đã kiểm tra quyền chia sẻ. Đường dẫn chứa tên người dùng cũng có thể là thông tin riêng tư.

Người rà soát cần biết liệu cùng lỗi có xảy ra khi phân tích file đã có hay chỉ khi mở kết nối mới. Nếu file đọc được mà kết nối mới thất bại, hai kết quả khoanh vùng được công việc cần điều tra. Không gửi cache để người khác thử đăng nhập. Họ nên tái hiện bằng tài khoản thử của mình.

## Giới hạn của metadata đã ghi

Viewer có thể hiển thị nhãn của một phiên cũ hoặc file nhập từ máy khác. Nhãn đó không phản ánh registry hiện tại. Hãy kiểm tra accounts trên đúng máy chạy kết nối khi cần biết mặc định hiện tại. Không tạo API đọc cache chỉ để viewer giải thích nhãn lịch sử. Tài liệu [nghiên cứu giao diện](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/session-auth-interfaces.md) mô tả quyết định giữ viewer ở chế độ chỉ đọc.

## Đọc thời hạn bằng bảng quan sát

Lập một bảng cho từng lần thử với thời điểm bắt đầu, hạn cục bộ, kết quả làm mới và kết quả phiên. Chẳng hạn lần A bắt đầu trước hạn và không cần làm mới, lần B bắt đầu sau hạn và cần xác nhận lại. Nếu chỉ lưu kết quả cuối là thành công hoặc thất bại, người đọc sẽ không biết vì sao hai lần khác nhau. Hãy giữ trường chưa quan sát là chưa biết thay vì điền một giá trị mặc định.

Giả sử hai máy đều dùng nhãn TestAccount. Máy thứ nhất có file được ghi hôm qua, máy thứ hai vừa đăng nhập. Nhãn giống nhau không làm hai cache có cùng tuổi hoặc cùng danh tính. Khi so sánh lỗi, ghi mã máy thử đã làm sạch, phiên bản công cụ và chính sách cục bộ của từng máy. Không sao chép cache giữa các máy để tạo điều kiện giống nhau. Dùng tài khoản thử được phép và quy trình đăng nhập riêng.

## Phạm vi của luồng cấp quyền thiết bị

Theo tài liệu Microsoft, luồng thiết bị tách nơi khởi tạo yêu cầu khỏi nơi người dùng xác nhận. Ứng dụng cần tuân thủ thời hạn và nhịp chờ do nhà cung cấp trả về. Nếu nhà cung cấp báo đang chờ, ứng dụng tiếp tục theo quy tắc của luồng. Nếu yêu cầu hết hạn hoặc người dùng từ chối, kết thúc lần thử và yêu cầu một thao tác mới khi phù hợp. Không coi một thông báo đang chờ là lỗi kết nối tới game.

Một bản triển khai cần tránh ghi thông tin xác nhận vào log máy đọc. Nếu cần hiển thị lời nhắc cho người vận hành, phân biệt kênh tương tác với kênh báo cáo. Tác nhân chỉ cần biết rằng người vận hành phải hoàn tất đăng nhập. Không chuyển mã thiết bị qua chuỗi công cụ, lịch sử hội thoại hoặc file kiểm thử. Khi đăng nhập xong, kiểm tra lại trạng thái bằng lệnh tài khoản.

## Tiêu chí hoàn tất điều tra

Một báo cáo có thể kết luận nguyên nhân cục bộ khi có bằng chứng về hạn và lỗi kiểm tra trước kết nối. Nếu chỉ biết kết nối thất bại sau khi mở socket, kết luận phải giới hạn ở giai đoạn quan sát được. Nếu server trả lỗi, giữ mã lỗi đã làm sạch và vai trò endpoint. Tránh diễn giải một chuỗi lỗi chung thành khẳng định danh tính cụ thể.

Sau khi sửa cấu hình, lặp lại phép thử với cùng endpoint và phiên bản. Ghi cả thay đổi đã thực hiện để phân biệt tác động của đăng nhập lại với thay đổi mạng. Nếu phép thử thành công, nó xác nhận phiên mới trong điều kiện đó. Nó không chứng minh mọi tài khoản hoặc mọi server đều hoạt động. Lưu kết quả cùng hướng dẫn khôi phục trạng thái mặc định ban đầu nếu phép thử đã đổi lựa chọn.
