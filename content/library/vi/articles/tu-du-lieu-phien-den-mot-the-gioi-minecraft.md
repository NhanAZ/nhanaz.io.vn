---
kind: blog
title: "Từ dữ liệu phiên kết nối đến một thế giới Minecraft"
description: "Những gì có thể dựng lại từ các phần thế giới đã quan sát và những khoảng trống còn lại."
category: technology
topics: [minecraft, bedrock, capture, nbt]
translationKey: world-reconstruction
path: /posts/tu-du-lieu-phien-den-mot-the-gioi-minecraft/
date: "2026-12-27"
order: 22
---

## Một thế giới từ phiên không phải bản sao server

Một capture có thể chứa dữ liệu khởi tạo, chunk và thay đổi block mà client đã nhận. Từ đó có thể dựng một mô hình phần thế giới đã quan sát. Nhưng server còn nhiều vùng chưa gửi, trạng thái plugin và dữ liệu không nằm trong phiên. Nếu gọi bản xuất là bản sao toàn bộ world, ta đã vượt khỏi bằng chứng ngay từ tên gọi.

Bài này theo đường từ sự kiện tới mô hình quan sát và bản lưu. [Nghiên cứu section](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-sections.md), [bản lưu world](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) và [nghiên cứu actor](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-actors-and-merge.md) ghi nguồn cho các ranh giới. Các ví dụ tọa độ bên dưới là dữ liệu minh họa.

## Bắt đầu bằng ngữ cảnh world

Trước khi đọc block, xác định phiên, dimension và mốc khởi tạo. Một tọa độ giống nhau ở hai dimension không chỉ cùng vị trí. Nếu capture bắt đầu giữa phiên và thiếu dữ liệu khởi tạo, một số tham chiếu có thể chưa giải được. Giữ trạng thái chưa biết cho đến khi có bằng chứng phù hợp.

Runtime ID của block không phải tên block bền vững giữa mọi server. Muốn chuyển sang tên và state cần palette tương ứng. Nếu không có palette khớp, giữ ID thô trong mô hình quan sát. Đoán tên từ một bảng khác có thể tạo một thế giới trông hợp lý nhưng sai.

## Cột chunk và section

Một cột chunk chứa nhiều section theo chiều cao. Packet có thể mang dữ liệu trực tiếp hoặc tham chiếu cache. Vị trí section có thể tương đối với tâm được gửi. Phải cộng offset có dấu với tâm đúng, và giữ dimension hiện tại.

Ví dụ tâm cột là x bằng 10, z bằng -4. Một entry có offset x bằng -1, z bằng 2 sẽ thuộc cột 9, -2. Nếu đọc offset âm thành số không dấu, vị trí sẽ nhảy rất xa. Hãy thử fixture có cả số âm và số không, rồi kiểm tra tọa độ kết quả.

## Palette bên trong section

Dữ liệu section dùng palette và chỉ số packed để tránh lặp tên block ở từng ô. Bộ đọc cần đúng phiên bản định dạng, số bit cho chỉ số và quy tắc padding. Không thể coi mọi bit liên tiếp là một chỉ số nếu word có phần đệm. Một sai lệch nhỏ ở đây sẽ tạo ra các block sai trên toàn section.

Nghiên cứu đối chiếu Dragonfly ghi thứ tự trục và cách xử lý trường hợp không bit. Với một palette chỉ có một giá trị, dữ liệu chỉ số có thể không tồn tại. Reader cần đi đúng nhánh trước khi đọc count tiếp theo. Giới hạn số phần tử và kiểm tra chỉ số nằm trong palette trước khi cấp phát hoặc truy cập.

## Cache không phải nội dung tự có

Một danh sách hash do server khai báo là tham chiếu tới blob theo hợp đồng cache. Nếu capture có response chứa blob, có thể giải tham chiếu trong đúng flow. Nếu blob chưa từng xuất hiện, dữ liệu còn thiếu. Hash SHA-256 của file capture dùng để kiểm tra toàn vẹn lưu trữ, không tự xác thực hash cache của server.

