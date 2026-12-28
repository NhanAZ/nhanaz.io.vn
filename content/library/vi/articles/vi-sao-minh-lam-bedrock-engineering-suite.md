---
kind: blog
title: "Vì sao mình làm Bedrock Engineering Suite"
description: "Nối việc ghi phiên, đọc packet và kiểm thử Bedrock thành một quy trình."
category: technology
topics: [minecraft, bedrock, bes, open-source]
translationKey: why-bes
path: /posts/vi-sao-minh-lam-bedrock-engineering-suite/
date: "2026-12-27"
order: 20
---

## Một phiên tải đủ gói vẫn có thể chưa vào thế giới

Một bản ghi ghi nhận bảy gói tài nguyên đã tải xong. Nếu mở thư mục và chỉ đếm file, mình có thể nghĩ quá trình đăng nhập đã thành công. Trong đợt rà phiên ngày 18.10.2026, một phiên thực sự đã dừng sau bước tải gói và trước khi client phía dưới vào thế giới. Tài liệu rà lỗi không xác định được nguyên nhân cuối cùng ở phía server. Chi tiết chưa biết ấy quan trọng hơn một câu kết luận nghe gọn gàng.

Đó là kiểu câu hỏi khiến mình muốn nối công cụ ghi phiên với công cụ đọc và kiểm thử. Một công cụ chỉ xuất danh sách packet giúp nhìn thấy dữ liệu, nhưng người đọc còn phải tìm xem dữ liệu ấy được quan sát ở đâu, thuộc kết nối nào và có xuất hiện trước lúc ngắt hay không. Nếu mỗi lần phải ghép các mảnh bằng tay, một lần thử khác rất dễ trở thành một bộ bằng chứng hoàn toàn khác. [Bản rà phiên](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md) là điểm bắt đầu cho ví dụ này.

## Công việc thật nằm giữa các công cụ

Giả sử một người báo rằng client vào sảnh được nhưng không chuyển sang thế giới kế tiếp. Người nhận báo lỗi cần biết phiên nào, đích nào, phiên bản nào và sự kiện cuối cùng đã quan sát được. Người đọc mã lại cần kiểu packet và những byte tương ứng. Người viết bài kiểm thử cần một điều kiện có thể kiểm tra ở lần chạy sau. Ba nhu cầu dùng chung một chuỗi sự kiện, nhưng mỗi nhu cầu nhìn vào chuỗi đó từ một góc khác.

Bedrock Engineering Suite, gọi tắt là BES, đặt capture làm điểm nối. Proxy ghi những gì nó quan sát được, CLI đọc lại để tạo báo cáo, còn Golem cung cấp đường kiểm thử bằng tác nhân. Các phần này có thể phục vụ những công việc khác nhau. Một báo cáo đọc được không tự biến thành kiểm thử đã chạy, và một kịch bản chạy được không tự chứng minh mọi client đều tương thích. [Lộ trình dự án](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/roadmap.md) phân biệt khả năng đã có với những phần cần bằng chứng mới.

## Tại sao proxy có hai phiên

Phía client nói chuyện với listener của proxy. Phía server là một kết nối khác do proxy mở. Mỗi phía có quá trình thương lượng và trạng thái riêng. Khi phía trên hoàn tất một bước, phía dưới có thể vẫn đang chờ. Vì vậy một dòng thông báo chung kiểu kết nối thành công không đủ để xác định bên nào đã sẵn sàng.

Trong sơ đồ kiến trúc, gophertunnel đảm nhiệm phần giao tiếp Bedrock cho adapter đầu tiên. BES sở hữu mô hình capture độc lập với thư viện đó. Cách chia này cho phép công cụ đọc file không cần khởi tạo một kết nối hoặc nạp codec Go. Đổi lại, adapter phải ghi rõ ranh giới của mỗi loại byte. Nếu bỏ thông tin này, người đọc có thể nhầm dữ liệu sau giải nén với dữ liệu trên dây. [Quyết định kiến trúc](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0001-capture-first-terminating-proxy.md) mô tả cả lựa chọn và giới hạn.

## Ba biểu diễn trả lời ba câu hỏi

Ở ranh giới transport của thư viện, payload là dữ liệu ứng dụng sau khi RakNet đã ghép lại ở chiều đọc, hoặc trước khi phân mảnh ở chiều ghi. Đây là vị trí hữu ích để hỏi thư viện đã trao đổi gì. Nó không phải bản chụp toàn bộ UDP trên card mạng. Muốn nghiên cứu mất datagram hay ACK, cần một nguồn quan sát phù hợp với lớp đó.

