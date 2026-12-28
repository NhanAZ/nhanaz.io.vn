---
kind: blog
title: "Một capture đáng tin cần lưu những gì?"
description: "Tính toàn vẹn, tính đầy đủ và nguồn gốc dữ liệu là những câu hỏi riêng."
category: technology
topics: [bedrock, capture, bes, programming]
translationKey: reliable-capture
path: /posts/mot-capture-dang-tin-can-luu-gi/
date: "2026-12-27"
order: 26
---

## Vì sao một capture hợp lệ vẫn có thể dẫn tới kết luận sai?

Trong đợt rà ngày 18.10.2026, dự án Bedrock Engineering Suite kiểm kê 29 capture. Có 23 phiên đóng và sáu phiên thất bại. Bảy phiên được chọn để đọc kỹ thứ tự packet và sự kiện kết thúc đều vượt bộ kiểm tra toàn vẹn. Kết quả nghe khá lạ nếu coi chữ “đạt” là một nhãn chung cho mọi thứ. Một phiên đã dừng ở bước bắt tay TLS với dịch vụ xác thực. Một phiên khác đã nhận đủ bảy gói tài nguyên nhưng bị ngắt trước khi client phía dưới vào thế giới. Cả hai có thể lưu nguyên vẹn những gì bộ ghi đã nhận được. [Bản rà lỗi][review] ghi riêng từng giai đoạn và giữ nguyên những nguyên nhân chưa xác định.

Đây là vấn đề thực tế khi giao một thư mục capture cho AI agent. Agent có thể đọc được JSON, thấy hash khớp và viết rằng server hoạt động bình thường. Một agent khác có thể thấy dòng lỗi cuối rồi quy toàn bộ thất bại cho server. Hai kết luận đều vượt quá bằng chứng. Để tránh lỗi này, cần tách câu hỏi về dữ liệu lưu trữ, phạm vi quan sát và hành vi của phiên ngay từ lúc thiết kế báo cáo.

Bài này dùng định dạng capture v1 của BES làm trường hợp nghiên cứu. Phần mô tả định dạng dựa trên tài liệu và mã nguồn ở revision `ef2b772`. Các ví dụ nhỏ bên dưới được dựng để giải thích cách đọc, không phải capture của một tài khoản thật. Agent làm việc với revision khác cần kiểm tra lại schema và hành vi CLI trước khi áp dụng.

## Ba câu hỏi cần trả lời riêng

**Toàn vẹn** hỏi dữ liệu đang có còn khớp với những tham chiếu và quy tắc lưu trữ hay không. Bộ kiểm tra của BES đối chiếu thứ tự sự kiện, định danh capture, số lượng, đường dẫn, kích thước và SHA-256 của blob. Nếu file bị sửa sau khi ghi mà tham chiếu còn giữ nguyên, phép kiểm tra có thể phát hiện sự lệch đó.

**Đầy đủ** hỏi bộ ghi đã thu được những gì so với phạm vi mong đợi. Manifest có trạng thái, cờ completeness và danh sách giới hạn. Phiên có thể dừng trước khi vào thế giới, hoặc một lớp quan sát chưa được bật. Bộ kiểm tra có thể xác nhận tất cả blob được tham chiếu đều tồn tại mà vẫn không biết bao nhiêu dữ liệu chưa từng đến bộ ghi.

**Nguồn gốc** hỏi dữ liệu đến từ đâu và được biến đổi qua những bước nào. Một bản nhập ngoại tuyến có thể chứa file do công cụ khác tạo. Hash của file giúp nhận diện đúng đầu vào đã nhập. Nó không xác thực tác giả của file hoặc chứng minh file phản ánh một phiên chơi thật. Khi báo cáo cho người khác, hãy ghi rõ nguồn là proxy, client mạng hay bộ nhập.

| Câu hỏi | Bằng chứng phù hợp | Điều chưa suy ra được |
| --- | --- | --- |
| File còn nguyên? | Kết quả verify, đường dẫn và hash blob | Phiên đã thành công |
| Phiên đi tới đâu? | Sự kiện theo giai đoạn, trạng thái và giới hạn | Mọi tính năng của server đều hoạt động |
| Dữ liệu từ đâu? | Generator, revision, nguồn nhập, quan hệ cha | Danh tính thật của người tạo file |
| Client hiển thị gì? | Kiểm thử client đồ họa trong phạm vi cụ thể | Kết quả từ một client dòng lệnh |