Khi cùng một hash được khai báo với nội dung mâu thuẫn, giữ cả bằng chứng và báo lỗi. Không chọn bản cuối chỉ để hoàn thành bản đồ. Với biome, danh sách hash có thể có phần tử riêng sau section. Đọc theo schema đúng để không gán dữ liệu biome thành block.

## Cập nhật theo thứ tự

Sau khi nhận section ban đầu, server có thể gửi cập nhật block. Áp dụng theo thứ tự sự kiện được ghi, trong đúng dimension và layer. Một block có thể được cập nhật nhiều lần. Kết quả cuối ở thời điểm T là trạng thái sau các cập nhật đã quan sát tới T, không phải trạng thái hiện tại của server.

Ví dụ một ô nhận ID 5 rồi ID 9. Khi cả hai thuộc cùng world và layer, trạng thái quan sát cuối là 9. Nếu cập nhật thứ hai ở layer khác, hai giá trị cần được giữ riêng. Không ghi đè mọi layer vào một ô chỉ vì tọa độ giống nhau.

## Thiếu không có nghĩa là không khí

Một section chưa được gửi khác section đã được quan sát là toàn không khí. Khi xuất, phải giữ mặt nạ độ phủ hoặc trạng thái chưa biết. Nếu lấp mọi vùng thiếu bằng air, người đọc sẽ tưởng có bằng chứng về khoảng trống. Điều đó làm sai phép so hai phiên có phạm vi tải khác nhau.

Một báo cáo độ phủ có thể ghi số section đã giải được, đang thiếu blob và chỉ có cập nhật rời rạc. Đếm theo dimension và vùng. Khi một ô được cập nhật trong section chưa biết, ta biết ô đó ở thời điểm cập nhật, nhưng chưa biết các ô còn lại.

## Biome và block entity

Biome là một lớp dữ liệu khác với block. Phần đuôi cache hoặc payload cần được đọc theo hợp đồng của producer. Nghiên cứu ghi cách xử lý cột biome chuẩn và còn bất đồng về giới hạn chiều cao dimension tùy chỉnh. Khi chưa giải quyết, giữ dữ liệu chưa đặt vị trí thay vì ép vào một dải chiều cao mặc định.

Block entity có thể mang NBT với kiểu dữ liệu cụ thể. Khi chuyển sang JSON để xem, một số khác biệt kiểu có thể biến mất. Giữ bản có kiểu và tọa độ gốc. Một block có tên đúng chưa chứng minh dữ liệu entity đi kèm đã được giải đúng.

## Actor có vòng đời riêng

Actor có thể được thêm, di chuyển và xóa khỏi vùng quan sát. Runtime ID có phạm vi phiên. Một sự kiện remove không nhất thiết chứng minh actor đã chết. Nó có thể chỉ không còn được hiển thị cho client. Giữ định danh và nguồn sự kiện theo phiên.

Delta có thể chỉ cung cấp một số trục. Khi trường là tọa độ thay thế tùy chọn, không cộng nó như vận tốc. Nếu thiếu trục, giữ giá trị đã biết trước đó khi hợp đồng cho phép. Nếu chưa có vị trí ban đầu, không dựng một vị trí hoàn chỉnh từ delta.

## Xuất ra định dạng lưu trữ

Bản lưu Bedrock có cấu trúc key và kiểu NBT riêng. Dữ liệu network và disk không luôn dùng cùng cách mã hóa số. Bộ xuất cần palette phù hợp và định dạng LevelDB được hỗ trợ. File mở được chưa đủ nếu block state bị ánh xạ sai.

Không tải palette hay asset không rõ quyền sử dụng trong lúc phân tích. Nghiên cứu BES yêu cầu palette do người vận hành cung cấp và khớp với mốc được rà. Giữ hash và nguồn palette trong báo cáo. Nếu thiếu ánh xạ custom block, ghi phần chưa giải thay vì tạo tên thay thế.

## Kiểm tra một bản xuất

Chọn vùng nhỏ có tọa độ âm, một cập nhật sau khởi tạo và một section chưa biết. So từng ô đã biết giữa mô hình và bản đọc lại. Kiểm tra dimension, layer và mốc thời gian. Vùng chưa biết phải tiếp tục được đánh dấu, kể cả khi định dạng đích cần cách biểu diễn riêng.