Ở ranh giới packet, byte thô là header và payload mà adapter nhận được sau các bước xử lý liên quan. Ở ranh giới decoded, cây trường cho biết codec đã hiểu những gì. Một cây trường đẹp có thể bỏ qua byte dư hoặc không biểu diễn hết dữ liệu chưa biết. Vì vậy bản decoded không thay thế byte gốc. Nếu codec không đọc được, việc giữ sự kiện lỗi cùng byte đã quan sát giúp một bộ đọc khác kiểm tra sau này.

Hãy thử đặt hai câu hỏi lên cùng một bản ghi. Muốn biết server đã gửi một thông điệp có tên gì, bản decoded có thể đủ khi codec đúng phiên bản. Muốn biết bộ đọc đã tiêu thụ hết payload chưa, cần thông tin độ dài và trạng thái giải mã. Một câu trả lời cho câu hỏi đầu không tự trả lời câu sau. Xem thêm [hợp đồng định dạng](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md).

## Vì sao lưu thư mục thay vì một file duy nhất

Một thư mục capture có manifest, dòng sự kiện và các blob được định địa chỉ bằng hash. Khi phiên đang chạy, bộ ghi có thể thêm sự kiện mà không phải viết lại toàn bộ dữ liệu. Blob được công bố trước sự kiện tham chiếu nó. Nếu tiến trình dừng đột ngột, người đọc vẫn có thể khảo sát phần đã ghi và nhận ra trạng thái chưa đóng sạch.

Hash giúp nhận diện nội dung trùng và kiểm tra dữ liệu khi đọc. Nó không cho biết người ghi đã quan sát hết phiên hay chưa. Hai bản ghi có cùng blob cũng có thể chứa hai sự kiện khác nhau, chẳng hạn cùng byte xuất hiện ở hai thời điểm. Vì vậy khi đếm lượt gửi, phải đếm sự kiện ở lớp phù hợp, không đếm file blob. [Tài liệu phân tích](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md) giải thích cách chọn đầu ra theo câu hỏi.

## Hàng đợi đầy thì chuyện gì xảy ra

Ghi dữ liệu xuống đĩa có thể chậm hơn tốc độ phiên sinh sự kiện. Một hàng đợi không giới hạn che sự chênh lệch trong chốc lát rồi chuyển nó thành áp lực bộ nhớ. Thiết kế của BES dùng một writer có thứ tự và hàng đợi giới hạn. Khi đầy, phía gửi phải chờ. Điều đó giữ thứ tự các công việc đã nhận trong điều kiện hoạt động bình thường, nhưng cũng có thể làm thay đổi thời gian xử lý của phiên.

Nếu cần so sánh độ trễ giữa hai lần thử, phải ghi lại cấu hình capture và tình trạng hàng đợi. Một phiên ghi nhiều byte có thể chịu chi phí khác phiên chỉ quan sát ít dữ liệu. Không nên quy toàn bộ chênh lệch cho server. Nếu writer lỗi, cần kiểm tra trạng thái đầy đủ và lỗi được đưa về đường chuyển tiếp. Đếm số dòng còn lại trong file không cho biết có bao nhiêu công việc không thể lưu.

## Từ một báo cáo đến một câu hỏi kiểm chứng được

Với tình huống tải đủ gói rồi dừng, mình sẽ bắt đầu bằng việc xác định kết nối và giai đoạn cuối có bằng chứng. Sau đó đối chiếu các sự kiện resource pack, kết thúc kết nối và lỗi giải mã trên cùng timeline. Nếu có hai hop, không gộp chúng chỉ vì timestamp gần nhau. Nếu không có sự kiện xác nhận spawn, báo cáo phải giữ trạng thái chưa quan sát được spawn.

Một giả thuyết có thể là client chưa hoàn thành một bước sau khi nhận gói. Để phân biệt giả thuyết đó với lỗi ở phía server, cần thêm mốc hoặc log có quyền truy cập tương ứng. Chỉ tăng mức chi tiết ở nơi đang thiếu. Một capture lớn hơn không tự tạo thêm bằng chứng về một lớp chưa được ghi. Nếu không có quyền lấy log server, kết luận dừng ở phạm vi đã quan sát.