Bảng này là cách phân loại kết luận của bài viết. Khi đưa vào hệ thống tự động, nên giữ từng kết luận cùng bằng chứng và các điều chưa biết. Một cờ chung như `passed=true` sẽ làm mất khác biệt giữa một file nguyên vẹn và một phiên hoàn tất.

## Đọc cấu trúc trên đĩa trước khi đọc packet

Một capture v1 là một thư mục có `manifest.json`, `events.jsonl` và cây `blobs/sha256/`. Manifest ghi định danh, thời điểm mở và đóng nếu có, generator, tùy chọn, bộ đếm và giới hạn. Dòng sự kiện giữ thứ tự quan sát. Blob chứa dữ liệu nhị phân được tham chiếu qua hash. Đường dẫn blob dùng hai ký tự hex đầu làm thư mục và toàn bộ digest làm tên file. [Tài liệu định dạng][format] và [định nghĩa Go][schema] mô tả các trường cụ thể.

Ví dụ cây thư mục dưới đây chỉ minh họa bố cục. Tên digest đã được rút gọn để đọc dễ hơn.

~~~text
capture/
  manifest.json
  events.jsonl
  blobs/
    sha256/
      ab/
        ab...digest-day-du...bin
~~~

Trong schema v1, `events_path` và `blob_root` mô tả các vị trí cố định. Một file lạ tự khai báo đường dẫn khác không khiến bộ đọc được phép đi theo đường dẫn ấy. Trước khi mở blob, cần kiểm tra digest đúng dạng, đường dẫn tương ứng với digest và file thực sự nằm trong thư mục capture. Symlink có thể khiến một đường dẫn nhìn có vẻ hợp lệ trỏ ra ngoài. Bộ kiểm tra chính thức còn kiểm tra loại file, kích thước và từng tham chiếu lặp lại.

Agent nên đọc trường `schema` trước. Nếu chưa hỗ trợ schema đó, ghi nhận phiên bản và dừng bước diễn giải. Đoán rằng một schema mới giống v1 có thể khiến một trường đổi nghĩa bị bỏ qua. Với manifest có trạng thái `open` sau khi tiến trình đã chết, bộ đếm có thể cũ hơn dòng sự kiện. Giữ nguyên bản gốc, báo trạng thái quan sát được và tránh tự sửa manifest để làm số đếm khớp.

## Vì sao có ba loại thời gian?

Mỗi sự kiện có `sequence` tăng từ một, `time` theo UTC, `unix_nano` và `elapsed_nano`. Hai trường nanosecond được ghi thành chuỗi thập phân trong JSON. Chuỗi giúp bộ đọc không làm tròn số nguyên lớn khi môi trường xử lý dùng số dấu phẩy động có giới hạn độ chính xác. [Định nghĩa sự kiện][schema] khai báo kiểu JSON cho từng trường. [RFC 8259][json] giải thích giới hạn tương tác của số JSON giữa các triển khai.

Khi cần biết sự kiện nào được ghi trước, dùng sequence. Khi cần đo thời gian giữa hai sự kiện của cùng tiến trình, dùng elapsed. Khi cần đối chiếu với nhật ký hệ thống, dùng UTC và ghi rõ khả năng lệch đồng hồ. Hai máy có thể cùng ghi một thời điểm UTC nhưng đồng hồ không đồng bộ. Không dùng khoảng cách vài mili giây để khẳng định hai packet là một cặp nhận và gửi.

Ví dụ giả định có ba sự kiện 41, 42 và 43 cùng timestamp hiển thị đến giây. Sự kiện 42 có parent_sequence bằng 41, còn 43 không có parent. Ta biết 42 có quan hệ được bộ ghi xác lập với 41. Ta chưa biết 43 là phản hồi của 42. Nếu một công cụ giao diện hiển thị ba dòng sát nhau, vị trí trên màn hình cũng không tạo ra quan hệ mới.

## Ranh giới byte quyết định điều có thể kết luận