Với entity, kiểm tra kiểu NBT và vị trí, không chỉ chuỗi hiển thị. Với actor, kiểm tra add, update và remove trên cùng ID trong phạm vi phiên. Nếu bản xuất không biểu diễn được một trường, báo mất mát và giữ tham chiếu về nguồn.

## Ghép nhiều quan sát

Hai phiên có thể quan sát cùng vùng ở thời điểm khác nhau. Ghép không đơn giản là lấy file mới nhất theo đồng hồ máy. Cần quy tắc ưu tiên, ngữ cảnh world và bằng chứng các ID dùng cùng registry. Khi hai nguồn mâu thuẫn, giữ nguồn của từng giá trị và ghi xung đột.

Một phép ghép có thứ tự có thể phục vụ việc xem lại các quan sát. Nó không tự tạo ra lịch sử liên tục giữa hai phiên. Khoảng không quan sát vẫn tồn tại. Người đọc cần biết giá trị đến từ capture nào và thao tác ghép đã chọn nó vì lý do gì.

## Bàn giao cho agent

Yêu cầu agent ghi nguồn capture, revision decoder, palette, dimension, vùng và thời điểm chốt. Báo số section chưa giải cùng lý do. Mỗi kết luận về một block hoặc actor cần truy được về sự kiện gốc hoặc quy tắc áp dụng cập nhật.

Nếu câu hỏi đòi hỏi seed, vùng chưa tải hoặc dữ liệu server không gửi, capture không đủ để trả lời. Ghi rõ giới hạn đó. Một mô hình quan sát có nguồn gốc rõ ràng hữu ích hơn một bản đồ hoàn chỉnh bằng giá trị tự điền.
## Tính tọa độ bằng phép chia lấy sàn

Với lưới section 16 ô mỗi trục, x bằng -1 thuộc chunk x bằng -1 và tọa độ cục bộ bằng 15. Phép chia làm tròn về không trong một số ngôn ngữ cho kết quả khác. Khi chuyển từ tọa độ block sang chunk, dùng phép chia lấy sàn và tính local bằng tọa độ trừ 16 lần chỉ số chunk.

Ví dụ z bằng -17 thuộc chunk -2 với local 15. Kiểm tra cả x bằng 0, 15, 16 và -16. Các biên này phát hiện lỗi off-by-one thường bị che khi chỉ thử tọa độ dương. Dimension và layer vẫn là một phần của khóa ngay cả khi phép tính tọa độ đúng.

## Đọc chỉ số packed

Trong thứ tự trục được nghiên cứu, X có trọng số cao hơn Z, rồi tới Y. Với tọa độ cục bộ, một chỉ số logic có thể viết thành x nhân 256 cộng z nhân 16 cộng y. Đây là vị trí logic trước khi ánh xạ sang word packed. Số bit mỗi chỉ số và padding quyết định cách lấy giá trị thật từ word.

Nếu mỗi word 32 bit chỉ chứa được một số nguyên chỉ số, phần bit còn lại là padding theo định dạng. Không đọc padding như một chỉ số tiếp theo. Tạo fixture có giá trị khác nhau quanh biên word và kiểm tra các ô hai phía. Với palette chỉ một phần tử, đi nhánh không bit theo hợp đồng.

## Một cập nhật trên vùng chưa biết

Giả sử chưa nhận section tại một vị trí nhưng có UpdateBlock cho một ô. Có thể ghi ô đó là đã biết ở layer tương ứng. Các ô còn lại vẫn chưa biết. Nếu sau đó nhận một section đầy đủ, áp dụng quy tắc thứ tự đã chọn và giữ nguồn của từng thay đổi.

Nếu bộ dựng chỉ lưu giá trị mà không lưu độ phủ, ô chưa biết có thể bị nhầm với ID mặc định. Dùng một trạng thái riêng hoặc mặt nạ. Khi xuất sang định dạng không có biểu diễn unknown, giữ bản đồ độ phủ bên cạnh và mô tả cách phần mềm đọc bản lưu sẽ hiển thị vùng thiếu.