## Golem dùng để kiểm tra điều gì

Golem có đường mô phỏng và đường kết nối mạng. Mô phỏng cục bộ phù hợp khi cần một trạng thái do mình kiểm soát, thao tác có thể lặp lại và quan sát kết quả trong môi trường thử nghiệm. Đường mạng dùng client Bedrock để thực hiện phiên thật với đích được phép. Cùng một lệnh ở hai đường không nhất thiết có cùng ý nghĩa, vì một bên có trạng thái mô phỏng còn bên kia phụ thuộc server và mạng.

Khi kiểm thử một bước khởi tạo, hãy định nghĩa điều kiện đạt bằng mốc quan sát được. Ví dụ, kết nối TCP hoặc hoàn tất xác thực chưa đủ để nói người chơi đã spawn. Với kiểm tra chỉ đến spawn, dừng sau mốc đó và ghi giới hạn. Không tự mở form, di chuyển hay chạy thao tác gameplay để làm báo cáo trông đầy đủ hơn. [Tài liệu Golem Network](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) và [quy trình kiểm thử](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) mô tả ranh giới này.

## Một ma trận nhỏ thay cho nhãn hỗ trợ chung

Giả sử có hai server cùng báo một phiên bản game. Với server thứ nhất, phiên đi qua xác thực, gói tài nguyên và spawn. Với server thứ hai, phiên dừng trước spawn. Một bảng chỉ có cột phiên bản và trạng thái hỗ trợ sẽ giấu khác biệt. Bảng hữu ích hơn ghi revision của client thử, đích, đường kết nối, mốc cuối và lý do chưa hoàn tất.

Mỗi kết quả phải gắn với đúng lần chạy. Nếu một bản sửa đổi code làm thay đổi đường xác thực, báo cáo cũ không trở thành bằng chứng cho bản mới chỉ vì tên phiên bản giống nhau. Với tài liệu thuần túy, dự án có quy tắc riêng để giữ revision runtime đã kiểm thử khi tái sử dụng báo cáo. Người đọc cần nhìn thấy cả revision được thử và revision ứng viên. [Quy trình release](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/releasing.md) giải thích điều kiện của ngoại lệ.

## Khi codec không đọc được nhưng byte vẫn còn

Một bản cập nhật có thể thêm trường ở cuối packet. Bộ đọc cũ đôi khi trả về đối tượng hợp lệ dù còn byte chưa đọc. Bộ ghi cũ lại không phát trường mới. Nếu proxy buộc mọi packet phải qua cây decoded rồi mới ghi lại, nó có thể thay đổi dữ liệu ngoài ý muốn. Trong đường cùng giao thức, thiết kế có thể giữ byte thô và ghi lỗi của bản xem riêng.

Điều này không cho phép khẳng định mọi đường đều chuyển tiếp nguyên byte. Khi phải sửa một trường hoặc chuyển phiên bản, có thể cần serialize lại. Báo cáo nên phân biệt cách ghi raw và typed, cùng revision codec. Nếu đang nghiên cứu một trường mới, so sánh số byte tiêu thụ và giá trị trường ở hai codec. Xem [theo dõi cập nhật giao thức](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) trước khi suy rộng một mẫu sang mọi phiên bản.

## Resource pack là một chuỗi trạng thái

Một lời mời tải gói, các chunk đã nhận, archive đã ghép và việc client chấp nhận là các mốc khác nhau. File có hash đúng chỉ chứng minh nội dung file khớp với giá trị đang kiểm tra. Nó không chứng minh client đã áp dụng gói hoặc đã vào thế giới. Nếu có gói mã hóa, archive gốc và kết quả giải mã là hai hiện vật riêng.

Trong báo cáo, giữ định danh gói và thứ tự quan sát. Với nhiều gói, đừng lấy việc hoàn tất gói cuối trong danh sách làm bằng chứng rằng mọi gói đã được áp dụng theo đúng thứ tự. Khi thiếu khóa hoặc định dạng chưa được hỗ trợ, ghi rõ trạng thái. Không đưa khóa, token hay file tài nguyên của bên khác vào bài viết công khai. [Tài liệu gói tài nguyên](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/resource-packs.md) và [phạm vi sử dụng](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/legal-and-responsible-use.md) đặt ra các giới hạn cần giữ.

## Một quy trình giao việc cho agent