Một proxy kết thúc hai kết nối độc lập. Trên mỗi phía, dữ liệu có thể trải qua ghép mảnh RakNet, xử lý mã hóa và giải nén trước khi trở thành payload packet ứng dụng. BES ghi các biểu diễn riêng. `transport.payload` ở ranh giới thư viện giữ batch ứng dụng, còn `packet.raw` giữ biểu diễn packet ở điểm quan sát tương ứng. `packet.decoded` là cây trường đã giải mã. [Quyết định capture-first][architecture] và [nghiên cứu ranh giới][observability] giải thích vị trí ghi.

Ví dụ một batch chứa nhiều packet. Nếu cộng kích thước batch với kích thước từng packet rồi gọi đó là tổng byte mạng, ta đã trộn hai cách biểu diễn. Nếu tiếp tục cộng bản decoded, con số lại càng xa dữ liệu trên dây. Muốn thống kê payload ứng dụng, chọn đúng loại sự kiện và hướng. Muốn đo datagram, cần nguồn quan sát socket tương ứng. [Quyết định ghi datagram][datagrams] mô tả lớp tùy chọn riêng, mặc định không bật.

Trong chế độ ghi datagram, sự kiện socket vẫn có giới hạn. Một lần đọc đầy buffer có thể bị cắt. Địa chỉ bind có thể là wildcard. ACK, NACK hoặc số thứ tự lặp không tự chứng minh mất gói, truyền lại hay ứng dụng phía nhận đã xử lý. Nếu listener dùng chung không gắn được connection ID, agent phải giữ ngữ cảnh chưa xác định thay vì tự ghép theo thời gian.

## Đọc quan hệ giữa các sự kiện

Một event có thể chứa `packet`, `blob`, `data`, `error` và `parent_sequence`. Các trường này không bắt buộc xuất hiện ở mọi kind. `packet.id` là số nhận diện loại packet. `packet.name` có thể vắng khi bộ giải mã chưa biết loại đó. `blob` mô tả hash, kích thước, đường dẫn và biểu diễn. `data` là dữ liệu có cấu trúc tùy kind, cần đọc theo phiên bản và loại sự kiện. [Mã schema][schema] là nguồn cho tên trường JSON.

Ví dụ dưới đây là một phần sự kiện giả lập, đủ để minh họa cách đọc quan hệ. Nó không phải một capture hoàn chỉnh có thể đưa vào bộ kiểm tra.

~~~json
{
  "sequence": 42,
  "kind": "packet.decoded",
  "direction": "server_to_client",
  "parent_sequence": 41,
  "packet": {"id": 9, "name": "Text"}
}
~~~

Từ mẫu này có thể đọc loại sự kiện, hướng và parent được khai báo. Chưa thể kết luận nội dung tin nhắn vì `data` không có trong mẫu. Cũng chưa thể khẳng định byte gốc được lưu, vì mẫu không chứa tham chiếu blob. Nếu tìm được sự kiện 41 trong capture thật, hãy kiểm tra capture ID, kind và các trường liên quan trước khi nối chúng. Một parent hợp lệ chỉ nói lên quan hệ mà bộ ghi đã ghi nhận.

Một số loại dữ liệu nhị phân trong cây decoded chỉ có kích thước, hash và đoạn xem trước. Đó là cách giữ bản xem có giới hạn. Khi cần kiểm tra byte chính xác, tìm blob nguồn thay vì nối đoạn preview để tái tạo file. Trường hợp không có blob phải được báo là thiếu bằng chứng cho câu hỏi về byte. Một danh sách rỗng và một trường vắng mặt cũng có thể mang nghĩa khác nhau.

## Dùng CLI theo một quy trình có thể lặp lại

Tài liệu [CLI][cli] và [hợp đồng phân tích][analysis] mô tả các lệnh đọc capture. Ví dụ sau dùng đường dẫn giả định trên PowerShell. Hãy thay đường dẫn bằng thư mục cục bộ được phép đọc. Các file báo cáo có thể chứa thông tin nhạy cảm, nên chọn thư mục đầu ra có quyền truy cập phù hợp.