## Kiểm tra nguồn cache

Một tham chiếu cache cần được tra trong phạm vi có thể chứng minh cùng flow. Ghi hash do server khai báo, sự kiện cung cấp blob và hash lưu trữ của capture. Hai loại hash có mục đích khác nhau. Nếu thiếu blob, đánh dấu section chưa giải và tiếp tục với vùng khác khi hợp đồng cho phép.

Nếu cùng tham chiếu có hai nội dung, không chọn tùy tiện bản cuối. Ghi sequence của cả hai và kiểm tra ngữ cảnh kết nối. Có thể dữ liệu thuộc hai flow khác nhau. Nếu không phân biệt được, giữ xung đột và không xuất một giá trị chắc chắn.

## Actor và quan hệ

Một runtime ID có thể được dùng trong phạm vi phiên. Khi actor bị xóa khỏi quan sát, giữ lịch sử của nó nhưng đánh dấu không còn hiện diện. Nếu ID được dùng lại, không tự nối hai vòng đời chỉ dựa trên cùng số. Quan hệ cưỡi hoặc sở hữu cần bằng chứng riêng và có thể đến sau bản ghi actor.

Với delta chỉ có x và z, giữ y trước đó nếu có vị trí nền hợp lệ. Nếu chưa có vị trí nền, chỉ biết hai thành phần. Không tạo y bằng 0 để có vector hoàn chỉnh. Khi xuất vị trí, ghi rõ trường nào chưa giải được và sự kiện nào đã cung cấp giá trị còn biết.

## Đọc lại bản lưu

Sau khi ghi LevelDB, mở bằng bộ đọc phù hợp và chọn một tập khóa nhỏ. Kiểm tra key tọa độ, phiên bản chunk, palette và NBT của block entity. So kiểu số và thứ tự có ý nghĩa, không chỉ so JSON đã chuyển đổi. Một bản lưu mở được vẫn có thể sai ánh xạ runtime ID.

Giữ fixture có block ở biên chunk và một entity mang trường NBT có kiểu. So sánh mô hình trước xuất với dữ liệu đọc lại. Nếu định dạng đích không giữ được một trường, báo mất mát cụ thể. Không sửa nguồn để làm phép so qua.

## Block state có kiểu

Tên block không đủ phân biệt mọi biến thể. Một state có thể có các thuộc tính với kiểu và giá trị riêng. Nếu chuyển mọi giá trị sang chuỗi, bản xuất có thể mất khác biệt giữa số và boolean. Bản nghiên cứu lưu world yêu cầu palette khớp với khai báo startup và giữ kiểu NBT.

Với một block tùy chỉnh, danh sách tên không xác định thứ tự mọi tổ hợp thuộc tính. Cần registry được cung cấp và kiểm tra độ phủ. Nếu không biết một tổ hợp, giữ runtime ID và báo chưa ánh xạ. Không sinh behavior pack hay tự đặt tên thay để lấp chỗ thiếu.

## Inventory của actor

Actor có thể có thông tin vật phẩm, trang bị và thuộc tính được quan sát riêng. Một sự kiện trang bị không chứng minh toàn bộ inventory của actor. Giữ thời điểm và nguồn cho từng phần. Nếu chưa nhận dữ liệu một ô, phân biệt chưa biết với ô đã được thông báo là rỗng.

Một giao dịch có thể chứa nhiều thay đổi liên quan. Khi dựng trạng thái, kiểm tra định danh stack và nguồn cập nhật theo hợp đồng. Nếu chỉ có một phần giao dịch, không tự bổ sung phần đối ứng để cân bằng. Báo cáo số lượng cuối chỉ áp dụng cho dữ liệu thực sự quan sát. [Nghiên cứu vật phẩm](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-items-and-permutations.md) và [quan hệ giao dịch](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-relationships-and-transactions.md) ghi các giới hạn tương ứng.

## Khi dimension thay đổi