Mình sẽ giao một câu hỏi hẹp, chẳng hạn xác định mốc cuối cùng quan sát được trước khi phiên kết thúc. Đầu vào là thư mục capture đã đóng, revision của công cụ và phạm vi được phép đọc. Agent trước hết kiểm tra toàn vẹn, sau đó đọc tóm tắt và chọn những sự kiện liên quan. Không cần gửi toàn bộ blob vào ngữ cảnh hội thoại để đếm các mốc.

Đầu ra nên có kết luận ngắn, sequence của bằng chứng, điều kiện chưa biết và lệnh đọc lại. Nếu kiểm tra toàn vẹn thất bại, agent vẫn có thể mô tả lỗi kiểm tra nhưng không dùng bản ghi làm căn cứ cho kết luận chắc chắn về server. Nếu câu hỏi đòi hỏi hành vi sau spawn mà phiên dừng trước spawn, báo cáo phải nói rõ giới hạn. [Hợp đồng bàn giao](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md) giúp phân biệt dữ liệu gốc với báo cáo dẫn xuất.

## Đọc kết quả mà không đánh mất ngữ cảnh

Một báo cáo có thể ghi số lỗi giải mã lớn. Trước khi kết luận phiên hỏng, hãy kiểm tra lỗi thuộc chiều nào, loại packet nào và có sự kiện tiếp tục sau đó không. Lỗi ở bộ xem có thể xuất hiện sau phiên. Lỗi trong bridge lại thuộc quá trình chuyển tiếp. Hai loại có thể giống nhau trong câu mô tả nhưng cần cách xử lý khác nhau.

Một ví dụ giả định có sự kiện nhận packet, lỗi decoded, bản unknown và một sự kiện chuyển tiếp raw. Chuỗi đó cho phép nói bản xem decoded thất bại trong khi đường raw tiếp tục theo bằng chứng đã ghi. Nó chưa chứng minh server đích đã xử lý nội dung. Muốn kết luận đến mức ấy, cần một phản hồi hoặc trạng thái phía đích có liên hệ rõ ràng. Giữ ranh giới này giúp người viết kiểm thử chọn đúng điều kiện.

## Chi phí vận hành và phần chưa giải quyết

Capture chi tiết tốn dung lượng và có thể chứa dữ liệu nhạy cảm. Cần chọn nơi lưu, quyền truy cập và thời gian giữ trước khi chạy. Bản xuất để chia sẻ nên được rà riêng, vì một báo cáo tóm tắt vẫn có thể chứa địa chỉ hoặc nhãn tài khoản. Bản gốc cần được giữ trong phạm vi được phép, cùng hash và thông tin công cụ để có thể kiểm tra lại khi cần.

BES cũng phụ thuộc vào khả năng của adapter và những phiên đã được thử. Một codec biên dịch thành công chưa phải bằng chứng hỗ trợ mọi server. Một lần đến spawn chưa xác nhận gameplay dài hạn. Khi một lớp chưa có nguồn quan sát, cách làm đúng là ghi giới hạn và đề xuất phép đo cụ thể. Thêm nhiều nhãn vào báo cáo không bù được một mốc chưa quan sát.

## Điều mình muốn giữ khi thiết kế công cụ tiếp theo

Điểm đáng giữ là đường đi từ kết luận trở về dữ liệu. Nếu một báo cáo nói phiên dừng ở giai đoạn tải gói, người khác cần biết sự kiện nào xác nhận giai đoạn đó và sự kiện nào cho thấy phiên kết thúc. Nếu nguyên nhân chưa rõ, giữ nguyên điều chưa rõ. Một công cụ tốt giúp người đọc kiểm tra nhanh hơn và sửa giả thuyết khi có bằng chứng mới.

Khi mở rộng công cụ, mình sẽ ưu tiên một thay đổi có câu hỏi kiểm chứng cụ thể. Thêm một ranh giới quan sát phải đi cùng tên trường, giới hạn và ví dụ phân biệt nó với ranh giới cũ. Thêm một bài kiểm thử phải nêu đầu vào, điều kiện đạt và lý do thất bại. Những thay đổi nhỏ như vậy giữ cho bộ công cụ có thể dùng lâu dài, kể cả khi giao thức thay đổi và người đọc tiếp theo là một agent chưa biết lịch sử dự án.
## Một lần đọc báo cáo từ đầu đến cuối