~~~powershell
$capture = "C:\private\capture"
bedrock-engineering-suite verify $capture > verification.json
$verifyExit = $LASTEXITCODE
bedrock-engineering-suite analyze $capture > analysis.json
$analysisExit = $LASTEXITCODE
bedrock-engineering-suite explain $capture > explanation.md
~~~

Lưu mã thoát ngay sau từng lệnh. Theo hợp đồng của BES, analyze có thể ghi JSON rồi trả mã 1 khi phát hiện vấn đề toàn vẹn. Một agent chỉ kiểm tra file tồn tại sẽ dễ coi báo cáo chẩn đoán là kết quả đạt. Giữ stdout và stderr tách biệt khi xử lý bằng chương trình. Đọc mã thoát cùng nội dung báo cáo và dừng các bước cần dữ liệu đáng tin nếu kiểm tra thất bại.

Sau đó chọn câu hỏi cụ thể. Nếu cần tìm lỗi giải mã, có thể lọc theo kind và giới hạn số dòng. Lệnh dưới đây chỉ đọc capture cục bộ.

~~~powershell
bedrock-engineering-suite inspect --kind packet.decode_error --limit 20 $capture
~~~

Giới hạn 20 áp dụng cho số sự kiện khớp. Kết quả không khẳng định chỉ có 20 lỗi trong cả phiên. Nếu cần toàn bộ số lỗi, dùng báo cáo tổng hợp hoặc đọc hết tập lọc có kiểm soát. Khi xem một sự kiện, lưu sequence và context để lần sau mở lại đúng vị trí. Các bộ lọc theo parent chọn con được ghi rõ, không tự suy ra cặp nhận và gửi.

## Phân biệt lỗi giải mã với lỗi vận chuyển

`packet.decode_error` nói rằng một bước giải mã packet thất bại. `bridge.read_error` thuộc đường đọc của bridge. Một phiên có thể gặp lỗi ở một lớp mà vẫn tiếp tục ở lớp khác. Trong một số đường cùng giao thức, bridge giữ byte thô và tiếp tục chuyển tiếp dù bản xem decoded thất bại. Vì thế đếm lỗi decoded rồi kết luận mọi packet đó đã bị chặn là không đúng. [Hợp đồng capture][format] ghi rõ trường hợp này.

Một cách điều tra là đi ngược từ lỗi cuối tới mốc gần nhất đã quan sát được. Ghi hướng, hop và connection ID của từng sự kiện. Tách lỗi do bộ xem tạo ra khỏi lỗi xảy ra trong phiên. Nếu không có sự kiện xác nhận ngắt kết nối, ghi rằng chưa thấy kết thúc trong phạm vi capture. Nếu chỉ có packet thô mà không có bản decoded, có thể cần đúng codec hoặc thêm bằng chứng. Đừng đặt tên trường bằng cách đoán từ giá trị hex.

Trong nghiên cứu wire fields, một mẫu SubChunk dài 25 byte ban đầu chỉ gắn được 14 byte với trường có tên. Các phần còn lại liên quan tới địa chỉ phần tử được cấp phát khi đọc và cấu trúc Optional. Việc bộ theo dõi không gắn tên đủ không có nghĩa 11 byte ấy không tồn tại. [Nghiên cứu wire fields][wire] mô tả cách đối chiếu vị trí đọc thực tế với trường đích. Đây là ví dụ vì sao báo cáo cần giữ cả dữ liệu gốc lẫn giới hạn của bộ giải mã.

## Phiên thất bại có thể là một capture tốt

Trở lại đợt rà tháng 10, lỗi bắt tay TLS xuất hiện trước thương lượng gói. Bằng chứng ấy chưa nói gì về gameplay trên server. Một phiên khác báo ZIP không hợp lệ khi tải qua URL, sau đó đường tải dự phòng bị ngắt. Capture không giữ đủ body HTTP để xác định file từ xa hỏng hay lỗi đọc đã bị mất. Trong cùng đợt, một phiên nhận đủ bảy gói rồi ngắt ở khởi tạo thế giới. Ba trường hợp cần ba hướng điều tra khác nhau. [Bản rà][review] giữ chúng thành các phân loại riêng.