Một phiên có thể chuyển dimension trong lúc dữ liệu cũ vẫn được giữ. Đừng dùng dimension hiện tại để diễn giải lại mọi sự kiện trước đó. Gắn dimension vào mốc quan sát. Nếu dữ liệu tới trước khi ngữ cảnh được xác định, giữ nó ở trạng thái chờ thay vì mặc định overworld.

Đối với dimension tùy chỉnh, ý nghĩa biên chiều cao cần được xác nhận. Hai nguồn có thể dùng một trường như số block hoặc cận trên. Dùng nhầm sẽ đặt biome hoặc section lệch. Ghi đúng điểm bất đồng và không đặt dữ liệu vào một dải mặc định chỉ vì dải đó đủ rộng.

## Kiểm tra tính chất của bộ dựng

Một fixture nhỏ có thể được xử lý tuần tự và so với kết quả áp dụng từng cập nhật bằng tay. Sau đó đổi thứ tự hai cập nhật vào cùng ô. Kết quả phải đổi theo quy tắc thứ tự, trong khi cập nhật ở layer khác không đổi ô ban đầu. Đây là phép thử mạnh hơn việc chỉ so số chunk đã tạo.

Thử thêm một tham chiếu cache thiếu và một actor không có vị trí nền. Bộ dựng phải giữ trạng thái chưa biết ở đúng chỗ. Nếu nó tạo block air hoặc tọa độ 0, bài thử cần phát hiện việc tự điền. Kiểm tra cả báo cáo mất mát khi xuất sang định dạng đích.

## Một báo cáo độ phủ

Có thể chia vùng thành section đã giải, section chỉ biết một phần và section chưa có dữ liệu. Ghi số lượng theo dimension cùng nguyên nhân như thiếu blob hoặc thiếu palette. Tổng độ phủ chỉ có nghĩa khi mẫu số là vùng đã định trước. Không dùng tổng section quan sát làm mẫu số rồi gọi là phần trăm toàn thế giới.

Với một yêu cầu cụ thể, ví dụ kiểm tra block tại tọa độ, trả giá trị cùng trạng thái và nguồn. Nếu vùng chưa biết, đó là câu trả lời có ích. Agent có thể đề nghị quan sát thêm trong phạm vi được phép thay vì suy ra từ vùng lân cận.

## Tách mô hình quan sát khỏi bản xuất

Mô hình nội bộ có thể lưu trạng thái chưa biết và nguồn cho mỗi ô. Định dạng save có thể không biểu diễn được mọi trạng thái ấy. Vì vậy bước xuất cần một hợp đồng mất mát riêng. Ghi trường nào được chuyển, trường nào giữ trong tệp bên cạnh và trường nào không thể xuất. Không thay mô hình nguồn bằng dữ liệu đã làm phẳng.

Khi đọc lại, so phần có thể biểu diễn với mô hình theo cùng quy tắc. Nếu một block chưa ánh xạ bị bỏ qua, báo cáo phải cho biết nó bị bỏ chứ không gọi kết quả giống hệt. Người dùng mở bản save cần biết vùng nào chỉ là giá trị hiển thị do giới hạn định dạng.

## Một phép so tại biên chunk

Xét hai block có x bằng 15 và 16. Chúng nằm ở hai chunk liền nhau. Một cập nhật ở x bằng 16 chỉ thay ô thuộc chunk thứ hai. Nếu cả hai đổi, kiểm tra phép đổi tọa độ hoặc khóa cache của bộ dựng. Thêm x bằng -1 để phát hiện cách chia sai với số âm.

Giữ cùng dimension và layer trong fixture. Sau đó thêm một sự kiện ở dimension khác cùng tọa độ. Nó không được làm thay đổi hai ô đầu. Nếu khóa chỉ có x, y, z, bài thử sẽ phát hiện dữ liệu của hai world bị trộn.

Khi so hai lần xuất, giữ cùng cutoff và cùng palette. Nếu chỉ decoder đổi, ghi những ô thay đổi do cách giải thích mới. Nếu cả capture nguồn cũng đổi, không quy mọi khác biệt cho decoder. So riêng hai thay đổi để tìm nguyên nhân.