Giả sử bản capture có sự kiện nhận lời mời gói ở sequence 120, nhận chunk cuối ở 148 và đóng kết nối ở 163. Đây là số minh họa, không phải số của phiên đã rà. Ta biết bộ ghi đã thấy những sự kiện đó theo thứ tự. Nếu không có dấu xác nhận hoàn tất ghép archive, chưa thể nói archive hoàn chỉnh. Nếu có archive nhưng thiếu mốc spawn, chưa thể nói client đã vào thế giới. Đặt câu hỏi cho từng khoảng giữa các mốc sẽ giúp chọn đúng dữ liệu cần đọc thêm.

Khi có nhiều kết nối, hãy lọc theo định danh trước rồi mới đọc thứ tự. Một sự kiện ở hop mới có thể xảy ra ngay sau khi hop cũ đóng. Nếu nối chúng chỉ bằng đồng hồ, báo cáo dễ gán lỗi cho nhầm kết nối. Quan hệ cha con chỉ có ý nghĩa khi bộ ghi có đủ thông tin để ghi quan hệ ấy. Nếu không có, hãy ghi đây là suy luận và nêu lý do.

## Thiết kế một phép thử nhỏ

Một phép thử có thể kiểm tra rằng khi bộ xem decoded lỗi, đường chuyển tiếp cùng giao thức vẫn giữ được byte. Dùng dữ liệu thử do mình tạo, ghi byte đầu vào, chạy đường xử lý và so byte đầu ra. Đồng thời kiểm tra sự kiện lỗi giải mã và trạng thái chuyển tiếp. Hai kiểm tra giải thích hai phần khác nhau của hợp đồng. Chỉ kiểm tra rằng hàm không trả lỗi sẽ bỏ qua khả năng byte đã đổi.

Nếu đường xử lý phải sửa trường, tiêu chí so sánh nguyên byte không còn phù hợp. Khi đó chọn các trường phải giữ và trường được phép thay đổi, đồng thời kiểm tra codec đúng phiên bản. Lưu fixture nhỏ để người khác xem được khác biệt. Không dùng dữ liệu tài khoản thật cho bài thử chỉ cần kiểm tra serialize.

## Ghi điều kiện để người khác lặp lại

Một báo cáo thử cần ghi revision của binary, cấu hình quan sát, đích được phép và mốc dừng. Với dữ liệu công khai, bỏ địa chỉ riêng và nhãn tài khoản khỏi phần chia sẻ. Với dữ liệu gốc, giữ trong nơi có quyền truy cập phù hợp. Nếu lần chạy thứ hai dùng cấu hình khác, ghi sự khác biệt trước khi so kết quả.

Mình ưu tiên báo cáo có thể trả lời ba câu hỏi cụ thể. Điều gì đã được quan sát, điều gì được suy ra và phép đo nào có thể bác bỏ suy luận ấy? Nếu không có cách thu thập thêm bằng chứng một cách hợp lệ, phần chưa biết vẫn là kết quả cần giữ. Người đọc sau có thể tiếp tục mà không phải đoán điều gì đã xảy ra.

## Khi nào nên dừng thu thập

Một phiên có thể đã đủ cho câu hỏi về bước đăng nhập nhưng chưa đủ cho câu hỏi về chunk. Thay vì cứ để client chạy, hãy xác định trước mốc dừng và chi phí lưu trữ. Nếu mốc không xuất hiện trong thời gian cho phép, đóng phiên và ghi mốc cuối. Việc thử lại cần một capture mới với định danh mới, để không vô tình ghép hai lần chạy thành một phiên liên tục.

Khi so hai capture, trước hết kiểm tra cùng đích, cùng phiên bản và cùng cấu hình quan sát. Sau đó so các mốc theo thứ tự logic của từng phiên. Nếu một bên có thêm sự kiện, xem đó là khác biệt cần giải thích. Đừng tự xóa sự kiện lạ để hai timeline giống nhau. Có thể đó là một nhánh hợp lệ, một khác biệt cấu hình hoặc một lỗi thật.

Một bảng so sánh nhỏ có thể ghi mỗi hàng là một mốc, mỗi cột là một lần chạy. Dùng các trạng thái đã thấy, chưa thấy và không áp dụng. Chưa thấy không đồng nghĩa thất bại nếu bộ ghi không có khả năng quan sát mốc đó. Chỉ khi điều kiện thử yêu cầu mốc và phạm vi quan sát đủ thì mới đánh giá phép thử không đạt.