Sau đó việc xem mã phát hiện hàm đọc archive từng bỏ qua lỗi trả về từ thao tác copy. Một reader tổng hợp có thể trả đủ byte ZIP rồi báo lỗi. Nếu chỉ kiểm tra cấu trúc ZIP, lần đọc ấy trông thành công. Bản sửa giữ lỗi copy và đóng file, đồng thời có phép thử HTTP cục bộ kết thúc thiếu chunk cuối. Phép thử xác nhận lỗi đọc được giữ lại. Nó chưa xác định chắc nguyên nhân của phiên ZIP lỗi ban đầu vì body gốc không có trong capture. Một kết luận tốt giữ cả hai sự thật này.

Khi agent lập báo cáo, hãy viết theo ba lớp. Lớp thứ nhất là quan sát trực tiếp, chẳng hạn “có lỗi đọc trước sự kiện spawn”. Lớp thứ hai là suy luận có điều kiện, chẳng hạn “lỗi có thể nằm ở giai đoạn giao tài nguyên”. Lớp thứ ba là điều chưa biết, chẳng hạn “chưa có body HTTP để xác nhận ZIP”. Người đọc có thể kiểm tra từng lớp bằng sequence và nguồn tương ứng.

## Đọc tóm tắt mà không làm lộ dữ liệu

Báo cáo analyze gom mốc phiên, nhóm packet, lỗi và tổng blob theo biểu diễn. Nhóm packet dùng hướng, ID, tên và trạng thái giải mã. Tổng byte duy nhất được tính theo blob trong từng biểu diễn. Cùng một blob có thể được nhiều sự kiện tham chiếu, nên số lượt quan sát và số byte duy nhất trả lời hai câu hỏi khác nhau. [Hợp đồng phân tích][analysis] mô tả các nhóm này.

Ví dụ giả định ba sự kiện cùng trỏ tới một blob 100 byte. Có ba lượt tham chiếu và một blob duy nhất trong nhóm biểu diễn. Nếu câu hỏi là lưu trữ blob, 100 byte là con số phù hợp cho nội dung blob đó. Nếu câu hỏi là số lượt quan sát, con số là ba. Nếu ba sự kiện thuộc các biểu diễn khác nhau, cần đọc quy tắc nhóm trước khi cộng. Dung lượng thư mục trên đĩa còn gồm manifest, dòng sự kiện và các file phụ.

Đầu ra analyze tránh lặp lại nội dung khóa tài nguyên, nhưng vẫn có thể chứa metadata cần bảo vệ. `inspect` có thể đưa ra chi tiết chính xác hơn và vì vậy có rủi ro lộ dữ liệu cao hơn. Không chuyển toàn bộ stdout vào một mô hình bên ngoài theo mặc định. Trước khi gửi, xác định mục đích, trường cần dùng, người nhận và quyền chia sẻ. Nếu chỉ cần biết đã tới spawn chưa, không cần gửi packet đăng nhập hay dữ liệu thiết bị.

## Một bộ đếm nhỏ cho agent

Đoạn Python sau chỉ đếm kind và kiểm tra sequence trong dòng sự kiện. Nó đọc hai file cố định, không mở blob, không in payload, không gọi mạng và không thay thế lệnh verify. Giới hạn dòng 8 MiB là lựa chọn của ví dụ. Capture có dòng lớn hơn sẽ bị từ chối bởi script này dù bộ công cụ khác có thể đọc được. Chạy trên bản sao cục bộ đã được phép xử lý.

~~~python
import argparse
import collections
import json
import pathlib
import sys

SCHEMA = "bedrockdebugproxy.capture.v1"
MAX_LINE = 8 * 1024 * 1024

def summarize(root):
    with (root / "manifest.json").open(encoding="utf-8") as f:
        manifest = json.load(f)
    if manifest.get("schema") != SCHEMA:
        raise ValueError("unsupported schema")
    if manifest.get("events_path") != "events.jsonl":
        raise ValueError("unexpected events path")
    counts = collections.Counter()
    expected = 1
    with (root / "events.jsonl").open("rb") as f:
        while True:
            line = f.readline(MAX_LINE + 1)
            if not line:
                break
            if len(line) > MAX_LINE or not line.endswith(b"\n"):
                raise ValueError("oversized or unfinished line")
            event = json.loads(line)
            seq = event.get("sequence")
            if type(seq) is not int or seq != expected:
                raise ValueError("sequence mismatch")
            if event.get("capture_id") != manifest.get("capture_id"):
                raise ValueError("capture identity mismatch")
            kind = event.get("kind")
            if not isinstance(kind, str):
                raise ValueError("invalid event kind")
            counts[kind] += 1
            expected += 1
    return {
        "events_scanned": expected - 1,
        "status": manifest.get("status"),
        "complete_claim": manifest.get("completeness", {}).get("complete"),
        "kinds": dict(sorted(counts.items())),
        "integrity_verified": False,
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("capture", type=pathlib.Path)
    args = parser.parse_args()
    try:
        print(json.dumps(summarize(args.capture), ensure_ascii=False))
    except (OSError, ValueError, TypeError, AttributeError):
        print("Cannot summarize this capture", file=sys.stderr)
        sys.exit(2)
~~~

Cờ `integrity_verified` luôn là false vì script không kiểm tra hash và đường dẫn blob. Đây là lựa chọn có chủ đích của ví dụ. Nó cũng chưa kiểm tra toàn bộ schema của mỗi event. Nếu agent cần xác nhận toàn vẹn, chạy bộ kiểm tra chính thức trên cùng bản capture đã đóng và lưu kết quả riêng. Nếu cần quan sát phiên đang ghi, ghi rõ thời điểm đọc và khả năng file thay đổi giữa hai lần đọc.

## Bản nhập ngoại tuyến có thêm một lớp nguồn gốc

BES hỗ trợ nhập một số định dạng ProxyPass và BTCP vào capture mới. File nguồn được giữ dưới dạng bằng chứng và sự kiện đầu tiên là `import.source`. Các packet nhập về tham chiếu nguồn này. [Quyết định nhập ngoại tuyến][import] ghi rõ việc không mở kết nối mạng và không phát lại packet. [Tài liệu phân tích][analysis] giải thích những khác biệt giữa hai container.

Một header đọc được có thể được lưu riêng trong metadata, còn blob packet chỉ chứa body. Không giả định blob ấy luôn chứa header như một đường ghi khác. Nếu header lỗi hoặc mâu thuẫn, bộ nhập có thể giữ toàn bộ packet chưa tách và ghi sự kiện lỗi. Agent cần đọc representation và nguồn nhập trước khi diễn giải kích thước.

Thời gian trong file nguồn có thể lùi. Bộ nhập giữ thứ tự file, điều chỉnh timeline hiển thị khi cần và giữ thời gian nguồn trong metadata. Sắp lại theo timestamp gốc có thể đảo quan hệ mà người ghi đã lưu. Cũng không thể lấy một correlation bằng 0 làm bằng chứng cho cặp nhận và gửi. Nếu nguồn bỏ qua một số packet, capture nhập không tự bổ sung những packet ấy.

## Dữ liệu dẫn xuất và bản bàn giao

Trong phiên ghi phù hợp, BES có thể tạo thư mục `artifacts/` với ảnh, bản sao gói và các index quan sát. Đây là các bản xem tiện dụng, có trạng thái và giới hạn riêng. [Tài liệu thư mục tự động][artifacts] giải thích nguồn của từng nhóm. Việc thiếu một ảnh cape không nhất thiết là lỗi. Có thể phiên không quan sát được cape hoặc sự kiện chỉ báo xóa khỏi danh sách.

Bộ đọc artifact chạy nền và có thể chậm hơn dòng sự kiện. Một view bị giới hạn bởi kích thước hoặc lỗi chuyển đổi chưa có nghĩa byte nguồn đã mất. Ngược lại, trạng thái view hoàn tất chưa chứng minh thế giới được ghi đầy đủ. Khi cần kiểm tra, theo sequence trong index về sự kiện nguồn và xác định phần nào được tạo từ dữ liệu nào.

Định dạng `.bdpcap` là bản ZIP có thể mang đi của capture đã chốt. Theo [định dạng capture][format], bản xuất giữ manifest, dòng sự kiện và mỗi blob được tham chiếu một lần. Thư mục artifact tiện dụng không nằm trong phạm vi kiểm tra canonical đó. Hash của archive giúp nhận diện đúng file bàn giao, còn hash blob kiểm tra các đối tượng bên trong. Không dùng một hash thay cho hash kia.

Trước khi bàn giao, xác định ai được đọc và mục đích sử dụng. Capture có thể chứa định danh, địa chỉ, nội dung chat, dữ liệu đăng nhập hoặc tài nguyên bên thứ ba. Việc xuất thành công không làm dữ liệu tự được ẩn danh. [Hướng dẫn bàn giao][handoff] yêu cầu giữ thông tin nhạy cảm trong phạm vi riêng tư. Với báo cáo công khai, ưu tiên số liệu tổng hợp và ví dụ tổng hợp do mình tạo.

## Mẫu kết luận có thể kiểm tra lại

Một báo cáo cho agent nên ghi schema, revision công cụ, trạng thái phiên, kết quả verify và phạm vi quan sát. Sau đó liệt kê từng nhận định cùng sequence hoặc nguồn báo cáo hỗ trợ. Nếu dữ liệu đã được lọc, ghi điều kiện lọc và giới hạn kết quả. Nếu có suy luận, đánh dấu nó và ghi điều kiện có thể làm thay đổi kết luận. Không đưa đường dẫn riêng tư hoặc nội dung khóa vào phần kết luận chia sẻ rộng.

Ví dụ giả định, một capture có trạng thái failed nhưng verify không báo lỗi. Có sự kiện thương lượng gói và không có session.spawned trong phần đã ghi. Kết luận phù hợp là bản ghi vượt kiểm tra toàn vẹn và chưa cung cấp bằng chứng vào thế giới. Chưa thể nói server luôn từ chối phiên, cũng chưa biết một client đồ họa sẽ hiển thị gì. Muốn kiểm tra tiếp cần đối chiếu đúng revision, server và giai đoạn còn thiếu.

Nếu gặp capture không rõ nguồn, schema chưa hỗ trợ, file đang thay đổi hoặc lỗi xác minh, agent nên giữ kết quả chẩn đoán và dừng các kết luận cần bằng chứng đã xác thực. Nếu câu hỏi chỉ là đếm dòng đã đọc, có thể trả số đếm kèm giới hạn. Nếu câu hỏi là tính tương thích của server, cần thêm phép thử đúng phiên bản và điều kiện. [Chính sách kiểm thử][validation] mô tả các bước từ xác thực tới lưu lượng sau spawn.

Giá trị của một báo cáo kỹ thuật nằm ở khả năng người khác lần lại đường đi từ kết luận tới dữ liệu. Với capture, đường đi ấy gồm schema, nguồn, thứ tự, biểu diễn byte và các bước kiểm tra. Một agent hữu ích có thể nói rõ điều mình đã kiểm tra, điều chỉ suy ra và điều chưa biết. Khi ba phần này được giữ riêng, người đọc sau có thể kiểm tra lại kết quả mà không cần tin vào lời khẳng định của agent.

## Nguồn và phạm vi

Các liên kết BES dưới đây ghim tại commit `ef2b772`. Chúng mô tả một triển khai và chính sách ở revision đó. RFC 8259 chỉ được dùng cho giới hạn biểu diễn số JSON. Ví dụ JSON và Python trong bài là ví dụ tự tạo để giải thích, không chứa dữ liệu phiên thật.

[Định dạng capture][format] · [Schema Go][schema] · [Hợp đồng phân tích][analysis] · [CLI][cli] · [Bản rà lỗi][review] · [Ranh giới byte][observability] · [Datagram][datagrams] · [Wire fields][wire] · [Nhập ngoại tuyến][import] · [Artifact][artifacts] · [Bàn giao][handoff] · [Kiểm thử][validation] · [RFC 8259][json]

[format]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md
[schema]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/internal/capture/schema.go
[analysis]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md
[cli]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/cli.md
[review]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md
[observability]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-observability.md
[architecture]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0001-capture-first-terminating-proxy.md
[datagrams]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md
[wire]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md
[import]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0022-offline-capture-import.md
[artifacts]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md
[handoff]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/archive-handoff.md
[validation]: https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md
[json]: https://www.rfc-editor.org/rfc/rfc8259
